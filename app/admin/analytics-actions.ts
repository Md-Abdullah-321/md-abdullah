"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export interface AnalyticsSettingsState {
  success: boolean;
  error?: string;
}

export async function saveAnalyticsSettings(
  _prevState: AnalyticsSettingsState,
  formData: FormData,
): Promise<AnalyticsSettingsState> {
  try {
    await requireAuth();

    const enabled = formData.get("enabled") === "on";

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("analytics_settings")
      .select("id")
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return { success: false, error: "Analytics settings row not found." };
    }

    const { error: updateError } = await supabase
      .from("analytics_settings")
      .update({
        enabled,
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.id);

    if (updateError) throw updateError;

    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Could not save analytics settings.",
    };
  }
}
