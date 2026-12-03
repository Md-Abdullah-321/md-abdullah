/**
 * Admin data access for case studies (/work/[slug]).
 *
 * Uses the authenticated server client (RLS grants `authenticated` full access).
 * Reads are used by the server pages; mutations throw so the calling server
 * action can surface a message. Block jsonb is coerced with the same module the
 * public renderer uses.
 */

import { createClient } from "./server";
import {
  CASE_STUDY_BLOCK_KINDS,
  normalizeBlockContent,
  type CaseStudyBlock,
  type CaseStudyBlockKind,
} from "@/lib/content/case-study-blocks";

/* ─── Page template (singleton) ───────────────────────── */

/** Raw `case_study_page` row so the editor can show every column. */
export interface CaseStudyPageAdminRow {
  id: string;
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
  updated_at: string;
}

export async function getCaseStudyPageAdmin(): Promise<CaseStudyPageAdminRow | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("case_study_page")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return (data as CaseStudyPageAdminRow | null) ?? null;
}

/* ─── List + candidate projects ───────────────────────── */

export interface CaseStudyKpi {
  value: string;
  label: string;
}

export interface CaseStudyAdminListRow {
  id: string;
  projectId: string;
  projectTitle: string;
  slug: string;
  published: boolean;
  sectionCount: number;
  blockCount: number;
  updatedAt: string;
}

export interface CaseStudyCandidateProject {
  id: string;
  title: string;
  slug: string;
}

interface AdminProjectRow {
  id: string;
  slug: string;
  title: string;
  card_title: string | null;
  work_title: string | null;
  sort_order: number | null;
}

function textOrNull(value: string | null | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed === "" ? null : trimmed;
}

function projectTitle(row: AdminProjectRow): string {
  return textOrNull(row.work_title) ?? textOrNull(row.card_title) ?? row.title;
}

/**
 * Every case study with its project, plus the projects that do not have one yet
 * (so the list can offer "Create case study").
 */
export async function getCaseStudiesAdmin(): Promise<{
  studies: CaseStudyAdminListRow[];
  availableProjects: CaseStudyCandidateProject[];
}> {
  const supabase = await createClient();

  const [projectsRes, studiesRes, sectionsRes, blocksRes] = await Promise.all([
    supabase
      .from("projects")
      .select("id, slug, title, card_title, work_title, sort_order")
      .order("sort_order", { ascending: true }),
    supabase
      .from("case_studies")
      .select("id, project_id, published, updated_at"),
    supabase.from("case_study_sections").select("id, case_study_id"),
    supabase.from("case_study_blocks").select("id, section_id"),
  ]);

  if (projectsRes.error) throw projectsRes.error;
  if (studiesRes.error) throw studiesRes.error;
  if (sectionsRes.error) throw sectionsRes.error;
  if (blocksRes.error) throw blocksRes.error;

  const projects = (projectsRes.data ?? []) as AdminProjectRow[];
  const projectById = new Map(projects.map((row) => [row.id, row]));

  const sections = (sectionsRes.data ?? []) as {
    id: string;
    case_study_id: string;
  }[];

  const blocksPerSection = new Map<string, number>();
  for (const block of (blocksRes.data ?? []) as { section_id: string }[]) {
    blocksPerSection.set(
      block.section_id,
      (blocksPerSection.get(block.section_id) ?? 0) + 1,
    );
  }

  const sectionCountByStudy = new Map<string, number>();
  const blockCountByStudy = new Map<string, number>();
  for (const section of sections) {
    sectionCountByStudy.set(
      section.case_study_id,
      (sectionCountByStudy.get(section.case_study_id) ?? 0) + 1,
    );
    const count = blocksPerSection.get(section.id) ?? 0;
    if (count > 0) {
      blockCountByStudy.set(
        section.case_study_id,
        (blockCountByStudy.get(section.case_study_id) ?? 0) + count,
      );
    }
  }

  const studies: CaseStudyAdminListRow[] = (
    studiesRes.data as {
      id: string;
      project_id: string;
      published: boolean;
      updated_at: string;
    }[]
  )
    .flatMap((study) => {
      const project = projectById.get(study.project_id);
      if (!project) return [];
      return [
        {
          id: study.id,
          projectId: study.project_id,
          projectTitle: projectTitle(project),
          slug: project.slug,
          published: study.published,
          sectionCount: sectionCountByStudy.get(study.id) ?? 0,
          blockCount: blockCountByStudy.get(study.id) ?? 0,
          updatedAt: study.updated_at,
        },
      ];
    })
    .sort((a, b) => a.projectTitle.localeCompare(b.projectTitle));

  const taken = new Set(
    (studiesRes.data as { project_id: string }[]).map((row) => row.project_id),
  );
  const availableProjects: CaseStudyCandidateProject[] = projects
    .filter((project) => !taken.has(project.id))
    .map((project) => ({
      id: project.id,
      title: projectTitle(project),
      slug: project.slug,
    }));

  return { studies, availableProjects };
}

