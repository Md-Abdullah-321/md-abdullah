"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import {
  getHomeLayoutAdmin,
  reorderHomeLayout,
  resetHomeLayout,
  setHomeLayoutVisible,
} from "@/lib/supabase/site-content";

/** Sections that must stay visible: the site's primary CTAs point at them. */
const REQUIRED_VISIBLE = ["hero", "contact"];
const MIN_VISIBLE = 3;

export interface LayoutActionResult {
  success: boolean;
  error?: string;
}

function revalidate() {
  revalidatePath("/");
  revalidatePath("/admin/home-layout");
}

async function guard(): Promise<string | null> {
  try {
    await requireAuth();
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : "Authentication required.";
  }
}

export async function moveHomeSection(
  key: string,
  direction: "up" | "down",
): Promise<LayoutActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  if (direction !== "up" && direction !== "down") {
    return { success: false, error: "Invalid direction." };
  }

  const rows = await getHomeLayoutAdmin();
  const keys = rows.map((row) => row.key);
  const index = keys.indexOf(key);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= keys.length) {
    return { success: true };
  }

  [keys[index], keys[target]] = [keys[target], keys[index]];
  await reorderHomeLayout(keys);
  revalidate();
  return { success: true };
}

export async function toggleHomeSectionVisible(
  key: string,
  visible: boolean,
): Promise<LayoutActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  if (!visible && REQUIRED_VISIBLE.includes(key)) {
    return {
      success: false,
      error: "The Hero and Contact sections are always shown — the main calls to action link to them.",
    };
  }

  const rows = await getHomeLayoutAdmin();
  if (!visible) {
    const visibleAfter = rows.filter(
      (row) => row.visible && row.key !== key,
    ).length;
    if (visibleAfter < MIN_VISIBLE) {
      return {
        success: false,
        error: `Keep at least ${MIN_VISIBLE} sections visible.`,
      };
    }
  }

  await setHomeLayoutVisible(key, visible);
  revalidate();
  return { success: true };
}

export async function resetHomeSections(): Promise<LayoutActionResult> {
  const authError = await guard();
  if (authError) return { success: false, error: authError };

  await resetHomeLayout();
  revalidate();
  return { success: true };
}
