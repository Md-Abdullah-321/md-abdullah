import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { adminNav, adminNavGroups } from "@/components/admin/nav-config";
import {
  emptySummary,
  type AnalyticsSummary,
} from "@/lib/analytics/summary";
import { TrendChart } from "@/components/admin/dashboard/trend-chart";
import { RankedList, type RankedItem } from "@/components/admin/dashboard/ranked-list";
import { Funnel } from "@/components/admin/dashboard/funnel";
import { AnalyticsSettings } from "@/components/admin/dashboard/analytics-settings";
import "./dashboard.css";

export const dynamic = "force-dynamic";

const RANGES = [7, 30, 90] as const;
type RangeDays = (typeof RANGES)[number];

interface Lead {
  id: string;
  name: string;
  company: string | null;
  email: string;
  message: string;
  status: string;
  created_at: string;
}

interface ContentStats {
  projects: number;
  publishedProjects: number;
  services: number;
  publishedServices: number;
  videos: number;
  testimonials: number;
  publishedTestimonials: number;
  proof: number;
  newMessages: number;
}

interface AnalyticsSettingsRow {
  enabled: boolean;
}

const EMPTY_CONTENT: ContentStats = {
  projects: 0,
  publishedProjects: 0,
  services: 0,
  publishedServices: 0,
  videos: 0,
  testimonials: 0,
  publishedTestimonials: 0,
  proof: 0,
  newMessages: 0,
};

function formatNumber(value: number) {
  return value.toLocaleString("en-US");
}

function flagEmoji(code: string) {
  if (!/^[A-Za-z]{2}$/.test(code)) return "";
  return code
    .toUpperCase()
    .replace(/./g, (char) =>
      String.fromCodePoint(127397 + char.charCodeAt(0)),
    );
}

function countryLabel(code: string) {
  if (!code || code === "??") return "🌐 Unknown";
  try {
    const name = new Intl.DisplayNames(["en"], {
      type: "region",
    }).of(code.toUpperCase());
    if (name) return `${flagEmoji(code)} ${name}`;
  } catch {
    // Fall through to the raw code.
  }
  return code;
}

function titleCase(value: string) {
  if (!value) return "Unknown";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function leadDate(createdAt: string) {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "Asia/Dhaka",
  });
}

function excerpt(message: string) {
  const clean = message.replace(/\s+/g, " ").trim();
  return clean.length > 120 ? `${clean.slice(0, 120)}…` : clean;
}

async function loadSummary(
  supabase: Awaited<ReturnType<typeof createClient>>,
  days: RangeDays,
): Promise<{ summary: AnalyticsSummary; ok: boolean; error: string | null }> {
  try {
    const { data, error } = await supabase.rpc("analytics_summary", {
      p_days: days,
    });
    if (error || !data) {
      return {
        summary: emptySummary(days),
        ok: false,
        error: error?.message ?? "No data returned.",
      };
    }
    return { summary: data as AnalyticsSummary, ok: true, error: null };
  } catch (e) {
    return {
      summary: emptySummary(days),
      ok: false,
      error: e instanceof Error ? e.message : "Unknown error.",
    };
  }
}

