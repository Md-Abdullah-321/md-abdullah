/**
 * Service pages (/services + /services/[slug]) and the services index.
 *
 * Public getters never throw (typed fallbacks / [] on error) and are memoized
 * per request with React `cache()`. Admin reads/mutations throw so the calling
 * server action can surface a message.
 */

import { cache } from "react";
import { createClient } from "./server";
import { createPublicClient } from "./public";
import {
  itemsFromLines,
  HERO_VISUAL_DEFAULT,
  type ServiceItem,
} from "@/lib/service-page-items";

export { itemsFromLines, HERO_VISUAL_DEFAULT, type ServiceItem };

/* ─── Types ───────────────────────────────────────────── */

export interface ServiceProcessStep {
  title: string;
  body: string;
}

export interface ServiceFaq {
  q: string;
  a: string;
}

export interface ServicesIndex {
  id: string;
  eyebrow: string | null;
  headline: string;
  intro: string | null;
  cta_heading: string | null;
  cta_body: string | null;
  cta_label: string;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
  shared_faqs: ServiceFaq[];
  updated_at: string;
}

export interface ServicePage {
  id: string;
  slug: string;
  published: boolean;
  sort_order: number;
  nav_label: string;
  card_summary: string | null;
  eyebrow: string | null;
  headline: string;
  intro: string | null;
  starting_at_price: string | null;
  price_note: string | null;
  hero_visual: string;
  who_for: string[];
  deliverables: string[];
  who_for_items: ServiceItem[];
  deliverable_items: ServiceItem[];
  process: ServiceProcessStep[];
  faqs: ServiceFaq[];
  tools: string[];
  related_case_slugs: string[];
  cta_heading: string | null;
  cta_body: string | null;
  cta_label: string;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ServicePageSlug {
  slug: string;
  updatedAt: string;
}

export interface RelatedCaseStudy {
  slug: string;
  title: string;
  summary: string | null;
  image_url: string | null;
  image_alt: string | null;
  kicker: string | null;
  visual_title: string | null;
  client: string | null;
}

export interface ServicePageInput {
  slug: string;
  published: boolean;
  sort_order: number;
  nav_label: string;
  card_summary: string | null;
  eyebrow: string | null;
  headline: string;
  intro: string | null;
  starting_at_price: string | null;
  price_note: string | null;
  hero_visual: string;
  who_for: string[];
  deliverables: string[];
  who_for_items: unknown;
  deliverable_items: unknown;
  process: unknown;
  faqs: unknown;
  tools: string[];
  related_case_slugs: string[];
  cta_heading: string | null;
  cta_body: string | null;
  cta_label: string;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
}

export const DEFAULT_SERVICES_INDEX: ServicesIndex = {
  id: "1",
  eyebrow: "Services",
  headline: "What I *build* for you",
  intro: null,
  cta_heading: null,
  cta_body: null,
  cta_label: "Book a free call",
  seo_title: null,
  seo_description: null,
  og_image_url: null,
  shared_faqs: [],
  updated_at: "",
};

function textOrNull(value: string | null | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed === "" ? null : trimmed;
}

function textArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function toProcess(value: unknown): ServiceProcessStep[] {
  if (!Array.isArray(value)) return [];
  const steps: ServiceProcessStep[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const title = typeof record.title === "string" ? record.title.trim() : "";
    const body = typeof record.body === "string" ? record.body.trim() : "";
    if (title) steps.push({ title, body });
  }
  return steps;
}

function toFaqs(value: unknown): ServiceFaq[] {
  if (!Array.isArray(value)) return [];
  const faqs: ServiceFaq[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const q = typeof record.q === "string" ? record.q.trim() : "";
    const a = typeof record.a === "string" ? record.a.trim() : "";
    if (q) faqs.push({ q, a });
  }
  return faqs;
}

function toItems(value: unknown): ServiceItem[] {
  if (!Array.isArray(value)) return [];
  const items: ServiceItem[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const title = typeof record.title === "string" ? record.title.trim() : "";
    if (!title) continue;
    items.push({
      icon: typeof record.icon === "string" ? record.icon.trim() : "",
      title,
      description:
        typeof record.description === "string" ? record.description.trim() : "",
    });
  }
  return items;
}

function toServicePage(row: ServicePage): ServicePage {
  return {
    ...row,
    hero_visual: (row.hero_visual || "").trim() || HERO_VISUAL_DEFAULT,
    who_for: textArray(row.who_for),
    deliverables: textArray(row.deliverables),
    who_for_items: toItems(row.who_for_items),
    deliverable_items: toItems(row.deliverable_items),
    process: toProcess(row.process),
    faqs: toFaqs(row.faqs),
    tools: textArray(row.tools),
    related_case_slugs: textArray(row.related_case_slugs),
  };
}

/* ─── Public getters (cached, never throw) ────────────── */

export const getServicesIndex = cache(async (): Promise<ServicesIndex> => {
  try {
    const { data, error } = await createPublicClient()
      .from("services_index")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error || !data) return DEFAULT_SERVICES_INDEX;
    const row = data as ServicesIndex;
    return { ...row, shared_faqs: toFaqs(row.shared_faqs) };
  } catch {
    return DEFAULT_SERVICES_INDEX;
  }
});

