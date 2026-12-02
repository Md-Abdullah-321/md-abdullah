"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FieldsGrid, type FieldDef } from "@/components/admin/table-editor";
import { saveCaseStudyPage, type ActionResult } from "../actions";

const initialResult: ActionResult = { success: false };

export function CaseStudyPageForm({
  id,
  values,
  groups,
}: {
  id: string;
  values: Record<string, unknown>;
  groups: { id: string; title: string; description: string; fields: FieldDef[] }[];
}) {
  const boundAction = saveCaseStudyPage.bind(null, id);
  const [state, formAction, saving] = useActionState(boundAction, initialResult);

  return (
    <form action={formAction} className="space-y-6">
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

      {groups.map((group) => (
        <fieldset
          key={group.id}
          className="rounded-md border border-border p-3 sm:p-4"
        >
          <legend className="px-1 text-sm font-semibold">{group.title}</legend>
          <p className="mb-3 text-xs text-muted-foreground">
            {group.description}
          </p>
          <FieldsGrid
            fields={group.fields}
            values={values}
            idPrefix={`cs-template-${group.id}`}
          />
        </fieldset>
      ))}

      <Button type="submit" size="sm" loading={saving}>
        Save template
      </Button>
    </form>
  );
}
