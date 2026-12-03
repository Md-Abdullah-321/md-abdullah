import { SITE_URL } from "@/lib/constants";
import { createPublicClient } from "@/lib/supabase/public";
import {
  isBotUserAgent,
  parseBrowser,
  parseDevice,
} from "@/lib/analytics/ua";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const IGNORED_PATH_PREFIXES = ["/admin", "/api", "/_next"];
const EVENT_NAME_RE = /^[a-z0-9_]{1,40}$/;
const MAX_BODY_BYTES = 4 * 1024;
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const RATE_LIMIT = 120;
const RATE_WINDOW_MS = 60_000;

type Meta = Record<string, string | number | boolean>;

interface AnalyticsSettings {
  enabled: boolean;
}

let settingsCache: { value: AnalyticsSettings; expires: number } | null = null;

async function getSettings(): Promise<AnalyticsSettings> {
  const now = Date.now();
  if (settingsCache && settingsCache.expires > now) {
    return settingsCache.value;
  }

  try {
    const { data } = await createPublicClient()
      .from("analytics_settings")
      .select("enabled")
      .limit(1)
      .maybeSingle();

    const row = data as { enabled: boolean | null } | null;

    const value: AnalyticsSettings = {
      enabled: row?.enabled !== false,
    };
    settingsCache = { value, expires: now + 60_000 };
    return value;
  } catch {
    // Fall back to privacy-safe defaults; the DB function re-checks `enabled`.
    return { enabled: true };
  }
}

/* ─── Origin / host allowlist ─────────────────────────── */

function hostOf(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    // Host header values arrive without a protocol.
    try {
      return new URL(`https://${value}`).hostname.toLowerCase();
    } catch {
      return null;
    }
  }
}

function stripWww(host: string): string {
  return host.replace(/^www\./, "");
}

function isLocalHost(host: string): boolean {
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

/** Hosts allowed to post analytics. Built from env only — never the request. */
function allowedHosts(): Set<string> {
  const hosts = new Set<string>();

  const site = hostOf(SITE_URL);
  if (site) {
    const bare = stripWww(site);
    hosts.add(bare);
    hosts.add(`www.${bare}`);
  }

  const extra = process.env.ANALYTICS_ALLOWED_HOSTS;
  if (extra) {
    for (const entry of extra.split(",")) {
      const host = hostOf(entry.trim());
      if (host) {
        const bare = stripWww(host);
        hosts.add(bare);
        hosts.add(`www.${bare}`);
      }
    }
  }

  for (const key of ["VERCEL_URL", "VERCEL_BRANCH_URL"] as const) {
    const host = hostOf(process.env[key]);
    if (host) {
      const bare = stripWww(host);
      hosts.add(bare);
      hosts.add(`www.${bare}`);
    }
  }

  return hosts;
}

function isAllowedOrigin(host: string, allowed: Set<string>): boolean {
  const bare = stripWww(host);
  if (allowed.has(bare)) return true;
  if (isLocalHost(bare)) return process.env.NODE_ENV !== "production";
  return false;
}

/* ─── Best-effort per-IP rate limit ───────────────────── */

const rateBuckets = new Map<string, { count: number; reset: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || bucket.reset <= now) {
    if (rateBuckets.size > 5_000) rateBuckets.clear();
    rateBuckets.set(ip, { count: 1, reset: now + RATE_WINDOW_MS });
    return false;
  }
  if (bucket.count >= RATE_LIMIT) return true;
  bucket.count += 1;
  return false;
}

/* ─── Input validation (reject, do not clamp) ─────────── */

/** Trimmed string, `undefined` when absent/blank, `null` when too long. */
function readString(value: unknown, max: number): string | null | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed.length > max) return null;
  return trimmed;
}

type MetaResult = { ok: true; meta: Meta | null } | { ok: false };

function buildMeta(value: unknown): MetaResult {
  if (value === undefined || value === null) return { ok: true, meta: null };
  if (typeof value !== "object" || Array.isArray(value)) return { ok: false };

  const out: Meta = {};
  let count = 0;

  for (const [key, rawValue] of Object.entries(
    value as Record<string, unknown>,
  )) {
    if (count >= 6) break;
    if (!key) continue;

    if (typeof rawValue === "string") {
      out[key] = rawValue;
    } else if (typeof rawValue === "number" && Number.isFinite(rawValue)) {
      out[key] = rawValue;
    } else if (typeof rawValue === "boolean") {
      out[key] = rawValue;
    } else {
      return { ok: false };
    }

    count += 1;
  }

  if (count === 0) return { ok: true, meta: null };
  if (JSON.stringify(out).length > 600) return { ok: false };
  return { ok: true, meta: out };
}

