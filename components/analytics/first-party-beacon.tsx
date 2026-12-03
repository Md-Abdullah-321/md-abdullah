"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  sendFirstPartyPageview,
  trackFirstParty,
} from "@/lib/analytics/first-party";

const PLATFORMS: Array<[RegExp, string]> = [
  [/upwork\.com/, "upwork"],
  [/wa\.me|whatsapp\.com/, "whatsapp"],
  [/linkedin\.com/, "linkedin"],
  [/fiverr\.com/, "fiverr"],
  [/github\.com/, "github"],
  [/youtube\.com|youtu\.be/, "youtube"],
];

function platformFor(host: string): string {
  for (const [pattern, platform] of PLATFORMS) {
    if (pattern.test(host)) return platform;
  }
  return "other";
}

/** Where a click happened, for the cta_click meta. */
function clickLocation(anchor: Element): string {
  const section = anchor.closest("section[id]");
  if (section && section.id) return section.id;
  if (anchor.closest("header")) return "header";
  if (anchor.closest("footer")) return "footer";
  if (anchor.closest(".rd-sticky")) return "sticky";
  return "page";
}

function isContactLink(href: string, url: URL): boolean {
  if (href === "#contact") return true;
  return (
    url.origin === window.location.origin &&
    url.pathname === "/" &&
    url.hash === "#contact"
  );
}

/** True when this document was opened from outside the site (not a plain link). */
function isExternalEntry(): boolean {
  const referrer = document.referrer;
  if (!referrer) return true;
  try {
    return new URL(referrer).origin !== window.location.origin;
  } catch {
    return true;
  }
}

export function FirstPartyBeacon() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  // A pageview on mount and on every client-side navigation.
  useEffect(() => {
    if (!pathname) return;
    // React Strict Mode replays mount effects in development — skip repeats.
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;

    // Internal full-page navigations (header/footer links) are not entries.
    const entry = isExternalEntry();
    let referrer: string | undefined;
    let utm_source: string | undefined;
    let utm_medium: string | undefined;
    let utm_campaign: string | undefined;

    if (entry) {
      referrer = document.referrer || undefined;

      try {
        const params = new URLSearchParams(window.location.search);
        utm_source = params.get("utm_source")?.trim() || undefined;
        utm_medium = params.get("utm_medium")?.trim() || undefined;
        utm_campaign = params.get("utm_campaign")?.trim() || undefined;
      } catch {
        // Ignore malformed query strings.
      }
    }

    sendFirstPartyPageview({
      path: pathname.split(/[?#]/)[0] || "/",
      entry,
      referrer,
      utm_source,
      utm_medium,
      utm_campaign,
    });
  }, [pathname]);

  // One delegated click listener for CTA and outbound link events.
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[href]");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }

      const text = (anchor.textContent || "").replace(/\s+/g, " ").trim();

      // Booking CTAs point at an external scheduler; log them as CTA clicks
      // before the outbound rule below would otherwise fire.
      if (anchor.closest('[data-cta="book"]')) {
        trackFirstParty("cta_click", { location: clickLocation(anchor) });
        return;
      }

      if (isContactLink(href, url) || /book a free call/i.test(text)) {
        trackFirstParty("cta_click", { location: clickLocation(anchor) });
        return;
      }

      if (
        (url.protocol === "http:" || url.protocol === "https:") &&
        url.origin !== window.location.origin
      ) {
        trackFirstParty("outbound_click", {
          platform: platformFor(url.hostname.toLowerCase()),
        });
      }
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
