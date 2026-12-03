"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import {
  createCaseStudy,
  deleteBlock,
  deleteSection,
  getAllCaseStudySlugs,
  getCaseStudyIdByProject,
  getCaseStudySlug,
  insertBlock,
  insertSection,
  reorderCaseStudyRows,
  toKpis,
  updateBlock,
  updateCaseStudy,
  updateCaseStudyPage,
  updateSection,
  getOrderedBlockIds,
  getOrderedSectionIds,
} from "@/lib/supabase/case-study-admin";
import {
  parseFieldValue,
  type FieldDef,
  linesToArray,
} from "@/components/admin/table-editor/field-defs";
import {
  CASE_STUDY_BLOCK_KINDS,
  normalizeBlockContent,
  type CaseStudyBlockKind,
} from "@/lib/content/case-study-blocks";
import {
  CASE_STUDY_PAGE_FIELDS,
  STUDY_BASICS_FIELDS,
  STUDY_SEO_FIELDS,
  STUDY_SNAPSHOT_FIELDS,
  STUDY_VIDEO_FIELDS,
} from "./config";

export interface ActionResult {
  success: boolean;
  error?: string;
}

/* ─── Allow-lists (never trust table / column / kind from the client) ─── */

const STUDY_SCOPES: Record<string, FieldDef[]> = {
  basics: STUDY_BASICS_FIELDS,
  video: STUDY_VIDEO_FIELDS,
  snapshot: STUDY_SNAPSHOT_FIELDS,
  seo: STUDY_SEO_FIELDS,
};

const BLOCK_KINDS = new Set<string>(CASE_STUDY_BLOCK_KINDS);

const MAX_SECTIONS = 20;
const MAX_BLOCKS_PER_SECTION = 40;
const MAX_KPIS = 3;
const MAX_RESULTS = 3;
const RESULT_VALUE_MAX = 24;
const RESULT_LABEL_MAX = 120;

function isBlockKind(value: string): value is CaseStudyBlockKind {
  return BLOCK_KINDS.has(value);
}

async function guard(): Promise<string | null> {
  try {
    await requireAuth();
    return null;
  } catch {
    return "Authentication required.";
  }
}

