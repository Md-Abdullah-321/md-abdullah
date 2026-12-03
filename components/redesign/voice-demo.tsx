import { getVoiceDemo } from "@/lib/supabase/voice-demo-content";
import { SectionHead } from "./section-head";
import { VoiceAgentDemo } from "./voice-agent-demo";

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
 * ElevenLabs voice-agent demo. Ships off: renders only when enabled and a live
 * agent or an audio sample is configured. Exported for reuse on service pages
 * via `placement="services"`.
 */
export async function VoiceDemo({ placement = "home" }: VoiceDemoProps) {
  const demo = await getVoiceDemo();
  if (!demo || !demo.enabled) return null;
  if (placement === "home" && !demo.show_on_home) return null;
  if (placement === "services" && !demo.show_on_services) return null;

  const agentId = text(demo.agent_id);
  const audioUrl = text(demo.audio_url);
  if (!agentId && !audioUrl) return null;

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
          {agentId && (
            <VoiceAgentDemo
              agentId={agentId}
              startLabel={startLabel}
              note={note}
            />
          )}

          {audioUrl && (
            <figure className="rd-vd-audio">
              <figcaption className="rd-vd-audio-head">
                {agentId ? "Prefer to listen first?" : "Listen to a sample"}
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
