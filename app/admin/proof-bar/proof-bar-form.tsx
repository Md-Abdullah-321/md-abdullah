"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import {
  TextField,
  CheckboxField,
} from "@/components/admin/form-fields";
import type {
  ProofBar,
  ProofBarTestimonialOption,
} from "@/lib/supabase/proof-bar-content";
import { saveProofBar, type ActionResult } from "./actions";

const initialResult: ActionResult = { success: false };

export function ProofBarForm({
  bar,
  testimonials,
}: {
  bar: ProofBar;
  testimonials: ProofBarTestimonialOption[];
}) {
  const boundAction = saveProofBar.bind(null, bar.id);
  const [state, formAction, isPending] = useActionState(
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
          Proof bar saved.
        </div>
      )}

      <div className="rounded-md border border-border bg-surface-muted px-4 py-3 text-xs text-muted-foreground">
        The Upwork API confirms Top Rated, 100% Job Success and 20 reviews; it
        does not return the star average — check it on your profile.
      </div>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Visibility</legend>
        <CheckboxField
          label="Show the proof bar under the hero"
          name="enabled"
          defaultChecked={bar.enabled}
        />
        <TextField
          label="Accessible label"
          name="aria_label"
          defaultValue={bar.aria_label}
          hint="Read by screen readers to describe the band, e.g. “Track record”."
        />
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Upwork standing</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Badge"
            name="upwork_badge"
            defaultValue={bar.upwork_badge}
            hint="For example: Top Rated"
          />
          <TextField
            label="Job Success value"
            name="upwork_job_success"
            defaultValue={bar.upwork_job_success}
            hint="For example: 100%"
          />
          <TextField
            label="Job Success label"
            name="job_success_label"
            defaultValue={bar.job_success_label}
            hint="Shown under the value. Leave as “Job Success” unless you want other wording."
          />
          <TextField
            label="Rating"
            name="upwork_rating"
            defaultValue={bar.upwork_rating}
            hint="Star average, e.g. 4.9 — set it from your profile, the API does not return it."
          />
          <TextField
            label="Review count"
            name="upwork_reviews"
            defaultValue={bar.upwork_reviews}
            hint="For example: 20"
          />
          <TextField
            label="Reviews label"
            name="reviews_label"
            defaultValue={bar.reviews_label}
            hint="Use {n} for the review count, e.g. “from {n} reviews”."
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Profile link"
            name="upwork_url"
            defaultValue={bar.upwork_url}
            hint="Use an https:// URL."
          />
          <TextField
            label="Link label"
            name="upwork_link_label"
            defaultValue={bar.upwork_link_label}
          />
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Projects & experience</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Projects completed"
            name="projects_completed"
            defaultValue={bar.projects_completed}
            hint="Leave empty to hide."
          />
          <TextField
            label="Projects label"
            name="projects_label"
            defaultValue={bar.projects_label}
          />
          <TextField
            label="Years of experience"
            name="years_experience"
            defaultValue={bar.years_experience}
            hint="Leave empty to hide."
          />
          <TextField
            label="Years label"
            name="years_label"
            defaultValue={bar.years_label}
          />
          <TextField
            label="Hours worked"
            name="hours_worked"
            defaultValue={bar.hours_worked}
            hint="Leave empty to hide. For example: 603"
          />
          <TextField
            label="Hours label"
            name="hours_label"
            defaultValue={bar.hours_label}
          />
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Short quotes</legend>
        <CheckboxField
          label="Show short quotes from published testimonials"
          name="show_testimonials"
          defaultChecked={bar.show_testimonials}
        />
        <TextField
          label="Maximum quotes (0–6)"
          name="testimonials_limit"
          type="number"
          defaultValue={String(bar.testimonials_limit)}
          hint="The first N selected testimonials are shown."
        />
        <TextField
          label="Quotes heading"
          name="reviews_heading"
          defaultValue={bar.reviews_heading}
          hint="Accessible name for the quotes row, e.g. “Client reviews”."
        />

        <div>
          <p className="text-sm font-medium">Testimonials in the proof bar</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Only published testimonials appear here. The quote text uses the
            home excerpt, then the highlight, then the full quote.
          </p>
          {testimonials.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              No published testimonials yet.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-border rounded-md border border-border">
              {testimonials.map((t) => (
                <li key={t.id}>
                  <label className="flex items-center gap-3 px-4 py-3 text-sm">
                    <input
                      type="checkbox"
                      name="show_in_proof_bar"
                      value={t.id}
                      defaultChecked={t.show_in_proof_bar}
                    />
                    <span className="font-medium">{t.client_name}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
      </fieldset>

      <div className="border-t border-border pt-6">
        <Button type="submit" loading={isPending}>
          Save proof bar
        </Button>
      </div>
    </form>
  );
}
