import { getV6HomeContentAdmin } from "@/lib/supabase/v6-content";
import { V6DefaultsNotice } from "@/components/admin/v6/v6-defaults-notice";
import { VoiceAiForm } from "./voice-ai-form";

export const dynamic = "force-dynamic";

export default async function AdminVoiceDemoPage() {
  const { content, tableReady, updatedAt } = await getV6HomeContentAdmin();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Voice AI &amp; Capabilities</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The audio studio, transcripts, three capability rows and the
          four-column editorial index.
        </p>
      </div>

      {!tableReady && <V6DefaultsNotice />}
      {updatedAt && (
        <p className="text-xs text-muted-foreground">
          Last saved: {new Date(updatedAt).toLocaleString("en-US")}
        </p>
      )}

      <VoiceAiForm content={content} />
    </div>
  );
}
