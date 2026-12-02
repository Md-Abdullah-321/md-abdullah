"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { FieldsGrid, type FieldDef } from "@/components/admin/table-editor";
import { renderLegalBody } from "@/lib/content/legal-body";
import { GOVERNING_LAW_FIELDS } from "./config";
import { saveLegalPage, type ActionResult } from "./actions";

const initialResult: ActionResult = { success: false };

const BODY_CLASS =
  "mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs leading-5 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function LegalPageForm({
  id,
  slug,
  values,
  fields,
}: {
  id: string;
  slug: string;
  values: Record<string, unknown>;
  fields: FieldDef[];
}) {
  const boundAction = saveLegalPage.bind(null, id, slug);
  const [state, formAction, saving] = useActionState(
    boundAction,
    initialResult,
  );
  const [body, setBody] = useState(
    typeof values.body === "string" ? values.body : "",
  );
  const [preview, setPreview] = useState(false);

  const bodyId = `legal-${slug}-body`;
  const previewContent = renderLegalBody(body);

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
        fields={fields}
        values={values}
        idPrefix={`legal-${slug}`}
      />

      <div className="sm:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor={bodyId} className="block text-sm font-medium">
            Body <span className="text-destructive">*</span>
          </label>
          <button
            type="button"
            onClick={() => setPreview((prev) => !prev)}
            aria-pressed={preview}
            className="text-xs font-medium text-primary hover:underline"
          >
            {preview ? "Hide preview" : "Show preview"}
          </button>
        </div>

        <textarea
          id={bodyId}
          name="body"
          required
          rows={18}
          maxLength={60000}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          className={BODY_CLASS}
        />

        <p className="mt-1 text-xs text-muted-foreground">
          <code>## Heading</code> starts a section heading. A blank line starts
          a new paragraph, a single newline becomes a line break, and lines
          beginning <code>- </code> become a bullet list. Inline{" "}
          <code>**bold**</code>, <code>*italic*</code> and{" "}
          <code>[label](https://…)</code> are supported.
        </p>

        {preview && (
          <div className="mt-2 max-h-80 overflow-auto rounded-md border border-border bg-surface p-4">
            {previewContent ? (
              <div className="text-sm [&_a]:text-primary [&_a]:underline [&_h2]:mb-1 [&_h2]:mt-3 [&_h2]:text-base [&_h2]:font-semibold [&_p]:mb-2 [&_p]:leading-6 [&_ul]:mb-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
                {previewContent}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Nothing to preview yet.
              </p>
            )}
          </div>
        )}
      </div>

      <fieldset className="rounded-md border border-border p-3 sm:p-4">
        <legend className="px-1 text-sm font-semibold">
          Governing law &amp; jurisdiction — not shown on the site until you
          fill in both fields
        </legend>
        <p className="mb-3 text-xs text-muted-foreground">
          Optional. When both fields are filled, this section is rendered after
          the main body using the same formatting rules.
        </p>
        <FieldsGrid
          fields={GOVERNING_LAW_FIELDS}
          values={values}
          idPrefix={`legal-${slug}-governing`}
        />
      </fieldset>

      <Button type="submit" size="sm" loading={saving}>
        Save
      </Button>
    </form>
  );
}
