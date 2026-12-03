"use client";

import { trackFirstParty } from "@/lib/analytics/first-party";

import { useEffect, useId, useRef, useState } from "react";
import type { VoiceDemoSample } from "@/lib/supabase/voice-demo-content";

export type TranscriptTurn = {
  role: "agent" | "caller";
  text: string;
};

const TURN_START = /^(agent|ai agent|caller|user)\s*:\s*/i;

/** Split an admin-style "Agent:" / "Caller:" transcript into conversation turns. */
export function parseTranscript(raw: string): TranscriptTurn[] {
  const turns: TranscriptTurn[] = [];
  for (const line of raw.replace(/\r\n/g, "\n").split("\n")) {
    const match = line.match(/^(agent|ai agent|caller|user)\s*:\s*(.*)$/i);
    if (match) {
      const role: TranscriptTurn["role"] = /^(agent|ai agent)$/i.test(match[1])
        ? "agent"
        : "caller";
      const text = match[2].trim();
      if (!text) continue;
      const last = turns[turns.length - 1];
      if (last && last.role === role) last.text += ` ${text}`;
      else turns.push({ role, text });
      continue;
    }
    const leftover = line.replace(TURN_START, "").trim();
    if (leftover && turns.length) {
      turns[turns.length - 1].text += ` ${leftover}`;
    }
  }
  return turns;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function activeTurnIndex(turns: TranscriptTurn[], progress: number): number {
  if (turns.length === 0) return -1;
  const weights = turns.map((turn) => Math.max(turn.text.length, 1));
  const total = weights.reduce((sum, n) => sum + n, 0);
  const clamped = Math.min(1, Math.max(0, progress));
  let acc = 0;
  for (let i = 0; i < turns.length; i += 1) {
    acc += weights[i] / total;
    if (clamped <= acc) return i;
  }
  return turns.length - 1;
}

function Waveform({
  peaks,
  progress,
  label,
}: {
  peaks: number[];
  progress: number;
  label: string;
}) {
  const bars = peaks.length ? peaks : Array.from({ length: 48 }, () => 40);
  return (
    <div className="rd-vd-wave" role="img" aria-label={label}>
      {bars.map((height, index) => {
        const at = (index + 0.5) / bars.length;
        const played = at <= progress;
        return (
          <span
            key={index}
            className={played ? "is-played" : undefined}
            style={{ height: `${Math.max(8, height)}%` }}
          />
        );
      })}
    </div>
  );
}

function MicIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="rd-vd-turn-icon">
      <path
        fill="currentColor"
        d="M8 1.4a2.2 2.2 0 0 0-2.2 2.2v3.2a2.2 2.2 0 1 0 4.4 0V3.6A2.2 2.2 0 0 0 8 1.4Zm-3.6 5.4a.7.7 0 1 0-1.4 0 5 5 0 0 0 4.3 4.94V13H6.2a.7.7 0 0 0 0 1.4h3.6a.7.7 0 1 0 0-1.4H8.7v-1.26A5 5 0 0 0 13 6.8a.7.7 0 1 0-1.4 0 3.6 3.6 0 0 1-7.2 0Z"
      />
    </svg>
  );
}

