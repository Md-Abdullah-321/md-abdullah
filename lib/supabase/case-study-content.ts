/**
 * Case-study detail content access.
 *
 * Public getters never throw (null / [] on error) and are memoized per
 * request with React `cache()`. Only published projects, case studies,
 * sections and blocks are returned, matching the anon RLS policies.
 */

import { cache } from "react";
import { createPublicClient } from "./public";
import { getSiteShell } from "./site-content";
import { DEFAULT_BREADCRUMB_HOME_LABEL, DEFAULT_CASE_STUDY_PAGE } from "@/lib/content/defaults";
import {
  CASE_STUDY_BLOCK_KINDS,
  normalizeBlockContent,
  type CaseStudyBlock,
  type CaseStudyBlockKind,
} from "@/lib/content/case-study-blocks";

/* ─── Resolved template copy ──────────────────────────── */

export interface CaseStudyPage {
  caseLabel: string;
  crumbHomeLabel: string;
  crumbWorkLabel: string;
  crumbWorkHref: string;
  videoKicker: string;
  videoPlayLabel: string;
  snapshotTitle: string;
  labelClient: string;
  labelCategory: string;
  labelRole: string;
  labelBuiltWith: string;
  labelVideo: string;
  videoLinkLabel: string;
  labelWebsite: string;
  websiteLinkLabel: string;
  sideCtaTitle: string;
  sideCtaDefaultText: string;
  sideCtaLabel: string;
  sideCtaHref: string;
  prevLabel: string;
  nextLabel: string;
  moreEyebrow: string;
  moreHeading: string;
  backLabel: string;
  backHref: string;
}

interface CaseStudyPageRow {
  case_label: string | null;
  crumb_home_label: string | null;
  crumb_work_label: string | null;
  crumb_work_href: string | null;
  video_kicker: string | null;
  video_play_label: string | null;
  snapshot_title: string | null;
  label_client: string | null;
  label_category: string | null;
  label_role: string | null;
  label_built_with: string | null;
  label_video: string | null;
  video_link_label: string | null;
  side_cta_title: string | null;
  side_cta_default_text: string | null;
  side_cta_label: string | null;
  side_cta_href: string | null;
  prev_label: string | null;
  next_label: string | null;
  more_eyebrow: string | null;
  more_heading: string | null;
  back_label: string | null;
  back_href: string | null;
  updated_at?: string;
}

export function resolveCaseStudyPage(
  row: CaseStudyPageRow | null | undefined,
  fallbackHomeLabel?: string | null,
): CaseStudyPage {
  const d = DEFAULT_CASE_STUDY_PAGE;
  return {
    caseLabel: row?.case_label || d.caseLabel,
    crumbHomeLabel:
      row?.crumb_home_label || fallbackHomeLabel?.trim() || d.crumbHomeLabel,
    crumbWorkLabel: row?.crumb_work_label || d.crumbWorkLabel,
    crumbWorkHref: row?.crumb_work_href || d.crumbWorkHref,
    videoKicker: row?.video_kicker || d.videoKicker,
    videoPlayLabel: row?.video_play_label || d.videoPlayLabel,
    snapshotTitle: row?.snapshot_title || d.snapshotTitle,
    labelClient: row?.label_client || d.labelClient,
    labelCategory: row?.label_category || d.labelCategory,
    labelRole: row?.label_role || d.labelRole,
    labelBuiltWith: row?.label_built_with || d.labelBuiltWith,
    labelVideo: row?.label_video || d.labelVideo,
    videoLinkLabel: row?.video_link_label || d.videoLinkLabel,
    labelWebsite: d.labelWebsite,
    websiteLinkLabel: d.websiteLinkLabel,
    sideCtaTitle: row?.side_cta_title || d.sideCtaTitle,
    sideCtaDefaultText: row?.side_cta_default_text || d.sideCtaDefaultText,
    sideCtaLabel: row?.side_cta_label || d.sideCtaLabel,
    sideCtaHref: row?.side_cta_href || d.sideCtaHref,
    prevLabel: row?.prev_label || d.prevLabel,
    nextLabel: row?.next_label || d.nextLabel,
    moreEyebrow: row?.more_eyebrow || d.moreEyebrow,
    moreHeading: row?.more_heading || d.moreHeading,
    backLabel: row?.back_label || d.backLabel,
    backHref: row?.back_href || d.backHref,
  };
}

