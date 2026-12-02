/** Shape returned by the `analytics_summary(p_days)` database function. */

export interface AnalyticsTotals {
  pageviews: number;
  visitors: number;
  cta_clicks: number;
  form_submits: number;
  video_plays: number;
  outbound_clicks: number;
}

export interface AnalyticsDay {
  day: string;
  pageviews: number;
  visitors: number;
  cta_clicks: number;
  form_submits: number;
}

export interface AnalyticsSummary {
  days: number;
  from: string;
  totals: AnalyticsTotals;
  series: AnalyticsDay[];
  top_pages: { path: string; views: number; visitors: number }[];
  referrers: { source: string; visitors: number }[];
  utm_sources: { source: string; medium: string; visitors: number }[];
  countries: { country: string; visitors: number }[];
  devices: { device: string; visitors: number }[];
  browsers: { browser: string; visitors: number }[];
  events: { name: string; total: number; visitors: number }[];
  outbound: { platform: string; clicks: number }[];
  cta_locations: { location: string; clicks: number }[];
  funnel: { visitors: number; cta: number; form: number };
}

export function emptySummary(days: number): AnalyticsSummary {
  return {
    days,
    from: "",
    totals: {
      pageviews: 0,
      visitors: 0,
      cta_clicks: 0,
      form_submits: 0,
      video_plays: 0,
      outbound_clicks: 0,
    },
    series: [],
    top_pages: [],
    referrers: [],
    utm_sources: [],
    countries: [],
    devices: [],
    browsers: [],
    events: [],
    outbound: [],
    cta_locations: [],
    funnel: { visitors: 0, cta: 0, form: 0 },
  };
}