/* ─── Study detail (sections + blocks) ────────────────── */

export interface CaseStudyAdminBlock {
  id: string;
  kind: CaseStudyBlockKind;
  sortOrder: number;
  published: boolean;
  content: CaseStudyBlock["content"];
}

export interface CaseStudyAdminSection {
  id: string;
  eyebrow: string | null;
  heading: string | null;
  published: boolean;
  sortOrder: number;
  blocks: CaseStudyAdminBlock[];
}

export interface CaseStudyAdmin {
  id: string;
  projectId: string;
  projectTitle: string;
  slug: string;
  published: boolean;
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
  sideCtaText: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImageUrl: string | null;
  sections: CaseStudyAdminSection[];
}

interface StudyRow {
  id: string;
  project_id: string;
  published: boolean;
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
}

function textArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function toKpis(value: unknown): CaseStudyKpi[] {
  if (!Array.isArray(value)) return [];
  const kpis: CaseStudyKpi[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    if (typeof record.value !== "string" || typeof record.label !== "string") {
      continue;
    }
    const value = record.value.trim();
    const label = record.label.trim();
    if (!value && !label) continue;
    kpis.push({ value, label });
  }
  return kpis;
}

function isBlockKind(value: string): value is CaseStudyBlockKind {
  return (CASE_STUDY_BLOCK_KINDS as readonly string[]).includes(value);
}

export async function getCaseStudyAdmin(
  id: string,
): Promise<CaseStudyAdmin | null> {
  const supabase = await createClient();

  const { data: studyData, error: studyError } = await supabase
    .from("case_studies")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (studyError) throw studyError;
  if (!studyData) return null;
  const study = studyData as StudyRow;

  const { data: projectData, error: projectError } = await supabase
    .from("projects")
    .select("id, slug, title, card_title, work_title")
    .eq("id", study.project_id)
    .maybeSingle();

  if (projectError) throw projectError;
  if (!projectData) return null;
  const project = projectData as AdminProjectRow;

  const { data: sectionData, error: sectionError } = await supabase
    .from("case_study_sections")
    .select("id, eyebrow, heading, published, sort_order")
    .eq("case_study_id", id)
    .order("sort_order", { ascending: true });

  if (sectionError) throw sectionError;
  const sectionRows = (sectionData ?? []) as {
    id: string;
    eyebrow: string | null;
    heading: string | null;
    published: boolean;
    sort_order: number;
  }[];

  const sectionIds = sectionRows.map((row) => row.id);
  let blockRows: {
    id: string;
    section_id: string;
    sort_order: number;
    kind: string;
    content: unknown;
    published: boolean;
  }[] = [];

  if (sectionIds.length > 0) {
    const { data: blockData, error: blockError } = await supabase
      .from("case_study_blocks")
      .select("id, section_id, sort_order, kind, content, published")
      .in("section_id", sectionIds)
      .order("sort_order", { ascending: true });

    if (blockError) throw blockError;
    blockRows = (blockData ?? []) as typeof blockRows;
  }

  const blocksBySection = new Map<string, CaseStudyAdminBlock[]>();
  for (const row of blockRows) {
    if (!isBlockKind(row.kind)) continue;
    const list = blocksBySection.get(row.section_id) ?? [];
    list.push({
      id: row.id,
      kind: row.kind,
      sortOrder: row.sort_order,
      published: row.published,
      content: normalizeBlockContent(row.kind, row.content),
    });
    blocksBySection.set(row.section_id, list);
  }

  const sections: CaseStudyAdminSection[] = sectionRows.map((section) => ({
    id: section.id,
    eyebrow: textOrNull(section.eyebrow),
    heading: textOrNull(section.heading),
    published: section.published,
    sortOrder: section.sort_order,
    blocks: blocksBySection.get(section.id) ?? [],
  }));

  return {
    id: study.id,
    projectId: study.project_id,
    projectTitle: projectTitle(project),
    slug: project.slug,
    published: study.published,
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
    results: toKpis(study.results).slice(0, 3),
    kpis: toKpis(study.kpis),
    snapshotClient: textOrNull(study.snapshot_client),
    snapshotCategory: textOrNull(study.snapshot_category),
    snapshotRole: textOrNull(study.snapshot_role),
    builtWith: textArray(study.built_with),
    sideCtaText: textOrNull(study.side_cta_text),
    seoTitle: textOrNull(study.seo_title),
    seoDescription: textOrNull(study.seo_description),
    ogImageUrl: textOrNull(study.og_image_url),
    sections,
  };
}

