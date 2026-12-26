import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { getV6HomeContentAdmin } from "@/lib/supabase/v6-content";
import { adminNav, adminNavGroups } from "@/components/admin/nav-config";
import {
  emptySummary,
  type AnalyticsSummary,
} from "@/lib/analytics/summary";
import { TrendChart } from "@/components/admin/dashboard/trend-chart";
import { RankedList, type RankedItem } from "@/components/admin/dashboard/ranked-list";
import { Funnel } from "@/components/admin/dashboard/funnel";
import { AnalyticsSettings } from "@/components/admin/dashboard/analytics-settings";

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
  caseStudies: number;
  publishedCaseStudies: number;
  v6Projects: number;
  v6Testimonials: number;
  v6VoiceTracks: number;
  v6CarouselPhotos: number;
  newMessages: number;
}

interface AnalyticsSettingsRow {
  enabled: boolean;
}

const EMPTY_CONTENT: ContentStats = {
  caseStudies: 0,
  publishedCaseStudies: 0,
  v6Projects: 0,
  v6Testimonials: 0,
  v6VoiceTracks: 0,
  v6CarouselPhotos: 0,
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

function leadStatusClass(status: string) {
  return status === "new"
    ? "bg-success/10 text-success"
    : "bg-muted text-foreground/80";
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
): Promise<{
  stats: ContentStats;
  v6TableReady: boolean;
  v6UpdatedAt: string | null;
  leads: Lead[];
}> {
  try {
    const [caseStudies, newMessages, leads, v6] = await Promise.all([
      supabase.from("case_studies").select("id, published"),
      supabase
        .from("contact_submissions")
        .select("id", { count: "exact", head: true })
        .eq("status", "new"),
      supabase
        .from("contact_submissions")
        .select("id, name, company, email, message, status, created_at")
        .order("created_at", { ascending: false })
        .limit(8),
      getV6HomeContentAdmin(),
    ]);

    const caseStudyRows = (caseStudies.data ?? []) as {
      id: string;
      published: boolean | null;
    }[];

    return {
      stats: {
        caseStudies: caseStudyRows.length,
        publishedCaseStudies: caseStudyRows.filter((row) => row.published)
          .length,
        v6Projects: v6.content.vault.projects.length,
        v6Testimonials: v6.content.testimonials.items.length,
        v6VoiceTracks: v6.content.voiceStudio.tracks.length,
        v6CarouselPhotos: v6.content.social.carouselPhotos.length,
        newMessages: newMessages.count ?? 0,
      },
      v6TableReady: v6.tableReady,
      v6UpdatedAt: v6.updatedAt,
      leads: (leads.data ?? []) as Lead[],
    };
  } catch {
    return {
      stats: EMPTY_CONTENT,
      v6TableReady: false,
      v6UpdatedAt: null,
      leads: [],
    };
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
    "/admin/projects": `${stats.v6Projects} builds`,
    "/admin/testimonials": `${stats.v6Testimonials} quotes`,
    "/admin/voice-demo": `${stats.v6VoiceTracks} tracks`,
    "/admin/social": `${stats.v6CarouselPhotos} photos`,
    "/admin/case-studies": `${stats.publishedCaseStudies}/${stats.caseStudies} published`,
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
    { stats, v6TableReady, v6UpdatedAt, leads },
    settings,
  ] = await Promise.all([
    loadSummary(supabase, days),
    loadContent(supabase),
    loadSettings(supabase),
  ]);

  const v6Cards: { label: string; value: string; href: string }[] = [
    {
      label: "Vault projects",
      value: String(stats.v6Projects),
      href: "/admin/projects",
    },
    {
      label: "Client quotes",
      value: String(stats.v6Testimonials),
      href: "/admin/testimonials",
    },
    {
      label: "Voice tracks",
      value: String(stats.v6VoiceTracks),
      href: "/admin/voice-demo",
    },
    {
      label: "Carousel photos",
      value: String(stats.v6CarouselPhotos),
      href: "/admin/social",
    },
    {
      label: "Case studies",
      value: `${stats.publishedCaseStudies}/${stats.caseStudies}`,
      href: "/admin/case-studies",
    },
    {
      label: "Content last saved",
      value: v6UpdatedAt
        ? new Date(v6UpdatedAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })
        : v6TableReady
          ? "Defaults"
          : "Migration 052 needed",
      href: "/admin/home-hero",
    },
  ];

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
    <div className="space-y-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Visitors, conversations and the content behind them.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <nav aria-label="Date range" className="flex gap-1">
            {RANGES.map((range) => (
              <Link
                key={range}
                href={`/admin?days=${range}`}
                aria-current={range === days ? "true" : undefined}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  range === days
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                {range} days
              </Link>
            ))}
          </nav>
          <Button asChild variant="outline" size="sm">
            <a href="/" target="_blank" rel="noopener noreferrer">
              View live site
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </Button>
        </div>
      </header>

      {!ok && (
        <div
          className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
          role="alert"
        >
          Couldn&apos;t load analytics: {summaryError}
        </div>
      )}
      {ok && totals.pageviews === 0 && totals.visitors === 0 && (
        <div
          className="rounded-lg border border-border bg-surface-muted p-4 text-sm text-muted-foreground"
          role="status"
        >
          No data yet. Visits will appear here once the site receives traffic.
        </div>
      )}

      <section
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        aria-label="Key metrics"
      >
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-lg border border-border bg-card p-4"
          >
            <p className="text-xs text-muted-foreground">{kpi.label}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{kpi.value}</p>
            {kpi.caption && (
              <p className="mt-1 text-xs text-muted-foreground">
                {kpi.caption}
              </p>
            )}
          </div>
        ))}
      </section>

      {!v6TableReady && (
        <div
          className="rounded-lg border border-warning/40 bg-warning/10 p-4 text-sm"
          role="status"
        >
          <p className="font-medium">v6 landing defaults are active.</p>
          <p className="mt-1 text-muted-foreground">
            Run <code>supabase/migrations/052_v6_home_content.sql</code> in
            Supabase to enable saving landing edits.
          </p>
        </div>
      )}

      <section aria-labelledby="v6-content-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="v6-content-heading" className="text-lg font-semibold">
              v6 landing page
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Live landing content counts and the Case Studies library.
            </p>
          </div>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-primary hover:underline"
          >
            Open live landing
          </Link>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {v6Cards.map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className="rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent"
            >
              <p className="text-xs text-muted-foreground">{card.label}</p>
              <p className="mt-1 text-lg font-semibold">{card.value}</p>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="traffic-heading">
        <h2 id="traffic-heading" className="text-lg font-semibold">
          Traffic
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Visitors and page views per day. Days are Asia/Dhaka days.
        </p>
        <div className="mt-4 rounded-lg border border-border bg-card p-4 sm:p-5">
          <TrendChart series={summary.series} />
        </div>
      </section>

      <section aria-labelledby="conversion-heading">
        <h2 id="conversion-heading" className="text-lg font-semibold">
          Conversion
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          How many visitors go from a visit to a booked call.
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Funnel
            visitors={summary.funnel.visitors}
            cta={summary.funnel.cta}
            form={summary.funnel.form}
          />

          <div className="rounded-lg border border-border bg-card p-5">
            <h3 className="text-sm font-semibold">All events</h3>
            {summary.events.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                No events recorded yet.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="px-4 py-3 text-left font-medium">Event</th>
                      <th className="px-4 py-3 text-left font-medium">Total</th>
                      <th className="px-4 py-3 text-left font-medium">
                        Visitors
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.events.map((event) => (
                      <tr
                        key={event.name}
                        className="border-b border-border last:border-0"
                      >
                        <th
                          scope="row"
                          className="px-4 py-3 text-left font-medium"
                        >
                          {event.name}
                        </th>
                        <td className="px-4 py-3 tabular-nums text-muted-foreground">
                          {formatNumber(event.total)}
                        </td>
                        <td className="px-4 py-3 tabular-nums text-muted-foreground">
                          {formatNumber(event.visitors)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="audience-heading">
        <h2 id="audience-heading" className="text-lg font-semibold">
          Audience &amp; sources
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Where visitors come from and what they look at.
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <RankedList title="Top pages" items={topPages} />
          <RankedList title="Top referrers" items={referrers} />
          <RankedList title="UTM campaigns" items={utm} />
          <RankedList title="Countries" items={countries} />
          <RankedList title="Devices" items={devices} />
          <RankedList title="Browsers" items={browsers} />
          <RankedList title="Outbound clicks" items={outbound} />
          <RankedList
            title="Book-a-call clicks by location"
            items={ctaLocations}
          />
        </div>
      </section>

      <section aria-labelledby="leads-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="leads-heading" className="text-lg font-semibold">
              Recent contact submissions
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The latest leads from the contact form.
            </p>
          </div>
          <Link
            href="/admin/messages"
            className="text-sm font-medium text-primary hover:underline"
          >
            All messages
          </Link>
        </div>

        <div className="mt-4 rounded-lg border border-border bg-card">
          {leads.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">
              No messages yet.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {leads.map((lead) => (
                <li key={lead.id}>
                  <Link
                    href={`/admin/messages/${lead.id}`}
                    className="flex items-start justify-between gap-4 p-4 transition-colors hover:bg-accent"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium">{lead.name}</span>
                        {lead.company && (
                          <span className="text-xs text-muted-foreground">
                            · {lead.company}
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${leadStatusClass(
                            lead.status,
                          )}`}
                        >
                          {lead.status}
                        </span>
                      </div>
                      <p className="mt-0.5 break-words text-xs text-muted-foreground">
                        {lead.email}
                      </p>
                      <p className="mt-1 line-clamp-1 break-words text-sm text-muted-foreground">
                        {excerpt(lead.message)}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {leadDate(lead.created_at)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section aria-labelledby="quick-links-heading">
        <h2 id="quick-links-heading" className="text-lg font-semibold">
          Quick links
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Every editor, {quickLinkTotal} places to keep the site current.
        </p>
        <div className="mt-6 space-y-6">
          {quickLinkGroups.map((group) => (
            <div key={group.group}>
              <h3 className="mb-2 text-sm font-semibold">{group.group}</h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-start gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Icon
                        className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          {item.description}
                        </span>
                      </span>
                      {counts[item.href] && (
                        <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs text-foreground/80">
                          {counts[item.href]}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <AnalyticsSettings enabled={settings.enabled} />
    </div>
  );
}
