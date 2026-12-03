/**
 * Site shell / home hero content access.
 *
 * Public getters never throw (null / [] on error) and are memoized per
 * request with React `cache()`. Admin mutations throw on error so the
 * calling server action can surface a message.
 */

import { cache } from "react";
import { createClient } from "./server";
import { createPublicClient } from "./public";
import {
  DEFAULT_BREADCRUMB_ARIA_LABEL,
  DEFAULT_BREADCRUMB_HOME_LABEL,
  DEFAULT_COOKIE_CONSENT,
  DEFAULT_HOME_LAYOUT,
  DEFAULT_HOME_CONTACT_ERRORS,
  DEFAULT_NOT_FOUND,
  DEFAULT_SHELL_LABELS,
  DEFAULT_THANK_YOU,
} from "@/lib/content/defaults";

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
  label_goal: string;
  label_built: string;
  label_result: string;
  label_read_case: string;
  label_for: string;
  label_built_with: string;
  label_new_tab: string;
  label_stars: string;
  label_breadcrumb: string | null;
  label_breadcrumb_home: string | null;
  label_last_updated: string | null;
  person_job_title: string | null;
  person_knows_about: string[];
  person_area_served: string[];
  project_jsonld_about: string | null;
  brand_logo_url: string | null;
  brand_logo_alt: string | null;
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
    const supabase = createPublicClient();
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

/** Landing labels resolved from `site_shell`, falling back to typed constants. */
export interface ShellLabels {
  goal: string;
  built: string;
  result: string;
  readCase: string;
  for: string;
  builtWith: string;
  newTab: string;
  stars: string;
  breadcrumb: string;
  breadcrumbHome: string;
}

export function resolveShellLabels(
  shell: SiteShell | null | undefined,
): ShellLabels {
  return {
    goal: shell?.label_goal || DEFAULT_SHELL_LABELS.goal,
    built: shell?.label_built || DEFAULT_SHELL_LABELS.built,
    result: shell?.label_result || DEFAULT_SHELL_LABELS.result,
    readCase: shell?.label_read_case || DEFAULT_SHELL_LABELS.readCase,
    for: shell?.label_for || DEFAULT_SHELL_LABELS.for,
    builtWith: shell?.label_built_with || DEFAULT_SHELL_LABELS.builtWith,
    newTab: shell?.label_new_tab || DEFAULT_SHELL_LABELS.newTab,
    stars: shell?.label_stars || DEFAULT_SHELL_LABELS.stars,
    breadcrumb:
      shell?.label_breadcrumb || DEFAULT_BREADCRUMB_ARIA_LABEL,
    breadcrumbHome:
      shell?.label_breadcrumb_home || DEFAULT_BREADCRUMB_HOME_LABEL,
  };
}

/** "`{n} out of 5 stars`" with the placeholder replaced by the rating. */
export function formatStarsLabel(template: string, rating: number): string {
  return template.replace(/\{n\}/g, String(rating));
}

/** Home contact form messages resolved from `home_contact`, with fallbacks. */
export interface HomeContactErrors {
  nameRequired: string;
  emailRequired: string;
  emailInvalid: string;
  messageRequired: string;
  consentRequired: string;
  summary: string;
  generic: string;
  rateLimited: string;
}

export function resolveHomeContactErrors(
  contact: HomeContact | null | undefined,
): HomeContactErrors {
  return {
    nameRequired:
      contact?.error_name_required || DEFAULT_HOME_CONTACT_ERRORS.nameRequired,
    emailRequired:
      contact?.error_email_required || DEFAULT_HOME_CONTACT_ERRORS.emailRequired,
    emailInvalid:
      contact?.error_email_invalid || DEFAULT_HOME_CONTACT_ERRORS.emailInvalid,
    messageRequired:
      contact?.error_message_required ||
      DEFAULT_HOME_CONTACT_ERRORS.messageRequired,
    consentRequired:
      contact?.error_consent_required ||
      DEFAULT_HOME_CONTACT_ERRORS.consentRequired,
    summary: contact?.error_summary || DEFAULT_HOME_CONTACT_ERRORS.summary,
    generic: contact?.error_generic || DEFAULT_HOME_CONTACT_ERRORS.generic,
    rateLimited:
      contact?.error_rate_limited || DEFAULT_HOME_CONTACT_ERRORS.rateLimited,
  };
}

