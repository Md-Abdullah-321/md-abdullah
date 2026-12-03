"use client";

import { useEffect, useRef } from "react";
import { DEFAULT_STICKY_SHOW_AFTER_PX } from "@/lib/content/defaults";

interface StickyCtaProps {
  primaryLabel: string | null;
  primaryHref: string | null;
  primaryNewTab: boolean;
  primaryIsBooking: boolean;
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
  primaryNewTab,
  primaryIsBooking,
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

    // 700px is the CSS breakpoint where the bar is displayed at all; the
    // scroll distance it appears after is admin-controlled.
    const mq = window.matchMedia("(max-width: 700px)");
    const threshold =
      Number.isFinite(showAfterPx) && showAfterPx >= 0
        ? showAfterPx
        : DEFAULT_STICKY_SHOW_AFTER_PX;

    // Elements above the fold can be replaced after hydration, so never hold
    // on to node references captured once — resolve them on every update.
    function isInViewport(element: Element | null) {
      if (!element) return false;
      const rect = element.getBoundingClientRect();
      return rect.top < window.innerHeight && rect.bottom > 0;
    }

    function openTranscriptVisible() {
      const open = document.querySelectorAll(".rd-vd-chat-collapsible.is-open");
      for (const el of open) {
        if (isInViewport(el)) return true;
      }
      return false;
    }

    function update() {
      // The contact section carries its own CTAs; the bar would overlap its
      // fields, so hide it the same way as over the footer. An open transcript
      // also needs the full viewport, so hide the bar while it is on screen.
      const contactVisible = isInViewport(document.getElementById("contact"));
      const footerVisible = isInViewport(document.querySelector(".rd-footer"));
      const on =
        mq.matches &&
        window.scrollY > threshold &&
        !footerVisible &&
        !contactVisible &&
        !openTranscriptVisible();
      node.classList.toggle("rd-show", on);
      // A hidden bar must not be focusable or announced.
      node.inert = !on;
      if (on) node.removeAttribute("aria-hidden");
      else node.setAttribute("aria-hidden", "true");
      document.body.classList.toggle("stk", on);
    }

    let rafId = 0;
    function scheduleUpdate() {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        update();
      });
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("click", scheduleUpdate, true);
    mq.addEventListener("change", update);
    update();

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", update);
      window.removeEventListener("click", scheduleUpdate, true);
      mq.removeEventListener("change", update);
      if (rafId) window.cancelAnimationFrame(rafId);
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
          target={primaryNewTab ? "_blank" : undefined}
          rel={primaryNewTab ? "noopener noreferrer" : undefined}
          data-cta={primaryIsBooking ? "book" : undefined}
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
