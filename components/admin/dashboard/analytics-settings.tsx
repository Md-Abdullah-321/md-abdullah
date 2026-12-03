"use client";

import { useActionState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import {
  saveAnalyticsSettings,
  type AnalyticsSettingsState,
} from "@/app/admin/analytics-actions";

const initialState: AnalyticsSettingsState = { success: false };

const OPTOUT_KEY = "rd_ignore_analytics";
const OPTOUT_EVENT = "ad-optout-change";

function subscribeOptOut(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(OPTOUT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(OPTOUT_EVENT, callback);
  };
}

function optOutSnapshot() {
  try {
    return window.localStorage.getItem(OPTOUT_KEY) === "1";
  } catch {
    return false;
  }
}

function optOutServerSnapshot() {
  return false;
}

export function AnalyticsSettings({ enabled }: { enabled: boolean }) {
  const [state, formAction, pending] = useActionState(
    saveAnalyticsSettings,
    initialState,
  );

  return (
    <section aria-labelledby="analytics-settings-heading">
      <h2 id="analytics-settings-heading" className="text-lg font-semibold">
        Analytics settings
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Cookieless, with no IP stored: visits are counted with a pseudonymous
        daily hash and kept for 14 months. Do Not Track and Global Privacy
        Control are always honoured.
      </p>

      <div className="mt-4 rounded-lg border border-border bg-card p-5">
        <form action={formAction}>
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              name="enabled"
              defaultChecked={enabled}
              className="mt-0.5 h-4 w-4 rounded border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-medium">Count visits</span>
              <span className="text-xs text-muted-foreground">
                Record page views and interactions on the public site.
              </span>
            </span>
          </label>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button type="submit" size="sm" loading={pending}>
              Save settings
            </Button>
            {state.success && (
              <span role="status" className="text-sm text-success">
                Saved.
              </span>
            )}
            {state.error && (
              <span role="alert" className="text-sm text-destructive">
                {state.error}
              </span>
            )}
          </div>
        </form>

        <DeviceOptOut />
      </div>
    </section>
  );
}

function DeviceOptOut() {
  const ignored = useSyncExternalStore(
    subscribeOptOut,
    optOutSnapshot,
    optOutServerSnapshot,
  );

  function toggle() {
    try {
      if (ignored) {
        window.localStorage.removeItem(OPTOUT_KEY);
      } else {
        window.localStorage.setItem(OPTOUT_KEY, "1");
      }
    } catch {
      // Storage may be unavailable; the switch still reflects intent.
    }
    window.dispatchEvent(new Event(OPTOUT_EVENT));
  }

  return (
    <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium">This device</p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {ignored
            ? "Visits from this device are not counted."
            : "Visits from this device are counted."}
        </p>
      </div>
      <Button
        type="button"
        onClick={toggle}
        aria-pressed={ignored}
        variant="outline"
        size="sm"
        className="self-start sm:self-auto"
      >
        {ignored
          ? "Count my visits again"
          : "Don't count my visits on this device"}
      </Button>
    </div>
  );
}
