"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import { updateThankYouPage } from "@/lib/supabase/site-content";
import { parseFieldValue } from "@/components/admin/table-editor/field-defs";
import { THANK_YOU_FIELDS } from "./config";

export interface ActionResult {
  success: boolean;
  error?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function saveThankYouPage(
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
  for (const field of THANK_YOU_FIELDS) {
    const parsed = parseFieldValue(
      field,
      formData.get(field.name) as string | null,
    );
    if (parsed.error) return { success: false, error: parsed.error };
    values[field.name] = parsed.value;
  }

  const notify = values.notify_email;
  if (typeof notify === "string" && notify && !EMAIL_RE.test(notify)) {
    return {
      success: false,
      error: "\"Send new messages to\" must be a valid email address.",
    };
  }

  try {
    await updateThankYouPage(id, values);
  } catch (e) {
    console.error("[Admin] Save thank-you page error:", e);
    return { success: false, error: "Failed to save the thank-you page." };
  }

  revalidatePath("/thank-you");
  revalidatePath("/admin/thank-you");
  return { success: true };
}
