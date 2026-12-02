"use client";

import { useActionState, useSyncExternalStore } from "react";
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

export function AnalyticsSettings({
  enabled,
  honorDnt,
}: {
  enabled: boolean;
  honorDnt: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    saveAnalyticsSettings,
    initialState,
  );

  return (
    <section className="ad-card ad-settings">
      <h3 className="ad-card-title">Analytics settings</h3>
      <p className="ad-muted ad-settings-desc">
        Cookieless, with no IP stored: visits are counted with an anonymous
        daily hash and kept for 14 months.
      </p>

      <form action={formAction}>
        <label className="ad-switch">
          <input type="checkbox" name="enabled" defaultChecked={enabled} />
          <span className="ad-switch-track" aria-hidden="true">
            <span className="ad-switch-thumb" />
          </span>
          <span className="ad-switch-copy">
            <b>Count visits</b>
            <span>Record page views and interactions on the public site.</span>
          </span>
        </label>

        <label className="ad-switch">
          <input type="checkbox" name="honor_dnt" defaultChecked={honorDnt} />
          <span className="ad-switch-track" aria-hidden="true">
            <span className="ad-switch-thumb" />
          </span>
          <span className="ad-switch-copy">
            <b>Honour Do Not Track / GPC</b>
            <span>Skip recording when a browser sends a privacy signal.</span>
          </span>
        </label>

        <div className="ad-settings-actions">
          <button type="submit" className="ad-btn" disabled={pending}>
            {pending ? "Saving…" : "Save settings"}
          </button>
          {state.success && (
            <span className="ad-ok" role="status">
              Saved.
            </span>
          )}
          {state.error && (
            <span className="ad-err" role="alert">
              {state.error}
            </span>
          )}
        </div>
      </form>

      <DeviceOptOut />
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
    <div className="ad-device">
      <div>
        <p className="ad-device-title">This device</p>
        <p className="ad-muted">
          {ignored
            ? "Visits from this device are not counted."
            : "Visits from this device are counted."}
        </p>
      </div>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={ignored}
        className={`ad-btn ad-btn-ghost${ignored ? " is-on" : ""}`}
      >
        {ignored
          ? "Count my visits again"
          : "Don't count my visits on this device"}
      </button>
    </div>
  );
}
