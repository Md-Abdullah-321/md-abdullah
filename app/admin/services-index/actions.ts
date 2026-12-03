"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import { updateServicesIndex } from "@/lib/supabase/service-pages";

export interface ActionResult {
  success: boolean;
  error?: string;
}

function field(formData: FormData, key: string) {
  return (formData.get(key) as string | null)?.trim() ?? "";
}

function optional(value: string) {
  return value === "" ? null : value;
}

export async function saveServicesIndex(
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

  try {
    await updateServicesIndex(id, {
      eyebrow: optional(field(formData, "eyebrow")),
      headline,
      intro: optional(field(formData, "intro")),
      cta_heading: optional(field(formData, "cta_heading")),
      cta_body: optional(field(formData, "cta_body")),
      cta_label: field(formData, "cta_label") || "Book a free call",
      seo_title: optional(field(formData, "seo_title")),
      seo_description: optional(field(formData, "seo_description")),
      og_image_url: optional(field(formData, "og_image_url")),
    });
  } catch (e) {
    console.error("[Admin] Save services index error:", e);
    return { success: false, error: "Failed to save the index page." };
  }

  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  return { success: true };
}
