/**
 * Site shell / home hero content access.
 *
 * Public getters never throw (null / [] on error) and are memoized per
 * request with React `cache()`. Admin mutations throw on error so the
 * calling server action can surface a message.
 */

import { cache } from "react";
import { createClient } from "./server";

/* ─── Types ───────────────────────────────────────────── */

export type NavArea =
  | "header"
  | "footer_pages"
  | "footer_elsewhere"
  | "footer_contact"
  | "footer_legal";

export interface SiteShell {
  id: string;
  brand_mark: string;
  brand_name: string;
  skip_link_label: string;
  header_cta_label: string;
  header_cta_href: string;
  menu_button_label: string;
  footer_tagline: string | null;
  footer_pages_heading: string;
  footer_elsewhere_heading: string;
  footer_contact_heading: string;
  footer_location: string | null;
  footer_copyright: string | null;
  sticky_primary_label: string | null;
  sticky_primary_href: string | null;
  sticky_secondary_label: string | null;
  sticky_secondary_href: string | null;
  seo_title: string | null;
  seo_title_template: string | null;
  seo_description: string | null;
  og_title: string | null;
  og_description: string | null;
  og_image_url: string | null;
  og_image_alt: string | null;
  nav_aria_label: string;
  brand_href: string;
  close_menu_label: string;
  mobile_cta_label: string | null;
  sticky_show_after_px: number;
  updated_at: string;
}

export interface NavLink {
  id: string;
  area: NavArea;
  label: string;
  href: string;
  open_in_new_tab: boolean;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface TrustTestimonial {
  client_name: string;
  highlight_text: string | null;
  quote: string;
}

export interface HomeHero {
  id: string;
  pill_text: string | null;
  headline: string;
  subheading: string | null;
  primary_cta_label: string | null;
  primary_cta_href: string | null;
  primary_cta_new_tab: boolean;
  secondary_cta_label: string | null;
  secondary_cta_href: string | null;
  secondary_cta_new_tab: boolean;
  avatar_url: string | null;
  avatar_alt: string | null;
  proof_line_1: string | null;
  proof_line_2: string | null;
  audience_note: string | null;
  video_eyebrow: string | null;
  video_title: string | null;
  video_caption: string | null;
  video_poster_url: string | null;
  video_embed_url: string | null;
  video_iframe_title: string | null;
  video_play_label: string | null;
  video_note_text: string | null;
  video_note_link_label: string | null;
  video_note_link_href: string | null;
  stats_aria_label: string;
  trust_testimonial_id: string | null;
  trust_quote: string | null;
  trust_attribution: string | null;
  updated_at: string;
}

export interface HomeHeroWithTrust extends HomeHero {
  trust_testimonial: TrustTestimonial | null;
}

export interface HomeStat {
  id: string;
  value: string;
  label: string;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface NavLinks {
  header: NavLink[];
  footer_pages: NavLink[];
  footer_elsewhere: NavLink[];
  footer_contact: NavLink[];
  footer_legal: NavLink[];
}

export interface NavLinkInput {
  area: NavArea;
  label: string;
  href: string;
  open_in_new_tab: boolean;
  sort_order: number;
  published: boolean;
}

export interface HomeStatInput {
  value: string;
  label: string;
  sort_order: number;
  published: boolean;
}

export interface TestimonialOption {
  id: string;
  client_name: string;
  company: string | null;
}

export const NAV_AREAS: NavArea[] = [
  "header",
  "footer_pages",
  "footer_elsewhere",
  "footer_contact",
  "footer_legal",
];

function emptyNavLinks(): NavLinks {
  return {
    header: [],
    footer_pages: [],
    footer_elsewhere: [],
    footer_contact: [],
    footer_legal: [],
  };
}

function groupNavLinks(rows: NavLink[]): NavLinks {
  const grouped = emptyNavLinks();
  for (const row of rows) {
    if (row.area in grouped) {
      grouped[row.area].push(row);
    }
  }
  return grouped;
}

/* ─── Public getters (cached, never throw) ────────────── */

export const getSiteShell = cache(async (): Promise<SiteShell | null> => {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_shell")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    return data as SiteShell;
  } catch {
    return null;
  }
});

export const getNavLinks = cache(async (): Promise<NavLinks> => {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("nav_links")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true });

    if (error || !data) return emptyNavLinks();
    return groupNavLinks(data as NavLink[]);
  } catch {
    return emptyNavLinks();
  }
});

export const getHomeHero = cache(async (): Promise<HomeHeroWithTrust | null> => {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("home_hero")
      .select(
        "*, trust_testimonial:testimonials(client_name, highlight_text, quote)",
      )
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    return data as HomeHeroWithTrust;
  } catch {
    return null;
  }
});

export const getHomeStats = cache(async (): Promise<HomeStat[]> => {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("home_stats")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true });

    if (error || !data) return [];
    return data as HomeStat[];
  } catch {
    return [];
  }
});

/* ─── Admin reads (all rows) ──────────────────────────── */

export async function getNavLinksAdmin(): Promise<NavLink[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("nav_links")
    .select("*")
    .order("area", { ascending: true })
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return (data ?? []) as NavLink[];
}

export async function getHomeStatsAdmin(): Promise<HomeStat[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("home_stats")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return (data ?? []) as HomeStat[];
}

export async function getTestimonialOptions(): Promise<TestimonialOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("testimonials")
    .select("id, client_name, company")
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return (data ?? []) as TestimonialOption[];
}

/* ─── Admin mutations ─────────────────────────────────── */

export async function updateSiteShell(
  id: string,
  updates: Partial<Omit<SiteShell, "id" | "updated_at">>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("site_shell")
    .update(updates)
    .eq("id", id);
  if (error) throw error;
}

export async function createNavLink(input: NavLinkInput): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("nav_links").insert(input);
  if (error) throw error;
}

export async function updateNavLink(
  id: string,
  input: NavLinkInput,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("nav_links")
    .update(input)
    .eq("id", id);
  if (error) throw error;
}

export async function deleteNavLink(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("nav_links").delete().eq("id", id);
  if (error) throw error;
}

export async function updateHomeHero(
  id: string,
  updates: Partial<Omit<HomeHero, "id" | "updated_at">>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("home_hero")
    .update(updates)
    .eq("id", id);
  if (error) throw error;
}

export async function createHomeStat(input: HomeStatInput): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("home_stats").insert(input);
  if (error) throw error;
}

export async function updateHomeStat(
  id: string,
  input: HomeStatInput,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("home_stats")
    .update(input)
    .eq("id", id);
  if (error) throw error;
}

export async function deleteHomeStat(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("home_stats").delete().eq("id", id);
  if (error) throw error;
}
