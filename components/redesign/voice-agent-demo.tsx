"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackFirstParty } from "@/lib/analytics/first-party";

const WIDGET_SRC = "https://unpkg.com/@elevenlabs/convai-widget-embed";

let scriptPromise: Promise<void> | null = null;

/** Inject the ElevenLabs widget script exactly once, shared across mounts. */
function loadWidgetScript(): Promise<void> {
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${WIDGET_SRC}"]`,
    );
    if (existing) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.src = WIDGET_SRC;
    script.async = true;
    script.type = "text/javascript";
    script.addEventListener("load", () => resolve(), { once: true });
    script.addEventListener(
      "error",
      () => {
        scriptPromise = null;
        reject(new Error("Failed to load the voice demo widget."));
      },
      { once: true },
    );
    document.body.appendChild(script);
  });

  return scriptPromise;
}

interface VoiceAgentDemoProps {
  agentId: string;
  startLabel: string;
  note?: string | null;
}

/**
 * Click-to-load ElevenLabs agent: nothing from unpkg loads until the visitor
 * presses the start button. Once mounted, the widget renders inline.
 */
export function VoiceAgentDemo({
  agentId,
  startLabel,
  note,
}: VoiceAgentDemoProps) {
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const start = useCallback(() => {
    setStarted(true);
    setLoading(true);
    setError(null);

    trackFirstParty("voice_demo_start");

    void loadWidgetScript()
      .then(() => setLoading(false))
      .catch(() => {
        setLoading(false);
        setError(
          "The voice demo could not load. Please try again in a moment.",
        );
      });
  }, []);

  // Move focus to the mounted widget container so keyboard users stay in place.
  useEffect(() => {
    if (started && !loading && !error) {
      containerRef.current?.focus();
    }
  }, [started, loading, error]);

  return (
    <div className="rd-vd-live">
      {!started ? (
        <button type="button" className="rd-btn rd-btn-p" onClick={start}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
          </svg>
          {startLabel}
        </button>
      ) : error ? (
        <p className="rd-vd-error" role="alert">
          {error}
        </p>
      ) : (
        <div
          ref={containerRef}
          tabIndex={-1}
          className="rd-vd-widget"
          aria-busy={loading || undefined}
        >
          {loading ? (
            <p className="rd-vd-loading" role="status">
              Loading the demo&hellip;
            </p>
          ) : (
            <elevenlabs-convai agent-id={agentId} variant="expanded" />
          )}
        </div>
      )}

      {note && <p className="rd-vd-note">{note}</p>}
    </div>
  );
}
