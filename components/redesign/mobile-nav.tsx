"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useLenis } from "@/components/motion/lenis-provider";
import type { NavLink } from "@/lib/supabase/site-content";
import {
  DEFAULT_CLOSE_MENU_LABEL,
  DEFAULT_MENU_LABEL,
} from "@/lib/content/defaults";
import { isActiveHref } from "./header-nav-link";

interface MobileNavProps {
  links: NavLink[];
  ctaLabel: string | null;
  ctaHref: string | null;
  ctaNewTab: boolean;
  ctaIsBooking: boolean;
  mobileCtaLabel: string | null;
  menuLabel: string;
  closeMenuLabel: string;
}

export function MobileNav({
  links,
  ctaLabel,
  ctaHref,
  ctaNewTab,
  ctaIsBooking,
  mobileCtaLabel,
  menuLabel,
  closeMenuLabel,
}: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const pathname = usePathname();

  // While open: lock page scroll, make the page behind inert, close on Escape,
  // outside tap or a resize past the mobile breakpoint. Cleanup restores every
  // side effect on close and on unmount.
  useEffect(() => {
    if (!open) return;

    const root = document.documentElement;
    const main = document.getElementById("main");

    root.classList.add("rd-menu-open");
    main?.setAttribute("inert", "");
    lenis?.stop();

    const mq = window.matchMedia("(min-width: 1021px)");
    function onResize() {
      if (mq.matches) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        burgerRef.current?.focus();
      }
    }
    function onPointerDown(e: PointerEvent) {
      const target = e.target as Node;
      if (panelRef.current?.contains(target)) return;
      if (burgerRef.current?.contains(target)) return;
      setOpen(false);
    }

    mq.addEventListener("change", onResize);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      root.classList.remove("rd-menu-open");
      main?.removeAttribute("inert");
      lenis?.start();
      mq.removeEventListener("change", onResize);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, lenis]);

  const resolvedCtaLabel = mobileCtaLabel || ctaLabel;

  return (
    <>
      <button
        ref={burgerRef}
        type="button"
        className="rd-burger"
        aria-expanded={open}
        aria-controls="rd-mnav"
        aria-label={
          open
            ? closeMenuLabel || DEFAULT_CLOSE_MENU_LABEL
            : menuLabel || DEFAULT_MENU_LABEL
        }
        onClick={() => setOpen((o) => !o)}
      >
        <i />
      </button>

      <div
        ref={panelRef}
        id="rd-mnav"
        className={open ? "rd-mnav rd-open" : "rd-mnav"}
        data-lenis-prevent
      >
        {links.map((link) => {
          const active = isActiveHref(pathname, link.href);
          return (
            <a
              key={link.id}
              href={link.href}
              target={link.open_in_new_tab ? "_blank" : undefined}
              rel={link.open_in_new_tab ? "noopener noreferrer" : undefined}
              aria-current={active ? "page" : undefined}
              className={active ? "on" : undefined}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          );
        })}
        {resolvedCtaLabel && ctaHref && (
          <a
            href={ctaHref}
            className="rd-btn rd-btn-p"
            target={ctaNewTab ? "_blank" : undefined}
            rel={ctaNewTab ? "noopener noreferrer" : undefined}
            data-cta={ctaIsBooking ? "book" : undefined}
            onClick={() => setOpen(false)}
          >
            {resolvedCtaLabel}
          </a>
        )}
      </div>
    </>
  );
}
