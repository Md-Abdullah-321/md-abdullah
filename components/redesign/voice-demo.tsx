import { getVoiceDemo } from "@/lib/supabase/voice-demo-content";
import { SectionHead } from "./section-head";
import { VoiceAgentDemo } from "./voice-agent-demo";
import { VoiceSamplePlayer } from "./voice-sample-player";

type VoiceDemoPlacement = "home" | "services";

interface VoiceDemoProps {
  /** Which placement's on/off switch to honour. Defaults to the homepage. */
  placement?: VoiceDemoPlacement;
}

function text(value: string | null | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed === "" ? null : trimmed;
}

/**
 * Voice-agent demo section. Renders recorded samples (and an optional live
 * ElevenLabs agent, which stays off until an agent id is set and enabled).
 * Exported for reuse on service pages via `placement="services"`.
 */
export async function VoiceDemo({ placement = "home" }: VoiceDemoProps) {
  const demo = await getVoiceDemo();
  if (!demo || !demo.enabled) return null;
  if (placement === "home" && !demo.show_on_home) return null;
  if (placement === "services" && !demo.show_on_services) return null;

  const agentId = text(demo.agent_id);
  const audioUrl = text(demo.audio_url);
  const samples = demo.samples.filter((s) => s.audio_url.trim());
  if (!agentId && !audioUrl && samples.length === 0) return null;

  const heading = text(demo.heading);
  const eyebrow = text(demo.eyebrow);
  const intro = text(demo.intro);
  const note = text(demo.note);
  const caption = text(demo.audio_caption);
  const startLabel = text(demo.start_label) ?? "Start the demo call";

  return (
    <section
      id="voice-demo"
      className="rd-section rd-dark rd-voice"
      aria-labelledby={heading ? "voice-demo-title" : undefined}
    >
      <div className="rd-wrap">
        <SectionHead
          eyebrow={eyebrow}
          heading={heading}
          lead={intro}
          headingId="voice-demo-title"
        />

        <div className="rd-vd-body">
          {samples.length > 0 && <VoiceSamplePlayer samples={samples} />}

          {agentId && (
            <VoiceAgentDemo
              agentId={agentId}
              startLabel={startLabel}
              note={note}
            />
          )}

          {audioUrl && samples.length === 0 && (
            <figure className="rd-vd-audio">
              <figcaption className="rd-vd-audio-head">
                Listen to a sample
              </figcaption>
              <audio controls preload="none" src={audioUrl}>
                Your browser does not support the audio element.
              </audio>
              {caption && <p className="rd-vd-caption">{caption}</p>}
            </figure>
          )}

          {!agentId && note && <p className="rd-vd-note">{note}</p>}
        </div>
      </div>
    </section>
  );
}
