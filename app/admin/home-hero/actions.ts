"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import {
  updateHomeHero,
  createHomeStat as createHomeStatRecord,
  updateHomeStat as updateHomeStatRecord,
  deleteHomeStat as deleteHomeStatRecord,
} from "@/lib/supabase/site-content";
import {
  isValidOptionalHref,
  isValidOptionalImage,
} from "@/lib/content/validation";
import { DEFAULT_STATS_ARIA_LABEL } from "@/lib/content/defaults";

export interface ActionResult {
  success: boolean;
  error?: string;
}

function field(fd: FormData, key: string) {
  return (fd.get(key) as string | null)?.trim() ?? "";
}

function optional(value: string) {
  return value === "" ? null : value;
}

function revalidate() {
  revalidatePath("/", "layout");
}

/* ─── Home hero ───────────────────────────────────────── */

export async function saveHomeHero(
  id: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const headline = field(formData, "headline");
  if (!headline) return { success: false, error: "Headline is required." };

  const primary_cta_href = field(formData, "primary_cta_href");
  const secondary_cta_href = field(formData, "secondary_cta_href");
  const video_note_link_href = field(formData, "video_note_link_href");
  const video_embed_url = field(formData, "video_embed_url");
  const avatar_url = field(formData, "avatar_url");
  const video_poster_url = field(formData, "video_poster_url");

  for (const href of [
    primary_cta_href,
    secondary_cta_href,
    video_note_link_href,
    video_embed_url,
  ]) {
    if (!isValidOptionalHref(href)) {
      return {
        success: false,
        error: `Invalid link: ${href}. Use /, #, mailto:, tel:, http:// or https://.`,
      };
    }
  }

  for (const image of [avatar_url, video_poster_url]) {
    if (!isValidOptionalImage(image)) {
      return {
        success: false,
        error: `Invalid image: ${image}. Use an /images/... path or an https URL.`,
      };
    }
  }

  try {
    await updateHomeHero(id, {
      pill_text: optional(field(formData, "pill_text")),
      headline,
      subheading: optional(field(formData, "subheading")),
      primary_cta_label: optional(field(formData, "primary_cta_label")),
      primary_cta_href: optional(primary_cta_href),
      primary_cta_new_tab: formData.get("primary_cta_new_tab") === "on",
      secondary_cta_label: optional(field(formData, "secondary_cta_label")),
      secondary_cta_href: optional(secondary_cta_href),
      secondary_cta_new_tab: formData.get("secondary_cta_new_tab") === "on",
      avatar_url: optional(avatar_url),
      avatar_alt: optional(field(formData, "avatar_alt")),
      proof_line_1: optional(field(formData, "proof_line_1")),
      proof_line_2: optional(field(formData, "proof_line_2")),
      audience_note: optional(field(formData, "audience_note")),
      video_eyebrow: optional(field(formData, "video_eyebrow")),
      video_title: optional(field(formData, "video_title")),
      video_caption: optional(field(formData, "video_caption")),
      video_poster_url: optional(video_poster_url),
      video_embed_url: optional(video_embed_url),
      video_iframe_title: optional(field(formData, "video_iframe_title")),
      video_play_label: optional(field(formData, "video_play_label")),
      video_note_text: optional(field(formData, "video_note_text")),
      video_note_link_label: optional(field(formData, "video_note_link_label")),
      video_note_link_href: optional(video_note_link_href),
      stats_aria_label:
        field(formData, "stats_aria_label") || DEFAULT_STATS_ARIA_LABEL,
      trust_testimonial_id: optional(field(formData, "trust_testimonial_id")),
      trust_quote: optional(field(formData, "trust_quote")),
      trust_attribution: optional(field(formData, "trust_attribution")),
    });
  } catch (e) {
    console.error("[Admin] Save home hero error:", e);
    return { success: false, error: "Failed to save home hero." };
  }

  revalidate();
  return { success: true };
}

/* ─── Home stats ──────────────────────────────────────── */

interface HomeStatValues {
  value: string;
  label: string;
  sort_order: number;
  published: boolean;
}

function parseHomeStat(formData: FormData): HomeStatValues {
  return {
    value: field(formData, "value"),
    label: field(formData, "label"),
    sort_order: parseInt(field(formData, "sort_order"), 10) || 0,
    published: formData.get("published") === "on",
  };
}

function validateHomeStat(values: HomeStatValues): string | null {
  if (!values.value) return "Value is required.";
  if (!values.label) return "Label is required.";
  return null;
}

export async function createHomeStat(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const values = parseHomeStat(formData);
  const error = validateHomeStat(values);
  if (error) return { success: false, error };

  try {
    await createHomeStatRecord(values);
  } catch (e) {
    console.error("[Admin] Create home stat error:", e);
    return { success: false, error: "Failed to create stat." };
  }

  revalidate();
  return { success: true };
}

export async function updateHomeStat(
  id: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const values = parseHomeStat(formData);
  const error = validateHomeStat(values);
  if (error) return { success: false, error };

  try {
    await updateHomeStatRecord(id, values);
  } catch (e) {
    console.error("[Admin] Update home stat error:", e);
    return { success: false, error: "Failed to update stat." };
  }

  revalidate();
  return { success: true };
}

export async function deleteHomeStat(id: string): Promise<void> {
  await requireAuth();
  await deleteHomeStatRecord(id);
  revalidate();
}