export const getServicePages = cache(async (): Promise<ServicePage[]> => {
  try {
    const { data, error } = await createPublicClient()
      .from("service_pages")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true });

    if (error || !data) return [];
    return (data as ServicePage[]).map(toServicePage);
  } catch {
    return [];
  }
});

export const getServicePageBySlug = cache(
  async (slug: string): Promise<ServicePage | null> => {
    try {
      const { data, error } = await createPublicClient()
        .from("service_pages")
        .select("*")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();

      if (error || !data) return null;
      return toServicePage(data as ServicePage);
    } catch {
      return null;
    }
  },
);

export const getServicePageSlugs = cache(
  async (): Promise<ServicePageSlug[]> => {
    try {
      const { data, error } = await createPublicClient()
        .from("service_pages")
        .select("slug, updated_at")
        .eq("published", true)
        .order("sort_order", { ascending: true });

      if (error || !data) return [];
      return (data as { slug: string; updated_at: string }[]).map((row) => ({
        slug: row.slug,
        updatedAt: row.updated_at,
      }));
    } catch {
      return [];
    }
  },
);

/** Published projects matching the given slugs, for the related-work cards. */
export async function getRelatedCaseStudies(
  slugs: string[],
): Promise<RelatedCaseStudy[]> {
  const unique = Array.from(new Set(slugs.map((slug) => slug.trim()))).filter(
    Boolean,
  );
  if (unique.length === 0) return [];

  try {
    const { data, error } = await createPublicClient()
      .from("projects")
      .select(
        "slug, title, card_title, work_title, card_summary, card_image_url, card_image_alt, work_image_url, work_image_alt, work_kicker, card_category, work_visual_title, work_client",
      )
      .in("slug", unique)
      .eq("published", true);

    if (error || !data) return [];

    const rows = data as {
      slug: string;
      title: string;
      card_title: string | null;
      work_title: string | null;
      card_summary: string | null;
      card_image_url: string | null;
      card_image_alt: string | null;
      work_image_url: string | null;
      work_image_alt: string | null;
      work_kicker: string | null;
      card_category: string | null;
      work_visual_title: string | null;
      work_client: string | null;
    }[];
    const bySlug = new Map(rows.map((row) => [row.slug, row]));

    return unique.flatMap((slug) => {
      const row = bySlug.get(slug);
      if (!row) return [];
      const image_url =
        textOrNull(row.work_image_url) ?? textOrNull(row.card_image_url);
      const image_alt = image_url
        ? (textOrNull(row.work_image_alt) ??
          textOrNull(row.card_image_alt) ??
          null)
        : null;
      return [
        {
          slug: row.slug,
          title: textOrNull(row.work_title) ?? textOrNull(row.card_title) ?? row.title,
          summary: textOrNull(row.card_summary),
          image_url,
          image_alt,
          kicker: textOrNull(row.work_kicker) ?? textOrNull(row.card_category),
          visual_title: textOrNull(row.work_visual_title),
          client: textOrNull(row.work_client),
        },
      ];
    });
  } catch {
    return [];
  }
}

/* ─── Admin reads (all rows, throw) ───────────────────── */

export async function getServicePagesAdmin(): Promise<ServicePage[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("service_pages")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return (data as ServicePage[]).map(toServicePage);
}

export async function getServicePageAdmin(
  id: string,
): Promise<ServicePage | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("service_pages")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data ? toServicePage(data as ServicePage) : null;
}

export async function getServicesIndexAdmin(): Promise<ServicesIndex | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("services_index")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  const row = data as ServicesIndex;
  return { ...row, shared_faqs: toFaqs(row.shared_faqs) };
}

/* ─── Admin mutations (throw) ─────────────────────────── */

export async function createServicePage(
  values: ServicePageInput,
): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("service_pages")
    .insert(values)
    .select("id")
    .single();

  if (error) throw error;
  return (data as { id: string }).id;
}

export async function updateServicePage(
  id: string,
  values: ServicePageInput,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("service_pages")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
}

export async function setServicePagePublished(
  id: string,
  published: boolean,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("service_pages")
    .update({ published, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
}

export async function deleteServicePage(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("service_pages").delete().eq("id", id);
  if (error) throw error;
}

export async function updateServicesIndex(
  id: string,
  values: Partial<Omit<ServicesIndex, "id" | "updated_at">>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("services_index")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
}
