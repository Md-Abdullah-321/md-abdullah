/**
 * v6 landing content access.
 *
 * Public reads use the cookie-free client and never throw. Admin reads and
 * saves use the authenticated server client and report missing-table state
 * cleanly so the editors can show a setup notice instead of crashing.
 */

import { cache } from "react";
import { createPublicClient } from "./public";
import { createClient } from "./server";
import {
  DEFAULT_V6_HOME_CONTENT,
  mergeV6Content,
  type V6HomeContent,
} from "@/lib/v6/content";

interface V6HomeContentRow {
  content: unknown;
  updated_at?: string | null;
}

interface SupabaseErrorLike {
  code?: string;
  message?: string;
}

export interface V6HomeContentAdminState {
  content: V6HomeContent;
  tableReady: boolean;
  updatedAt: string | null;
}

export type SaveV6HomeContentResult =
  | { ok: true }
  | { ok: false; error: string };

const MISSING_TABLE_MESSAGE =
  "The v6_home_content table is not set up yet. Run supabase/migrations/052_v6_home_content.sql in Supabase.";

function hasSupabaseEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim(),
  );
}

function isMissingTable(error: SupabaseErrorLike | null | undefined): boolean {
  if (!error) return false;
  const code = error.code ?? "";
  const message = (error.message ?? "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    message.includes("does not exist") ||
    message.includes("schema cache") ||
    message.includes("could not find the table")
  );
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function applyPatch(base: unknown, patch: unknown): unknown {
  if (patch === undefined || patch === null) return base;
  if (Array.isArray(patch)) return patch;
  if (isPlainObject(base) && isPlainObject(patch)) {
    const out: Record<string, unknown> = { ...base };
    for (const key of Object.keys(patch)) {
      out[key] = applyPatch(out[key], patch[key]);
    }
    return out;
  }
  return patch;
}

/** Public landing content, cached per request. Never throws. */
export const getV6HomeContent = cache(async (): Promise<V6HomeContent> => {
  if (!hasSupabaseEnv()) return mergeV6Content(DEFAULT_V6_HOME_CONTENT);
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("v6_home_content")
      .select("content")
      .eq("id", "default")
      .maybeSingle();

    if (error) {
      if (!isMissingTable(error)) {
        console.warn("[v6-content] Public read failed:", error.message);
      }
      return mergeV6Content(DEFAULT_V6_HOME_CONTENT);
    }

    return mergeV6Content((data as Partial<V6HomeContentRow> | null)?.content);
  } catch (error) {
    console.warn("[v6-content] Public read error:", error);
    return mergeV6Content(DEFAULT_V6_HOME_CONTENT);
  }
});

/** Admin landing content plus table readiness and last saved time. */
export async function getV6HomeContentAdmin(): Promise<V6HomeContentAdminState> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("v6_home_content")
      .select("content, updated_at")
      .eq("id", "default")
      .maybeSingle();

    if (error) {
      if (!isMissingTable(error)) {
        console.warn("[v6-content] Admin read failed:", error.message);
      }
      return {
        content: mergeV6Content(DEFAULT_V6_HOME_CONTENT),
        tableReady: false,
        updatedAt: null,
      };
    }

    const row = data as V6HomeContentRow | null;
    return {
      content: mergeV6Content(row?.content),
      tableReady: true,
      updatedAt: row?.updated_at ?? null,
    };
  } catch (error) {
    console.warn("[v6-content] Admin read error:", error);
    return {
      content: mergeV6Content(DEFAULT_V6_HOME_CONTENT),
      tableReady: false,
      updatedAt: null,
    };
  }
}

/** Merge a partial update into the saved content and upsert the default row. */
export async function saveV6HomeContentPatch(
  patch: Partial<V6HomeContent>,
): Promise<SaveV6HomeContentResult> {
  if (!isPlainObject(patch)) {
    return { ok: false, error: "Invalid content payload." };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("v6_home_content")
      .select("content")
      .eq("id", "default")
      .maybeSingle();

    if (error) {
      if (isMissingTable(error)) {
        return { ok: false, error: MISSING_TABLE_MESSAGE };
      }
      return { ok: false, error: `Could not read the current content: ${error.message}` };
    }

    const existing = mergeV6Content((data as Partial<V6HomeContentRow> | null)?.content);
    const merged = mergeV6Content(applyPatch(existing, patch));

    const { error: upsertError } = await supabase
      .from("v6_home_content")
      .upsert(
        {
          id: "default",
          content: merged,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      );

    if (upsertError) {
      if (isMissingTable(upsertError)) {
        return { ok: false, error: MISSING_TABLE_MESSAGE };
      }
      return { ok: false, error: `Could not save content: ${upsertError.message}` };
    }

    return { ok: true };
  } catch (error) {
    console.error("[v6-content] Save failed:", error);
    if (isMissingTable(error as SupabaseErrorLike)) {
      return { ok: false, error: MISSING_TABLE_MESSAGE };
    }
    return {
      ok: false,
      error: "Could not save the v6 content. Check the Supabase connection and migration 052.",
    };
  }
}
