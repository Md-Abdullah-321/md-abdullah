"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import {
  updateVoiceDemo,
  upsertVoiceDemoSamples,
} from "@/lib/supabase/voice-demo-content";

export interface ActionResult {
  success: boolean;
  error?: string;
}

const AGENT_ID_RE = /^agent_[a-z0-9]{20,40}$/;
const AUDIO_URL_RE = /^(https:\/\/|\/).+\.(mp3|m4a|ogg|wav|aac)(\?.*)?$/i;

function field(fd: FormData, key: string) {
  return (fd.get(key) as string | null)?.trim() ?? "";
}

function optional(value: string) {
  return value === "" ? null : value;
}

function revalidate() {
  revalidatePath("/", "layout");
  revalidatePath("/admin/voice-demo");
  revalidatePath("/services");
  revalidatePath("/services/ai-voice-agents");
}

function parseSamples(formData: FormData) {
  const rows: Array<{
    id?: string;
    slug?: string;
    published: boolean;
    title: string;
    description: string | null;
    transcript: string | null;
    audio_url: string;
    duration_secs: number;
  }> = [];

  for (let index = 0; index < 24; index += 1) {
    const title = field(formData, `samples[${index}].title`);
    const audio_url = field(formData, `samples[${index}].audio_url`);
    const id = field(formData, `samples[${index}].id`);
    if (!title && !audio_url && !id) continue;
    rows.push({
      id: optional(id) ?? undefined,
      slug: optional(field(formData, `samples[${index}].slug`)) ?? undefined,
      published: formData.get(`samples[${index}].published`) === "on",
      title,
      description: optional(field(formData, `samples[${index}].description`)),
      transcript: optional(field(formData, `samples[${index}].transcript`)),
      audio_url,
      duration_secs: Number(field(formData, `samples[${index}].duration_secs`)) || 0,
    });
  }
  return rows;
}

export async function saveVoiceDemo(
  id: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const agent_id = field(formData, "agent_id");
  if (agent_id && !AGENT_ID_RE.test(agent_id)) {
    return {
      success: false,
      error:
        "Agent ID must look like agent_ followed by 20–40 lowercase letters or digits.",
    };
  }

  const audio_url = field(formData, "audio_url");
  if (audio_url && !AUDIO_URL_RE.test(audio_url)) {
    return {
      success: false,
      error:
        "Fallback audio URL must be an https:// link or a /path, ending in .mp3, .m4a, .ogg, .wav or .aac.",
    };
  }

  const samples = parseSamples(formData);
  for (const sample of samples) {
    if (!sample.title.trim()) {
      return { success: false, error: "Each sample needs a title." };
    }
    if (!AUDIO_URL_RE.test(sample.audio_url)) {
      return {
        success: false,
        error: `“${sample.title}” needs an audio URL ending in .mp3, .m4a, .ogg, .wav or .aac.`,
      };
    }
  }

  try {
    await updateVoiceDemo(id, {
      enabled: formData.get("enabled") === "on",
      show_on_home: formData.get("show_on_home") === "on",
      show_on_services: formData.get("show_on_services") === "on",
      agent_id: optional(agent_id),
      audio_url: optional(audio_url),
      audio_caption: optional(field(formData, "audio_caption")),
      eyebrow: field(formData, "eyebrow") || "Voice AI demo",
      heading: field(formData, "heading") || "Hear a *voice agent* I built",
      intro:
        field(formData, "intro") ||
        "Short recorded calls with receptionists I set up for businesses. Press play — the audio loads only when you do.",
      note:
        field(formData, "note") ||
        "These are recordings of demo calls, not live conversations with a real patient or customer.",
      start_label: field(formData, "start_label") || "Start the demo call",
    });
    await upsertVoiceDemoSamples(samples);
  } catch (e) {
    console.error("[Admin] Save voice demo error:", e);
    return { success: false, error: "Failed to save the voice demo." };
  }

  revalidate();
  return { success: true };
}