export const getNavLinks = cache(async (): Promise<NavLinks> => {
  try {
    const supabase = createPublicClient();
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

/* ─── Landing sections: types ─────────────────────────── */

export type HomeSectionKey =
  | "problems"
  | "demos"
  | "services"
  | "work"
  | "reviews"
  | "process"
  | "faq"
  | "contact";

export type HomeServiceKind = "main" | "also";

export type HomeServiceIcon =
  | "mic"
  | "message"
  | "crm"
  | "connect"
  | "code"
  | "document"
  | "mail";

export type HomeContactIcon =
  | "calendar"
  | "mail"
  | "whatsapp"
  | "layers"
  | "list"
  | "linkedin";

export interface HomeSectionHead {
  id: string;
  key: HomeSectionKey;
  eyebrow: string | null;
  heading: string | null;
  lead: string | null;
  body_title: string | null;
  body_text: string | null;
  cta_label: string | null;
  cta_href: string | null;
  link_label: string | null;
  link_href: string | null;
  link_note: string | null;
  note_text: string | null;
  sort_order: number;
  updated_at: string;
}

export type HomeSectionHeads = Partial<
  Record<HomeSectionKey, HomeSectionHead>
>;

export interface HomeProblem {
  id: string;
  tag: string;
  title: string;
  text: string | null;
  fix: string | null;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface HomeDemo {
  id: string;
  tag: string | null;
  thumb_title: string | null;
  title: string;
  description: string | null;
  href: string;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface HomeService {
  id: string;
  kind: HomeServiceKind;
  icon: HomeServiceIcon;
  title: string;
  outcome: string | null;
  description: string | null;
  bullets: string[];
  built_with: string | null;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface HomeProcessStep {
  id: string;
  title: string;
  text: string | null;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface HomeFaq {
  id: string;
  question: string;
  answer: string | null;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface HomeAbout {
  id: string;
  eyebrow: string | null;
  heading: string | null;
  image_url: string | null;
  image_alt: string | null;
  tag_name: string | null;
  tag_label: string | null;
  body: string | null;
  link_label: string | null;
  link_href: string | null;
  tools_title: string | null;
  tools_text: string | null;
  updated_at: string;
}

export interface HomeAboutFact {
  id: string;
  label: string;
  value: string;
  note: string | null;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface HomeContact {
  id: string;
  email_row_text: string | null;
  email_row_address: string | null;
  form_heading: string | null;
  form_intro: string | null;
  name_label: string | null;
  name_placeholder: string | null;
  email_label: string | null;
  email_placeholder: string | null;
  message_label: string | null;
  message_placeholder: string | null;
  consent_text: string | null;
  submit_label: string | null;
  success_message: string | null;
  form_note: string | null;
  error_name_required: string;
  error_email_required: string;
  error_email_invalid: string;
  error_message_required: string;
  error_consent_required: string;
  error_summary: string;
  error_generic: string;
  error_rate_limited: string | null;
  updated_at: string;
}

export interface HomeContactWay {
  id: string;
  icon: HomeContactIcon;
  title: string;
  description: string | null;
  href: string;
  new_tab: boolean;
  is_primary: boolean;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface HomeContactRate {
  id: string;
  value: string;
  label: string;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface HomeProjectMetric {
  value: string;
  label: string;
}

export interface HomeProjectCard {
  id: string;
  slug: string;
  href: string;
  title: string;
  image_url: string | null;
  image_alt: string | null;
  category: string | null;
  goal: string | null;
  built: string | null;
  result: string | null;
  metrics: HomeProjectMetric[];
  summary: string | null;
  home_slot: "featured" | "more";
  home_sort: number;
}

export interface HomeProjects {
  featured: HomeProjectCard[];
  more: HomeProjectCard[];
}

export interface HomeReview {
  id: string;
  client_name: string;
  client_role: string | null;
  company: string | null;
  text: string;
  initials: string;
  source_label: string | null;
  rating: number;
  featured: boolean;
  sort_order: number;
}

interface HomeProjectRow {
  id: string;
  slug: string;
  title: string;
  card_image_url: string | null;
  card_image_alt: string | null;
  card_category: string | null;
  card_title: string | null;
  card_goal: string | null;
  card_built: string | null;
  card_result: string | null;
  card_metrics: unknown;
  card_summary: string | null;
  home_slot: "featured" | "more" | null;
  home_sort: number;
}

interface HomeReviewRow {
  id: string;
  client_name: string;
  client_role: string | null;
  company: string | null;
  quote: string | null;
  home_excerpt: string | null;
  avatar_initials: string | null;
  source_label: string | null;
  rating: number | null;
  home_featured: boolean;
  home_sort: number;
}

function textOrNull(value: string | null | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed === "" ? null : trimmed;
}

function toMetrics(value: unknown): HomeProjectMetric[] {
  if (!Array.isArray(value)) return [];
  const metrics: HomeProjectMetric[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    if (typeof record.value !== "string" || typeof record.label !== "string") {
      continue;
    }
    metrics.push({ value: record.value, label: record.label });
  }
  return metrics;
}

/** First letters of the first two words, e.g. "Samantha Venegas" → "SV". */
export function initialsFromName(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/* ─── Landing sections: public getters (cached, never throw) ─── */

async function selectPublished<T>(table: string): Promise<T[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from(table)
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true });

    if (error || !data) return [];
    return data as T[];
  } catch {
    return [];
  }
}

export const getHomeSectionHeads = cache(
  async (): Promise<HomeSectionHeads> => {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("home_section_heads")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error || !data) return {};

      const heads: HomeSectionHeads = {};
      for (const row of data as HomeSectionHead[]) {
        heads[row.key] = row;
      }
      return heads;
    } catch {
      return {};
    }
  },
);

export const getHomeProblems = cache(
  (): Promise<HomeProblem[]> => selectPublished<HomeProblem>("home_problems"),
);

export const getHomeDemos = cache(
  (): Promise<HomeDemo[]> => selectPublished<HomeDemo>("home_demos"),
);

export const getHomeServices = cache(
  (): Promise<HomeService[]> => selectPublished<HomeService>("home_services"),
);

export const getHomeProcessSteps = cache(
  (): Promise<HomeProcessStep[]> =>
    selectPublished<HomeProcessStep>("home_process_steps"),
);

export const getHomeFaqs = cache(
  (): Promise<HomeFaq[]> => selectPublished<HomeFaq>("home_faqs"),
);

export const getHomeAboutFacts = cache(
  (): Promise<HomeAboutFact[]> =>
    selectPublished<HomeAboutFact>("home_about_facts"),
);

export const getHomeContactWays = cache(
  (): Promise<HomeContactWay[]> =>
    selectPublished<HomeContactWay>("home_contact_ways"),
);

export const getHomeContactRates = cache(
  (): Promise<HomeContactRate[]> =>
    selectPublished<HomeContactRate>("home_contact_rates"),
);

export const getHomeAbout = cache(async (): Promise<HomeAbout | null> => {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("home_about")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    return data as HomeAbout;
  } catch {
    return null;
  }
});

export const getHomeContact = cache(async (): Promise<HomeContact | null> => {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("home_contact")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    return data as HomeContact;
  } catch {
    return null;
  }
});

export const getHomeProjects = cache(async (): Promise<HomeProjects> => {
  const empty: HomeProjects = { featured: [], more: [] };
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("projects")
      .select(
        "id, slug, title, card_image_url, card_image_alt, card_category, card_title, card_goal, card_built, card_result, card_metrics, card_summary, home_slot, home_sort",
      )
      .eq("published", true)
      .not("home_slot", "is", null)
      .order("home_sort", { ascending: true });

    if (error || !data) return empty;

    const projects: HomeProjects = { featured: [], more: [] };
    for (const row of data as HomeProjectRow[]) {
      if (row.home_slot !== "featured" && row.home_slot !== "more") continue;
      const card: HomeProjectCard = {
        id: row.id,
        slug: row.slug,
        href: `/work/${row.slug}`,
        title: textOrNull(row.card_title) ?? row.title,
        image_url: textOrNull(row.card_image_url),
        image_alt: textOrNull(row.card_image_alt),
        category: textOrNull(row.card_category),
        goal: textOrNull(row.card_goal),
        built: textOrNull(row.card_built),
        result: textOrNull(row.card_result),
        metrics: toMetrics(row.card_metrics),
        summary: textOrNull(row.card_summary),
        home_slot: row.home_slot,
        home_sort: row.home_sort,
      };
      projects[row.home_slot].push(card);
    }
    return projects;
  } catch {
    return empty;
  }
});

export const getHomeReviews = cache(async (): Promise<HomeReview[]> => {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("testimonials")
      .select(
        "id, client_name, client_role, company, quote, home_excerpt, avatar_initials, source_label, rating, home_featured, home_sort",
      )
      .eq("published", true)
      .eq("show_on_home", true)
      .order("home_sort", { ascending: true });

    if (error || !data) return [];

    return (data as HomeReviewRow[]).map((row) => ({
      id: row.id,
      client_name: row.client_name,
      client_role: textOrNull(row.client_role),
      company: textOrNull(row.company),
      text: textOrNull(row.home_excerpt) ?? (row.quote ?? "").trim(),
      initials:
        textOrNull(row.avatar_initials) ?? initialsFromName(row.client_name),
      source_label: textOrNull(row.source_label),
      rating: row.rating ?? 5,
      featured: row.home_featured,
      sort_order: row.home_sort,
    }));
  } catch {
    return [];
  }
});

/* ─── Landing sections: admin reads (all rows, throw) ─── */

export async function getHomeRowsAdmin<T>(
  table: string,
  orderColumn = "sort_order",
): Promise<T[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(table)
    .select("*")
    .order(orderColumn, { ascending: true });

  if (error) throw error;
  return (data ?? []) as T[];
}

export function getHomeSectionHeadsAdmin(): Promise<HomeSectionHead[]> {
  return getHomeRowsAdmin<HomeSectionHead>("home_section_heads");
}

export function getHomeProblemsAdmin(): Promise<HomeProblem[]> {
  return getHomeRowsAdmin<HomeProblem>("home_problems");
}

export function getHomeDemosAdmin(): Promise<HomeDemo[]> {
  return getHomeRowsAdmin<HomeDemo>("home_demos");
}

export function getHomeServicesAdmin(): Promise<HomeService[]> {
  return getHomeRowsAdmin<HomeService>("home_services");
}

export function getHomeProcessStepsAdmin(): Promise<HomeProcessStep[]> {
  return getHomeRowsAdmin<HomeProcessStep>("home_process_steps");
}

export function getHomeFaqsAdmin(): Promise<HomeFaq[]> {
  return getHomeRowsAdmin<HomeFaq>("home_faqs");
}

export function getHomeAboutFactsAdmin(): Promise<HomeAboutFact[]> {
  return getHomeRowsAdmin<HomeAboutFact>("home_about_facts");
}

export function getHomeContactWaysAdmin(): Promise<HomeContactWay[]> {
  return getHomeRowsAdmin<HomeContactWay>("home_contact_ways");
}

export function getHomeContactRatesAdmin(): Promise<HomeContactRate[]> {
  return getHomeRowsAdmin<HomeContactRate>("home_contact_rates");
}

/* ─── Landing sections: admin mutations (throw) ───────── */

export async function insertHomeRow(
  table: string,
  values: Record<string, unknown>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from(table).insert(values);
  if (error) throw error;
}

export async function updateHomeRow(
  table: string,
  id: string,
  values: Record<string, unknown>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from(table).update(values).eq("id", id);
  if (error) throw error;
}

export async function deleteHomeRow(
  table: string,
  id: string,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw error;
}

export async function setHomeRowPublished(
  table: string,
  id: string,
  published: boolean,
): Promise<void> {
  await updateHomeRow(table, id, { published });
}

/** Persist a new `sort_order` for every id, in the given order. */
export async function reorderHomeRows(
  table: string,
  orderedIds: string[],
): Promise<void> {
  const supabase = await createClient();
  const results = await Promise.all(
    orderedIds.map((id, index) =>
      supabase.from(table).update({ sort_order: index }).eq("id", id),
    ),
  );
  const failed = results.find((result) => result.error);
  if (failed?.error) throw failed.error;
}

/* ─── Home layout (order + visibility) ────────────────── */

export interface HomeLayoutRow {
  key: string;
  label: string;
  sort_order: number;
  visible: boolean;
  updated_at: string;
}

/** Homepage section order/visibility; typed fallback when the table is empty. */
export const getHomeLayout = cache(async (): Promise<HomeLayoutRow[]> => {
  const fallback: HomeLayoutRow[] = DEFAULT_HOME_LAYOUT.map((item, index) => ({
    key: item.key,
    label: item.label,
    sort_order: index + 1,
    visible: true,
    updated_at: "",
  }));

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("home_layout")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) return fallback;
    return data as HomeLayoutRow[];
  } catch {
    return fallback;
  }
});

/** Every `home_layout` row for the admin editor. Throws on error. */
export async function getHomeLayoutAdmin(): Promise<HomeLayoutRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("home_layout")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return (data ?? []) as HomeLayoutRow[];
}

