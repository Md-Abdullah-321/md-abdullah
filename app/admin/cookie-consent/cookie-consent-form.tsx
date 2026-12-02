"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FieldsGrid } from "@/components/admin/table-editor";
import type { CookieConsent } from "@/lib/supabase/site-content";
import { COOKIE_CONSENT_FIELDS } from "./config";
import { saveCookieConsent, type ActionResult } from "./actions";

const initialResult: ActionResult = { success: false };

export function CookieConsentForm({ row }: { row: CookieConsent }) {
  const boundAction = saveCookieConsent.bind(null, row.id);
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
        fields={COOKIE_CONSENT_FIELDS}
        values={row as unknown as Record<string, unknown>}
        idPrefix="cookie-consent"
      />

      <Button type="submit" size="sm" loading={saving}>
        Save
      </Button>
    </form>
  );
}
