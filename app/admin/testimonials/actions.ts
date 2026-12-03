"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

/* ─── Types ───────────────────────────────────────────── */

interface TestimonialFormData {
  quote: string;
  highlight_text: string;
  client_name: string;
  client_role: string;
  company: string;
  avatar_url: string;
  project_id: string;
  published: boolean;
  sort_order: number;
  source_label: string;
  home_excerpt: string;
  home_featured: boolean;
  show_on_home: boolean;
  home_sort: number;
  avatar_initials: string;
  rating: number;
}

interface ActionResult {
  success: boolean;
  error?: string;
}

/* ─── Helpers ─────────────────────────────────────────── */

function text(formData: FormData, key: string): string {
  return (formData.get(key) as string | null)?.trim() ?? "";
}

function parseFormData(formData: FormData): TestimonialFormData {
  const rating = parseInt(text(formData, "rating"), 10);

  return {
    quote: text(formData, "quote"),
    highlight_text: text(formData, "highlight_text"),
    client_name: text(formData, "client_name"),
    client_role: text(formData, "client_role"),
    company: text(formData, "company"),
    avatar_url: text(formData, "avatar_url"),
    project_id: text(formData, "project_id"),
    published: formData.get("published") === "on",
    sort_order: parseInt(text(formData, "sort_order"), 10) || 0,
    source_label: text(formData, "source_label"),
    home_excerpt: text(formData, "home_excerpt"),
    home_featured: formData.get("home_featured") === "on",
    show_on_home: formData.get("show_on_home") === "on",
    home_sort: parseInt(text(formData, "home_sort"), 10) || 0,
    avatar_initials: text(formData, "avatar_initials"),
    rating: Number.isFinite(rating) ? Math.min(5, Math.max(1, rating)) : 5,
  };
}

function validate(data: TestimonialFormData): string | null {
  if (!data.quote) return "Quote is required.";
  if (data.quote.length > 2000) return "Quote must be under 2000 characters.";
  if (!data.client_name) return "Client name is required.";
  if (data.client_name.length > 100)
    return "Client name must be under 100 characters.";
  if (data.highlight_text.length > 200)
    return "Highlight text must be under 200 characters.";
  if (data.source_label.length > 160)
    return "Source label must be under 160 characters.";
  if (data.home_excerpt.length > 1000)
    return "Landing excerpt must be under 1000 characters.";
  if (data.avatar_initials.length > 3)
    return "Initials must be at most 3 characters.";
  return null;
}

function toDbRecord(data: TestimonialFormData) {
  return {
    quote: data.quote,
    highlight_text: data.highlight_text || null,
    client_name: data.client_name,
    client_role: data.client_role,
    company: data.company,
    avatar_url: data.avatar_url || null,
    project_id: data.project_id || null,
    published: data.published,
    sort_order: data.sort_order,
    source_label: data.source_label || null,
    home_excerpt: data.home_excerpt || null,
    home_featured: data.home_featured,
    show_on_home: data.show_on_home,
    home_sort: data.home_sort,
    avatar_initials: data.avatar_initials || null,
    rating: data.rating,
  };
}

function revalidatePages() {
  revalidatePath("/");
  revalidatePath("/admin/testimonials");
}

/** Returns an error result when the caller is not an authorised admin. */
async function authorize(): Promise<ActionResult | null> {
  try {
    await requireAuth();
    return null;
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Authentication required.",
    };
  }
}

/* ─── Actions ─────────────────────────────────────────── */

export async function createTestimonial(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const denied = await authorize();
  if (denied) return denied;

  const data = parseFormData(formData);

  const error = validate(data);
  if (error) return { success: false, error };

  const supabase = await createClient();
  const { error: insertError } = await supabase
    .from("testimonials")
    .insert(toDbRecord(data));

  if (insertError) {
    console.error("[Admin] Create testimonial error:", insertError.message);
    return { success: false, error: "Failed to create testimonial." };
  }

  revalidatePages();
  redirect("/admin/testimonials");
}

export async function updateTestimonial(
  id: string,
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const denied = await authorize();
  if (denied) return denied;

  const data = parseFormData(formData);

  const error = validate(data);
  if (error) return { success: false, error };

  const supabase = await createClient();
  const { error: updateError } = await supabase
    .from("testimonials")
    .update(toDbRecord(data))
    .eq("id", id);

  if (updateError) {
    console.error("[Admin] Update testimonial error:", updateError.message);
    return { success: false, error: "Failed to update testimonial." };
  }

  revalidatePages();
  return { success: true };
}

export async function publishTestimonial(id: string): Promise<ActionResult> {
  const denied = await authorize();
  if (denied) return denied;

  const supabase = await createClient();
  const { error } = await supabase
    .from("testimonials")
    .update({ published: true })
    .eq("id", id);

  if (error) return { success: false, error: "Failed to publish." };
  revalidatePages();
  return { success: true };
}

export async function unpublishTestimonial(id: string): Promise<ActionResult> {
  const denied = await authorize();
  if (denied) return denied;

  const supabase = await createClient();
  const { error } = await supabase
    .from("testimonials")
    .update({ published: false })
    .eq("id", id);

  if (error) return { success: false, error: "Failed to unpublish." };
  revalidatePages();
  return { success: true };
}

export async function deleteTestimonial(id: string): Promise<ActionResult> {
  const denied = await authorize();
  if (denied) return denied;

  const supabase = await createClient();
  const { error } = await supabase
    .from("testimonials")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("[Admin] Delete testimonial error:", error.message);
    return { success: false, error: "Failed to delete testimonial." };
  }

  revalidatePages();
  return { success: true };
}
