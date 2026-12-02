/**
 * Site settings data access layer.
 *
 * Single-row table — always fetches the first (only) row.
 * Public reads are cached; admin updates trigger revalidation.
 */

import { cache } from "react";
import { createClient } from "./server";
import { createPublicClient } from "./public";
import { DEFAULT_THEME_COLOR } from "@/lib/content/defaults";
import { isHexColor } from "@/lib/content/validation";

export interface SiteSettings {
  id: string;
  name: string;
  title: string;
  bio: string;
  profile_image_url: string | null;
  public_email: string;
  contact_url: string;
  booking_url: string | null;
  link_linkedin: string | null;
  link_github: string | null;
  link_upwork: string | null;
  link_fiverr: string | null;
  link_youtube: string | null;
  link_twitter: string | null;
  link_whatsapp: string | null;
  /** Testimonial shown in the homepage Hero proof card (null = most recent published). */
  hero_testimonial_id: string | null;
  /** Homepage Hero video (YouTube/Loom share or embed URL). Null = default. */
  hero_video_url: string | null;
  site_title: string;
  site_description: string;
  /** PWA / browser chrome colour (six-digit hex, e.g. "#06100c"). */
  theme_color: string | null;
  updated_at: string;
}

/** Default fallback if Supabase is not configured or table doesn't exist */
const DEFAULTS: SiteSettings = {
  id: "",
  name: "Md Abdullah",
  title: "Automation & Integration Engineer",
  bio: "",
  profile_image_url: null,
  public_email: "",
  contact_url: "/contact",
  booking_url: null,
  link_linkedin: null,
  link_github: null,
  link_upwork: null,
  link_fiverr: null,
  link_youtube: null,
  link_twitter: null,
  link_whatsapp: null,
  hero_testimonial_id: null,
  hero_video_url: null,
  site_title: "Md Abdullah | Automation & Integration Engineer",
  site_description:
    "I help businesses connect their tools, automate repetitive work, and remove manual handoffs.",
  theme_color: DEFAULT_THEME_COLOR,
  updated_at: "",
};

/**
 * Get site settings (public).
 * Returns defaults gracefully if table doesn't exist or is empty.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .limit(1)
      .single();

    if (error || !data) return DEFAULTS;
    return data as SiteSettings;
  } catch {
    return DEFAULTS;
  }
}

/**
 * PWA / browser chrome colour from `site_settings`, read with the cookie-free
 * public client so `manifest.ts` and the marketing viewport stay static.
 * Falls back to the typed default when the row is missing or the value is not
 * a valid six-digit hex colour.
 */
export const getThemeColor = cache(async (): Promise<string> => {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("theme_color")
      .limit(1)
      .maybeSingle();

    if (error || !data) return DEFAULT_THEME_COLOR;
    const value = (data as { theme_color: string | null }).theme_color?.trim();
    return value && isHexColor(value) ? value : DEFAULT_THEME_COLOR;
  } catch {
    return DEFAULT_THEME_COLOR;
  }
});

/**
 * Update site settings (admin only).
 */
export async function updateSiteSettings(
  id: string,
  updates: Partial<Omit<SiteSettings, "id" | "updated_at">>
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("site_settings")
    .update(updates)
    .eq("id", id);

  if (error) throw error;
}
