"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import type { FieldDef } from "./field-defs";
import { FieldsGrid } from "./fields";
import { saveSingleRow, type ActionResult } from "@/app/admin/home-sections/actions";

const initialResult: ActionResult = { success: false };

export function SingleRowEditor({
  table,
  columns,
  fields,
  values,
  id,
  scopeKey,
  heading,
  description,
}: {
  table: string;
  columns?: 1 | 2;
  fields: FieldDef[];
  values: Record<string, unknown>;
  /** Existing row id, or null when the row has not been created yet. */
  id: string | null;
  /** Fixed `key` value for section heads. */
  scopeKey?: string;
  heading?: string;
  description?: string;
}) {
  const scope = scopeKey ? { key: scopeKey } : null;
  const boundAction = saveSingleRow.bind(null, table, id, scope);
  const [state, formAction, saving] = useActionState(
    boundAction,
    initialResult,
  );

  const idPrefix = scopeKey ? `${table}-${scopeKey}` : table;

  return (
    <form action={formAction} className="space-y-4">
      {(heading || description) && (
        <div>
          {heading && <h3 className="text-base font-semibold">{heading}</h3>}
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
      )}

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

      <FieldsGrid
        fields={fields}
        values={values}
        idPrefix={idPrefix}
        columns={columns}
      />

      <Button type="submit" size="sm" loading={saving}>
        Save
      </Button>
    </form>
  );
}