/** Persist a new `sort_order` for every key, in the given order. */
export async function reorderHomeLayout(orderedKeys: string[]): Promise<void> {
  const supabase = await createClient();
  const results = await Promise.all(
    orderedKeys.map((key, index) =>
      supabase
        .from("home_layout")
        .update({ sort_order: index + 1 })
        .eq("key", key),
    ),
  );
  const failed = results.find((result) => result.error);
  if (failed?.error) throw failed.error;
}

/** Sections that must stay visible; the site's primary CTAs link to them. */
const REQUIRED_VISIBLE_KEYS = ["hero", "contact"];
const MIN_VISIBLE_SECTIONS = 3;

export async function setHomeLayoutVisible(
  key: string,
  visible: boolean,
): Promise<void> {
  const supabase = await createClient();

  if (!visible) {
    if (REQUIRED_VISIBLE_KEYS.includes(key)) {
      throw new Error(
        "The Hero and Contact sections are always shown — the main calls to action link to them.",
      );
    }

    const { data, error: readError } = await supabase
      .from("home_layout")
      .select("key, visible");
    if (readError) throw readError;

    const remaining = (data ?? []).filter(
      (row) => row.visible && row.key !== key,
    ).length;
    if (remaining < MIN_VISIBLE_SECTIONS) {
      throw new Error(`Keep at least ${MIN_VISIBLE_SECTIONS} sections visible.`);
    }
  }

  const { error } = await supabase
    .from("home_layout")
    .update({ visible })
    .eq("key", key);
  if (error) throw error;
}

