"use client";

import { useState } from "react";
import { renderInline } from "@/lib/content/inline";

interface HeroVideoProps {
  posterUrl: string | null;
  eyebrow: string | null;
  title: string | null;
  caption: string | null;
  embedUrl: string | null;
  iframeTitle: string | null;
  playLabel: string | null;
}

export function HeroVideo({
  posterUrl,
  eyebrow,
  title,
  caption,
  embedUrl,
  iframeTitle,
  playLabel,
}: HeroVideoProps) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="rd-hvideo">
      {playing && embedUrl ? (
        <iframe
          src={embedUrl}
          title={iframeTitle || "Video"}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <>
          {posterUrl && (
            <div
              className="rd-pimg"
              style={{ backgroundImage: `url(${posterUrl})` }}
              aria-hidden="true"
            />
          )}
          <div className="rd-ptxt">
            {eyebrow && <small>{eyebrow}</small>}
            {title && <b className="rd-video-title">{renderInline(title)}</b>}
            {caption && <span className="rd-sm">{caption}</span>}
          </div>
          {embedUrl && (
            <button
              type="button"
              className="rd-pplay"
              aria-label={playLabel || "Play video"}
              onClick={() => setPlaying(true)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 4l14 8-14 8z" />
              </svg>
            </button>
          )}
        </>
      )}
    </div>
  );
}
