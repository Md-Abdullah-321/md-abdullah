/**
 * About page admin reads and mutations.
 *
 * Admin reads throw so the page can surface an error; mutations throw so the
 * calling server action can return `{ success, error }`.
 */

import { createClient } from "./server";
import type { AboutItem, AboutItemKind, AboutPage } from "./about-content";

/** The single `about_page` row for the admin editor. Throws on error. */
export async function getAboutPageAdmin(): Promise<AboutPage | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("about_page")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return (data as AboutPage | null) ?? null;
}

/** Every `about_items` row (published or not), ordered. Throws on error. */
export async function getAboutItemsAdmin(): Promise<AboutItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("about_items")
    .select("*")
    .order("kind", { ascending: true })
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return (data ?? []) as AboutItem[];
}

export async function updateAboutPage(
  id: string,
  values: Record<string, unknown>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("about_page")
    .update(values)
    .eq("id", id);
  if (error) throw error;
}

export interface AboutItemInput {
  kind: AboutItemKind;
  title: string;
  kicker: string | null;
  body: string | null;
  sort_order: number;
  published: boolean;
}

export async function createAboutItem(input: AboutItemInput): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("about_items").insert(input);
  if (error) throw error;
}

export async function updateAboutItem(
  id: string,
  kind: AboutItemKind,
  values: Record<string, unknown>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("about_items")
    .update(values)
    .eq("id", id)
    .eq("kind", kind);
  if (error) throw error;
}

export async function deleteAboutItem(
  id: string,
  kind: AboutItemKind,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("about_items")
    .delete()
    .eq("id", id)
    .eq("kind", kind);
  if (error) throw error;
}

export async function setAboutItemPublished(
  id: string,
  kind: AboutItemKind,
  published: boolean,
): Promise<void> {
  await updateAboutItem(id, kind, { published });
}

/** Ordered ids for one kind, lower sort_order first. */
export async function getAboutItemIds(kind: AboutItemKind): Promise<string[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("about_items")
    .select("id, sort_order")
    .eq("kind", kind)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => (row as { id: string }).id);
}

export async function nextAboutItemOrder(kind: AboutItemKind): Promise<number> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("about_items")
    .select("sort_order")
    .eq("kind", kind)
    .order("sort_order", { ascending: false })
    .limit(1);

  if (error) throw error;
  const top = (data?.[0] as { sort_order?: number } | undefined)?.sort_order;
  return typeof top === "number" ? top + 1 : 1;
}

/** Persist a new `sort_order` for the given ordered ids. */
export async function reorderAboutItems(
  kind: AboutItemKind,
  orderedIds: string[],
): Promise<void> {
  const supabase = await createClient();
  const results = await Promise.all(
    orderedIds.map((id, index) =>
      supabase
        .from("about_items")
        .update({ sort_order: index })
        .eq("id", id)
        .eq("kind", kind),
    ),
  );
  const failed = results.find((result) => result.error);
  if (failed?.error) throw failed.error;
}
