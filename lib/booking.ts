/**
 * Booking + availability data access.
 *
 * Public reads use the cookie-free client with typed fallbacks so pages keep
 * rendering when the settings row or column is missing; admin reads/mutations
 * use the cookie-based client and throw so the server action can surface it.
 */

import { cache } from "react";
import { createClient } from "./supabase/server";
import { createPublicClient } from "./supabase/public";
import {
  DEFAULT_AVAILABILITY,
  type AvailabilitySettings,
} from "./availability";

export interface BookingSettings {
  /** External scheduling URL, or null when no calendar is connected. */
  booking_url: string | null;
  booking_new_tab: boolean;
  booking_embed_enabled: boolean;
  booking_embed_height: number;
  booking_embed_title: string;
}

export const DEFAULT_BOOKING: BookingSettings = {
  booking_url: null,
  booking_new_tab: true,
  booking_embed_enabled: false,
  booking_embed_height: 680,
  booking_embed_title: "Pick a time for a free 30-minute call",
};

export const MIN_BOOKING_EMBED_HEIGHT = 300;
export const MAX_BOOKING_EMBED_HEIGHT = 2000;

/** The site's own "start a conversation" anchors the CTAs normally point at. */
const CONTACT_HREFS = ["/#contact", "#contact", "/contact", "/#contact-form", "#contact-form"];

export interface ResolvedBookingHref {
  href: string;
  external: boolean;
  newTab: boolean;
}

/**
 * Swap a contact CTA for the external booking URL when one is configured.
 * Anything else (including an empty booking URL) passes through unchanged.
 */
export function resolveBookingHref(
  href: string,
  booking: Pick<BookingSettings, "booking_url" | "booking_new_tab"> | null | undefined,
): ResolvedBookingHref {
  const bookingUrl = booking?.booking_url?.trim();
  if (!bookingUrl) return { href, external: false, newTab: false };
  if (!CONTACT_HREFS.includes(href.trim())) {
    return { href, external: false, newTab: false };
  }
  return {
    href: bookingUrl,
    external: true,
    newTab: booking?.booking_new_tab ?? true,
  };
}

/** True for an absolute https URL — the only shape accepted for booking. */
export function isValidBookingUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

function toBookingSettings(row: Record<string, unknown>): BookingSettings {
  const height = Number(row.booking_embed_height);
  const url = typeof row.booking_url === "string" ? row.booking_url.trim() : "";
  return {
    booking_url: url && isValidBookingUrl(url) ? url : null,
    booking_new_tab: row.booking_new_tab !== false,
    booking_embed_enabled: row.booking_embed_enabled === true,
    booking_embed_height:
      Number.isFinite(height) && height >= MIN_BOOKING_EMBED_HEIGHT
        ? Math.min(height, MAX_BOOKING_EMBED_HEIGHT)
        : DEFAULT_BOOKING.booking_embed_height,
    booking_embed_title:
      (typeof row.booking_embed_title === "string" &&
        row.booking_embed_title.trim()) ||
      DEFAULT_BOOKING.booking_embed_title,
  };
}

export const getBookingSettings = cache(
  async (): Promise<BookingSettings> => {
    try {
      const { data, error } = await createPublicClient()
        .from("site_settings")
        .select(
          "booking_url, booking_new_tab, booking_embed_enabled, booking_embed_height, booking_embed_title",
        )
        .limit(1)
        .maybeSingle();

      if (error || !data) return DEFAULT_BOOKING;
      return toBookingSettings(data as Record<string, unknown>);
    } catch {
      return DEFAULT_BOOKING;
    }
  },
);

function toAvailability(row: Record<string, unknown> | null): AvailabilitySettings {
  if (!row) return DEFAULT_AVAILABILITY;
  const text = (value: unknown, fallback: string) =>
    typeof value === "string" && value.trim() ? value.trim() : fallback;
  const weekdays = Array.isArray(row.weekdays)
    ? row.weekdays
        .map((day) => Number(day))
        .filter((day) => Number.isInteger(day) && day >= 1 && day <= 7)
    : DEFAULT_AVAILABILITY.weekdays;

  return {
    enabled: row.enabled !== false,
    timezone: text(row.timezone, DEFAULT_AVAILABILITY.timezone),
    weekdays: weekdays.length > 0 ? weekdays : DEFAULT_AVAILABILITY.weekdays,
    start_time: text(row.start_time, DEFAULT_AVAILABILITY.start_time),
    end_time: text(row.end_time, DEFAULT_AVAILABILITY.end_time),
    prefix: typeof row.prefix === "string" ? row.prefix : DEFAULT_AVAILABILITY.prefix,
    suffix: typeof row.suffix === "string" ? row.suffix : DEFAULT_AVAILABILITY.suffix,
    fallback_timezone: text(
      row.fallback_timezone,
      DEFAULT_AVAILABILITY.fallback_timezone,
    ),
    fallback_label: text(row.fallback_label, DEFAULT_AVAILABILITY.fallback_label),
  };
}

const AVAILABILITY_COLUMNS =
  "enabled, timezone, weekdays, start_time, end_time, prefix, suffix, fallback_timezone, fallback_label";

export const getAvailabilitySettings = cache(
  async (): Promise<AvailabilitySettings> => {
    try {
      const { data, error } = await createPublicClient()
        .from("availability_settings")
        .select(AVAILABILITY_COLUMNS)
        .eq("id", 1)
        .maybeSingle();

      if (error || !data) return DEFAULT_AVAILABILITY;
      return toAvailability(data as Record<string, unknown>);
    } catch {
      return DEFAULT_AVAILABILITY;
    }
  },
);

/* ─── Admin ───────────────────────────────────────────── */

export interface BookingAdminRow extends BookingSettings {
  id: string;
}

export async function getBookingAdmin(): Promise<BookingAdminRow> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select(
      "id, booking_url, booking_new_tab, booking_embed_enabled, booking_embed_height, booking_embed_title",
    )
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("No site settings row found.");
  return { id: (data as { id: string }).id, ...toBookingSettings(data as Record<string, unknown>) };
}

export async function getAvailabilityAdmin(): Promise<AvailabilitySettings> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("availability_settings")
    .select(AVAILABILITY_COLUMNS)
    .eq("id", 1)
    .maybeSingle();

  if (error) throw error;
  return toAvailability(data as Record<string, unknown> | null);
}

export async function updateBookingSettings(
  id: string,
  values: BookingSettings,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("site_settings")
    .update(values)
    .eq("id", id);
  if (error) throw error;
}

export async function updateAvailabilitySettings(
  values: AvailabilitySettings,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("availability_settings")
    .upsert({ id: 1, ...values, updated_at: new Date().toISOString() });
  if (error) throw error;
}
