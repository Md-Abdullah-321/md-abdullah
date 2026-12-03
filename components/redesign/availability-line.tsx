"use client";

import { useMemo, useSyncExternalStore } from "react";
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
      <span suppressHydrationWarning>{text}</span>
    </p>
  );
}
