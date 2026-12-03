"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import {
  MAX_BOOKING_EMBED_HEIGHT,
  MIN_BOOKING_EMBED_HEIGHT,
  isValidBookingUrl,
  updateAvailabilitySettings,
  updateBookingSettings,
  type BookingSettings,
} from "@/lib/booking";
import {
  isValidTimeZone,
  type AvailabilitySettings,
} from "@/lib/availability";

export interface ActionResult {
  success: boolean;
  error?: string;
}

function field(fd: FormData, key: string) {
  return (fd.get(key) as string | null)?.trim() ?? "";
}

function revalidate() {
  revalidatePath("/", "layout");
}

/* ─── Booking ─────────────────────────────────────────── */

export async function saveBooking(
  id: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const bookingUrl = field(formData, "booking_url");
  if (bookingUrl && !isValidBookingUrl(bookingUrl)) {
    return {
      success: false,
      error: "Booking URL must be a full https:// link, or left empty.",
    };
  }

  const height = parseInt(field(formData, "booking_embed_height"), 10);
  if (
    !Number.isFinite(height) ||
    height < MIN_BOOKING_EMBED_HEIGHT ||
    height > MAX_BOOKING_EMBED_HEIGHT
  ) {
    return {
      success: false,
      error: `Embed height must be between ${MIN_BOOKING_EMBED_HEIGHT} and ${MAX_BOOKING_EMBED_HEIGHT} pixels.`,
    };
  }

  const title = field(formData, "booking_embed_title");

  const values: BookingSettings = {
    booking_url: bookingUrl || null,
    booking_new_tab: formData.get("booking_new_tab") === "on",
    booking_embed_enabled: formData.get("booking_embed_enabled") === "on",
    booking_embed_height: height,
    booking_embed_title: title || "Pick a time for a free 30-minute call",
  };

  try {
    await updateBookingSettings(id, values);
  } catch (e) {
    console.error("[Admin] Save booking error:", e);
    return { success: false, error: "Failed to save booking settings." };
  }

  revalidate();
  return { success: true };
}

/* ─── Availability ────────────────────────────────────── */

function parseWeekdays(formData: FormData): number[] {
  const days = new Set<number>();
  for (const day of [1, 2, 3, 4, 5, 6, 7]) {
    if (formData.get(`weekday_${day}`) === "on") days.add(day);
  }
  return [...days].sort((a, b) => a - b);
}

export async function saveAvailability(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const timezone = field(formData, "timezone");
  if (!isValidTimeZone(timezone)) {
    return {
      success: false,
      error: "Working timezone must be a valid IANA name, e.g. Asia/Dhaka.",
    };
  }

  const fallbackTimezone = field(formData, "fallback_timezone");
  if (!isValidTimeZone(fallbackTimezone)) {
    return {
      success: false,
      error: "Fallback timezone must be a valid IANA name, e.g. America/New_York.",
    };
  }

  const startTime = field(formData, "start_time");
  const endTime = field(formData, "end_time");
  if (!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(startTime)) {
    return { success: false, error: "Start time must look like 08:00." };
  }
  if (!/^(([01][0-9]|2[0-3]):[0-5][0-9]|24:00)$/.test(endTime)) {
    return { success: false, error: "End time must look like 17:00 or 24:00." };
  }
  if (endTime <= startTime) {
    return { success: false, error: "End time must be after the start time." };
  }

  const weekdays = parseWeekdays(formData);
  if (weekdays.length === 0) {
    return { success: false, error: "Pick at least one day." };
  }

  const values: AvailabilitySettings = {
    enabled: formData.get("enabled") === "on",
    timezone,
    weekdays,
    start_time: startTime,
    end_time: endTime,
    prefix: field(formData, "prefix"),
    suffix: field(formData, "suffix"),
    fallback_timezone: fallbackTimezone,
    fallback_label: field(formData, "fallback_label"),
  };

  try {
    await updateAvailabilitySettings(values);
  } catch (e) {
    console.error("[Admin] Save availability error:", e);
    return { success: false, error: "Failed to save availability." };
  }

  revalidate();
  return { success: true };
}
