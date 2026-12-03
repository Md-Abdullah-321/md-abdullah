"use client";

import { useState } from "react";

/**
 * Click-to-load booking calendar. The iframe only mounts after the visitor
 * asks for it, so the scheduling provider is never contacted on page load.
 */
export function BookingEmbed({
  url,
  title,
  height,
}: {
  url: string;
  title: string;
  height: number;
}) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        type="button"
        className="rd-btn rd-btn-p rd-book-facade"
        onClick={() => setOpen(true)}
      >
        Show the booking calendar
      </button>
    );
  }

  return (
    <div className="rd-book-frame">
      <iframe
        src={url}
        title={title}
        height={height}
        loading="lazy"
        className="rd-book-iframe"
      />
    </div>
  );
}
