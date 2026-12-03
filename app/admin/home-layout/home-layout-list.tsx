"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Eye, EyeOff, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { HomeLayoutRow } from "@/lib/supabase/site-content";
import {
  moveHomeSection,
  resetHomeSections,
  toggleHomeSectionVisible,
} from "./actions";

/** Where each home section's content is edited from /admin. */
const EDIT_HREF: Record<string, string> = {
  hero: "/admin/home-hero#hero",
  proof_bar: "/admin/proof-bar",
  trust: "/admin/home-hero",
  problems: "/admin/home-sections#problems",
  demos: "/admin/home-sections#demos",
  services: "/admin/home-sections#services",
  case_studies: "/admin/projects",
  reviews: "/admin/testimonials",
  process: "/admin/home-sections#process",
  faq: "/admin/home-sections#faq",
  about: "/admin/home-sections#about",
  contact: "/admin/home-sections#contact",
  voice_demo: "/admin/voice-demo",
};

const ANCHOR_KEYS = [
  "problems",
  "demos",
  "services",
  "case_studies",
  "reviews",
  "process",
  "faq",
  "about",
  "contact",
  "voice_demo",
];

/** Sections that must stay visible: the site's primary CTAs link to them. */
const REQUIRED_VISIBLE = new Set(["hero", "contact"]);

export function HomeLayoutList({ rows }: { rows: HomeLayoutRow[] }) {
  const [isPending, startTransition] = useTransition();
  const [confirmReset, setConfirmReset] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function move(key: string, direction: "up" | "down") {
    setError(null);
    startTransition(async () => {
      const result = await moveHomeSection(key, direction);
      if (!result.success) setError(result.error ?? "Could not reorder.");
    });
  }

  function toggle(row: HomeLayoutRow) {
    setError(null);
    startTransition(async () => {
      const result = await toggleHomeSectionVisible(row.key, !row.visible);
      if (!result.success) setError(result.error ?? "Could not update.");
    });
  }

  function reset() {
    setConfirmReset(false);
    setError(null);
    startTransition(async () => {
      const result = await resetHomeSections();
      if (!result.success) setError(result.error ?? "Could not reset.");
    });
  }

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Rows render top to bottom in this order. Hidden sections are skipped on
          the homepage.
        </p>
        {confirmReset ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={reset}
              disabled={isPending}
              className="rounded-md bg-destructive px-3 py-1.5 text-sm font-medium text-white hover:bg-destructive/90 disabled:opacity-60"
            >
              Confirm reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-md border border-input px-3 py-1.5 text-sm font-medium hover:bg-accent"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            disabled={isPending || rows.length === 0}
            className="inline-flex items-center gap-2 rounded-md border border-input px-3 py-1.5 text-sm font-medium hover:bg-accent disabled:opacity-60"
          >
            <RotateCcw className="h-4 w-4" />
            Reset to default order
          </button>
        )}
      </div>

      <div
        className={cn(
          "divide-y divide-border rounded-lg border border-border",
          isPending && "opacity-60",
        )}
      >
        {rows.map((row, index) => {
          const isFirst = index === 0;
          const isLast = index === rows.length - 1;
          const editHref = EDIT_HREF[row.key];
          const required = REQUIRED_VISIBLE.has(row.key);
          const hintId = `layout-hint-${row.key}`;

          return (
            <div
              key={row.key}
              className="flex flex-wrap items-center gap-3 px-3 py-2.5"
            >
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => move(row.key, "up")}
                  disabled={isPending || isFirst}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-75"
                  aria-label={`Move ${row.label} up`}
                >
                  <ChevronUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => move(row.key, "down")}
                  disabled={isPending || isLast}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-75"
                  aria-label={`Move ${row.label} down`}
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{row.label}</p>
                {ANCHOR_KEYS.includes(row.key) && (
                  <p className="text-xs text-muted-foreground">
                    Anchor #
                    {row.key === "case_studies"
                      ? "work"
                      : row.key === "voice_demo"
                        ? "voice-demo"
                        : row.key}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => toggle(row)}
                disabled={isPending || required}
                aria-pressed={row.visible}
                aria-describedby={required ? hintId : undefined}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium disabled:cursor-not-allowed",
                  isPending && !required && "opacity-60",
                  row.visible
                    ? "bg-success/10 text-success"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {row.visible ? (
                  <Eye className="h-3.5 w-3.5" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" />
                )}
                {row.visible ? "Visible" : "Hidden"}
              </button>

              {required && (
                <p id={hintId} className="w-full text-xs text-muted-foreground">
                  Always shown: the main call-to-action links point here
                </p>
              )}

              {editHref && (
                <Link
                  href={editHref}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Edit content
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