function noContent(): Response {
  return new Response(null, { status: 204 });
}

export async function POST(request: Request) {
  try {
    const settings = await getSettings();
    if (!settings.enabled) return noContent();

    const dnt =
      request.headers.get("dnt") === "1" ||
      request.headers.get("sec-gpc") === "1";
    if (dnt) return noContent();

    const originHost = hostOf(request.headers.get("origin"));
    if (!originHost) return noContent();
    const allowed = allowedHosts();
    if (!isAllowedOrigin(originHost, allowed)) return noContent();

    const userAgent = request.headers.get("user-agent");
    if (isBotUserAgent(userAgent)) return noContent();

    const xff = request.headers.get("x-forwarded-for");
    const ip = xff ? xff.split(",")[0].trim() || null : null;
    if (isRateLimited(ip ?? "unknown")) return noContent();

    let body: Record<string, unknown>;
    try {
      const text = await request.text();
      if (!text || text.length > MAX_BODY_BYTES) return noContent();
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return noContent();
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return noContent();
    }

    const kind =
      body.kind === "pageview" || body.kind === "event" ? body.kind : null;
    if (!kind) return noContent();

    const rawPath = typeof body.path === "string" ? body.path.trim() : "";
    if (!rawPath || !rawPath.startsWith("/") || rawPath.length > 300) {
      return noContent();
    }
    if (CONTROL_CHAR_RE.test(rawPath)) return noContent();
    const path = rawPath.split(/[?#]/)[0] || "/";
    if (IGNORED_PATH_PREFIXES.some((prefix) => path.startsWith(prefix))) {
      return noContent();
    }

    let name: string | null = null;
    if (kind === "event") {
      const candidate =
        typeof body.name === "string" ? body.name.trim() : "";
      if (!candidate || !EVENT_NAME_RE.test(candidate)) return noContent();
      name = candidate;
    }

    const utmSource = readString(body.utm_source, 80);
    const utmMedium = readString(body.utm_medium, 80);
    const utmCampaign = readString(body.utm_campaign, 120);
    if (utmSource === null || utmMedium === null || utmCampaign === null) {
      return noContent();
    }

    const ua = userAgent ?? "";
    const browser = parseBrowser(ua);
    if (browser && browser.length > 40) return noContent();

    // document.referrer lives in the body; the request Referer header points
    // at the current page, not the site that linked here.
    const rawReferrer = readString(body.referrer, 2000);
    if (rawReferrer === null) return noContent();
    let referrerHost = rawReferrer ? hostOf(rawReferrer) : null;
    if (referrerHost && referrerHost.length > 120) return noContent();

    let isEntry = kind === "pageview" && body.entry === true;
    if (referrerHost) {
      if (isAllowedOrigin(referrerHost, allowed)) {
        // Same-site navigation is not an entry and keeps no referrer.
        referrerHost = null;
        isEntry = false;
      } else {
        referrerHost = stripWww(referrerHost);
      }
    }

    const countryHeader = request.headers.get("x-vercel-ip-country");
    const country =
      countryHeader && /^[A-Za-z]{2}$/.test(countryHeader)
        ? countryHeader
        : null;

    const metaResult = kind === "event" ? buildMeta(body.meta) : { ok: true, meta: null };
    if (!metaResult.ok) return noContent();

    const client = createPublicClient() as unknown as {
      rpc: (
        fn: string,
        args: Record<string, unknown>,
      ) => Promise<{ error: unknown }>;
    };

    await client.rpc("analytics_record", {
      p_kind: kind,
      p_name: name,
      p_path: path,
      p_is_entry: isEntry,
      p_referrer_host: referrerHost,
      p_utm_source: utmSource ?? null,
      p_utm_medium: utmMedium ?? null,
      p_utm_campaign: utmCampaign ?? null,
      p_country: country,
      p_device: parseDevice(ua),
      p_browser: browser,
      p_ip: ip,
      p_ua: ua || null,
      p_meta: metaResult.meta,
      p_dnt: dnt,
    });
  } catch {
    // Analytics must never surface an error to the visitor.
  }

  return noContent();
}