/* ─── Study types ─────────────────────────────────────── */

export interface CaseStudyKpi {
  value: string;
  label: string;
}

export interface CaseStudySection {
  id: string;
  eyebrow: string | null;
  heading: string | null;
  blocks: CaseStudyBlock[];
}

export interface CaseStudy {
  id: string;
  slug: string;
  projectId: string;
  projectTitle: string;
  crumbLabel: string | null;
  badges: string[];
  headline: string;
  intro: string | null;
  videoUrl: string | null;
  videoPosterUrl: string | null;
  videoTitle: string | null;
  videoNote: string | null;
  videoEmbedTitle: string | null;
  resultsHeading: string | null;
  results: CaseStudyKpi[];
  kpis: CaseStudyKpi[];
  snapshotClient: string | null;
  snapshotCategory: string | null;
  snapshotRole: string | null;
  builtWith: string[];
  websiteUrl: string | null;
  sideCtaText: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImageUrl: string | null;
  updatedAt: string;
  sections: CaseStudySection[];
}

export interface CaseStudyNeighbor {
  slug: string;
  title: string;
}

export interface CaseStudyNeighbors {
  previous: CaseStudyNeighbor | null;
  next: CaseStudyNeighbor | null;
}

export interface CaseStudySlug {
  slug: string;
  updatedAt: string;
}

interface ProjectRow {
  id: string;
  slug: string;
  title: string;
  card_title: string | null;
  work_title: string | null;
  work_slot: "featured" | "case" | null;
  work_sort: number | null;
  work_website_url: string | null;
}

interface CaseStudyRow {
  id: string;
  project_id: string;
  crumb_label: string | null;
  badges: unknown;
  headline: string;
  intro: string | null;
  video_url: string | null;
  video_poster_url: string | null;
  video_title: string | null;
  video_note: string | null;
  video_embed_title: string | null;
  results_heading: string | null;
  results: unknown;
  kpis: unknown;
  snapshot_client: string | null;
  snapshot_category: string | null;
  snapshot_role: string | null;
  built_with: unknown;
  side_cta_text: string | null;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
  updated_at: string;
}

interface SectionRow {
  id: string;
  case_study_id: string;
  eyebrow: string | null;
  heading: string | null;
}

interface BlockRow {
  id: string;
  section_id: string;
  sort_order: number;
  kind: string;
  content: unknown;
}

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

function toKpis(value: unknown): CaseStudyKpi[] {
  if (!Array.isArray(value)) return [];
  const kpis: CaseStudyKpi[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    if (typeof record.value !== "string" || typeof record.label !== "string") {
      continue;
    }
    kpis.push({ value: record.value, label: record.label });
  }
  return kpis;
}

function projectTitle(row: ProjectRow): string {
  return (
    textOrNull(row.work_title) ??
    textOrNull(row.card_title) ??
    row.title
  );
}

function isBlockKind(value: string): value is CaseStudyBlockKind {
  return (CASE_STUDY_BLOCK_KINDS as readonly string[]).includes(value);
}

/* ─── Public getters (cached, never throw) ────────────── */

export const getCaseStudyPage = cache(async (): Promise<CaseStudyPage> => {
  const shell = await getSiteShell();
  const homeLabel =
    shell?.label_breadcrumb_home || DEFAULT_BREADCRUMB_HOME_LABEL;
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("case_study_page")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error || !data) return resolveCaseStudyPage(null, homeLabel);
    return resolveCaseStudyPage(data as CaseStudyPageRow, homeLabel);
  } catch {
    return resolveCaseStudyPage(null, homeLabel);
  }
});

