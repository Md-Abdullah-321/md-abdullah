/**
 * Tiny user-agent parser for first-party analytics.
 *
 * Only two coarse signals are needed: device class and browser family. The
 * raw user agent is never stored with the visit; the database derives an
 * anonymous daily hash from it.
 */

export type DeviceType = "desktop" | "mobile" | "tablet";

export type BrowserName =
  | "Chrome"
  | "Safari"
  | "Firefox"
  | "Edge"
  | "Opera"
  | "Samsung"
  | "Other";

const BOT_RE =
  /bot|crawl|spider|slurp|facebookexternalhit|slack|headless|lighthouse|curl|wget|python|axios|node-fetch|preview|monitor|pingdom|uptime|google-inspectiontool|ahrefs|semrush|bingpreview|feedfetcher|mediapartners/i;

/** Empty user agents and common crawlers/preview scanners are not people. */
export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent || !userAgent.trim()) return true;
  return BOT_RE.test(userAgent);
}

export function parseDevice(userAgent: string): DeviceType {
  if (
    /iPad|Tablet|PlayBook|Silk|Kindle/i.test(userAgent) ||
    (/Android/i.test(userAgent) && !/Mobile/i.test(userAgent))
  ) {
    return "tablet";
  }
  if (
    /Mobi|iPhone|iPod|Android|BlackBerry|IEMobile|Opera Mini|Windows Phone/i.test(
      userAgent,
    )
  ) {
    return "mobile";
  }
  return "desktop";
}

export function parseBrowser(userAgent: string): BrowserName {
  if (/Edg(?:A|iOS)?\//.test(userAgent)) return "Edge";
  if (/OPR\/|Opera\//.test(userAgent)) return "Opera";
  if (/SamsungBrowser\//.test(userAgent)) return "Samsung";
  if (/Firefox\/|FxiOS\//.test(userAgent)) return "Firefox";
  if (/Chrome\/|CriOS\/|Chromium\//.test(userAgent)) return "Chrome";
  if (/Safari\//.test(userAgent)) return "Safari";
  return "Other";
}
