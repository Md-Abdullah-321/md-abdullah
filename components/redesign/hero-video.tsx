"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { renderInline } from "@/lib/content/inline";
import { trackFirstParty } from "@/lib/analytics/first-party";
import {
  DEFAULT_IFRAME_TITLE,
  DEFAULT_PLAY_LABEL,
} from "@/lib/content/defaults";

interface HeroVideoProps {
  posterUrl: string | null;
  eyebrow: string | null;
  title: string | null;
  caption: string | null;
  embedUrl: string | null;
  iframeTitle: string | null;
  playLabel: string | null;
  /** `sizes` for the poster image; the home hero keeps its narrow default. */
  imageSizes?: string;
}

export function HeroVideo({
  posterUrl,
  eyebrow,
  title,
  caption,
  embedUrl,
  iframeTitle,
  playLabel,
  imageSizes = "(max-width: 1020px) 50vw, 280px",
}: HeroVideoProps) {
  const [playing, setPlaying] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const playLabelText = playLabel?.trim() || DEFAULT_PLAY_LABEL;
  const videoTitleText = iframeTitle?.trim();
  const playAriaLabel = videoTitleText
    ? `${playLabelText}: ${videoTitleText}`
    : playLabelText;

  // The play button unmounts when playback starts, so move focus to the
  // iframe to keep keyboard users in place.
  useEffect(() => {
    if (playing) iframeRef.current?.focus();
  }, [playing]);

  return (
    <div className="rd-hvideo">
      {playing && embedUrl ? (
        <iframe
          ref={iframeRef}
          src={embedUrl}
          title={iframeTitle || DEFAULT_IFRAME_TITLE}
          allow="autoplay; fullscreen; picture-in-picture"
          tabIndex={-1}
        />
      ) : (
        <>
          {posterUrl && (
            <div className="rd-pimg" aria-hidden="true">
              <Image
                src={posterUrl}
                alt=""
                fill
                priority
                sizes={imageSizes}
              />
            </div>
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
              aria-label={playAriaLabel}
              onClick={() => {
                setPlaying(true);
                const context = (
                  eyebrow?.trim() ||
                  title?.trim() ||
                  caption?.trim() ||
                  ""
                ).slice(0, 60);
                trackFirstParty(
                  "video_play",
                  context ? { context } : undefined,
                );
              }}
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
