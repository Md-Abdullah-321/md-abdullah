"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import {
  updateLegalPage,
  LEGAL_SLUGS,
  type LegalSlug,
} from "@/lib/supabase/site-content";
import { parseFieldValue } from "@/components/admin/table-editor/field-defs";
import { LEGAL_FIELDS } from "./config";

export interface ActionResult {
  success: boolean;
  error?: string;
}

const LEGAL_SLUG_SET = new Set<string>(LEGAL_SLUGS);

function isLegalSlug(value: string): value is LegalSlug {
  return LEGAL_SLUG_SET.has(value);
}

export async function saveLegalPage(
  id: string,
  slug: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  if (!isLegalSlug(slug)) {
    return { success: false, error: "Unknown page." };
  }

  const values: Record<string, unknown> = {};
  for (const field of LEGAL_FIELDS) {
    const parsed = parseFieldValue(
      field,
      formData.get(field.name) as string | null,
    );
    if (parsed.error) return { success: false, error: parsed.error };
    values[field.name] = parsed.value;
  }

  const body = values.body;
  if (typeof body !== "string" || body === "") {
    return { success: false, error: "Body is required." };
  }
  if (body.length > 60000) {
    return {
      success: false,
      error: "Body must be under 60,000 characters.",
    };
  }

  try {
    await updateLegalPage(id, slug, values);
  } catch (e) {
    console.error("[Admin] Save legal page error:", e);
    return { success: false, error: "Failed to save this page." };
  }

  revalidatePath("/privacy");
  revalidatePath("/terms");
  revalidatePath("/sitemap.xml");

  return { success: true };
}