async function loadContent(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<{ stats: ContentStats; leads: Lead[] }> {
  try {
    const [projects, services, videos, testimonials, proof, newMessages, leads] =
      await Promise.all([
        supabase.from("projects").select("id, published"),
        supabase.from("services").select("id, published"),
        supabase.from("videos").select("id", { count: "exact", head: true }),
        supabase.from("testimonials").select("id, published"),
        supabase.from("proof_items").select("id", { count: "exact", head: true }),
        supabase
          .from("contact_submissions")
          .select("id", { count: "exact", head: true })
          .eq("status", "new"),
        supabase
          .from("contact_submissions")
          .select("id, name, company, email, message, status, created_at")
          .order("created_at", { ascending: false })
          .limit(8),
      ]);

    const projectRows = projects.data ?? [];
    const serviceRows = services.data ?? [];
    const testimonialRows = testimonials.data ?? [];

    return {
      stats: {
        projects: projectRows.length,
        publishedProjects: projectRows.filter((row) => row.published).length,
        services: serviceRows.length,
        publishedServices: serviceRows.filter((row) => row.published).length,
        videos: videos.count ?? 0,
        testimonials: testimonialRows.length,
        publishedTestimonials: testimonialRows.filter((row) => row.published)
          .length,
        proof: proof.count ?? 0,
        newMessages: newMessages.count ?? 0,
      },
      leads: (leads.data ?? []) as Lead[],
    };
  } catch {
    return { stats: EMPTY_CONTENT, leads: [] };
  }
}

async function loadSettings(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<AnalyticsSettingsRow> {
  try {
    const { data } = await supabase
      .from("analytics_settings")
      .select("enabled")
      .limit(1)
      .maybeSingle();
    return {
      enabled: data?.enabled !== false,
    };
  } catch {
    return { enabled: true };
  }
}

function buildCounts(stats: ContentStats): Record<string, string> {
  return {
    "/admin/projects": `${stats.publishedProjects}/${stats.projects} published`,
    "/admin/services": `${stats.publishedServices}/${stats.services} published`,
    "/admin/videos": `${stats.videos} videos`,
    "/admin/testimonials": `${stats.publishedTestimonials}/${stats.testimonials} published`,
    "/admin/proof": `${stats.proof} items`,
    "/admin/messages":
      stats.newMessages > 0 ? `${stats.newMessages} new` : "No new",
  };
}

export default async function AdminDashboard(props: PageProps<"/admin">) {
  const searchParams = await props.searchParams;
  const rawDays = Array.isArray(searchParams?.days)
    ? searchParams?.days[0]
    : searchParams?.days;
  const parsedDays = Number(rawDays);
  const days: RangeDays = RANGES.includes(parsedDays as RangeDays)
    ? (parsedDays as RangeDays)
    : 30;

  const supabase = await createClient();
  const [
    { summary, ok, error: summaryError },
    { stats, leads },
    settings,
  ] = await Promise.all([
    loadSummary(supabase, days),
    loadContent(supabase),
    loadSettings(supabase),
  ]);

  const { totals } = summary;
  const conversion =
    totals.visitors > 0 ? (totals.form_submits / totals.visitors) * 100 : 0;

  const kpis: { label: string; value: string; caption?: string }[] = [
    {
      label: "Visitors",
      value: formatNumber(totals.visitors),
      caption: "Unique per day; a person on two days counts twice.",
    },
    { label: "Page views", value: formatNumber(totals.pageviews) },
    {
      label: '"Book a free call" clicks',
      value: formatNumber(totals.cta_clicks),
    },
    {
      label: "Contact form submissions",
      value: formatNumber(totals.form_submits),
    },
    {
      label: "Conversion",
      value: `${conversion.toFixed(1)}%`,
      caption: "Form submissions ÷ visitors.",
    },
    { label: "Video plays", value: formatNumber(totals.video_plays) },
  ];

  const deviceTotal = summary.devices.reduce(
    (sum, row) => sum + row.visitors,
    0,
  );

  const topPages: RankedItem[] = summary.top_pages.map((row) => ({
    key: row.path,
    label: row.path,
    value: row.views,
    detail: `${formatNumber(row.visitors)} visitors`,
  }));
  const referrers: RankedItem[] = summary.referrers.map((row) => ({
    key: row.source,
    label: row.source,
    value: row.visitors,
  }));
  const utm: RankedItem[] = summary.utm_sources.map((row) => ({
    key: `${row.source}/${row.medium}`,
    label: `${row.source || "(none)"}${row.medium ? ` / ${row.medium}` : ""}`,
    value: row.visitors,
  }));
  const countries: RankedItem[] = summary.countries.map((row) => ({
    key: row.country,
    label: countryLabel(row.country),
    value: row.visitors,
  }));
  const devices: RankedItem[] = summary.devices.map((row) => ({
    key: row.device,
    label: titleCase(row.device),
    value: row.visitors,
    detail:
      deviceTotal > 0
        ? `${Math.round((row.visitors / deviceTotal) * 100)}%`
        : "0%",
  }));
  const browsers: RankedItem[] = summary.browsers.map((row) => ({
    key: row.browser,
    label: titleCase(row.browser),
    value: row.visitors,
  }));
  const outbound: RankedItem[] = summary.outbound.map((row) => ({
    key: row.platform,
    label: titleCase(row.platform),
    value: row.clicks,
  }));
  const ctaLocations: RankedItem[] = summary.cta_locations.map((row) => ({
    key: row.location,
    label: titleCase(row.location),
    value: row.clicks,
  }));

  const counts = buildCounts(stats);
  const quickLinkGroups = adminNavGroups.filter(
    (group) => group.group !== "Dashboard",
  );
  const quickLinkTotal = adminNav.filter(
    (item) => item.group !== "Dashboard",
  ).length;

  return (
    <div className="ad-dash -mx-4 -my-8 sm:-mx-6 lg:-mx-8">
      <div className="ad-dash-inner">
        <header className="ad-head">
          <div>
            <p className="ad-eyebrow">Analytics</p>
            <h1>Overview</h1>
            <p className="ad-sub">
              Visitors, conversations and the content behind them.
            </p>
          </div>
          <div className="ad-head-actions">
            <nav className="ad-range" aria-label="Date range">
              {RANGES.map((range) => (
                <Link
                  key={range}
                  href={`/admin?days=${range}`}
                  aria-current={range === days ? "true" : undefined}
                  className={range === days ? "is-active" : undefined}
                >
                  {range} days
                </Link>
              ))}
            </nav>
            <a
              className="ad-live"
              href="/"
              target="_blank"
              rel="noopener noreferrer"
            >
              View live site
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </header>

        {!ok && (
          <div className="ad-notice" role="alert">
            Couldn&apos;t load analytics: {summaryError}
          </div>
        )}
        {ok && totals.pageviews === 0 && totals.visitors === 0 && (
          <div className="ad-notice" role="status">
            No data yet. Visits will appear here once the site receives
            traffic.
          </div>
        )}

        <section className="ad-kpis" aria-label="Key metrics">
          {kpis.map((kpi) => (
            <div key={kpi.label} className="ad-kpi">
              <span className="ad-kpi-label">{kpi.label}</span>
              <span className="ad-kpi-value">{kpi.value}</span>
              {kpi.caption && (
                <span className="ad-kpi-caption">{kpi.caption}</span>
              )}
            </div>
          ))}
        </section>

        <section className="ad-card ad-trend-card">
          <div className="ad-card-head">
            <h2 className="ad-card-title">Traffic</h2>
            <p className="ad-muted">
              Visitors and page views per day. Days are Asia/Dhaka days.
            </p>
          </div>
          <TrendChart series={summary.series} />
        </section>

        <div className="ad-two-col">
          <Funnel
            visitors={summary.funnel.visitors}
            cta={summary.funnel.cta}
            form={summary.funnel.form}
          />

          <section className="ad-card ad-events">
            <h2 className="ad-card-title">All events</h2>
            {summary.events.length === 0 ? (
              <p className="ad-empty">No events recorded yet.</p>
            ) : (
              <div className="ad-table-wrap">
                <table className="ad-table">
                  <thead>
                    <tr>
                      <th scope="col">Event</th>
                      <th scope="col">Total</th>
                      <th scope="col">Visitors</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.events.map((event) => (
                      <tr key={event.name}>
                        <th scope="row">{event.name}</th>
                        <td>{formatNumber(event.total)}</td>
                        <td>{formatNumber(event.visitors)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <div className="ad-rank-grid">
          <RankedList title="Top pages" items={topPages} />
          <RankedList title="Top referrers" items={referrers} />
          <RankedList title="UTM campaigns" items={utm} />
          <RankedList title="Countries" items={countries} />
          <RankedList title="Devices" items={devices} />
          <RankedList title="Browsers" items={browsers} />
          <RankedList title="Outbound clicks" items={outbound} />
          <RankedList title="Book-a-call clicks by location" items={ctaLocations} />
        </div>

        <section className="ad-card ad-leads" aria-labelledby="ad-leads-title">
          <div className="ad-card-head ad-card-head-row">
            <div>
              <h2 id="ad-leads-title" className="ad-card-title">
                Recent contact submissions
              </h2>
              <p className="ad-muted">The latest leads from the contact form.</p>
            </div>
            <Link className="ad-link" href="/admin/messages">
              All messages
            </Link>
          </div>

          {leads.length === 0 ? (
            <p className="ad-empty">No messages yet.</p>
          ) : (
            <ul className="ad-lead-list">
              {leads.map((lead) => (
                <li key={lead.id}>
                  <Link
                    href={`/admin/messages/${lead.id}`}
                    className="ad-lead"
                  >
                    <div className="ad-lead-main">
                      <div className="ad-lead-top">
                        <span className="ad-lead-name">{lead.name}</span>
                        {lead.company && (
                          <span className="ad-muted"> · {lead.company}</span>
                        )}
                        <span
                          className={`ad-badge ad-badge-${lead.status}`}
                        >
                          {lead.status}
                        </span>
                      </div>
                      <span className="ad-lead-email">{lead.email}</span>
                      <span className="ad-lead-msg">{excerpt(lead.message)}</span>
                    </div>
                    <span className="ad-lead-date">
                      {leadDate(lead.created_at)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="ad-quick" aria-labelledby="ad-quick-title">
          <div className="ad-card-head">
            <h2 id="ad-quick-title" className="ad-card-title">
              Quick links
            </h2>
            <p className="ad-muted">
              Every editor, {quickLinkTotal} places to keep the site current.
            </p>
          </div>
          {quickLinkGroups.map((group) => (
            <div key={group.group} className="ad-quick-group">
              <h3 className="ad-quick-group-title">{group.group}</h3>
              <div className="ad-quick-grid">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="ad-quick-card"
                    >
                      <span className="ad-quick-icon">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="ad-quick-copy">
                        <span className="ad-quick-label">{item.label}</span>
                        <span className="ad-quick-desc">
                          {item.description}
                        </span>
                      </span>
                      {counts[item.href] && (
                        <span className="ad-quick-count">
                          {counts[item.href]}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        <AnalyticsSettings enabled={settings.enabled} />
      </div>
    </div>
  );
}
