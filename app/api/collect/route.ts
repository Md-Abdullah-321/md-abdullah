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

type Meta = Record<string, string | number | boolean>;

interface AnalyticsSettings {
  enabled: boolean;
  honor_dnt: boolean;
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
      .select("enabled, honor_dnt")
      .limit(1)
      .maybeSingle();

    const row = data as {
      enabled: boolean | null;
      honor_dnt: boolean | null;
    } | null;

    const value: AnalyticsSettings = {
      enabled: row?.enabled !== false,
      honor_dnt: row?.honor_dnt !== false,
    };
    settingsCache = { value, expires: now + 60_000 };
    return value;
  } catch {
    // Fall back to privacy-safe defaults; the DB function re-checks `enabled`.
    return { enabled: true, honor_dnt: true };
  }
}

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

function allowedHosts(request: Request): Set<string> {
  const hosts = new Set<string>();
  const site = hostOf(SITE_URL);
  if (site) hosts.add(stripWww(site));
  const requestHost = hostOf(
    request.headers.get("x-forwarded-host") || request.headers.get("host"),
  );
  if (requestHost) hosts.add(stripWww(requestHost));
  return hosts;
}

function isAllowedHost(host: string | null, allowed: Set<string>): boolean {
  if (!host) return false;
  const h = stripWww(host);
  if (h === "localhost" || h === "127.0.0.1" || h === "::1") return true;
  if (h.endsWith(".vercel.app")) return true;
  return allowed.has(h);
}

function clampString(value: unknown, max: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, max);
}

function sanitizeMeta(value: unknown): Meta | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;

  const out: Meta = {};
  let count = 0;

  for (const [rawKey, rawValue] of Object.entries(
    value as Record<string, unknown>,
  )) {
    if (count >= 6) break;

    const key = rawKey.slice(0, 40);
    if (!key) continue;

    if (typeof rawValue === "string") {
      out[key] = rawValue.slice(0, 80);
    } else if (
      typeof rawValue === "number" &&
      Number.isFinite(rawValue)
    ) {
      out[key] = rawValue;
    } else if (typeof rawValue === "boolean") {
      out[key] = rawValue;
    } else {
      continue;
    }

    count += 1;
  }

  return count > 0 ? out : null;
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
    if (settings.honor_dnt && dnt) return noContent();

    const allowed = allowedHosts(request);
    const originHost = hostOf(request.headers.get("origin"));
    const headerRefererHost = hostOf(request.headers.get("referer"));
    if (originHost || headerRefererHost) {
      const sameSite =
        isAllowedHost(originHost, allowed) ||
        isAllowedHost(headerRefererHost, allowed);
      if (!sameSite) return noContent();
    }

    const userAgent = request.headers.get("user-agent");
    if (isBotUserAgent(userAgent)) return noContent();

    let body: Record<string, unknown>;
    try {
      const text = await request.text();
      if (!text) return noContent();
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

    const path = clampString(body.path, 300);
    if (!path || !path.startsWith("/")) return noContent();
    if (IGNORED_PATH_PREFIXES.some((prefix) => path.startsWith(prefix))) {
      return noContent();
    }

    let name: string | null = null;
    if (kind === "event") {
      const candidate = clampString(body.name, 40);
      if (!candidate || !EVENT_NAME_RE.test(candidate)) return noContent();
      name = candidate;
    }

    const ua = userAgent ?? "";
    const isEntry = kind === "pageview" && body.entry === true;

    // document.referrer lives in the body; the request Referer header points
    // at the current page, not the site that linked here.
    const referrer = clampString(body.referrer, 2000);
    let referrerHost: string | null = referrer ? hostOf(referrer) : null;
    if (referrerHost) {
      referrerHost = stripWww(referrerHost);
      if (allowed.has(referrerHost)) referrerHost = null;
    }

    const xff = request.headers.get("x-forwarded-for");
    const ip = xff ? xff.split(",")[0].trim() || null : null;

    const countryHeader = request.headers.get("x-vercel-ip-country");
    const country =
      countryHeader && /^[A-Za-z]{2}$/.test(countryHeader)
        ? countryHeader
        : null;

    const meta = kind === "event" ? sanitizeMeta(body.meta) : null;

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
      p_utm_source: clampString(body.utm_source, 80) ?? null,
      p_utm_medium: clampString(body.utm_medium, 80) ?? null,
      p_utm_campaign: clampString(body.utm_campaign, 120) ?? null,
      p_country: country,
      p_device: parseDevice(ua),
      p_browser: parseBrowser(ua),
      p_ip: ip,
      p_ua: ua || null,
      p_meta: meta,
    });
  } catch {
    // Analytics must never surface an error to the visitor.
  }

  return noContent();
}
