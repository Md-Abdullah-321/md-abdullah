"use client";

import { CONSENT_OPEN_EVENT } from "./cookie-consent";

/** Footer control that re-opens the consent banner. */
export function CookieSettingsButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="rd-cc-open"
      onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
    >
      {label}
    </button>
  );
}
