"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import {
  getProofBarTestimonialOptions,
  setProofBarTestimonials,
  updateProofBar,
} from "@/lib/supabase/proof-bar-content";
import { isValidOptionalHref } from "@/lib/content/validation";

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

export async function saveProofBar(
  id: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const upwork_url = field(formData, "upwork_url");
  if (!isValidOptionalHref(upwork_url)) {
    return {
      success: false,
      error: `Invalid Upwork link: ${upwork_url}. Use an https:// URL.`,
    };
  }

  const limit = parseInt(field(formData, "testimonials_limit"), 10);
  if (Number.isNaN(limit) || limit < 0 || limit > 6) {
    return {
      success: false,
      error: "Testimonials shown must be between 0 and 6.",
    };
  }

  try {
    await updateProofBar(id, {
      enabled: formData.get("enabled") === "on",
      aria_label: field(formData, "aria_label") || "Track record",
      upwork_badge: optional(field(formData, "upwork_badge")),
      upwork_job_success: optional(field(formData, "upwork_job_success")),
      upwork_rating: optional(field(formData, "upwork_rating")),
      upwork_reviews: optional(field(formData, "upwork_reviews")),
      upwork_url: optional(upwork_url),
      upwork_link_label:
        field(formData, "upwork_link_label") || "See my Upwork profile",
      projects_completed: optional(field(formData, "projects_completed")),
      projects_label: field(formData, "projects_label") || "projects completed",
      years_experience: optional(field(formData, "years_experience")),
      years_label:
        field(formData, "years_label") || "years building on GoHighLevel",
      hours_worked: optional(field(formData, "hours_worked")),
      hours_label: field(formData, "hours_label") || "hours worked on Upwork",
      job_success_label: field(formData, "job_success_label") || "Job Success",
      reviews_label: field(formData, "reviews_label") || "from {n} reviews",
      reviews_heading: field(formData, "reviews_heading") || "Client reviews",
      show_testimonials: formData.get("show_testimonials") === "on",
      testimonials_limit: limit,
    });

    const options = await getProofBarTestimonialOptions();
    const selected = formData
      .getAll("show_in_proof_bar")
      .map((value) => String(value));
    await setProofBarTestimonials(
      options.map((option) => option.id),
      selected,
    );
  } catch (e) {
    console.error("[Admin] Save proof bar error:", e);
    return { success: false, error: "Failed to save the proof bar." };
  }

  revalidate();
  return { success: true };
}