export const getCaseStudyBySlug = cache(
  async (slug: string): Promise<CaseStudy | null> => {
    try {
      const supabase = createPublicClient();

      const { data: projectData, error: projectError } = await supabase
        .from("projects")
        .select(
          "id, slug, title, card_title, work_title, work_slot, work_sort, work_website_url",
        )
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();

      if (projectError || !projectData) return null;
      const project = projectData as ProjectRow;

      const { data: studyData, error: studyError } = await supabase
        .from("case_studies")
        .select("*")
        .eq("project_id", project.id)
        .eq("published", true)
        .maybeSingle();

      if (studyError || !studyData) return null;
      const study = studyData as CaseStudyRow;

      const { data: sectionData, error: sectionError } = await supabase
        .from("case_study_sections")
        .select("id, case_study_id, eyebrow, heading")
        .eq("case_study_id", study.id)
        .eq("published", true)
        .order("sort_order", { ascending: true });

      if (sectionError) return null;
      const sectionRows = (sectionData ?? []) as SectionRow[];

      let blockRows: BlockRow[] = [];
      if (sectionRows.length > 0) {
        const { data: blockData, error: blockError } = await supabase
          .from("case_study_blocks")
          .select("id, section_id, sort_order, kind, content")
          .in(
            "section_id",
            sectionRows.map((section) => section.id),
          )
          .eq("published", true)
          .order("sort_order", { ascending: true });

        if (blockError) return null;
        blockRows = (blockData ?? []) as BlockRow[];
      }

      const blocksBySection = new Map<string, CaseStudyBlock[]>();
      for (const row of blockRows) {
        if (!isBlockKind(row.kind)) continue;
        const kind = row.kind;
        const list = blocksBySection.get(row.section_id) ?? [];
        list.push({
          id: row.id,
          kind,
          sort_order: row.sort_order,
          content: normalizeBlockContent(kind, row.content),
        } as CaseStudyBlock);
        blocksBySection.set(row.section_id, list);
      }

      const sections: CaseStudySection[] = sectionRows.map((section) => ({
        id: section.id,
        eyebrow: textOrNull(section.eyebrow),
        heading: textOrNull(section.heading),
        blocks: blocksBySection.get(section.id) ?? [],
      }));

      return {
        id: study.id,
        slug: project.slug,
        projectId: project.id,
        projectTitle: projectTitle(project),
        crumbLabel: textOrNull(study.crumb_label),
        badges: textArray(study.badges),
        headline: study.headline,
        intro: textOrNull(study.intro),
        videoUrl: textOrNull(study.video_url),
        videoPosterUrl: textOrNull(study.video_poster_url),
        videoTitle: textOrNull(study.video_title),
        videoNote: textOrNull(study.video_note),
        videoEmbedTitle: textOrNull(study.video_embed_title),
        resultsHeading: textOrNull(study.results_heading),
        results: toKpis(study.results)
          .filter((item) => item.value.trim() && item.label.trim())
          .slice(0, 3),
        kpis: toKpis(study.kpis),
        snapshotClient: textOrNull(study.snapshot_client),
        snapshotCategory: textOrNull(study.snapshot_category),
        snapshotRole: textOrNull(study.snapshot_role),
        builtWith: textArray(study.built_with),
        websiteUrl: textOrNull(project.work_website_url),
        sideCtaText: textOrNull(study.side_cta_text),
        seoTitle: textOrNull(study.seo_title),
        seoDescription: textOrNull(study.seo_description),
        ogImageUrl: textOrNull(study.og_image_url),
        updatedAt: study.updated_at,
        sections,
      };
    } catch {
      return null;
    }
  },
);

/**
 * Previous/next studies in the Work-page order (featured first, then
 * `work_sort`). Cyclic: the first study's previous is the last. Only projects
 * with a published case study are included.
 */
