/**
 * Voice demo (recorded samples / optional ElevenLabs agent) content access.
 *
 * Public getters use the cookie-free client and never throw (null on error);
 * the row is memoized per request with React `cache()`. Admin reads and
 * mutations use the cookie-based client and throw so the calling server action
 * can surface a message.
 */

import { cache } from "react";
import { createClient } from "./server";
import { createPublicClient } from "./public";

export interface VoiceDemoSample {
  id: string;
  slug: string;
  published: boolean;
  sort_order: number;
  title: string;
  description: string | null;
  transcript: string | null;
  audio_url: string;
  duration_secs: number;
  waveform: number[];
}

export interface VoiceDemo {
  id: string;
  enabled: boolean;
  show_on_home: boolean;
  show_on_services: boolean;
  agent_id: string | null;
  audio_url: string | null;
  audio_caption: string | null;
  eyebrow: string;
  heading: string;
  intro: string;
  note: string;
  start_label: string;
  updated_at: string;
  samples: VoiceDemoSample[];
}

function parseWaveform(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((n) => (typeof n === "number" ? n : Number(n)))
    .filter((n) => Number.isFinite(n))
    .map((n) => Math.max(0, Math.min(100, Math.round(n))));
}

function asSample(row: Record<string, unknown>): VoiceDemoSample {
  return {
    id: String(row.id),
    slug: String(row.slug ?? ""),
    published: Boolean(row.published),
    sort_order: Number(row.sort_order ?? 0),
    title: String(row.title ?? ""),
    description:
      typeof row.description === "string" && row.description.trim()
        ? row.description
        : null,
    transcript:
      typeof row.transcript === "string" && row.transcript.trim()
        ? row.transcript
        : null,
    audio_url: String(row.audio_url ?? ""),
    duration_secs: Number(row.duration_secs ?? 0),
    waveform: parseWaveform(row.waveform),
  };
}

type QueryClient = Pick<ReturnType<typeof createPublicClient>, "from">;

async function loadSamples(
  client: QueryClient,
  publishedOnly: boolean,
): Promise<VoiceDemoSample[]> {
  let query = client
    .from("voice_demo_samples")
    .select(
      "id, slug, published, sort_order, title, description, transcript, audio_url, duration_secs, waveform",
    )
    .order("sort_order", { ascending: true });
  if (publishedOnly) query = query.eq("published", true);
  const { data, error } = await query;
  if (error || !data) return [];
  return (data as Record<string, unknown>[])
    .map(asSample)
    .filter((s) => s.audio_url.trim() && s.title.trim());
}

/** The single `voice_demo` row plus published samples, cached per request. */
export const getVoiceDemo = cache(async (): Promise<VoiceDemo | null> => {
  try {
    const client = createPublicClient();
    const { data, error } = await client
      .from("voice_demo")
      .select("*")
      .limit(1)
      .maybeSingle();
    if (error || !data) return null;
    const samples = await loadSamples(client, true);
    return { ...(data as Omit<VoiceDemo, "samples">), samples };
  } catch {
    return null;
  }
});

/* ─── Admin reads / mutations (throw) ─────────────────── */

export async function getVoiceDemoAdmin(): Promise<VoiceDemo | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("voice_demo")
    .select("*")
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const samples = await loadSamples(supabase, false);
  return { ...(data as Omit<VoiceDemo, "samples">), samples };
}

export async function updateVoiceDemo(
  id: string,
  values: Record<string, unknown>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("voice_demo")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function upsertVoiceDemoSamples(
  rows: Array<
    Partial<VoiceDemoSample> & { title: string; audio_url: string }
  >,
): Promise<void> {
  const supabase = await createClient();
  const existing = await loadSamples(supabase, false);
  const keepIds = new Set(
    rows.map((row) => row.id).filter((id): id is string => Boolean(id)),
  );
  const toDelete = existing.filter((s) => !keepIds.has(s.id)).map((s) => s.id);
  if (toDelete.length) {
    const { error } = await supabase
      .from("voice_demo_samples")
      .delete()
      .in("id", toDelete);
    if (error) throw error;
  }

  for (const [index, row] of rows.entries()) {
    const payload: Record<string, unknown> = {
      slug:
        row.slug?.trim() ||
        (row.title || "sample")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 60) || "sample",
      published: row.published ?? true,
      sort_order: row.sort_order ?? (index + 1) * 10,
      title: row.title.trim(),
      description: row.description?.trim() || null,
      transcript: row.transcript?.trim() || null,
      audio_url: row.audio_url.trim(),
      duration_secs: Number(row.duration_secs ?? 0) || 0,
      updated_at: new Date().toISOString(),
    };
    if (Array.isArray(row.waveform) && row.waveform.length > 0) {
      payload.waveform = row.waveform;
    }
    if (row.id) {
      const { error } = await supabase
        .from("voice_demo_samples")
        .update(payload)
        .eq("id", row.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from("voice_demo_samples").insert(payload);
      if (error) throw error;
    }
  }
}
