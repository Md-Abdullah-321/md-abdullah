"use client";

import { useActionState, useState, useTransition } from "react";
import {
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  FieldsGrid,
  type FieldDef,
} from "@/components/admin/table-editor";
import type { ActionResult } from "./actions";
import {
  createAboutItemRow,
  moveAboutItemRow,
  removeAboutItemRow,
  toggleAboutItemPublished,
  updateAboutItemRow,
} from "./actions";

const initialResult: ActionResult = { success: false };

export type AboutEditorRow = {
  id: string;
  published?: boolean;
} & Record<string, unknown>;

interface ItemConfig {
  kind: string;
  noun: string;
  titleField: string;
  fields: FieldDef[];
}

function rowTitle(row: AboutEditorRow, config: ItemConfig): string {
  const value = row[config.titleField];
  if (typeof value === "string" && value.trim() !== "") return value;
  return `Untitled ${config.noun}`;
}

function RowEditor({
  config,
  row,
  isFirst,
  isLast,
}: {
  config: ItemConfig;
  row: AboutEditorRow;
  isFirst: boolean;
  isLast: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const boundUpdate = updateAboutItemRow.bind(null, config.kind, row.id);
  const [state, formAction, saving] = useActionState(
    boundUpdate,
    initialResult,
  );

  function handleDelete() {
    if (!confirm(`Delete “${rowTitle(row, config)}”? This cannot be undone.`)) {
      return;
    }
    startTransition(async () => {
      await removeAboutItemRow(config.kind, row.id);
    });
  }

  function handlePublish() {
    startTransition(async () => {
      await toggleAboutItemPublished(config.kind, row.id, !row.published);
    });
  }

  function handleMove(direction: "up" | "down") {
    startTransition(async () => {
      await moveAboutItemRow(config.kind, row.id, direction);
    });
  }

  return (
    <div
      className={cn(
        "rounded-md border border-border",
        isPending && "opacity-60",
      )}
    >
      <div className="flex flex-wrap items-center gap-2 p-3">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          <span className="truncate text-sm font-medium">
            {rowTitle(row, config)}
          </span>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium",
              row.published
                ? "bg-success/10 text-success"
                : "bg-muted text-muted-foreground",
            )}
          >
            {row.published ? "Published" : "Draft"}
          </span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleMove("up")}
            disabled={isPending || isFirst}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
            title="Move up"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleMove("down")}
            disabled={isPending || isLast}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
            title="Move down"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handlePublish}
            disabled={isPending}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            title={row.published ? "Unpublish" : "Publish"}
          >
            {row.published ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            title={open ? "Collapse" : "Edit"}
          >
            <ChevronDown
              className={cn("h-4 w-4 transition-transform", open && "rotate-180")}
            />
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isPending}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {open && (
        <form action={formAction} className="space-y-4 border-t border-border p-3">
          {state.error && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {state.error}
            </p>
          )}

          <FieldsGrid
            fields={config.fields}
            values={row}
            idPrefix={`about-${config.kind}-${row.id}`}
          />

          <Button type="submit" size="sm" loading={saving}>
            Save
          </Button>
        </form>
      )}
    </div>
  );
}

function AddRowForm({ config }: { config: ItemConfig }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, saving] = useActionState(
    createAboutItemRow.bind(null, config.kind),
    initialResult,
  );

  return (
    <div className="rounded-md border border-dashed border-border">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 p-3 text-left text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <Plus className="h-4 w-4" />
        Add {config.noun}
      </button>

      {open && (
        <form action={formAction} className="space-y-4 border-t border-border p-3">
          {state.error && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {state.error}
            </p>
          )}
          {state.success && (
            <p className="rounded-md bg-success/10 px-3 py-2 text-xs text-success">
              {config.noun.charAt(0).toUpperCase() + config.noun.slice(1)} added.
            </p>
          )}

          <FieldsGrid
            fields={config.fields}
            values={{}}
            idPrefix={`about-${config.kind}-new`}
          />

          <Button type="submit" size="sm" loading={saving}>
            Add {config.noun}
          </Button>
        </form>
      )}
    </div>
  );
}

export function AboutItemsEditor({
  config,
  rows,
}: {
  config: ItemConfig;
  rows: AboutEditorRow[];
}) {
  return (
    <div className="space-y-3">
      {rows.length > 0 ? (
        <div className="space-y-2">
          {rows.map((row, index) => (
            <RowEditor
              key={row.id}
              config={config}
              row={row}
              isFirst={index === 0}
              isLast={index === rows.length - 1}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No {config.noun} entries yet.
        </p>
      )}
      <AddRowForm config={config} />
    </div>
  );
}
