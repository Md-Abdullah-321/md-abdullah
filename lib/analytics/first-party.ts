/**
 * First-party, cookieless analytics client.
 *
 * Sends pageviews and a small set of interaction events to /api/collect with
 * `navigator.sendBeacon` (falling back to `fetch` with `keepalive`). No
 * cookies, no localStorage identifiers, and no PII. Every failure is silent —
 * analytics must never break the site.
 */

export type FirstPartyMeta = Record<string, string | number | boolean>;

export interface FirstPartyPageview {
  path: string;
  entry: boolean;
  referrer?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}

interface NativeNavigator extends Navigator {
  globalPrivacyControl?: boolean;
  msDoNotTrack?: string;
}

/** The admin "Don't count my visits" switch or a browser privacy signal. */
export function isFirstPartyIgnored(): boolean {
  if (typeof window === "undefined") return true;

  try {
    if (window.localStorage.getItem("rd_ignore_analytics") === "1") {
      return true;
    }
  } catch {
    // Storage can be unavailable in private modes; keep going.
  }

  try {
    const nav = navigator as NativeNavigator;
    if (nav.doNotTrack === "1" || nav.doNotTrack === "yes") return true;
    if (nav.msDoNotTrack === "1") return true;
    if (nav.globalPrivacyControl === true) return true;
  } catch {
    // Ignore — no privacy signal readable.
  }

  return false;
}

function post(payload: unknown): void {
  if (typeof window === "undefined") return;

  try {
    const body = JSON.stringify(payload);

    if (
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function"
    ) {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/collect", blob)) return;
    }

    void fetch("/api/collect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Never let analytics break the page.
  }
}

export function sendFirstPartyPageview(pageview: FirstPartyPageview): void {
  if (isFirstPartyIgnored()) return;
  post({ kind: "pageview", ...pageview });
}

export function trackFirstParty(
  name: string,
  meta?: FirstPartyMeta,
): void {
  if (isFirstPartyIgnored()) return;
  if (typeof window === "undefined") return;

  post({
    kind: "event",
    name,
    path: window.location.pathname || "/",
    meta: meta && Object.keys(meta).length > 0 ? meta : undefined,
  });
}
