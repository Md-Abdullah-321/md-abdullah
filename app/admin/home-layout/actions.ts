"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import {
  getHomeLayoutAdmin,
  reorderHomeLayout,
  resetHomeLayout,
  setHomeLayoutVisible,
} from "@/lib/supabase/site-content";

function revalidate() {
  revalidatePath("/");
  revalidatePath("/admin/home-layout");
}

export async function moveHomeSection(
  key: string,
  direction: "up" | "down",
): Promise<void> {
  await requireAuth();
  if (direction !== "up" && direction !== "down") {
    throw new Error("Invalid direction.");
  }

  const rows = await getHomeLayoutAdmin();
  const keys = rows.map((row) => row.key);
  const index = keys.indexOf(key);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= keys.length) return;

  [keys[index], keys[target]] = [keys[target], keys[index]];
  await reorderHomeLayout(keys);
  revalidate();
}

export async function toggleHomeSectionVisible(
  key: string,
  visible: boolean,
): Promise<void> {
  await requireAuth();
  await setHomeLayoutVisible(key, visible);
  revalidate();
}

export async function resetHomeSections(): Promise<void> {
  await requireAuth();
  await resetHomeLayout();
  revalidate();
}
