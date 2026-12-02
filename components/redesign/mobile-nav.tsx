"use client";

import { useEffect, useRef, useState } from "react";
import type { NavLink } from "@/lib/supabase/site-content";

interface MobileNavProps {
  links: NavLink[];
  ctaLabel: string | null;
  ctaHref: string | null;
  menuLabel: string;
}

function isExternal(href: string) {
  return href.startsWith("http://") || href.startsWith("https://");
}

export function MobileNav({ links, ctaLabel, ctaHref, menuLabel }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);

  // Escape closes and returns focus to the toggle.
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        burgerRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Close when the viewport grows past the mobile breakpoint.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1021px)");
    function onChange() {
      if (mq.matches) setOpen(false);
    }
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <button
        ref={burgerRef}
        type="button"
        className="rd-burger"
        aria-expanded={open}
        aria-controls="rd-mnav"
        aria-label={menuLabel || "Menu"}
        onClick={() => setOpen((o) => !o)}
      >
        <i />
      </button>

      <div id="rd-mnav" className={open ? "rd-mnav rd-open" : "rd-mnav"}>
        {links.map((link) => (
          <a
            key={link.id}
            href={link.href}
            target={link.open_in_new_tab ? "_blank" : undefined}
            rel={link.open_in_new_tab ? "noopener noreferrer" : undefined}
            onClick={() => setOpen(false)}
          >
            {link.label}
          </a>
        ))}
        {ctaLabel && ctaHref && (
          <a
            href={ctaHref}
            className="rd-btn rd-btn-p"
            target={isExternal(ctaHref) ? "_blank" : undefined}
            rel={isExternal(ctaHref) ? "noopener noreferrer" : undefined}
            onClick={() => setOpen(false)}
          >
            {ctaLabel}
          </a>
        )}
      </div>
    </>
  );
}
