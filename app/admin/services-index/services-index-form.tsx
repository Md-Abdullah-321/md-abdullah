"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/admin/form-fields";
import type { ServicesIndex } from "@/lib/supabase/service-pages";
import { saveServicesIndex, type ActionResult } from "./actions";

const initialResult: ActionResult = { success: false };

export function ServicesIndexForm({ index }: { index: ServicesIndex }) {
  const boundAction = saveServicesIndex.bind(null, index.id);
  const [state, formAction, saving] = useActionState(
    boundAction,
    initialResult,
  );

  return (
    <form action={formAction} className="space-y-8">
      {state.error && (
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error}
        </div>
      )}
      {state.success && (
        <div className="rounded-md bg-success/10 px-4 py-3 text-sm text-success">
          Index page saved.
        </div>
      )}

      <div className="rounded-md border border-border bg-surface-muted px-4 py-3 text-xs text-muted-foreground">
        Inline markup: <code>*text*</code> = serif italic green emphasis,{" "}
        <code>**text**</code> = bold.
      </div>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Hero</legend>
        <TextField label="Eyebrow" name="eyebrow" defaultValue={index.eyebrow} />
        <TextAreaField
          label="Headline"
          name="headline"
          required
          rows={2}
          defaultValue={index.headline}
          hint="Supports *emphasis* and **bold**."
        />
        <TextAreaField
          label="Intro"
          name="intro"
          rows={4}
          defaultValue={index.intro}
        />
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Call to action</legend>
        <TextField
          label="CTA heading"
          name="cta_heading"
          defaultValue={index.cta_heading}
        />
        <TextAreaField
          label="CTA body"
          name="cta_body"
          rows={3}
          defaultValue={index.cta_body}
        />
        <TextField
          label="CTA label"
          name="cta_label"
          defaultValue={index.cta_label}
        />
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">SEO</legend>
        <TextField
          label="SEO title"
          name="seo_title"
          defaultValue={index.seo_title}
        />
        <TextAreaField
          label="SEO description"
          name="seo_description"
          rows={3}
          defaultValue={index.seo_description}
        />
        <TextField
          label="OG / social image"
          name="og_image_url"
          defaultValue={index.og_image_url}
          hint="An /images/... path or https URL."
        />
      </fieldset>

      <div className="border-t border-border pt-6">
        <Button type="submit" loading={saving}>
          Save index page
        </Button>
      </div>
    </form>
  );
}
