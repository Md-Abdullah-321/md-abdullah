/**
 * Voice demo (ElevenLabs agent / recorded sample) content access.
 *
 * Public getters use the cookie-free client and never throw (null on error);
 * the row is memoized per request with React `cache()`. Admin reads and
 * mutations use the cookie-based client and throw so the calling server action
 * can surface a message.
 */

import { cache } from "react";
import { createClient } from "./server";
import { createPublicClient } from "./public";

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
}

/** The single `voice_demo` row, cached per request. Null on error or missing. */
export const getVoiceDemo = cache(async (): Promise<VoiceDemo | null> => {
  try {
    const { data, error } = await createPublicClient()
      .from("voice_demo")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    return data as VoiceDemo;
  } catch {
    return null;
  }
});

/* ─── Admin reads / mutations (throw) ─────────────────── */

/** The voice demo row for the admin editor. Throws on error. */
export async function getVoiceDemoAdmin(): Promise<VoiceDemo | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("voice_demo")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return (data as VoiceDemo | null) ?? null;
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
