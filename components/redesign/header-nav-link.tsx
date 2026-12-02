"use client";

import { usePathname } from "next/navigation";
import type { NavLink } from "@/lib/supabase/site-content";

/** Normalise a pathname/href to a comparable form (no query, hash or slash). */
function normalizePath(value: string): string {
  const path = value.split(/[?#]/)[0] || "/";
  if (path === "/") return "/";
  return path.replace(/\/+$/, "");
}

/**
 * True when `href` points at the current page. Anchors and external links
 * never match; `/work` also matches `/work/<slug>`.
 */
export function isActiveHref(
  pathname: string | null | undefined,
  href: string,
): boolean {
  if (!pathname) return false;
  if (!href.startsWith("/")) return false;
  if (href.includes("#")) return false;

  const current = normalizePath(pathname);
  const target = normalizePath(href);

  if (target === "/") return current === "/";
  return current === target || current.startsWith(`${target}/`);
}

export function HeaderNavLink({ link }: { link: NavLink }) {
  const pathname = usePathname();
  const active = isActiveHref(pathname, link.href);

  return (
    <a
      href={link.href}
      target={link.open_in_new_tab ? "_blank" : undefined}
      rel={link.open_in_new_tab ? "noopener noreferrer" : undefined}
      aria-current={active ? "page" : undefined}
      className={active ? "on" : undefined}
    >
      {link.label}
    </a>
  );
}
