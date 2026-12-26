"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import { saveV6HomeContentPatch } from "@/lib/supabase/v6-content";
import { readV6ContentPatch } from "@/lib/v6/admin-form";
import type { V6HomeContent } from "@/lib/v6/content";
import type { V6ActionResult } from "@/components/admin/v6/types";

export async function saveTestimonialsBelt(
  _prev: V6ActionResult,
  formData: FormData,
): Promise<V6ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const patch = readV6ContentPatch(formData);
  if (!patch) return { success: false, error: "Invalid form data." };

  const result = await saveV6HomeContentPatch(
    patch as Partial<V6HomeContent>,
  );
  if (!result.ok) return { success: false, error: result.error };

  revalidatePath("/");
  return { success: true, message: "Testimonials and belt saved." };
}
