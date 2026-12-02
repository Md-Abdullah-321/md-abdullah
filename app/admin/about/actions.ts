"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import {
  createAboutItem,
  deleteAboutItem,
  getAboutItemIds,
  nextAboutItemOrder,
  reorderAboutItems,
  setAboutItemPublished,
  updateAboutItem,
  updateAboutPage,
} from "@/lib/supabase/about-admin";
import type { AboutItemKind } from "@/lib/supabase/about-content";
import {
  parseFieldValue,
  type FieldDef,
} from "@/components/admin/table-editor/field-defs";
import {
  ABOUT_ITEM_CONFIGS,
  ABOUT_PAGE_GROUPS,
} from "@/components/admin/table-editor/table-configs";

export interface ActionResult {
  success: boolean;
  error?: string;
}

/* ─── Allow-lists (never trust table / group / kind from the client) ─── */

const PAGE_GROUPS = new Map(
  ABOUT_PAGE_GROUPS.map((group) => [group.id, group]),
);

function itemConfig(kind: string) {
  return Object.prototype.hasOwnProperty.call(ABOUT_ITEM_CONFIGS, kind)
    ? ABOUT_ITEM_CONFIGS[kind]
    : undefined;
}

function revalidate() {
  revalidatePath("/about");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/about");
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

/* ─── about_page: one card at a time (save per card) ─── */

export async function saveAboutPageCard(
  id: string,
  groupId: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const group = PAGE_GROUPS.get(groupId);
  if (!group) return { success: false, error: "Unknown section." };

  const { values, error } = buildPayload(group.fields, formData);
  if (error || !values) return { success: false, error };

  // The intro video is embedded in an iframe, so it must be https.
  const embed = values.video_embed_url;
  if (
    groupId === "video" &&
    typeof embed === "string" &&
    embed !== "" &&
    !embed.startsWith("https://")
  ) {
    return {
      success: false,
      error: "Embed URL must start with https://.",
    };
  }

  try {
    await updateAboutPage(id, values);
  } catch (e) {
    console.error("[Admin] Save about page card error:", e);
    return { success: false, error: "Failed to save this section." };
  }

  revalidate();
  return { success: true };
}

/* ─── about_items: create / update / delete / publish / move ─── */

export async function createAboutItemRow(
  kind: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const config = itemConfig(kind);
  if (!config) return { success: false, error: "Unknown item type." };

  const { values, error } = buildPayload(config.fields, formData);
  if (error || !values) return { success: false, error };

  try {
    const sortOrder = await nextAboutItemOrder(kind as AboutItemKind);
    await createAboutItem({
      kind: kind as AboutItemKind,
      title: String(values.title ?? ""),
      kicker: (values.kicker as string | null) ?? null,
      body: (values.body as string | null) ?? null,
      sort_order: sortOrder,
      published: true,
    });
  } catch (e) {
    console.error("[Admin] Create about item error:", e);
    return { success: false, error: `Failed to add ${config.noun}.` };
  }

  revalidate();
  return { success: true };
}

export async function updateAboutItemRow(
  kind: string,
  id: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const config = itemConfig(kind);
  if (!config) return { success: false, error: "Unknown item type." };

  const { values, error } = buildPayload(config.fields, formData);
  if (error || !values) return { success: false, error };

  try {
    await updateAboutItem(id, kind as AboutItemKind, values);
  } catch (e) {
    console.error("[Admin] Update about item error:", e);
    return { success: false, error: `Failed to save ${config.noun}.` };
  }

  revalidate();
  return { success: true };
}

export async function removeAboutItemRow(
  kind: string,
  id: string,
): Promise<void> {
  await requireAuth();
  if (!itemConfig(kind)) throw new Error("Unknown item type.");
  await deleteAboutItem(id, kind as AboutItemKind);
  revalidate();
}

export async function toggleAboutItemPublished(
  kind: string,
  id: string,
  published: boolean,
): Promise<void> {
  await requireAuth();
  if (!itemConfig(kind)) throw new Error("Unknown item type.");
  await setAboutItemPublished(id, kind as AboutItemKind, published);
  revalidate();
}

export async function moveAboutItemRow(
  kind: string,
  id: string,
  direction: "up" | "down",
): Promise<void> {
  await requireAuth();
  if (!itemConfig(kind)) throw new Error("Unknown item type.");
  if (direction !== "up" && direction !== "down") {
    throw new Error("Invalid direction.");
  }

  const ids = await getAboutItemIds(kind as AboutItemKind);
  const index = ids.indexOf(id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= ids.length) return;

  [ids[index], ids[target]] = [ids[target], ids[index]];
  await reorderAboutItems(kind as AboutItemKind, ids);
  revalidate();
}