/** Restore the typed default order and make every section visible. */
export async function resetHomeLayout(): Promise<void> {
  await reorderHomeLayout(DEFAULT_HOME_LAYOUT.map((item) => item.key));
  const supabase = await createClient();
  const { error } = await supabase
    .from("home_layout")
    .update({ visible: true })
    .neq("key", "");
  if (error) throw error;
}

/* ─── Legal pages (/privacy, /terms) ──────────────────── */

export type LegalSlug = "privacy" | "terms";

export interface LegalPage {
  id: string;
  slug: LegalSlug;
  title: string;
  eyebrow: string | null;
  last_updated: string;
  body: string;
  seo_title: string | null;
  seo_description: string | null;
  breadcrumb_home_label: string | null;
  cta_eyebrow: string | null;
  cta_heading: string | null;
  cta_lead: string | null;
  cta_primary_label: string | null;
  cta_primary_href: string | null;
  cta_secondary_label: string | null;
  cta_secondary_href: string | null;
  cta_secondary_new_tab: boolean;
  governing_law_heading: string | null;
  governing_law_body: string | null;
  og_image_url: string | null;
  published: boolean;
  updated_at: string;
}

export const LEGAL_SLUGS: LegalSlug[] = ["privacy", "terms"];

/** Published legal page, cached per request. Null on error or missing row. */
export const getLegalPage = cache(
  async (slug: LegalSlug): Promise<LegalPage | null> => {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("legal_pages")
        .select("*")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();

      if (error || !data) return null;
      return data as LegalPage;
    } catch {
      return null;
    }
  },
);

