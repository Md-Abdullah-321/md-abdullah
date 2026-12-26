"use client";

import { useEffect, useLayoutEffect } from "react";
import { renderV6Markup } from "@/lib/v6/render";
import { initV6Home } from "@/lib/v6/init";
import type { V6HomeContent } from "@/lib/v6/content";

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Renders the approved v6 landing markup from editable content and boots its
 * scroll, voice, Let's Talk, and modal interactions before first paint when
 * possible.
 */
export function V6Landing({ content }: { content: V6HomeContent }) {
  useIsoLayoutEffect(
    () =>
      initV6Home({
        tracks: content.voiceStudio.tracks,
        introVideoEmbedUrl: content.hero.introVideoEmbedUrl,
        recipientEmail: content.contact.recipientEmail,
      }),
    [content],
  );

  return (
    <div
      className="v6-home"
      dangerouslySetInnerHTML={{ __html: renderV6Markup(content) }}
    />
  );
}
