"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import { updateHomeRow } from "@/lib/supabase/site-content";
import { parseFieldValue } from "@/components/admin/table-editor/field-defs";
import { WORK_PAGE_FIELDS } from "@/components/admin/table-editor/table-configs";

export interface ActionResult {
  success: boolean;
  error?: string;
}

function revalidate() {
  revalidatePath("/work");
  revalidatePath("/");
}

export async function saveWorkPage(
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
  for (const field of WORK_PAGE_FIELDS) {
    if (field.readOnly) continue;
    const parsed = parseFieldValue(
      field,
      formData.get(field.name) as string | null,
    );
    if (parsed.error) return { success: false, error: parsed.error };
    values[field.name] = parsed.value;
  }

  try {
    await updateHomeRow("work_page", id, values);
  } catch (e) {
    console.error("[Admin] Save work page error:", e);
    return { success: false, error: "Failed to save the work page." };
  }

  revalidate();
  return { success: true };
}