/** Every legal page (published or not) for the admin editor. Throws on error. */
export async function getLegalPagesAdmin(): Promise<LegalPage[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("legal_pages")
    .select("*")
    .order("slug", { ascending: true });

  if (error) throw error;
  return (data ?? []) as LegalPage[];
}

/** Update one seeded legal page. The slug is fixed and used as a guard. */
export async function updateLegalPage(
  id: string,
  slug: LegalSlug,
  values: Record<string, unknown>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("legal_pages")
    .update(values)
    .eq("id", id)
    .eq("slug", slug);

  if (error) throw error;
}

/* ─── Cookie consent banner ───────────────────────────── */

export interface CookieConsent {
  id: string;
  enabled: boolean;
  heading: string | null;
  body: string | null;
  accept_label: string | null;
  decline_label: string | null;
  policy_label: string | null;
  policy_href: string | null;
  settings_label: string | null;
  updated_at: string;
}

export interface ResolvedCookieConsent {
  enabled: boolean;
  heading: string;
  body: string;
  acceptLabel: string;
  declineLabel: string;
  policyLabel: string | null;
  policyHref: string | null;
  settingsLabel: string;
}

/** Banner copy resolved from `cookie_consent`, falling back to typed defaults. */
export function resolveCookieConsent(
  row: CookieConsent | null | undefined,
): ResolvedCookieConsent {
  return {
    enabled: row?.enabled ?? true,
    heading: row?.heading?.trim() || DEFAULT_COOKIE_CONSENT.heading,
    body: row?.body?.trim() || DEFAULT_COOKIE_CONSENT.body,
    acceptLabel:
      row?.accept_label?.trim() || DEFAULT_COOKIE_CONSENT.acceptLabel,
    declineLabel:
      row?.decline_label?.trim() || DEFAULT_COOKIE_CONSENT.declineLabel,
    policyLabel: row
      ? textOrNull(row.policy_label)
      : DEFAULT_COOKIE_CONSENT.policyLabel,
    policyHref: row
      ? textOrNull(row.policy_href)
      : DEFAULT_COOKIE_CONSENT.policyHref,
    settingsLabel:
      row?.settings_label?.trim() || DEFAULT_COOKIE_CONSENT.settingsLabel,
  };
}

