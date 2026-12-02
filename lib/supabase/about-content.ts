/**
 * About page (/about) content access.
 *
 * Public getters never throw (null / empty group on error) and are memoized per
 * request with React `cache()`. Admin reads and mutations live in
 * `about-admin.ts`.
 */

import { cache } from "react";
import { createPublicClient } from "./public";

export type AboutItemKind =
  | "stat"
  | "meta"
  | "timeline"
  | "automate"
  | "leave"
  | "step"
  | "background";

export const ABOUT_ITEM_KINDS: AboutItemKind[] = [
  "stat",
  "meta",
  "timeline",
  "automate",
  "leave",
  "step",
  "background",
];

export interface AboutPage {
  id: string;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
  breadcrumb_label: string | null;
  eyebrow: string | null;
  heading: string | null;
  sub: string | null;
  hero_cta_primary_label: string | null;
  hero_cta_primary_href: string | null;
  hero_cta_secondary_label: string | null;
  hero_cta_secondary_href: string | null;
  hero_cta_secondary_new_tab: boolean;
  portrait_url: string | null;
  portrait_alt: string | null;
  portrait_width: number;
  portrait_height: number;
  portrait_tag_name: string | null;
  portrait_tag_role: string | null;
  stats_aria_label: string | null;
  timeline_eyebrow: string | null;
  timeline_heading: string | null;
  timeline_lead: string | null;
  think_eyebrow: string | null;
  think_heading: string | null;
  think_lead: string | null;
  think_body: string | null;
  think_automate_heading: string | null;
  think_leave_heading: string | null;
  process_eyebrow: string | null;
  process_heading: string | null;
  process_lead: string | null;
  video_section_eyebrow: string | null;
  video_section_heading: string | null;
  video_section_lead: string | null;
  video_eyebrow: string | null;
  video_title: string | null;
  video_caption: string | null;
  video_embed_url: string | null;
  video_iframe_title: string | null;
  video_play_label: string | null;
  video_poster_url: string | null;
  background_eyebrow: string | null;
  background_heading: string | null;
  background_note: string | null;
  tools_label: string | null;
  tools_body: string | null;
  cta_eyebrow: string | null;
  cta_heading: string | null;
  cta_lead: string | null;
  cta_primary_label: string | null;
  cta_primary_href: string | null;
  cta_secondary_label: string | null;
  cta_secondary_href: string | null;
  cta_secondary_new_tab: boolean;
  updated_at: string;
}

export interface AboutItem {
  id: string;
  kind: AboutItemKind;
  title: string;
  kicker: string | null;
  body: string | null;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface AboutItems {
  stat: AboutItem[];
  meta: AboutItem[];
  timeline: AboutItem[];
  automate: AboutItem[];
  leave: AboutItem[];
  step: AboutItem[];
  background: AboutItem[];
}

export function emptyAboutItems(): AboutItems {
  return {
    stat: [],
    meta: [],
    timeline: [],
    automate: [],
    leave: [],
    step: [],
    background: [],
  };
}

/** Group ordered rows by kind, dropping unknown kinds. */
export function groupAboutItems(rows: AboutItem[]): AboutItems {
  const grouped = emptyAboutItems();
  for (const row of rows) {
    if (row.kind in grouped) {
      grouped[row.kind].push(row);
    }
  }
  return grouped;
}

/** Single `about_page` row, cached per request. Null on error or missing row. */
export const getAboutPage = cache(async (): Promise<AboutPage | null> => {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("about_page")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    return data as AboutPage;
  } catch {
    return null;
  }
});

/** Published `about_items`, grouped by kind and ordered, cached per request. */
export const getAboutItems = cache(async (): Promise<AboutItems> => {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("about_items")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true });

    if (error || !data) return emptyAboutItems();
    return groupAboutItems(data as AboutItem[]);
  } catch {
    return emptyAboutItems();
  }
});
