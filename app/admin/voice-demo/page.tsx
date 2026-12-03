import {
  getVoiceDemoAdmin,
  type VoiceDemo,
} from "@/lib/supabase/voice-demo-content";
import { AdminErrorState } from "@/components/admin";
import { VoiceDemoForm } from "./voice-demo-form";

export const dynamic = "force-dynamic";

export default async function AdminVoiceDemoPage() {
  let demo: VoiceDemo | null = null;
  let error: string | null = null;

  try {
    demo = await getVoiceDemoAdmin();
  } catch (e) {
    console.error("[Admin] Failed to load voice demo:", e);
    error = e instanceof Error ? e.message : "Failed to load the voice demo.";
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Voice AI demo</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Recorded voice-agent samples, with an optional live ElevenLabs agent
          that stays off until you add an agent ID.
        </p>
      </div>

      {error && <AdminErrorState message={error} />}

      {demo ? (
        <VoiceDemoForm demo={demo} />
      ) : (
        !error && (
          <p className="text-sm text-muted-foreground">
            No voice demo row found. Run migration 044 to create it.
          </p>
        )
      )}
    </div>
  );
}
