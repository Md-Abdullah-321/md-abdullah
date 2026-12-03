"use client";

import { useMemo, useSyncExternalStore, type ReactNode } from "react";
import {
  formatAvailabilityLine,
  type AvailabilitySettings,
} from "@/lib/availability";

const subscribe = () => () => {};

/** True only after hydration, so the SSR markup and first client render agree. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}


/** Keep "9 PM–1 PM" on one line so the range never wraps mid-dash. */
const RANGE_PATTERN =
  /\d{1,2}(?::\d{2})?\s(?:AM|PM)–(?:midnight|\d{1,2}(?::\d{2})?\s(?:AM|PM))/g;

function decorateRanges(text: string): ReactNode {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(RANGE_PATTERN)) {
    const start = match.index ?? 0;
    if (start > last) nodes.push(text.slice(last, start));
    nodes.push(
      <span className="rd-avail-range" key={start}>
        {match[0]}
      </span>,
    );
    last = start + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes.length === 1 && typeof nodes[0] === "string" ? text : nodes;
}

function ClockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

/**
 * "Usually available …" line. The server renders it in the fallback zone (e.g.
 * US Eastern) so it is useful without JavaScript; after hydration it switches
 * to the visitor's own zone.
 */
export function AvailabilityLine({
  settings,
  className,
}: {
  settings: AvailabilitySettings;
  className?: string;
}) {
  const hydrated = useHydrated();

  const text = useMemo(() => {
    if (!settings.enabled) return null;
    if (hydrated) {
      let zone = "";
      try {
        zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      } catch {
        zone = "";
      }
      if (zone) return formatAvailabilityLine(settings, zone, settings.suffix);
    }
    return formatAvailabilityLine(
      settings,
      settings.fallback_timezone,
      settings.fallback_label,
    );
  }, [settings, hydrated]);

  if (!text) return null;

  return (
    <p className={className ? `rd-avail ${className}` : "rd-avail"}>
      <span className="rd-avail-ic" aria-hidden="true">
        <ClockIcon />
      </span>
      <span suppressHydrationWarning>{decorateRanges(text)}</span>
    </p>
  );
}
