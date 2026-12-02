"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Plus,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/admin/form-fields";
import {
  CASE_STUDY_BLOCK_KINDS,
  CASE_STUDY_BLOCK_LABELS,
  type CaseStudyBlockKind,
} from "@/lib/content/case-study-blocks";
import type {
  CaseStudyAdminSection,
} from "@/lib/supabase/case-study-admin";
import {
  addBlock,
  addSection,
  moveSection,
  removeSection,
  updateSectionFields,
  type ActionResult,
} from "../actions";
import { BlockEditor } from "./block-editor";

const initialResult: ActionResult = { success: false };

/* ─── Add-section form ────────────────────────────────── */

function AddSectionForm({ studyId }: { studyId: string }) {
  const [open, setOpen] = useState(false);
  const headingRef = useRef<HTMLInputElement>(null);
  const [state, formAction, saving] = useActionState(
    addSection.bind(null, studyId),
    initialResult,
  );

  useEffect(() => {
    if (open) headingRef.current?.focus();
  }, [open]);

  return (
    <div className="rounded-md border border-dashed border-border">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 p-3 text-left text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <Plus className="h-4 w-4" />
        Add section
      </button>

      {open && (
        <form action={formAction} className="space-y-3 border-t border-border p-3">
          <div aria-live="polite">
            {state.error && (
              <p className="mb-2 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {state.error}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="new-section-eyebrow"
              className="block text-sm font-medium"
            >
              Eyebrow
            </label>
            <input
              id="new-section-eyebrow"
              name="eyebrow"
              maxLength={80}
              placeholder="The business problem"
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="new-section-heading"
              className="block text-sm font-medium"
            >
              Heading <span className="text-destructive">*</span>
            </label>
            <input
              ref={headingRef}
              id="new-section-heading"
              name="heading"
              required
              maxLength={200}
              placeholder="Where follow-up *got stuck.*"
              className={inputClass}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Supports <code>*italic green*</code> and <code>**bold**</code>.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button type="submit" size="sm" loading={saving}>
              Add section
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

/* ─── Add-block menu ──────────────────────────────────── */

function AddBlockMenu({
  studyId,
  sectionId,
}: {
  studyId: string;
  sectionId: string;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    function onPointer(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open]);

  function handleAdd(kind: CaseStudyBlockKind) {
    startTransition(async () => {
      await addBlock(sectionId, studyId, kind);
      setOpen(false);
    });
  }

  return (
    <div ref={containerRef} className="relative">
      <Button
        type="button"
        size="sm"
        variant="secondary"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        loading={isPending}
      >
        <Plus className="h-4 w-4" />
        Add block
      </Button>

      {open && (
        <div
          role="menu"
          className="absolute left-0 z-10 mt-1 w-56 rounded-md border border-border bg-background p-1 shadow-lg"
        >
          {CASE_STUDY_BLOCK_KINDS.map((kind) => (
            <button
              key={kind}
              type="button"
              role="menuitem"
              onClick={() => handleAdd(kind)}
              className="block w-full rounded-sm px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
            >
              {CASE_STUDY_BLOCK_LABELS[kind]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── One section ─────────────────────────────────────── */

function SectionCard({
  studyId,
  section,
  index,
  total,
}: {
  studyId: string;
  section: CaseStudyAdminSection;
  index: number;
  total: number;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [state, formAction, saving] = useActionState(
    updateSectionFields.bind(null, section.id, studyId),
    initialResult,
  );
  const headingRef = useRef<HTMLHeadingElement>(null);

  function handleMove(direction: "up" | "down") {
    startTransition(async () => {
      await moveSection(section.id, studyId, direction);
      headingRef.current?.focus();
    });
  }

  function handleDelete() {
    if (
      !confirm(
        `Delete “${section.heading ?? "Untitled section"}” and all its blocks? This cannot be undone.`,
      )
    ) {
      return;
    }
    startTransition(async () => {
      await removeSection(section.id, studyId);
    });
  }

  return (
    <section
      className={cn(
        "rounded-lg border border-border",
        isPending && "opacity-60",
      )}
      aria-label={`Section ${index + 1}`}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
        <h3
          ref={headingRef}
          tabIndex={-1}
          className="min-w-0 flex-1 truncate text-sm font-semibold focus:outline-none"
        >
          <span className="mr-2 text-muted-foreground">{index + 1}.</span>
          {section.heading || "Untitled section"}
        </h3>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => handleMove("up")}
            disabled={isPending || index === 0}
            aria-label="Move section up"
            className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleMove("down")}
            disabled={isPending || index === total - 1}
            aria-label="Move section down"
            className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDetailsOpen((prev) => !prev)}
            aria-expanded={detailsOpen}
            aria-label={detailsOpen ? "Collapse section details" : "Edit section"}
            className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          >
            <ChevronDown
              className={cn(
                "h-4 w-4 transition-transform",
                detailsOpen && "rotate-180",
              )}
            />
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isPending}
            aria-label="Delete section"
            className="rounded-md p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-30"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {detailsOpen && (
        <form
          action={formAction}
          className="space-y-3 border-b border-border bg-surface-muted/40 p-3"
        >
          <div aria-live="polite">
            {state.error && (
              <p className="mb-2 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {state.error}
              </p>
            )}
            {state.success && (
              <p className="mb-2 rounded-md bg-success/10 px-3 py-2 text-xs text-success">
                Saved.
              </p>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`section-${section.id}-eyebrow`}
                className="block text-sm font-medium"
              >
                Eyebrow
              </label>
              <input
                id={`section-${section.id}-eyebrow`}
                name="eyebrow"
                defaultValue={section.eyebrow ?? ""}
                maxLength={80}
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor={`section-${section.id}-heading`}
                className="block text-sm font-medium"
              >
                Heading <span className="text-destructive">*</span>
              </label>
              <input
                id={`section-${section.id}-heading`}
                name="heading"
                defaultValue={section.heading ?? ""}
                required
                maxLength={200}
                className={inputClass}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Supports <code>*italic green*</code> and{" "}
                <code>**bold**</code>.
              </p>
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              name="published"
              defaultChecked={section.published}
            />
            Published
          </label>
          <Button type="submit" size="sm" loading={saving}>
            Save section
          </Button>
        </form>
      )}

      <div className="space-y-2 p-3">
        {section.blocks.length > 0 ? (
          section.blocks.map((block, blockIndex) => (
            <BlockEditor
              key={block.id}
              studyId={studyId}
              sectionId={section.id}
              block={block}
              isFirst={blockIndex === 0}
              isLast={blockIndex === section.blocks.length - 1}
              onFocusFallback={() => headingRef.current?.focus()}
            />
          ))
        ) : (
          <p className="rounded-md border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
            No blocks yet. Add one below.
          </p>
        )}

        <AddBlockMenu studyId={studyId} sectionId={section.id} />
      </div>
    </section>
  );
}

/* ─── Sections manager ────────────────────────────────── */

export function SectionsManager({
  studyId,
  sections,
}: {
  studyId: string;
  sections: CaseStudyAdminSection[];
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Sections & blocks</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          The study body, in order. Each section is an eyebrow + heading with a
          list of blocks. Hidden sections and blocks do not appear on the public
          page.
        </p>
      </div>

      {sections.length > 0 ? (
        <div className="space-y-3">
          {sections.map((section, index) => (
            <SectionCard
              key={section.id}
              studyId={studyId}
              section={section}
              index={index}
              total={sections.length}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No sections yet. Add the first one below.
        </p>
      )}

      <AddSectionForm studyId={studyId} />
    </section>
  );
}
