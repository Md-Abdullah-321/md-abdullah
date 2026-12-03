"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/supabase/auth";
import {
  createServicePage as createServicePageRecord,
  deleteServicePage as deleteServicePageRecord,
  setServicePagePublished,
  updateServicePage as updateServicePageRecord,
  type ServicePageInput,
  type ServiceItem,
} from "@/lib/supabase/service-pages";

export interface ActionResult {
  success: boolean;
  error?: string;
}

const SLUG_PATTERN = /^[a-z0-9-]+$/;

function field(formData: FormData, key: string) {
  return (formData.get(key) as string | null)?.trim() ?? "";
}

function optional(value: string) {
  return value === "" ? null : value;
}

/** One item per line; blank lines dropped. */
function linesToArray(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseItems(
  formData: FormData,
  iconKey: string,
  titleKey: string,
  descKey?: string,
): { items: ServiceItem[]; titles: string[] } {
  const icons = formData.getAll(iconKey).map((value) => String(value).trim());
  const titles = formData.getAll(titleKey).map((value) => String(value).trim());
  const descriptions = descKey
    ? formData.getAll(descKey).map((value) => String(value).trim())
    : [];
  const items = titles
    .map((title, index) => ({
      icon: icons[index] ?? "",
      title,
      description: descriptions[index] ?? "",
    }))
    .filter((item) => item.title);
  return { items, titles: items.map((item) => item.title) };
}

function revalidate() {
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
}

async function guard(): Promise<string | null> {
  try {
    await requireAuth();
    return null;
  } catch {
    return "Authentication required.";
  }
}

function parseInput(formData: FormData): {
  values?: ServicePageInput;
  error?: string;
} {
  const slug = field(formData, "slug");
  const nav_label = field(formData, "nav_label");
  const headline = field(formData, "headline");

  if (!slug) return { error: "Slug is required." };
  if (!SLUG_PATTERN.test(slug)) {
    return {
      error: "Slug may only contain lowercase letters, numbers and dashes.",
    };
  }
  if (!nav_label) return { error: "Navigation label is required." };
  if (!headline) return { error: "Headline is required." };

  const processTitles = formData.getAll("process_title").map((v) => String(v).trim());
  const processBodies = formData.getAll("process_body").map((v) => String(v).trim());
  const process = processTitles
    .map((title, index) => ({ title, body: processBodies[index] ?? "" }))
    .filter((step) => step.title);

  const faqQuestions = formData.getAll("faq_q").map((v) => String(v).trim());
  const faqAnswers = formData.getAll("faq_a").map((v) => String(v).trim());
  const faqs = faqQuestions
    .map((q, index) => ({ q, a: faqAnswers[index] ?? "" }))
    .filter((faq) => faq.q);

  const who = parseItems(formData, "who_icon", "who_title");
  const deliverables = parseItems(
    formData,
    "deliverable_icon",
    "deliverable_title",
    "deliverable_description",
  );

  return {
    values: {
      slug,
      published: formData.get("published") === "on",
      sort_order: Number.parseInt(field(formData, "sort_order"), 10) || 0,
      nav_label,
      card_summary: optional(field(formData, "card_summary")),
      eyebrow: optional(field(formData, "eyebrow")),
      headline,
      intro: optional(field(formData, "intro")),
      starting_at_price: optional(field(formData, "starting_at_price")),
      price_note: optional(field(formData, "price_note")),
      hero_visual: field(formData, "hero_visual") || "crm",
      who_for: who.titles,
      deliverables: deliverables.titles,
      who_for_items: who.items,
      deliverable_items: deliverables.items,
      process,
      faqs,
      tools: linesToArray(field(formData, "tools")),
      related_case_slugs: linesToArray(field(formData, "related_case_slugs")),
      cta_heading: optional(field(formData, "cta_heading")),
      cta_body: optional(field(formData, "cta_body")),
      cta_label: field(formData, "cta_label") || "Book a free call",
      seo_title: optional(field(formData, "seo_title")),
      seo_description: optional(field(formData, "seo_description")),
      og_image_url: optional(field(formData, "og_image_url")),
    },
  };
}

export async function createServicePage(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  const { values, error } = parseInput(formData);
  if (error || !values) return { success: false, error };

  let id: string;
  try {
    id = await createServicePageRecord(values);
  } catch (e) {
    console.error("[Admin] Create service page error:", e);
    return {
      success: false,
      error: "Failed to create the page. Is the slug already in use?",
    };
  }

  revalidate();
  redirect(`/admin/service-pages/${id}`);
}

export async function updateServicePage(
  id: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  const { values, error } = parseInput(formData);
  if (error || !values) return { success: false, error };

  try {
    await updateServicePageRecord(id, values);
  } catch (e) {
    console.error("[Admin] Update service page error:", e);
    return {
      success: false,
      error: "Failed to save the page. Is the slug already in use?",
    };
  }

  revalidate();
  return { success: true };
}

export async function setPublished(
  id: string,
  published: boolean,
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  try {
    await setServicePagePublished(id, published);
  } catch (e) {
    console.error("[Admin] Toggle service page published error:", e);
    return { success: false, error: "Failed to update the page." };
  }

  revalidate();
  return { success: true };
}

export async function deleteServicePage(id: string): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  try {
    await deleteServicePageRecord(id);
  } catch (e) {
    console.error("[Admin] Delete service page error:", e);
    return { success: false, error: "Failed to delete the page." };
  }

  revalidate();
  redirect("/admin/service-pages");
}
