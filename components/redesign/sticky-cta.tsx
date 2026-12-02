"use client";

import { useEffect, useRef } from "react";
import { DEFAULT_STICKY_SHOW_AFTER_PX } from "@/lib/content/defaults";

interface StickyCtaProps {
  primaryLabel: string | null;
  primaryHref: string | null;
  secondaryLabel: string | null;
  secondaryHref: string | null;
  showAfterPx: number;
}

function isExternal(href: string) {
  return href.startsWith("http://") || href.startsWith("https://");
}

export function StickyCta({
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  showAfterPx,
}: StickyCtaProps) {
  const ref = useRef<HTMLDivElement>(null);

  const showPrimary = Boolean(primaryLabel && primaryHref);
  const showSecondary = Boolean(secondaryLabel && secondaryHref);

  useEffect(() => {
    if (!showPrimary && !showSecondary) return;
    const current = ref.current;
    if (!current) return;
    const node: HTMLDivElement = current;

    const footer = document.querySelector(".rd-footer");
    // 700px is the CSS breakpoint where the bar is displayed at all; the
    // scroll distance it appears after is admin-controlled.
    const mq = window.matchMedia("(max-width: 700px)");
    const threshold =
      Number.isFinite(showAfterPx) && showAfterPx >= 0
        ? showAfterPx
        : DEFAULT_STICKY_SHOW_AFTER_PX;
    let footerVisible = false;

    function update() {
      const on = mq.matches && window.scrollY > threshold && !footerVisible;
      node.classList.toggle("rd-show", on);
      // A hidden bar must not be focusable or announced.
      node.inert = !on;
      if (on) node.removeAttribute("aria-hidden");
      else node.setAttribute("aria-hidden", "true");
      document.body.classList.toggle("stk", on);
    }

    let io: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window && footer) {
      io = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          footerVisible = entry.isIntersecting;
        }
        update();
      });
      io.observe(footer);
    }

    window.addEventListener("scroll", update, { passive: true });
    mq.addEventListener("change", update);
    update();

    return () => {
      window.removeEventListener("scroll", update);
      mq.removeEventListener("change", update);
      io?.disconnect();
      document.body.classList.remove("stk");
    };
  }, [showPrimary, showSecondary, showAfterPx]);

  if (!showPrimary && !showSecondary) return null;

  return (
    <div ref={ref} className="rd-sticky" inert aria-hidden="true">
      {showPrimary && primaryHref && (
        <a
          href={primaryHref}
          className="rd-btn rd-btn-p"
          target={isExternal(primaryHref) ? "_blank" : undefined}
          rel={isExternal(primaryHref) ? "noopener noreferrer" : undefined}
        >
          {primaryLabel}
        </a>
      )}
      {showSecondary && secondaryHref && (
        <a
          href={secondaryHref}
          className="rd-btn rd-btn-g"
          target={isExternal(secondaryHref) ? "_blank" : undefined}
          rel={isExternal(secondaryHref) ? "noopener noreferrer" : undefined}
        >
          {secondaryLabel}
        </a>
      )}
    </div>
  );
}
