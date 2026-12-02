"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import { updateNotFoundPage } from "@/lib/supabase/site-content";
import { parseFieldValue } from "@/components/admin/table-editor/field-defs";
import { NOT_FOUND_FIELDS } from "./config";

export interface ActionResult {
  success: boolean;
  error?: string;
}

export async function saveNotFoundPage(
  id: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const values: Record<string, unknown> = {};
  for (const field of NOT_FOUND_FIELDS) {
    const parsed = parseFieldValue(
      field,
      formData.get(field.name) as string | null,
    );
    if (parsed.error) return { success: false, error: parsed.error };
    values[field.name] = parsed.value;
  }

  try {
    await updateNotFoundPage(id, values);
  } catch (e) {
    console.error("[Admin] Save 404 page error:", e);
    return { success: false, error: "Failed to save the 404 page." };
  }

  revalidatePath("/", "layout");
  return { success: true };
}