export const getCookieConsent = cache(
  async (): Promise<CookieConsent | null> => {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("cookie_consent")
        .select("*")
        .limit(1)
        .maybeSingle();

      if (error || !data) return null;
      return data as CookieConsent;
    } catch {
      return null;
    }
  },
);

/** The cookie banner row for the admin editor. Throws on error. */
export async function getCookieConsentAdmin(): Promise<CookieConsent | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cookie_consent")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return (data as CookieConsent | null) ?? null;
}

export async function updateCookieConsent(
  id: string,
  values: Record<string, unknown>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("cookie_consent")
    .update(values)
    .eq("id", id);
  if (error) throw error;
}

/* ─── Branded 404 ─────────────────────────────────────── */

export interface NotFoundPage {
  id: string;
  seo_title: string | null;
  eyebrow: string | null;
  heading: string | null;
  body: string | null;
  primary_label: string | null;
  primary_href: string | null;
  secondary_label: string | null;
  secondary_href: string | null;
  updated_at: string;
}

export interface ResolvedNotFoundPage {
  seoTitle: string;
  eyebrow: string;
  heading: string;
  body: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
}

/** 404 copy resolved from `not_found_page`, falling back to typed defaults. */
export function resolveNotFoundPage(
  row: NotFoundPage | null | undefined,
): ResolvedNotFoundPage {
  return {
    seoTitle: row?.seo_title?.trim() || DEFAULT_NOT_FOUND.seoTitle,
    eyebrow: row?.eyebrow?.trim() || DEFAULT_NOT_FOUND.eyebrow,
    heading: row?.heading?.trim() || DEFAULT_NOT_FOUND.heading,
    body: row?.body?.trim() || DEFAULT_NOT_FOUND.body,
    primaryLabel:
      row?.primary_label?.trim() || DEFAULT_NOT_FOUND.primaryLabel,
    primaryHref: row?.primary_href?.trim() || DEFAULT_NOT_FOUND.primaryHref,
    secondaryLabel:
      row?.secondary_label?.trim() || DEFAULT_NOT_FOUND.secondaryLabel,
    secondaryHref:
      row?.secondary_href?.trim() || DEFAULT_NOT_FOUND.secondaryHref,
  };
}

export const getNotFoundPage = cache(
  async (): Promise<NotFoundPage | null> => {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("not_found_page")
        .select("*")
        .limit(1)
        .maybeSingle();

      if (error || !data) return null;
      return data as NotFoundPage;
    } catch {
      return null;
    }
  },
);

/** The 404 row for the admin editor. Throws on error. */
export async function getNotFoundPageAdmin(): Promise<NotFoundPage | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("not_found_page")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return (data as NotFoundPage | null) ?? null;
}

export async function updateNotFoundPage(
  id: string,
  values: Record<string, unknown>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("not_found_page")
    .update(values)
    .eq("id", id);
  if (error) throw error;
}

/* ─── Thank-you page (/thank-you) and contact emails ──── */

export interface ThankYouStep {
  title: string;
  description: string;
}

export interface ThankYouPage {
  id: string;
  seo_title: string | null;
  eyebrow: string | null;
  heading: string | null;
  body: string | null;
  confirmation_note: string | null;
  steps_heading: string | null;
  /** `{ value: title, label: description }` pairs, as the admin editor stores them. */
  steps: unknown;
  work_heading: string | null;
  work_all_label: string | null;
  work_all_href: string | null;
  primary_label: string | null;
  primary_href: string | null;
  notify_email: string | null;
  confirm_enabled: boolean | null;
  confirm_subject: string | null;
  confirm_body: string | null;
  updated_at: string;
}

export interface ResolvedThankYouPage {
  seoTitle: string;
  eyebrow: string;
  heading: string;
  body: string;
  confirmationNote: string;
  stepsHeading: string;
  steps: ThankYouStep[];
  workHeading: string;
  workAllLabel: string;
  workAllHref: string;
  primaryLabel: string;
  primaryHref: string;
  notifyEmail: string;
  confirmEnabled: boolean;
  confirmSubject: string;
  confirmBody: string;
}