function TranscriptPanel({
  sampleId,
  title,
  transcript,
  progress,
  isActive,
}: {
  sampleId: string;
  title: string;
  transcript: string;
  progress: number;
  isActive: boolean;
}) {
  const turns = parseTranscript(transcript);
  const [open, setOpen] = useState(false);
  const [showFade, setShowFade] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const activeIndex = isActive ? activeTurnIndex(turns, progress) : -1;
  const panelId = `transcript-panel-${sampleId}`;

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || !open) return;
    function updateFade() {
      if (!el) return;
      const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
      setShowFade(remaining > 8);
    }
    updateFade();
    el.addEventListener("scroll", updateFade, { passive: true });
    const ro = new ResizeObserver(updateFade);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateFade);
      ro.disconnect();
    };
  }, [open, turns.length]);

  useEffect(() => {
    if (!open) return;
    const card = rootRef.current?.closest(".rd-vd-card");
    card?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [open]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const scroller = scrollerRef.current;
    const turn = scroller?.querySelector<HTMLElement>("[data-current-turn='true']");
    if (!scroller || !turn) return;
    const top = turn.offsetTop - scroller.clientHeight / 2 + turn.offsetHeight / 2;
    scroller.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }, [activeIndex, open]);

  if (turns.length === 0) return null;

  return (
    <div className="rd-vd-transcript" ref={rootRef}>
      <button
        type="button"
        className="rd-vd-transcript-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        Transcript
      </button>
      <div
        className={`rd-vd-chat-collapsible${open ? " is-open" : ""}`}
        id={panelId}
      >
        <div className="rd-vd-chat-clip">
          <div className={`rd-vd-chat-wrap${showFade ? " has-fade" : ""}`}>
            <div
              ref={scrollerRef}
              className="rd-vd-chat"
              role="region"
              aria-label={`Transcript of ${title}`}
            >
              {turns.map((turn, index) => {
                const current = index === activeIndex;
                const label = turn.role === "agent" ? "AI Agent" : "Caller";
                return (
                  <div
                    key={`${turn.role}-${index}`}
                    className={`rd-vd-turn is-${turn.role}${current ? " is-current" : ""}`}
                    data-current-turn={current ? "true" : undefined}
                    aria-current={current ? "true" : undefined}
                  >
                    <div className="rd-vd-turn-label">
                      {turn.role === "agent" ? <MicIcon /> : <span className="rd-vd-turn-dot" />}
                      {label}
                    </div>
                    <p className="rd-vd-bubble">{turn.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Playlist of recorded voice-agent demos. The audio file is only requested
 * when the visitor presses play (`preload="none"`, src set on first play).
 */
export function VoiceSamplePlayer({ samples }: { samples: VoiceDemoSample[] }) {
  const baseId = useId();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  function ensureAudio() {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.preload = "none";
      audio.addEventListener("timeupdate", () => setCurrent(audio.currentTime));
      audio.addEventListener("durationchange", () => {
        if (Number.isFinite(audio.duration)) setDuration(audio.duration);
      });
      audio.addEventListener("ended", () => {
        setPlaying(false);
        setCurrent(0);
      });
      audio.addEventListener("pause", () => setPlaying(false));
      audio.addEventListener("play", () => setPlaying(true));
      audioRef.current = audio;
    }
    return audioRef.current;
  }

  async function playSample(sample: VoiceDemoSample) {
    const audio = ensureAudio();
    if (activeId === sample.id) {
      if (audio.paused) {
        await audio.play();
        trackFirstParty("voice_demo_start");
      } else audio.pause();
      return;
    }
    audio.pause();
    audio.src = sample.audio_url;
    audio.preload = "none";
    setActiveId(sample.id);
    setCurrent(0);
    setDuration(sample.duration_secs || 0);
    try {
      await audio.play();
      trackFirstParty("voice_demo_start");
    } catch {
      setPlaying(false);
    }
  }

  function seek(sample: VoiceDemoSample, ratio: number) {
    const audio = audioRef.current;
    if (!audio || activeId !== sample.id || !audio.src) return;
    const length = Number.isFinite(audio.duration) ? audio.duration : sample.duration_secs;
    if (!length) return;
    audio.currentTime = Math.max(0, Math.min(length, ratio * length));
  }

  return (
    <ul className="rd-vd-list" aria-label="Recorded voice agent demos">
      {samples.map((sample) => {
        const isActive = activeId === sample.id;
        const isPlaying = isActive && playing;
        const length = isActive && duration > 0 ? duration : sample.duration_secs;
        const progress = isActive && length > 0 ? current / length : 0;
        const titleId = `${baseId}-${sample.id}-title`;
        return (
          <li key={sample.id} className="rd-vd-card">
            <div className="rd-vd-card-top">
              <button
                type="button"
                className="rd-vd-play"
                aria-pressed={isPlaying}
                aria-labelledby={titleId}
                onClick={() => void playSample(sample)}
              >
                {isPlaying ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="6" y="5" width="4" height="14" rx="1" />
                    <rect x="14" y="5" width="4" height="14" rx="1" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8 5.5v13l11-6.5-11-6.5z" />
                  </svg>
                )}
                <span className="rd-sr">
                  {isPlaying ? "Pause" : "Play"} {sample.title}
                </span>
              </button>

              <div className="rd-vd-meta">
                <h3 id={titleId}>{sample.title}</h3>
                {sample.description && <p>{sample.description}</p>}
              </div>

              <span className="rd-vd-time">
                {isActive
                  ? `${formatTime(current)} / ${formatTime(length)}`
                  : formatTime(sample.duration_secs)}
              </span>
            </div>

            <button
              type="button"
              className="rd-vd-wave-btn"
              aria-label={`Seek in ${sample.title}`}
              onClick={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                const ratio = (event.clientX - rect.left) / rect.width;
                if (isActive) seek(sample, ratio);
                else void playSample(sample);
              }}
            >
              <Waveform
                peaks={sample.waveform}
                progress={progress}
                label={`Waveform for ${sample.title}`}
              />
            </button>

            {sample.transcript && (
              <TranscriptPanel
                sampleId={sample.id}
                title={sample.title}
                transcript={sample.transcript}
                progress={progress}
                isActive={isActive}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
