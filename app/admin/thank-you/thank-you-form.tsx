"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FieldsGrid } from "@/components/admin/table-editor";
import type { ThankYouPage } from "@/lib/supabase/site-content";
import { CONTACT_EMAIL_FIELDS, THANK_YOU_PAGE_FIELDS } from "./config";
import { saveThankYouPage, type ActionResult } from "./actions";

const initialResult: ActionResult = { success: false };

export function ThankYouForm({ row }: { row: ThankYouPage }) {
  const boundAction = saveThankYouPage.bind(null, row.id);
  const [state, formAction, saving] = useActionState(
    boundAction,
    initialResult,
  );
  const values = row as unknown as Record<string, unknown>;

  return (
    <form action={formAction} className="space-y-8">
      {state.error && (
        <p
          role="alert"
          className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          {state.error}
        </p>
      )}
      {state.success && (
        <p
          role="status"
          className="rounded-md bg-success/10 px-3 py-2 text-xs text-success"
        >
          Saved.
        </p>
      )}

      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold">Page copy</h2>
          <p className="text-xs text-muted-foreground">
            What visitors see at /thank-you right after they send the form.
          </p>
        </div>
        <FieldsGrid
          fields={THANK_YOU_PAGE_FIELDS}
          values={values}
          idPrefix="thank-you-page"
        />
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold">Emails</h2>
          <p className="text-xs text-muted-foreground">
            Sent with Resend when someone submits the form.
          </p>
        </div>
        <FieldsGrid
          fields={CONTACT_EMAIL_FIELDS}
          values={values}
          idPrefix="thank-you-email"
        />
      </section>

      <Button type="submit" size="sm" loading={saving}>
        Save
      </Button>
    </form>
  );
}