function toThankYouSteps(value: unknown): ThankYouStep[] {
  if (!Array.isArray(value)) return [];
  const steps: ThankYouStep[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const title = typeof record.value === "string" ? record.value.trim() : "";
    const description =
      typeof record.label === "string" ? record.label.trim() : "";
    if (title) steps.push({ title, description });
  }
  return steps;
}

/** /thank-you copy and email settings resolved from `thank_you_page`. */
export function resolveThankYouPage(
  row: ThankYouPage | null | undefined,
): ResolvedThankYouPage {
  const steps = toThankYouSteps(row?.steps);
  return {
    seoTitle: row?.seo_title?.trim() || DEFAULT_THANK_YOU.seoTitle,
    eyebrow: row?.eyebrow?.trim() || DEFAULT_THANK_YOU.eyebrow,
    heading: row?.heading?.trim() || DEFAULT_THANK_YOU.heading,
    body: row?.body?.trim() || DEFAULT_THANK_YOU.body,
    // An emptied note means "show nothing", so it only falls back when the row is missing.
    confirmationNote: row
      ? (row.confirmation_note?.trim() ?? "")
      : DEFAULT_THANK_YOU.confirmationNote,
    stepsHeading: row
      ? (row.steps_heading?.trim() ?? "")
      : DEFAULT_THANK_YOU.stepsHeading,
    steps: row ? steps : DEFAULT_THANK_YOU.steps,
    workHeading: row
      ? (row.work_heading?.trim() ?? "")
      : DEFAULT_THANK_YOU.workHeading,
    workAllLabel:
      row?.work_all_label?.trim() || DEFAULT_THANK_YOU.workAllLabel,
    workAllHref: row?.work_all_href?.trim() || DEFAULT_THANK_YOU.workAllHref,
    primaryLabel: row?.primary_label?.trim() || DEFAULT_THANK_YOU.primaryLabel,
    primaryHref: row?.primary_href?.trim() || DEFAULT_THANK_YOU.primaryHref,
    notifyEmail:
      row?.notify_email?.trim() ||
      process.env.CONTACT_EMAIL?.trim() ||
      DEFAULT_THANK_YOU.notifyEmail,
    confirmEnabled: row?.confirm_enabled ?? DEFAULT_THANK_YOU.confirmEnabled,
    confirmSubject:
      row?.confirm_subject?.trim() || DEFAULT_THANK_YOU.confirmSubject,
    confirmBody: row?.confirm_body?.trim() || DEFAULT_THANK_YOU.confirmBody,
  };
}

export const getThankYouPage = cache(
  async (): Promise<ThankYouPage | null> => {
    try {
      const { data, error } = await createPublicClient()
        .from("thank_you_page")
        .select("*")
        .limit(1)
        .maybeSingle();

      if (error || !data) return null;
      return data as unknown as ThankYouPage;
    } catch {
      return null;
    }
  },
);

/** The thank-you row for the admin editor. Throws on error. */
export async function getThankYouPageAdmin(): Promise<ThankYouPage | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("thank_you_page")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return (data as ThankYouPage | null) ?? null;
}

