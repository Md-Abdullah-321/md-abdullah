"use client";

import { useActionState, useState, useTransition } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/admin/form-fields";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { arrayToLines } from "@/components/admin/table-editor/field-defs";
import {
  CASE_STUDY_BLOCK_FIELDS,
  CASE_STUDY_BLOCK_LABELS,
  type CaseStudyBlockKind,
  type CaseStudyFieldSpec,
  type CaseStudyFlowBranch,
  type CaseStudyFlowBranchKind,
} from "@/lib/content/case-study-blocks";
import type { CaseStudyAdminBlock } from "@/lib/supabase/case-study-admin";
import {
  moveBlock,
  removeBlock,
  setBlockPublished,
  updateBlockFields,
  type ActionResult,
} from "../actions";

const initialResult: ActionResult = { success: false };

const BRANCH_KIND_OPTIONS: { value: CaseStudyFlowBranchKind; label: string }[] = [
  { value: "none", label: "None" },
  { value: "out", label: "Out (red)" },
  { value: "sold", label: "Sold (green)" },
];

/* ─── Collapsed summary line ──────────────────────────── */

function firstWords(value: unknown, max = 60): string {
  if (typeof value !== "string") return "";
  const trimmed = value.replace(/\s+/g, " ").trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max).trimEnd()}…`;
}

/** A short description of a block's content for the collapsed header. */
export function blockSummary(
  kind: CaseStudyBlockKind,
  content: Record<string, unknown> | null | undefined,
): string {
  if (!content) return "";
  const c = content as Record<string, unknown>;
  switch (kind) {
    case "paragraph":
    case "note":
    case "pull":
      return firstWords(c.text);
    case "states": {
      const items = Array.isArray(c.items) ? c.items : [];
      return firstWords(items[0]);
    }
    case "figure":
      return firstWords(c.caption) || firstWords(c.alt) || firstWords(c.image_url);
    case "flow": {
      const nodes = Array.isArray(c.nodes) ? c.nodes : [];
      return firstWords(c.label) || firstWords(nodes[0]);
    }
    case "before_after":
      return firstWords(c.after_title) || firstWords(c.before_title);
    case "proof":
      return firstWords(c.name) || firstWords(c.context);
    default:
      return "";
  }
}

/* ─── Repeatable branch rows ──────────────────────────── */

function BranchRows({
  initial,
  prefix,
}: {
  initial: CaseStudyFlowBranch[];
  prefix: string;
}) {
  const [rows, setRows] = useState<CaseStudyFlowBranch[]>(
    initial.length > 0 ? initial : [],
  );

  function update(index: number, patch: Partial<CaseStudyFlowBranch>) {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  }

  function move(index: number, direction: -1 | 1) {
    setRows((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <div className="space-y-2">
      {rows.map((row, index) => (
        <div key={index} className="rounded-md border border-border p-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <div>
              <label
                htmlFor={`${prefix}-branch-${index}-node`}
                className="block text-xs font-medium"
              >
                Result
              </label>
              <input
                id={`${prefix}-branch-${index}-node`}
                name="branch_node"
                value={row.node}
                onChange={(event) => update(index, { node: event.target.value })}
                placeholder="No show"
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor={`${prefix}-branch-${index}-kind`}
                className="block text-xs font-medium"
              >
                Kind
              </label>
              <select
                id={`${prefix}-branch-${index}-kind`}
                name="branch_kind"
                value={row.kind}
                onChange={(event) =>
                  update(index, {
                    kind: event.target.value as CaseStudyFlowBranchKind,
                  })
                }
                className={inputClass}
              >
                {BRANCH_KIND_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor={`${prefix}-branch-${index}-next`}
                className="block text-xs font-medium"
              >
                Next
              </label>
              <input
                id={`${prefix}-branch-${index}-next`}
                name="branch_next"
                value={row.next}
                onChange={(event) => update(index, { next: event.target.value })}
                placeholder="Follow-up"
                className={inputClass}
              />
            </div>
          </div>

          <div className="mt-2 flex items-center gap-1">
            <button
              type="button"
              onClick={() => move(index, -1)}
              disabled={index === 0}
              aria-label="Move branch up"
              className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => move(index, 1)}
              disabled={index === rows.length - 1}
              aria-label="Move branch down"
              className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setRows((prev) => prev.filter((_, i) => i !== index))
              }
              aria-label="Remove branch"
              className="rounded-md p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}

      <Button
        type="button"
        size="sm"
        variant="secondary"
        onClick={() =>
          setRows((prev) => [...prev, { node: "", kind: "none", next: "" }])
        }
      >
        <Plus className="h-4 w-4" />
        Add branch
      </Button>
    </div>
  );
}

/* ─── Field renderer generated from the specs ─────────── */

function BlockField({
  spec,
  content,
  prefix,
}: {
  spec: CaseStudyFieldSpec;
  content: Record<string, unknown>;
  prefix: string;
}) {
  const id = `${prefix}-${spec.name}`;
  const value = content[spec.name];

  if (spec.type === "image") {
    return (
      <ImageUploadField
        label={spec.label}
        name={spec.name}
        idPrefix={prefix}
        defaultValue={typeof value === "string" ? value : ""}
        hint={spec.hint}
      />
    );
  }

  if (spec.type === "branches") {
    const branches = Array.isArray(value)
      ? (value as CaseStudyFlowBranch[])
      : [];
    return (
      <div>
        <p className="mb-1 block text-sm font-medium">{spec.label}</p>
        {spec.hint && (
          <p className="mb-2 text-xs text-muted-foreground">{spec.hint}</p>
        )}
        <BranchRows initial={branches} prefix={prefix} />
      </div>
    );
  }

  const label = (
    <label htmlFor={id} className="block text-sm font-medium">
      {spec.label}
    </label>
  );

  if (spec.type === "textarea") {
    return (
      <div>
        {label}
        <textarea
          id={id}
          name={spec.name}
          rows={4}
          defaultValue={typeof value === "string" ? value : ""}
          className={inputClass}
        />
        {spec.hint && (
          <p className="mt-1 text-xs text-muted-foreground">{spec.hint}</p>
        )}
      </div>
    );
  }

  if (spec.type === "lines") {
    return (
      <div>
        {label}
        <textarea
          id={id}
          name={spec.name}
          rows={4}
          defaultValue={arrayToLines(value)}
          className={inputClass}
        />
        {spec.hint && (
          <p className="mt-1 text-xs text-muted-foreground">{spec.hint}</p>
        )}
      </div>
    );
  }

  if (spec.type === "number") {
    return (
      <div>
        {label}
        <input
          id={id}
          name={spec.name}
          type="number"
          min={spec.min ?? 1}
          max={spec.max ?? 5}
          defaultValue={typeof value === "number" ? value : spec.min ?? 1}
          className={`${inputClass} max-w-24`}
        />
        {spec.hint && (
          <p className="mt-1 text-xs text-muted-foreground">{spec.hint}</p>
        )}
      </div>
    );
  }

  // text
  return (
    <div>
      {label}
      <input
        id={id}
        name={spec.name}
        type="text"
        defaultValue={typeof value === "string" ? value : ""}
        className={inputClass}
      />
      {spec.hint && (
        <p className="mt-1 text-xs text-muted-foreground">{spec.hint}</p>
      )}
    </div>
  );
}

/* ─── One block ───────────────────────────────────────── */

function BlockEditor({
  studyId,
  sectionId,
  block,
  isFirst,
  isLast,
  onFocusFallback,
}: {
  studyId: string;
  sectionId: string;
  block: CaseStudyAdminBlock;
  isFirst: boolean;
  isLast: boolean;
  onFocusFallback: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [state, formAction, saving] = useActionState(
    updateBlockFields.bind(null, block.id, studyId, block.kind),
    initialResult,
  );

  const label = CASE_STUDY_BLOCK_LABELS[block.kind];
  const content = block.content as unknown as Record<string, unknown>;
  const summary = blockSummary(block.kind, content);

  function handleDelete() {
    if (!confirm(`Delete this ${label.toLowerCase()} block? This cannot be undone.`)) {
      return;
    }
    startTransition(async () => {
      await removeBlock(block.id, studyId);
      onFocusFallback();
    });
  }

  function handleMove(direction: "up" | "down") {
    startTransition(async () => {
      await moveBlock(block.id, sectionId, studyId, direction);
      onFocusFallback();
    });
  }

  function handleTogglePublished() {
    startTransition(async () => {
      await setBlockPublished(block.id, studyId, !block.published);
    });
  }

  return (
    <div
      className={cn(
        "rounded-md border border-border",
        isPending && "opacity-60",
      )}
    >
      <div className="flex flex-wrap items-center gap-2 p-2.5">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          <span className="shrink-0 rounded bg-surface-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            {label}
          </span>
          <span className="truncate text-sm">
            {summary || <span className="text-muted-foreground">Empty</span>}
          </span>
          {!block.published && (
            <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              Draft
            </span>
          )}
        </button>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={handleTogglePublished}
            disabled={isPending}
            aria-pressed={block.published}
            aria-label={
              block.published
                ? `Unpublish ${label.toLowerCase()} block`
                : `Publish ${label.toLowerCase()} block`
            }
            title={block.published ? "Unpublish" : "Publish"}
            className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
          >
            {block.published ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => handleMove("up")}
            disabled={isPending || isFirst}
            aria-label={`Move ${label.toLowerCase()} block up`}
            className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleMove("down")}
            disabled={isPending || isLast}
            aria-label={`Move ${label.toLowerCase()} block down`}
            className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "Collapse block" : "Edit block"}
            className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          >
            <ChevronDown
              className={cn("h-4 w-4 transition-transform", open && "rotate-180")}
            />
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isPending}
            aria-label={`Delete ${label.toLowerCase()} block`}
            className="rounded-md p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-30"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {open && (
        <form action={formAction} className="space-y-4 border-t border-border p-3">
          <div aria-live="polite" className="space-y-2">
            {state.error && (
              <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {state.error}
              </p>
            )}
            {state.success && (
              <p className="rounded-md bg-success/10 px-3 py-2 text-xs text-success">
                Saved.
              </p>
            )}
          </div>

          <div className="space-y-4">
            {CASE_STUDY_BLOCK_FIELDS[block.kind].map((spec) => (
              <BlockField
                key={spec.name}
                spec={spec}
                content={content}
                prefix={`block-${block.id}`}
              />
            ))}
          </div>

          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              name="published"
              defaultChecked={block.published}
            />
            Published
          </label>

          <div className="flex items-center gap-2">
            <Button type="submit" size="sm" loading={saving}>
              Save block
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setOpen(false)}
            >
              Close
            </Button>
            <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground">
              {block.published ? (
                <>
                  <Eye className="h-3 w-3" /> Live
                </>
              ) : (
                <>
                  <EyeOff className="h-3 w-3" /> Hidden
                </>
              )}
            </span>
          </div>
        </form>
      )}
    </div>
  );
}

export { BlockEditor };
