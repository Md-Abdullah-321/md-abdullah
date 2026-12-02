"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import { updateCookieConsent } from "@/lib/supabase/site-content";
import { parseFieldValue } from "@/components/admin/table-editor/field-defs";
import { COOKIE_CONSENT_FIELDS } from "./config";

export interface ActionResult {
  success: boolean;
  error?: string;
}

export async function saveCookieConsent(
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
  for (const field of COOKIE_CONSENT_FIELDS) {
    const parsed = parseFieldValue(
      field,
      formData.get(field.name) as string | null,
    );
    if (parsed.error) return { success: false, error: parsed.error };
    values[field.name] = parsed.value;
  }

  try {
    await updateCookieConsent(id, values);
  } catch (e) {
    console.error("[Admin] Save cookie consent error:", e);
    return { success: false, error: "Failed to save the cookie banner." };
  }

  revalidatePath("/", "layout");
  return { success: true };
}
