"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import { updateSiteSettings } from "@/lib/supabase/settings";
import { isHexColor } from "@/lib/content/validation";
import { parseVideoUrl } from "@/lib/videos/providers";

interface ActionResult {
  success: boolean;
  error?: string;
}

export async function saveSettings(
  id: string,
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Authentication required.",
    };
  }

  const name = (formData.get("name") as string)?.trim() ?? "";
  const title = (formData.get("title") as string)?.trim() ?? "";
  const bio = (formData.get("bio") as string)?.trim() ?? "";
  const profile_image_url = (formData.get("profile_image_url") as string)?.trim() || null;
  const public_email = (formData.get("public_email") as string)?.trim() ?? "";
  const contact_url = (formData.get("contact_url") as string)?.trim() || "/contact";
  const booking_url = (formData.get("booking_url") as string)?.trim() || null;
  const link_linkedin = (formData.get("link_linkedin") as string)?.trim() || null;
  const link_github = (formData.get("link_github") as string)?.trim() || null;
  const link_upwork = (formData.get("link_upwork") as string)?.trim() || null;
  const link_fiverr = (formData.get("link_fiverr") as string)?.trim() || null;
  const link_youtube = (formData.get("link_youtube") as string)?.trim() || null;
  const link_twitter = (formData.get("link_twitter") as string)?.trim() || null;
  const link_whatsapp = (formData.get("link_whatsapp") as string)?.trim() || null;
  const hero_testimonial_id = (formData.get("hero_testimonial_id") as string)?.trim() || null;
  const hero_video_url = (formData.get("hero_video_url") as string)?.trim() || null;
  const site_title = (formData.get("site_title") as string)?.trim() ?? "";
  const site_description = (formData.get("site_description") as string)?.trim() ?? "";
  const theme_color = (formData.get("theme_color") as string)?.trim() ?? "";

  // Validation
  if (!name) return { success: false, error: "Name is required." };
  if (!title) return { success: false, error: "Professional title is required." };
  if (name.length > 100) return { success: false, error: "Name must be under 100 characters." };
  if (public_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(public_email)) {
    return { success: false, error: "Invalid email format." };
  }
  if (!isHexColor(theme_color)) {
    return {
      success: false,
      error:
        "Invalid theme colour. Use a six-digit hex value like #06100c.",
    };
  }

  // Validate URLs
  const urls = [profile_image_url, booking_url, link_linkedin, link_github, link_upwork, link_fiverr, link_youtube, link_twitter, link_whatsapp];
  for (const url of urls) {
    if (url && !url.startsWith("http://") && !url.startsWith("https://")) {
      return { success: false, error: `Invalid URL: ${url}. Must start with http:// or https://` };
    }
  }

  // Hero video URL must be a recognizable YouTube or Loom link.
  if (hero_video_url && !parseVideoUrl(hero_video_url)) {
    return {
      success: false,
      error: "Invalid hero video URL. Paste a YouTube or Loom share/embed link.",
    };
  }

  try {
    await updateSiteSettings(id, {
      name,
      title,
      bio,
      profile_image_url,
      public_email,
      contact_url,
      booking_url,
      link_linkedin,
      link_github,
      link_upwork,
      link_fiverr,
      link_youtube,
      link_twitter,
      link_whatsapp,
      hero_testimonial_id,
      hero_video_url,
      site_title,
      site_description,
      theme_color,
    });
  } catch (e) {
    console.error("[Admin] Save settings error:", e);
    const detail =
      e instanceof Error
        ? e.message
        : typeof e === "object" && e !== null && "message" in e
          ? String((e as { message: unknown }).message)
          : typeof e === "string"
            ? e
            : "Unknown error";
    return {
      success: false,
      error: `Failed to save settings: ${detail}`,
    };
  }

  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/contact");
  revalidatePath("/admin/settings");
  // Theme colour and viewport meta live in the root layout + manifest.
  revalidatePath("/", "layout");
  revalidatePath("/manifest.webmanifest");
  return { success: true };
}
