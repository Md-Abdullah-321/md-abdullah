"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import { updateSiteShell } from "@/lib/supabase/site-content";
import {
  parseFieldValue,
  type FieldDef,
} from "@/components/admin/table-editor/field-defs";
import { SITE_SEO_GROUPS } from "@/components/admin/table-editor/table-configs";

export interface ActionResult {
  success: boolean;
  error?: string;
}

const GROUPS = new Map(SITE_SEO_GROUPS.map((group) => [group.id, group]));

const ISO_COUNTRY = /^[A-Z]{2}$/;

function revalidate() {
  revalidatePath("/", "layout");
  revalidatePath("/about");
  revalidatePath("/work", "layout");
}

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

export async function saveSeoCard(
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

  const group = GROUPS.get(groupId);
  if (!group) return { success: false, error: "Unknown section." };

  const { values, error } = buildPayload(group.fields, formData);
  if (error || !values) return { success: false, error };

  // Areas served are ISO 3166-1 alpha-2 codes (uppercase).
  const served = values.person_area_served;
  if (Array.isArray(served)) {
    for (const code of served) {
      if (typeof code !== "string" || !ISO_COUNTRY.test(code)) {
        return {
          success: false,
          error: `“${String(code)}” is not an ISO country code. Use two uppercase letters, e.g. US.`,
        };
      }
    }
  }

  try {
    await updateSiteShell(id, values);
  } catch (e) {
    console.error("[Admin] Save SEO card error:", e);
    return { success: false, error: "Failed to save this section." };
  }

  revalidate();
  return { success: true };
}