export const getCaseStudyNeighbors = cache(
  async (slug: string): Promise<CaseStudyNeighbors> => {
    const empty: CaseStudyNeighbors = { previous: null, next: null };
    try {
      const supabase = createPublicClient();

      const { data: studyData, error: studyError } = await supabase
        .from("case_studies")
        .select("project_id")
        .eq("published", true);

      if (studyError || !studyData || studyData.length === 0) return empty;

      const ids = Array.from(
        new Set(
          (studyData as { project_id: string }[]).map(
            (row) => row.project_id,
          ),
        ),
      );

      const { data: projectData, error: projectError } = await supabase
        .from("projects")
        .select(
          "id, slug, title, card_title, work_title, work_slot, work_sort",
        )
        .in("id", ids)
        .eq("published", true);

      if (projectError || !projectData) return empty;

      const ordered = (projectData as ProjectRow[])
        .filter((row) => Boolean(row.slug))
        .sort((a, b) => {
          const aRank = a.work_slot === "featured" ? 0 : 1;
          const bRank = b.work_slot === "featured" ? 0 : 1;
          if (aRank !== bRank) return aRank - bRank;
          return (a.work_sort ?? 0) - (b.work_sort ?? 0);
        });

      const index = ordered.findIndex((row) => row.slug === slug);
      if (index < 0 || ordered.length < 2) return empty;

      const previous = ordered[(index - 1 + ordered.length) % ordered.length];
      const next = ordered[(index + 1) % ordered.length];

      return {
        previous: { slug: previous.slug, title: projectTitle(previous) },
        next: { slug: next.slug, title: projectTitle(next) },
      };
    } catch {
      return empty;
    }
  },
);

/** Slugs (with `updated_at`) for every published study. */
export const getCaseStudySlugs = cache(
  async (): Promise<CaseStudySlug[]> => {
    try {
      const supabase = createPublicClient();

      const { data: studyData, error: studyError } = await supabase
        .from("case_studies")
        .select("project_id, updated_at")
        .eq("published", true);

      if (studyError || !studyData || studyData.length === 0) return [];

      const ids = Array.from(
        new Set(
          (studyData as { project_id: string }[]).map(
            (row) => row.project_id,
          ),
        ),
      );

      const { data: projectData, error: projectError } = await supabase
        .from("projects")
        .select("id, slug")
        .in("id", ids)
        .eq("published", true);

      if (projectError || !projectData) return [];

      const slugById = new Map(
        (projectData as { id: string; slug: string }[]).map((row) => [
          row.id,
          row.slug,
        ]),
      );

      return (
        studyData as { project_id: string; updated_at: string }[]
      ).flatMap((row) => {
        const slug = slugById.get(row.project_id);
        return slug ? [{ slug, updatedAt: row.updated_at }] : [];
      });
    } catch {
      return [];
    }
  },
);

/** Published case studies in /work order, for "see more" link lists. */
export const getCaseStudyLinks = cache(
  async (): Promise<CaseStudyNeighbor[]> => {
    try {
      const supabase = createPublicClient();

      const { data: studyData, error: studyError } = await supabase
        .from("case_studies")
        .select("project_id")
        .eq("published", true);

      if (studyError || !studyData || studyData.length === 0) return [];

      const ids = Array.from(
        new Set(
          (studyData as { project_id: string }[]).map(
            (row) => row.project_id,
          ),
        ),
      );

      const { data: projectData, error: projectError } = await supabase
        .from("projects")
        .select("id, slug, title, card_title, work_title, work_slot, work_sort")
        .in("id", ids)
        .eq("published", true);

      if (projectError || !projectData) return [];

      return (projectData as ProjectRow[])
        .filter((row) => Boolean(row.slug))
        .sort((a, b) => {
          const aRank = a.work_slot === "featured" ? 0 : 1;
          const bRank = b.work_slot === "featured" ? 0 : 1;
          if (aRank !== bRank) return aRank - bRank;
          return (a.work_sort ?? 0) - (b.work_sort ?? 0);
        })
        .map((row) => ({ slug: row.slug, title: projectTitle(row) }));
    } catch {
      return [];
    }
  },
);
