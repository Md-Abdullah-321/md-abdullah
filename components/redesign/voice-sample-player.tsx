"use client";

import { useId, useRef, useState } from "react";
import type { VoiceDemoSample } from "@/lib/supabase/voice-demo-content";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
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
  const [openTranscript, setOpenTranscript] = useState<string | null>(null);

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
      if (audio.paused) await audio.play();
      else audio.pause();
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
              <details
                className="rd-vd-transcript"
                open={openTranscript === sample.id}
                onToggle={(event) => {
                  if ((event.target as HTMLDetailsElement).open) {
                    setOpenTranscript(sample.id);
                  } else if (openTranscript === sample.id) {
                    setOpenTranscript(null);
                  }
                }}
              >
                <summary>Transcript</summary>
                <pre>{sample.transcript}</pre>
              </details>
            )}
          </li>
        );
      })}
    </ul>
  );
}
