"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import {
  FieldsGrid,
  type FieldDef,
} from "@/components/admin/table-editor";
import { saveAboutPageCard, type ActionResult } from "./actions";

const initialResult: ActionResult = { success: false };

export function AboutPageCard({
  id,
  group,
  values,
}: {
  id: string;
  group: { id: string; fields: FieldDef[] };
  values: Record<string, unknown>;
}) {
  const boundAction = saveAboutPageCard.bind(null, id, group.id);
  const [state, formAction, saving] = useActionState(
    boundAction,
    initialResult,
  );

  return (
    <form action={formAction} className="space-y-4">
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
        fields={group.fields}
        values={values}
        idPrefix={`about-${group.id}`}
      />

      <Button type="submit" size="sm" loading={saving}>
        Save
      </Button>
    </form>
  );
}