/** Every study slug (published or not), for template-wide revalidation. */
export async function getAllCaseStudySlugs(): Promise<string[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("case_studies")
    .select("projects(slug)");

  if (error) throw error;
  return (data ?? []).flatMap((row) => {
    const project = (
      row as unknown as { projects: { slug: string } | null }
    ).projects;
    return project?.slug ? [project.slug] : [];
  });
}

/** Slug of the project behind a study, used for targeted revalidation. */
export async function getCaseStudySlug(id: string): Promise<string | null> {
  const supabase = await createClient();
  const { data: study, error } = await supabase
    .from("case_studies")
    .select("project_id")
    .eq("id", id)
    .maybeSingle();

  if (error || !study) return null;

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("slug")
    .eq("id", (study as { project_id: string }).project_id)
    .maybeSingle();

  if (projectError || !project) return null;
  return (project as { slug: string }).slug;
}

/** Existing study for a project (drives the project page "Case study" card). */
export async function getCaseStudyIdByProject(
  projectId: string,
): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("case_studies")
    .select("id")
    .eq("project_id", projectId)
    .maybeSingle();

  if (error) throw error;
  return (data as { id: string } | null)?.id ?? null;
}

/* ─── Mutations (throw on error) ──────────────────────── */

export async function updateCaseStudyPage(
  id: string,
  values: Record<string, unknown>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("case_study_page")
    .update(values)
    .eq("id", id);
  if (error) throw error;
}

/** Create the study row for a project. Returns the new id. */
export async function createCaseStudy(
  projectId: string,
  headline: string,
): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("case_studies")
    .insert({ project_id: projectId, headline })
    .select("id")
    .single();

  if (error) throw error;
  return (data as { id: string }).id;
}

export async function updateCaseStudy(
  id: string,
  values: Record<string, unknown>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("case_studies")
    .update(values)
    .eq("id", id);
  if (error) throw error;
}

export async function insertSection(
  caseStudyId: string,
  values: Record<string, unknown>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("case_study_sections")
    .insert({ case_study_id: caseStudyId, ...values });
  if (error) throw error;
}

export async function updateSection(
  id: string,
  values: Record<string, unknown>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("case_study_sections")
    .update(values)
    .eq("id", id);
  if (error) throw error;
}

export async function deleteSection(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("case_study_sections")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

export async function insertBlock(
  sectionId: string,
  kind: CaseStudyBlockKind,
  content: Record<string, unknown>,
  sortOrder: number,
  published: boolean,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("case_study_blocks").insert({
    section_id: sectionId,
    kind,
    content,
    sort_order: sortOrder,
    published,
  });
  if (error) throw error;
}

export async function updateBlock(
  id: string,
  values: Record<string, unknown>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("case_study_blocks")
    .update(values)
    .eq("id", id);
  if (error) throw error;
}

export async function deleteBlock(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("case_study_blocks")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

/** Ids of a study's sections, in display order. */
export async function getOrderedSectionIds(
  caseStudyId: string,
): Promise<string[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("case_study_sections")
    .select("id")
    .eq("case_study_id", caseStudyId)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => (row as { id: string }).id);
}

/** Ids of a section's blocks, in display order. */
export async function getOrderedBlockIds(sectionId: string): Promise<string[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("case_study_blocks")
    .select("id")
    .eq("section_id", sectionId)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => (row as { id: string }).id);
}

/** Persist a new `sort_order` for every id, in the given order. */
export async function reorderCaseStudyRows(
  table: "case_study_sections" | "case_study_blocks",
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
