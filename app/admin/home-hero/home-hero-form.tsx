"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import {
  TextField,
  TextAreaField,
  CheckboxField,
  inputClass,
} from "@/components/admin/form-fields";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import type { HomeHero, TestimonialOption } from "@/lib/supabase/site-content";
import { saveHomeHero, type ActionResult } from "./actions";

const initialResult: ActionResult = { success: false };

export function HomeHeroForm({
  hero,
  testimonials,
}: {
  hero: HomeHero;
  testimonials: TestimonialOption[];
}) {
  const boundAction = saveHomeHero.bind(null, hero.id);
  const [state, formAction, isPending] = useActionState(boundAction, initialResult);

  return (
    <form action={formAction} className="space-y-8">
      {state.error && (
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error}
        </div>
      )}
      {state.success && (
        <div className="rounded-md bg-success/10 px-4 py-3 text-sm text-success">
          Home hero saved.
        </div>
      )}

      <div className="rounded-md border border-border bg-surface-muted px-4 py-3 text-xs text-muted-foreground">
        Inline markup: <code>*text*</code> = serif italic green emphasis,{" "}
        <code>**text**</code> = bold. A run of <code>★★★★★</code> renders as
        amber stars.
      </div>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Intro</legend>
        <TextField label="Pill text" name="pill_text" defaultValue={hero.pill_text} />
        <TextAreaField label="Headline" name="headline" required rows={2} defaultValue={hero.headline} hint="Supports *emphasis* and **bold**." />
        <TextAreaField label="Subheading" name="subheading" rows={2} defaultValue={hero.subheading} />
        <TextAreaField label="Audience note" name="audience_note" rows={2} defaultValue={hero.audience_note} />
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Calls to action</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Primary label" name="primary_cta_label" defaultValue={hero.primary_cta_label} />
          <TextField label="Primary link" name="primary_cta_href" defaultValue={hero.primary_cta_href} hint="Use /, #, mailto:, tel:, http:// or https://." />
          <TextField label="Secondary label" name="secondary_cta_label" defaultValue={hero.secondary_cta_label} />
          <TextField label="Secondary link" name="secondary_cta_href" defaultValue={hero.secondary_cta_href} hint="Use /, #, mailto:, tel:, http:// or https://." />
        </div>
        <CheckboxField label="Open primary CTA in a new tab" name="primary_cta_new_tab" defaultChecked={hero.primary_cta_new_tab} />
        <CheckboxField label="Open secondary CTA in a new tab" name="secondary_cta_new_tab" defaultChecked={hero.secondary_cta_new_tab} />
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Proof</legend>
        <ImageUploadField
          label="Avatar image"
          name="avatar_url"
          idPrefix="hero"
          defaultValue={hero.avatar_url}
          altName="avatar_alt"
          altLabel="Avatar alt text"
          defaultAlt={hero.avatar_alt}
          hint="Upload a file, or paste an /images/... path or https URL."
        />
        <TextAreaField label="Proof line 1" name="proof_line_1" defaultValue={hero.proof_line_1} hint="Supports *emphasis*, **bold** and ★ runs." />
        <TextAreaField label="Proof line 2" name="proof_line_2" defaultValue={hero.proof_line_2} />
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Video facade</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Eyebrow" name="video_eyebrow" defaultValue={hero.video_eyebrow} />
          <TextField label="Title" name="video_title" defaultValue={hero.video_title} hint="Supports *emphasis*." />
        </div>
        <TextAreaField label="Caption" name="video_caption" defaultValue={hero.video_caption} />
        <ImageUploadField
          label="Poster image"
          name="video_poster_url"
          idPrefix="hero"
          defaultValue={hero.video_poster_url}
          hint="Upload a file, or paste an /images/... path or https URL."
        />
        <TextField label="Embed URL" name="video_embed_url" defaultValue={hero.video_embed_url} hint="Loaded in the iframe on click." />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Iframe title" name="video_iframe_title" defaultValue={hero.video_iframe_title} />
          <TextField label="Play button label" name="video_play_label" defaultValue={hero.video_play_label} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Note text" name="video_note_text" defaultValue={hero.video_note_text} />
          <TextField label="Note link label" name="video_note_link_label" defaultValue={hero.video_note_link_label} />
          <TextField label="Note link" name="video_note_link_href" defaultValue={hero.video_note_link_href} hint="Use /, #, mailto:, tel:, http:// or https://." />
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Trust strip</legend>
        <TextField label="Stats aria-label" name="stats_aria_label" defaultValue={hero.stats_aria_label} />
        <div>
          <label htmlFor="trust_testimonial_id" className="block text-sm font-medium">
            Linked testimonial
          </label>
          <select
            id="trust_testimonial_id"
            name="trust_testimonial_id"
            defaultValue={hero.trust_testimonial_id ?? ""}
            className={inputClass}
          >
            <option value="">None</option>
            {testimonials.map((t) => (
              <option key={t.id} value={t.id}>
                {t.client_name}
                {t.company ? ` · ${t.company}` : ""}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-muted-foreground">
            Used for the quote name and as the fallback quote when the override
            below is empty.
          </p>
        </div>
        <TextAreaField label="Quote override" name="trust_quote" rows={3} defaultValue={hero.trust_quote} hint="Shown instead of the linked testimonial's quote when set." />
        <TextField label="Attribution" name="trust_attribution" defaultValue={hero.trust_attribution} />
      </fieldset>

      <div className="border-t border-border pt-6">
        <Button type="submit" loading={isPending}>
          Save home hero
        </Button>
      </div>
    </form>
  );
}
