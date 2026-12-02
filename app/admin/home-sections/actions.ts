"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import {
  insertHomeRow,
  updateHomeRow,
  deleteHomeRow,
  setHomeRowPublished,
  reorderHomeRows,
} from "@/lib/supabase/site-content";
import { createClient } from "@/lib/supabase/server";
import {
  parseFieldValue,
  type FieldDef,
} from "@/components/admin/table-editor/field-defs";
import {
  SECTION_TABLES,
  ABOUT_FIELDS,
  CONTACT_FIELDS,
  HEAD_FIELDS,
  HEAD_KEYS as HEAD_KEY_DEFS,
  headFieldsForKey,
  type TableConfig,
} from "@/components/admin/table-editor/table-configs";

export interface ActionResult {
  success: boolean;
  error?: string;
}

/* ─── Allow-lists (never trust table names from the client) ─── */

const TABLE_CONFIGS: Record<string, TableConfig> = Object.fromEntries(
  SECTION_TABLES.map((config) => [config.table, config]),
);

const SINGLE_ROW_FIELDS: Record<string, FieldDef[]> = {
  home_section_heads: HEAD_FIELDS,
  home_about: ABOUT_FIELDS,
  home_contact: CONTACT_FIELDS,
};

const HEAD_KEYS = new Set(HEAD_KEY_DEFS.map((entry) => entry.key));

function revalidate(table?: string) {
  revalidatePath("/", "layout");
  if (table?.startsWith("work_")) {
    revalidatePath("/work");
  }
}

/* ─── Validation helpers ──────────────────────────────── */

function buildPayload(
  fields: FieldDef[],
  formData: FormData,
): { values?: Record<string, unknown>; error?: string } {
  const values: Record<string, unknown> = {};

  for (const field of fields) {
    if (field.readOnly) continue;
    const parsed = parseFieldValue(field, formData.get(field.name) as string | null);
    if (parsed.error) return { error: parsed.error };
    values[field.name] = parsed.value;
  }

  return { values };
}

async function loadOrderedIds(table: string): Promise<string[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(table)
    .select("id, sort_order")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => (row as { id: string }).id);
}

/* ─── List editors: create / update / delete / publish / move ─ */

export async function createRow(
  table: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const config = TABLE_CONFIGS[table];
  if (!config) return { success: false, error: "Unknown section." };

  const { values, error } = buildPayload(config.fields, formData);
  if (error || !values) return { success: false, error };

  try {
    await insertHomeRow(config.table, { ...config.defaults, ...values });
  } catch (e) {
    console.error("[Admin] Create landing row error:", e);
    return { success: false, error: `Failed to add ${config.noun}.` };
  }

  revalidate(config.table);
  return { success: true };
}

export async function updateRow(
  table: string,
  id: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const config = TABLE_CONFIGS[table];
  if (!config) return { success: false, error: "Unknown section." };

  const { values, error } = buildPayload(config.fields, formData);
  if (error || !values) return { success: false, error };

  try {
    await updateHomeRow(config.table, id, values);
  } catch (e) {
    console.error("[Admin] Update landing row error:", e);
    return { success: false, error: `Failed to save ${config.noun}.` };
  }

  revalidate(config.table);
  return { success: true };
}

export async function deleteRow(table: string, id: string): Promise<void> {
  await requireAuth();

  const config = TABLE_CONFIGS[table];
  if (!config) throw new Error("Unknown section.");

  await deleteHomeRow(config.table, id);
  revalidate(config.table);
}

export async function setRowPublished(
  table: string,
  id: string,
  published: boolean,
): Promise<void> {
  await requireAuth();

  const config = TABLE_CONFIGS[table];
  if (!config) throw new Error("Unknown section.");

  await setHomeRowPublished(config.table, id, published);
  revalidate(config.table);
}

export async function moveRow(
  table: string,
  id: string,
  direction: "up" | "down",
): Promise<void> {
  await requireAuth();

  const config = TABLE_CONFIGS[table];
  if (!config) throw new Error("Unknown section.");
  if (direction !== "up" && direction !== "down") {
    throw new Error("Invalid direction.");
  }

  const ids = await loadOrderedIds(config.table);
  const index = ids.indexOf(id);
  const target = direction === "up" ? index - 1 : index + 1;

  if (index === -1 || target < 0 || target >= ids.length) return;

  [ids[index], ids[target]] = [ids[target], ids[index]];
  await reorderHomeRows(config.table, ids);
  revalidate(config.table);
}

/* ─── Single-row editors: save ────────────────────────── */

export async function saveSingleRow(
  table: string,
  id: string | null,
  scope: Record<string, string> | null,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const fields = SINGLE_ROW_FIELDS[table];
  if (!fields) return { success: false, error: "Unknown section." };

  // Section heads only render a subset of their columns per section; validate
  // (and write) exactly that subset so hidden fields are never nulled out.
  const scopeKey = scope?.key;
  let activeFields = fields;
  if (table === "home_section_heads" && scopeKey) {
    if (!HEAD_KEYS.has(scopeKey)) {
      return { success: false, error: "Unknown section heading." };
    }
    activeFields = headFieldsForKey(scopeKey);
  }

  const { values, error } = buildPayload(activeFields, formData);
  if (error || !values) return { success: false, error };

  // Only home_section_heads carries an extra fixed `key` column on insert.
  const extra: Record<string, unknown> = {};
  if (table === "home_section_heads" && scopeKey) {
    extra.key = scopeKey;
  }

  try {
    if (id) {
      await updateHomeRow(table, id, values);
    } else {
      await insertHomeRow(table, { ...extra, ...values });
    }
  } catch (e) {
    console.error("[Admin] Save landing section error:", e);
    return { success: false, error: "Failed to save this section." };
  }

  revalidate(table);
  return { success: true };
}