export async function updateThankYouPage(
  id: string,
  values: Record<string, unknown>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("thank_you_page")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

/* ─── Work index (/work) ──────────────────────────────── */

export interface WorkPage {
  id: string;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
  breadcrumb_home_label: string | null;
  breadcrumb_label: string | null;
  eyebrow: string | null;
  heading: string | null;
  sub: string | null;
  featured_badge_label: string | null;
  read_label: string | null;
  walkthrough_label: string | null;
  website_label: string | null;
  more_eyebrow: string | null;
  more_heading: string | null;
  more_lead: string | null;
  finder_eyebrow: string | null;
  finder_heading: string | null;
  finder_lead: string | null;
  demos_eyebrow: string | null;
  demos_heading: string | null;
  demos_lead: string | null;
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

export interface WorkStat {
  id: string;
  value: string;
  label: string;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkMoreItem {
  id: string;
  tag: string | null;
  title: string;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkFinder {
  id: string;
  kicker: string | null;
  title: string;
  text: string | null;
  link_label: string | null;
  href: string;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export type WorkSlot = "featured" | "case";

export interface WorkProject {
  id: string;
  slug: string;
  href: string;
  slot: WorkSlot;
  sort_order: number;
  kicker: string | null;
  visual_title: string | null;
  visual_text: string | null;
  client: string | null;
  meta: string | null;
  title: string;
  goal: string | null;
  built: string | null;
  result: string | null;
  metrics: HomeProjectMetric[];
  chips: string[];
  badges: string[];
  walkthrough_url: string | null;
  website_url: string | null;
  image_url: string | null;
  image_alt: string | null;
}

export interface WorkProjects {
  featured: WorkProject | null;
  cases: WorkProject[];
}

interface WorkProjectRow {
  id: string;
  slug: string;
  title: string;
  card_title: string | null;
  work_slot: WorkSlot | null;
  work_sort: number;
  work_kicker: string | null;
  work_visual_title: string | null;
  work_visual_text: string | null;
  work_client: string | null;
  work_meta: string | null;
  work_title: string | null;
  work_goal: string | null;
  work_built: string | null;
  work_result: string | null;
  work_metrics: unknown;
  work_chips: string[] | null;
  work_badges: string[] | null;
  work_walkthrough_url: string | null;
  work_website_url: string | null;
  work_image_url: string | null;
  work_image_alt: string | null;
}

function toTextArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

/** Single `work_page` row, cached per request. Null on error or missing row. */
export const getWorkPage = cache(async (): Promise<WorkPage | null> => {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("work_page")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    return data as WorkPage;
  } catch {
    return null;
  }
});

export const getWorkStats = cache(
  (): Promise<WorkStat[]> => selectPublished<WorkStat>("work_stats"),
);

export const getWorkMoreItems = cache(
  (): Promise<WorkMoreItem[]> =>
    selectPublished<WorkMoreItem>("work_more_items"),
);

export const getWorkFinders = cache(
  (): Promise<WorkFinder[]> => selectPublished<WorkFinder>("work_finders"),
);

export const getWorkProjects = cache(async (): Promise<WorkProjects> => {
  const empty: WorkProjects = { featured: null, cases: [] };
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("projects")
      .select(
        "id, slug, title, card_title, work_slot, work_sort, work_kicker, work_visual_title, work_visual_text, work_client, work_meta, work_title, work_goal, work_built, work_result, work_metrics, work_chips, work_badges, work_walkthrough_url, work_website_url, work_image_url, work_image_alt",
      )
      .eq("published", true)
      .not("work_slot", "is", null)
      .order("work_sort", { ascending: true });

    if (error || !data) return empty;

    const projects: WorkProjects = { featured: null, cases: [] };
    for (const row of data as WorkProjectRow[]) {
      if (row.work_slot !== "featured" && row.work_slot !== "case") continue;
      const project: WorkProject = {
        id: row.id,
        slug: row.slug,
        href: `/work/${row.slug}`,
        slot: row.work_slot,
        sort_order: row.work_sort,
        kicker: textOrNull(row.work_kicker),
        visual_title: textOrNull(row.work_visual_title),
        visual_text: textOrNull(row.work_visual_text),
        client: textOrNull(row.work_client),
        meta: textOrNull(row.work_meta),
        title:
          textOrNull(row.work_title) ??
          textOrNull(row.card_title) ??
          row.title,
        goal: textOrNull(row.work_goal),
        built: textOrNull(row.work_built),
        result: textOrNull(row.work_result),
        metrics: toMetrics(row.work_metrics),
        chips: toTextArray(row.work_chips),
        badges: toTextArray(row.work_badges),
        walkthrough_url: textOrNull(row.work_walkthrough_url),
        website_url: textOrNull(row.work_website_url),
        image_url: textOrNull(row.work_image_url),
        image_alt: textOrNull(row.work_image_alt),
      };

      if (project.slot === "featured") {
        if (!projects.featured) projects.featured = project;
      } else {
        projects.cases.push(project);
      }
    }

    return projects;
  } catch {
    return empty;
  }
});

/* ─── Work index: admin reads (all rows, throw) ───────── */

/** The single `work_page` row for the admin editor. Throws on error. */
export async function getWorkPageAdmin(): Promise<WorkPage | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("work_page")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return (data as WorkPage | null) ?? null;
}

export function getWorkStatsAdmin(): Promise<WorkStat[]> {
  return getHomeRowsAdmin<WorkStat>("work_stats");
}

export function getWorkMoreItemsAdmin(): Promise<WorkMoreItem[]> {
  return getHomeRowsAdmin<WorkMoreItem>("work_more_items");
}

export function getWorkFindersAdmin(): Promise<WorkFinder[]> {
  return getHomeRowsAdmin<WorkFinder>("work_finders");
}
