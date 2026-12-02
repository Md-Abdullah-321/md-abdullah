"use client";

import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { FieldsGrid, type FieldDef } from "@/components/admin/table-editor";
import { saveStudyCard, type ActionResult } from "../actions";

const initialResult: ActionResult = { success: false };

/**
 * One stacked card in the study editor. Each card is its own form with its own
 * Save button so a long page saves section by section.
 */
export function StudyCardForm({
  studyId,
  scope,
  title,
  description,
  fields,
  values,
}: {
  studyId: string;
  scope: "basics" | "video" | "snapshot" | "seo";
  title: string;
  description: string;
  fields: FieldDef[];
  values: Record<string, unknown>;
}) {
  const boundAction = saveStudyCard.bind(null, studyId, scope);
  const [state, formAction, saving] = useActionState(boundAction, initialResult);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.success || state.error) statusRef.current?.focus();
  }, [state]);

  return (
    <section className="rounded-lg border border-border p-4 sm:p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>

      <form action={formAction} className="mt-4 space-y-4">
        <div
          ref={statusRef}
          tabIndex={-1}
          aria-live="polite"
          className="space-y-2 focus:outline-none"
        >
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

        <FieldsGrid fields={fields} values={values} idPrefix={`study-${scope}`} />

        <Button type="submit" size="sm" loading={saving}>
          Save {title.toLowerCase()}
        </Button>
      </form>
    </section>
  );
}
