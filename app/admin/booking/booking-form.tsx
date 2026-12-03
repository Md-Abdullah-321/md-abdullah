"use client";

import { useActionState, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import {
  CheckboxField,
  TextField,
} from "@/components/admin/form-fields";
import {
  formatAvailability,
  type AvailabilitySettings,
} from "@/lib/availability";
import type { BookingAdminRow } from "@/lib/booking";
import { saveAvailability, saveBooking, type ActionResult } from "./actions";

const initialResult: ActionResult = { success: false };

export function BookingForm({ row }: { row: BookingAdminRow }) {
  const boundAction = saveBooking.bind(null, row.id);
  const [state, formAction, isPending] = useActionState(
    boundAction,
    initialResult,
  );

  return (
    <form action={formAction} className="space-y-6">
      {state.error && (
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error}
        </div>
      )}
      {state.success && (
        <div className="rounded-md bg-success/10 px-4 py-3 text-sm text-success">
          Booking settings saved.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Booking URL"
          name="booking_url"
          type="url"
          defaultValue={row.booking_url}
          placeholder="https://calendly.com/you/30min"
          hint="Full https:// link to your scheduler. Leave empty to hide booking."
        />
        <TextField
          label="Calendar iframe title"
          name="booking_embed_title"
          defaultValue={row.booking_embed_title}
          hint="Read aloud by screen readers for the embedded calendar."
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Embed height (px)"
          name="booking_embed_height"
          type="number"
          defaultValue={String(row.booking_embed_height)}
          hint="Between 300 and 2000."
        />
        <div className="space-y-3 pt-6">
          <CheckboxField
            label="Open booking links in a new tab"
            name="booking_new_tab"
            defaultChecked={row.booking_new_tab}
          />
          <CheckboxField
            label="Show the calendar inline on the contact section"
            name="booking_embed_enabled"
            defaultChecked={row.booking_embed_enabled}
          />
        </div>
      </div>

      <div className="border-t border-border pt-6">
        <Button type="submit" loading={isPending}>
          Save booking
        </Button>
      </div>
    </form>
  );
}

const WEEKDAYS: Array<{ iso: number; label: string }> = [
  { iso: 1, label: "Mon" },
  { iso: 2, label: "Tue" },
  { iso: 3, label: "Wed" },
  { iso: 4, label: "Thu" },
  { iso: 5, label: "Fri" },
  { iso: 6, label: "Sat" },
  { iso: 7, label: "Sun" },
];

function browserZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

const subscribe = () => () => {};

/** True only after hydration, so the live preview never runs during SSR. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

/** Read the live form into the settings shape used by the formatter. */
function settingsFromForm(
  data: FormData,
  fallback: AvailabilitySettings,
): AvailabilitySettings {
  const text = (key: keyof AvailabilitySettings, base: string) => {
    const value = data.get(key);
    return typeof value === "string" && value.trim() ? value.trim() : base;
  };
  const weekdays: number[] = [];
  for (const day of WEEKDAYS) {
    if (data.get(`weekday_${day.iso}`) === "on") weekdays.push(day.iso);
  }
  return {
    enabled: data.get("enabled") === "on",
    timezone: text("timezone", fallback.timezone),
    weekdays,
    start_time: text("start_time", fallback.start_time),
    end_time: text("end_time", fallback.end_time),
    prefix: text("prefix", ""),
    suffix: text("suffix", ""),
    fallback_timezone: text("fallback_timezone", fallback.fallback_timezone),
    fallback_label: text("fallback_label", fallback.fallback_label),
  };
}

function AvailabilityPreview({ settings }: { settings: AvailabilitySettings }) {
  const mounted = useHydrated();
  const [now] = useState(() => new Date());

  if (!mounted) {
    return (
      <p className="text-sm text-muted-foreground">
        The preview appears once the form is ready.
      </p>
    );
  }

  if (!settings.enabled) {
    return (
      <p className="text-sm text-muted-foreground">
        Availability is hidden on the public site.
      </p>
    );
  }

  const zone = browserZone();
  const local = formatAvailability(settings, zone, settings.suffix, now);
  const fallback = formatAvailability(
    settings,
    settings.fallback_timezone,
    settings.fallback_label,
    now,
  );

  return (
    <div className="space-y-3 text-sm">
      {local ? (
        <p>
          <span className="font-medium">Your browser ({zone}): </span>
          {local}
        </p>
      ) : (
        <p className="text-muted-foreground">
          Nothing shows for {zone}: check the days and hours.
        </p>
      )}
      {fallback && (
        <p>
          <span className="font-medium">
            Fallback ({settings.fallback_timezone}):{" "}
          </span>
          {fallback}
        </p>
      )}
    </div>
  );
}

export function AvailabilityForm({ settings }: { settings: AvailabilitySettings }) {
  const [state, formAction, isPending] = useActionState(
    saveAvailability,
    initialResult,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const [preview, setPreview] = useState(settings);

  function refreshPreview() {
    const form = formRef.current;
    if (!form) return;
    setPreview(settingsFromForm(new FormData(form), settings));
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      onChange={refreshPreview}
      className="space-y-6"
    >
      {state.error && (
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error}
        </div>
      )}
      {state.success && (
        <div className="rounded-md bg-success/10 px-4 py-3 text-sm text-success">
          Availability saved.
        </div>
      )}

      <CheckboxField
        label="Show the availability line on the site"
        name="enabled"
        defaultChecked={settings.enabled}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Working timezone"
          name="timezone"
          defaultValue={settings.timezone}
          hint="IANA name, e.g. Asia/Dhaka. Your hours are defined in this zone."
        />
        <fieldset>
          <legend className="block text-sm font-medium">Working days</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {WEEKDAYS.map((day) => (
              <label
                key={day.iso}
                className="flex min-h-11 items-center gap-2 text-sm"
              >
                <input
                  type="checkbox"
                  name={`weekday_${day.iso}`}
                  defaultChecked={settings.weekdays.includes(day.iso)}
                />
                {day.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Start time"
          name="start_time"
          defaultValue={settings.start_time}
          placeholder="08:00"
          hint="24-hour HH:MM."
        />
        <TextField
          label="End time"
          name="end_time"
          defaultValue={settings.end_time}
          placeholder="24:00"
          hint="HH:MM, or 24:00 for end of day."
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Prefix"
          name="prefix"
          defaultValue={settings.prefix}
          placeholder="Usually available"
        />
        <TextField
          label="Suffix"
          name="suffix"
          defaultValue={settings.suffix}
          placeholder="your time"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Fallback timezone"
          name="fallback_timezone"
          defaultValue={settings.fallback_timezone}
          hint="Shown before the visitor's zone is known."
        />
        <TextField
          label="Fallback label"
          name="fallback_label"
          defaultValue={settings.fallback_label}
          placeholder="US Eastern"
          hint="Shown in brackets for the fallback zone."
        />
      </div>

      <div className="rounded-lg border border-border bg-surface-muted p-4">
        <h3 className="mb-2 text-sm font-semibold">Live preview</h3>
        <AvailabilityPreview settings={preview} />
      </div>

      <div className="border-t border-border pt-6">
        <Button type="submit" loading={isPending}>
          Save availability
        </Button>
      </div>
    </form>
  );
}