/** Revalidate the public study pages, the index, sitemap and admin views. */
function revalidateStudy(slug?: string | null, studyId?: string | null) {
  revalidatePath("/work");
  revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/work/${slug}`);
  revalidatePath("/admin/case-studies");
  if (studyId) revalidatePath(`/admin/case-studies/${studyId}`);
}

function buildPayload(
  fields: FieldDef[],
  formData: FormData,
): { values?: Record<string, unknown>; error?: string } {
  const values: Record<string, unknown> = {};
  for (const field of fields) {
    if (field.readOnly) continue;
    const parsed = parseFieldValue(
      field,
      formData.get(field.name) as string | null,
    );
    if (parsed.error) return { error: parsed.error };
    values[field.name] = parsed.value;
  }
  return { values };
}

/* ─── Page template ───────────────────────────────────── */

export async function saveCaseStudyPage(
  id: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  const { values, error } = buildPayload(CASE_STUDY_PAGE_FIELDS, formData);
  if (error || !values) return { success: false, error };

  try {
    await updateCaseStudyPage(id, values);
  } catch (e) {
    console.error("[Admin] Save case study template error:", e);
    return { success: false, error: "Failed to save the page template." };
  }

  // Template copy is shared by every study page.
  try {
    for (const slug of await getAllCaseStudySlugs()) {
      revalidatePath(`/work/${slug}`);
    }
  } catch (e) {
    console.error("[Admin] Revalidate case study pages error:", e);
  }
  revalidatePath("/work");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/case-studies/template");

  return { success: true };
}

/* ─── Create study for a project ──────────────────────── */

export async function createCaseStudyForProject(
  projectId: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  const headline = String(formData.get("headline") ?? "").trim();
  if (!headline) {
    return { success: false, error: "Headline is required." };
  }
  if (headline.length > 200) {
    return {
      success: false,
      error: "Headline must be under 200 characters.",
    };
  }

  let newId: string;
  try {
    const existing = await getCaseStudyIdByProject(projectId);
    if (existing) {
      return { success: false, error: "This project already has a case study." };
    }

    newId = await createCaseStudy(projectId, headline);
    const slug = await getCaseStudySlug(newId);
    revalidateStudy(slug, newId);
  } catch (e) {
    console.error("[Admin] Create case study error:", e);
    return { success: false, error: "Failed to create the case study." };
  }

  // Outside the try/catch: `redirect` throws internally and must not be caught.
  redirect(`/admin/case-studies/${newId}`);
}

/* ─── Study: basics / video / snapshot / seo (per card) ── */

export async function saveStudyCard(
  studyId: string,
  scope: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  const fields = STUDY_SCOPES[scope];
  if (!fields) return { success: false, error: "Unknown section." };

  const { values, error } = buildPayload(fields, formData);
  if (error || !values) return { success: false, error };

  try {
    await updateCaseStudy(studyId, values);
  } catch (e) {
    console.error("[Admin] Save case study error:", e);
    return { success: false, error: "Failed to save this section." };
  }

  const slug = await getCaseStudySlug(studyId);
  revalidateStudy(slug, studyId);
  return { success: true };
}

/* ─── Study: KPIs (repeated value/label inputs) ───────── */

export async function saveStudyKpis(
  studyId: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  const values = formData.getAll("kpi_value").map((v) => String(v));
  const labels = formData.getAll("kpi_label").map((v) => String(v));

  const rawKpis = values.slice(0, MAX_KPIS).map((value, index) => ({
    value,
    label: labels[index] ?? "",
  }));

  const kpis = toKpis(rawKpis).slice(0, MAX_KPIS);

  try {
    await updateCaseStudy(studyId, { kpis });
  } catch (e) {
    console.error("[Admin] Save case study KPIs error:", e);
    return { success: false, error: "Failed to save the KPIs." };
  }

  const slug = await getCaseStudySlug(studyId);
  revalidateStudy(slug, studyId);
  return { success: true };
}

/* ─── Study: results strip (heading + up to 3 value/label) ─── */

export async function saveStudyResults(
  studyId: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  const heading = String(formData.get("results_heading") ?? "").trim();
  if (heading.length > 120) {
    return {
      success: false,
      error: "The results heading must be under 120 characters.",
    };
  }

  const values = formData.getAll("result_value").map((v) => String(v).trim());
  const labels = formData.getAll("result_label").map((v) => String(v).trim());

  const rows = values
    .slice(0, MAX_RESULTS)
    .map((value, index) => ({ value, label: labels[index] ?? "" }))
    .filter((row) => row.value && row.label);

  if (rows.some((row) => row.value.length > RESULT_VALUE_MAX)) {
    return {
      success: false,
      error: `Each result value must be ${RESULT_VALUE_MAX} characters or fewer.`,
    };
  }
  if (rows.some((row) => row.label.length > RESULT_LABEL_MAX)) {
    return {
      success: false,
      error: `Each result label must be ${RESULT_LABEL_MAX} characters or fewer.`,
    };
  }

  try {
    await updateCaseStudy(studyId, {
      results_heading: heading || null,
      results: rows,
    });
  } catch (e) {
    console.error("[Admin] Save case study results error:", e);
    return { success: false, error: "Failed to save the results." };
  }

  const slug = await getCaseStudySlug(studyId);
  revalidateStudy(slug, studyId);
  return { success: true };
}

/* ─── Study: publish toggle + delete ──────────────────── */

export async function setStudyPublished(
  studyId: string,
  published: boolean,
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  try {
    await updateCaseStudy(studyId, { published });
  } catch (e) {
    console.error("[Admin] Publish case study error:", e);
    return { success: false, error: "Failed to update the study." };
  }

  const slug = await getCaseStudySlug(studyId);
  revalidateStudy(slug, studyId);
  return { success: true };
}

/* ─── Sections ────────────────────────────────────────── */

async function sectionCount(caseStudyId: string): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("case_study_sections")
    .select("id", { count: "exact", head: true })
    .eq("case_study_id", caseStudyId);
  if (error) throw error;
  return count ?? 0;
}

export async function addSection(
  studyId: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  const eyebrow = String(formData.get("eyebrow") ?? "").trim();
  const heading = String(formData.get("heading") ?? "").trim();

  if (!heading) return { success: false, error: "Heading is required." };
  if (heading.length > 200) {
    return { success: false, error: "Heading must be under 200 characters." };
  }
  if (eyebrow.length > 80) {
    return { success: false, error: "Eyebrow must be under 80 characters." };
  }

  try {
    if ((await sectionCount(studyId)) >= MAX_SECTIONS) {
      return {
        success: false,
        error: `A study can have at most ${MAX_SECTIONS} sections.`,
      };
    }
    const order = await getOrderedSectionIds(studyId);
    await insertSection(studyId, {
      eyebrow: eyebrow || null,
      heading,
      sort_order: order.length,
    });
  } catch (e) {
    console.error("[Admin] Add case study section error:", e);
    return { success: false, error: "Failed to add the section." };
  }

  const slug = await getCaseStudySlug(studyId);
  revalidateStudy(slug, studyId);
  return { success: true };
}

export async function updateSectionFields(
  sectionId: string,
  studyId: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  const eyebrow = String(formData.get("eyebrow") ?? "").trim();
  const heading = String(formData.get("heading") ?? "").trim();
  const published = formData.get("published") === "on";

  if (!heading) return { success: false, error: "Heading is required." };
  if (heading.length > 200) {
    return { success: false, error: "Heading must be under 200 characters." };
  }
  if (eyebrow.length > 80) {
    return { success: false, error: "Eyebrow must be under 80 characters." };
  }

  try {
    await updateSection(sectionId, {
      eyebrow: eyebrow || null,
      heading,
      published,
    });
  } catch (e) {
    console.error("[Admin] Update case study section error:", e);
    return { success: false, error: "Failed to save the section." };
  }

  const slug = await getCaseStudySlug(studyId);
  revalidateStudy(slug, studyId);
  return { success: true };
}

export async function removeSection(
  sectionId: string,
  studyId: string,
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  try {
    await deleteSection(sectionId);
  } catch (e) {
    console.error("[Admin] Delete case study section error:", e);
    return { success: false, error: "Failed to delete the section." };
  }

  const slug = await getCaseStudySlug(studyId);
  revalidateStudy(slug, studyId);
  return { success: true };
}

export async function moveSection(
  sectionId: string,
  studyId: string,
  direction: "up" | "down",
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };
  if (direction !== "up" && direction !== "down") {
    return { success: false, error: "Invalid direction." };
  }

  try {
    const ids = await getOrderedSectionIds(studyId);
    const index = ids.indexOf(sectionId);
    const target = direction === "up" ? index - 1 : index + 1;
    if (index === -1 || target < 0 || target >= ids.length) {
      return { success: true };
    }
    [ids[index], ids[target]] = [ids[target], ids[index]];
    await reorderCaseStudyRows("case_study_sections", ids);
  } catch (e) {
    console.error("[Admin] Move case study section error:", e);
    return { success: false, error: "Failed to reorder the sections." };
  }

  const slug = await getCaseStudySlug(studyId);
  revalidateStudy(slug, studyId);
  return { success: true };
}

/* ─── Blocks ──────────────────────────────────────────── */

async function blockCount(sectionId: string): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("case_study_blocks")
    .select("id", { count: "exact", head: true })
    .eq("section_id", sectionId);
  if (error) throw error;
  return count ?? 0;
}

/** Read the generated block fields from the form into a normalized content object. */
function readBlockContent(kind: CaseStudyBlockKind, formData: FormData): Record<string, unknown> {
  const raw: Record<string, unknown> = {};

  const text = (name: string) => String(formData.get(name) ?? "").trim();

  switch (kind) {
    case "paragraph":
    case "note":
    case "pull":
      raw.text = text("text");
      break;
    case "states":
      raw.items = linesToArray(String(formData.get("items") ?? ""));
      break;
    case "figure":
      raw.image_url = text("image_url");
      raw.alt = text("alt");
      raw.caption = text("caption");
      break;
    case "flow": {
      const nodes = linesToArray(String(formData.get("nodes") ?? ""));
      const branchNodes = formData.getAll("branch_node").map((v) => String(v).trim());
      const branchKinds = formData.getAll("branch_kind").map((v) => String(v).trim());
      const branchNext = formData.getAll("branch_next").map((v) => String(v).trim());
      raw.label = text("label");
      raw.nodes = nodes;
      raw.branch_label = text("branch_label");
      raw.branches = branchNodes.map((node, index) => ({
        node,
        kind: branchKinds[index] ?? "none",
        next: branchNext[index] ?? "",
      }));
      break;
    }
    case "before_after":
      raw.before_title = text("before_title");
      raw.before_items = linesToArray(String(formData.get("before_items") ?? ""));
      raw.after_title = text("after_title");
      raw.after_items = linesToArray(String(formData.get("after_items") ?? ""));
      break;
    case "proof":
      raw.context = text("context");
      raw.paragraphs = linesToArray(String(formData.get("paragraphs") ?? ""));
      raw.name = text("name");
      raw.role = text("role");
      raw.initials = text("initials");
      raw.source = text("source");
      raw.rating = Number.parseInt(String(formData.get("rating") ?? "5"), 10);
      break;
    default:
      break;
  }

  return normalizeBlockContent(kind, raw) as unknown as Record<string, unknown>;
}

export async function addBlock(
  sectionId: string,
  studyId: string,
  kind: string,
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  if (!isBlockKind(kind)) {
    return { success: false, error: "Unknown block type." };
  }

  try {
    if ((await blockCount(sectionId)) >= MAX_BLOCKS_PER_SECTION) {
      return {
        success: false,
        error: `A section can have at most ${MAX_BLOCKS_PER_SECTION} blocks.`,
      };
    }
    const order = await getOrderedBlockIds(sectionId);
    await insertBlock(
      sectionId,
      kind,
      normalizeBlockContent(kind, {}) as unknown as Record<string, unknown>,
      order.length,
      true,
    );
  } catch (e) {
    console.error("[Admin] Add case study block error:", e);
    return { success: false, error: "Failed to add the block." };
  }

  const slug = await getCaseStudySlug(studyId);
  revalidateStudy(slug, studyId);
  return { success: true };
}

export async function updateBlockFields(
  blockId: string,
  studyId: string,
  kind: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  if (!isBlockKind(kind)) {
    return { success: false, error: "Unknown block type." };
  }

  const content = readBlockContent(kind, formData);
  const published = formData.get("published") === "on";

  // Empty blocks are allowed (they simply render nothing) but every field is
  // coerced through the shared normalizer, so malformed input is dropped.
  try {
    await updateBlock(blockId, { content, published });
  } catch (e) {
    console.error("[Admin] Update case study block error:", e);
    return { success: false, error: "Failed to save the block." };
  }

  const slug = await getCaseStudySlug(studyId);
  revalidateStudy(slug, studyId);
  return { success: true };
}

export async function removeBlock(
  blockId: string,
  studyId: string,
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  try {
    await deleteBlock(blockId);
  } catch (e) {
    console.error("[Admin] Delete case study block error:", e);
    return { success: false, error: "Failed to delete the block." };
  }

  const slug = await getCaseStudySlug(studyId);
  revalidateStudy(slug, studyId);
  return { success: true };
}

export async function setBlockPublished(
  blockId: string,
  studyId: string,
  published: boolean,
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  try {
    await updateBlock(blockId, { published });
  } catch (e) {
    console.error("[Admin] Publish case study block error:", e);
    return { success: false, error: "Failed to update the block." };
  }

  const slug = await getCaseStudySlug(studyId);
  revalidateStudy(slug, studyId);
  return { success: true };
}

export async function moveBlock(
  blockId: string,
  sectionId: string,
  studyId: string,
  direction: "up" | "down",
): Promise<ActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };
  if (direction !== "up" && direction !== "down") {
    return { success: false, error: "Invalid direction." };
  }

  try {
    const ids = await getOrderedBlockIds(sectionId);
    const index = ids.indexOf(blockId);
    const target = direction === "up" ? index - 1 : index + 1;
    if (index === -1 || target < 0 || target >= ids.length) {
      return { success: true };
    }
    [ids[index], ids[target]] = [ids[target], ids[index]];
    await reorderCaseStudyRows("case_study_blocks", ids);
  } catch (e) {
    console.error("[Admin] Move case study block error:", e);
    return { success: false, error: "Failed to reorder the blocks." };
  }

  const slug = await getCaseStudySlug(studyId);
  revalidateStudy(slug, studyId);
  return { success: true };
}

