"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import { updateVoiceDemo } from "@/lib/supabase/voice-demo-content";

export interface ActionResult {
  success: boolean;
  error?: string;
}

const AGENT_ID_RE = /^agent_[a-z0-9]{20,40}$/;
const AUDIO_URL_RE = /^(https:\/\/|\/).+\.(mp3|m4a|ogg)(\?.*)?$/i;

function field(fd: FormData, key: string) {
  return (fd.get(key) as string | null)?.trim() ?? "";
}

function optional(value: string) {
  return value === "" ? null : value;
}

function revalidate() {
  revalidatePath("/", "layout");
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
        "Audio URL must be an https:// link or a /path, ending in .mp3, .m4a or .ogg.",
    };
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
      heading: field(formData, "heading") || "Talk to a *voice agent* I built",
      intro:
        field(formData, "intro") ||
        "This is the kind of ElevenLabs voice agent I set up for businesses: it answers, asks the right questions and books the next step. Try it in your browser.",
      note:
        field(formData, "note") ||
        "The demo runs on ElevenLabs. Your microphone is only used while the call is open; please don't share sensitive information.",
      start_label: field(formData, "start_label") || "Start the demo call",
    });
  } catch (e) {
    console.error("[Admin] Save voice demo error:", e);
    return { success: false, error: "Failed to save the voice demo." };
  }

  revalidate();
  return { success: true };
}
