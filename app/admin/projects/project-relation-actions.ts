"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isValidOptionalImage } from "@/lib/content/validation";
import { linesToPairs } from "@/components/admin/table-editor/field-defs";

interface Result {
  success: boolean;
  error?: string;
}

const HOME_SLOTS = ["featured", "more"] as const;

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function optional(formData: FormData, key: string): string | null {
  const value = text(formData, key);
  return value === "" ? null : value;
}

function parse(formData: FormData) {
  const title = text(formData, "title");
  const homeSlotRaw = text(formData, "home_slot");

  return {
    title,
    slug: text(formData, "slug") || slugify(title),
    category: text(formData, "category"),
    website_url: optional(formData, "website_url"),
    website_label: optional(formData, "website_label"),
    short_description: text(formData, "short_description"),
    problem: text(formData, "problem"),
    solution: text(formData, "solution"),
    outcome: text(formData, "outcome"),
    context: text(formData, "context"),
    workflow: text(formData, "workflow"),
    architecture: text(formData, "architecture"),
    before_state: text(formData, "before_state"),
    after_state: text(formData, "after_state"),
    technologies: String(formData.get("technologies") ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    video_id: optional(formData, "video_id"),
    testimonial_id: optional(formData, "testimonial_id"),
    featured: formData.get("featured") === "on",
    published: formData.get("published") === "on",
    sort_order: Number(formData.get("sort_order") ?? 0) || 0,
    card_image_url: optional(formData, "card_image_url"),
    card_image_alt: optional(formData, "card_image_alt"),
    card_category: optional(formData, "card_category"),
    card_title: optional(formData, "card_title"),
    card_goal: optional(formData, "card_goal"),
    card_built: optional(formData, "card_built"),
    card_result: optional(formData, "card_result"),
    card_metrics: linesToPairs(String(formData.get("card_metrics") ?? "")),
    card_summary: optional(formData, "card_summary"),
    home_slot: HOME_SLOTS.includes(homeSlotRaw as (typeof HOME_SLOTS)[number])
      ? homeSlotRaw
      : null,
    home_sort: Number(formData.get("home_sort") ?? 0) || 0,
  };
}

function validate(data: ReturnType<typeof parse>) {
  if (!data.title) return "Title is required.";
  if (!/^[a-z0-9-]+$/.test(data.slug)) {
    return "Slug must contain only lowercase letters, numbers, and dashes.";
  }
  if (data.website_url && !/^https?:\/\/[^\s]+$/i.test(data.website_url)) {
    return "Website URL must start with http:// or https://.";
  }
  if (!isValidOptionalImage(data.card_image_url)) {
    return "Landing card image must be an /images/... path or an https:// URL.";
  }
  return null;
}

function revalidate(slug?: string) {
  revalidatePath("/");
  revalidatePath("/work");
  revalidatePath("/admin/projects");
  if (slug) revalidatePath(`/work/${slug}`);
}

export async function createProjectWithRelations(
  _prev: Result,
  formData: FormData,
): Promise<Result> {
  const data = parse(formData);
  const validationError = validate(data);
  if (validationError) return { success: false, error: validationError };

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("projects")
    .select("id")
    .eq("slug", data.slug)
    .maybeSingle();

  if (existing) {
    return { success: false, error: "A project with this slug already exists." };
  }

  const { error } = await supabase.from("projects").insert(data);
  if (error) return { success: false, error: "Failed to create project." };

  revalidate(data.slug);
  redirect("/admin/projects");
}

export async function updateProjectWithRelations(
  id: string,
  _prev: Result,
  formData: FormData,
): Promise<Result> {
  const data = parse(formData);
  const validationError = validate(data);
  if (validationError) return { success: false, error: validationError };

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("projects")
    .select("id")
    .eq("slug", data.slug)
    .neq("id", id)
    .maybeSingle();

  if (existing) {
    return { success: false, error: "A project with this slug already exists." };
  }

  const { error } = await supabase.from("projects").update(data).eq("id", id);
  if (error) return { success: false, error: "Failed to save project." };

  revalidate(data.slug);
  return { success: true };
}
