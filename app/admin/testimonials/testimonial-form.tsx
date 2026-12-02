"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createTestimonial, updateTestimonial } from "./actions";


interface TestimonialData {
  id?: string;
  quote: string;
  highlight_text: string | null;
  client_name: string;
  client_role: string;
  company: string;
  avatar_url: string | null;
  project_id: string | null;
  published: boolean;
  sort_order: number;
  source_label?: string | null;
  home_excerpt?: string | null;
  home_featured?: boolean;
  show_on_home?: boolean;
  home_sort?: number;
  avatar_initials?: string | null;
  rating?: number;
}

interface Project {
  id: string;
  title: string;
}

const initialResult = { success: false, error: undefined as string | undefined };

export function TestimonialForm({
  testimonial,
  projects,
}: {
  testimonial?: TestimonialData;
  projects: Project[];
}) {
  const isEditing = !!testimonial?.id;
  const boundAction = isEditing
    ? updateTestimonial.bind(null, testimonial!.id!)
    : createTestimonial;

  const [state, formAction, isPending] = useActionState(boundAction, initialResult);

  return (
    <form action={formAction} className="space-y-8">
      {state.error && (
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error}
        </div>
      )}
      {state.success && isEditing && (
        <div className="rounded-md bg-success/10 px-4 py-3 text-sm text-success">
          Testimonial saved successfully.
        </div>
      )}

      {/* Quote */}
      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Testimonial</legend>
        <div>
          <label htmlFor="quote" className="block text-sm font-medium">
            Quote <span className="text-destructive">*</span>
          </label>
          <textarea
            id="quote"
            name="quote"
            required
            rows={4}
            defaultValue={testimonial?.quote ?? ""}
            placeholder="The client's words exactly as they said them"
            className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Preserve the client&apos;s original wording. Do not rewrite or embellish.
          </p>
        </div>
        <div>
          <label htmlFor="highlight_text" className="block text-sm font-medium">
            Highlight Text <span className="text-xs text-muted-foreground">(optional)</span>
          </label>
          <input
            type="text"
            id="highlight_text"
            name="highlight_text"
            defaultValue={testimonial?.highlight_text ?? ""}
            placeholder="Would work with again"
            className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Short phrase to highlight as a key client signal.
          </p>
        </div>
      </fieldset>

      {/* Attribution */}
      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Attribution</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="client_name" className="block text-sm font-medium">
              Client Name <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              id="client_name"
              name="client_name"
              required
              defaultValue={testimonial?.client_name ?? ""}
              className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <div>
            <label htmlFor="client_role" className="block text-sm font-medium">
              Role <span className="text-xs text-muted-foreground">(optional)</span>
            </label>
            <input
              type="text"
              id="client_role"
              name="client_role"
              defaultValue={testimonial?.client_role ?? ""}
              placeholder="e.g., Operations Manager"
              className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="company" className="block text-sm font-medium">
              Company <span className="text-xs text-muted-foreground">(optional)</span>
            </label>
            <input
              type="text"
              id="company"
              name="company"
              defaultValue={testimonial?.company ?? ""}
              className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <div>
            <label htmlFor="avatar_url" className="block text-sm font-medium">
              Avatar URL <span className="text-xs text-muted-foreground">(optional)</span>
            </label>
            <input
              type="url"
              id="avatar_url"
              name="avatar_url"
              defaultValue={testimonial?.avatar_url ?? ""}
              placeholder="https://..."
              className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </div>
      </fieldset>

      {/* Related project */}
      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Related Project</legend>
        <div>
          <label htmlFor="project_id" className="block text-sm font-medium">
            Project <span className="text-xs text-muted-foreground">(optional)</span>
          </label>
          <select
            id="project_id"
            name="project_id"
            defaultValue={testimonial?.project_id ?? ""}
            className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">No related project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
      </fieldset>

      {/* Publishing */}
      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Publishing</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="published"
              name="published"
              defaultChecked={testimonial?.published ?? false}
              className="h-4 w-4 rounded border-input"
            />
            <label htmlFor="published" className="text-sm font-medium">Published</label>
          </div>
          <div>
            <label htmlFor="sort_order" className="block text-sm font-medium">Sort Order</label>
            <input
              type="number"
              id="sort_order"
              name="sort_order"
              defaultValue={testimonial?.sort_order ?? 0}
              className="mt-1.5 block w-20 rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </div>
      </fieldset>

      {/* Landing page */}
      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Landing page</legend>
        <p className="text-sm text-muted-foreground">
          Controls whether this review appears in the “what clients say” block
          on the homepage, and how it is presented there.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              id="show_on_home"
              name="show_on_home"
              defaultChecked={testimonial?.show_on_home ?? false}
              className="h-4 w-4 rounded border-input"
            />
            Show on landing page
          </label>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              id="home_featured"
              name="home_featured"
              defaultChecked={testimonial?.home_featured ?? false}
              className="h-4 w-4 rounded border-input"
            />
            Feature this review
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="source_label" className="block text-sm font-medium">
              Source label <span className="text-xs text-muted-foreground">(optional)</span>
            </label>
            <input
              type="text"
              id="source_label"
              name="source_label"
              defaultValue={testimonial?.source_label ?? ""}
              placeholder="American Life Insurance · Upwork"
              className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Where the review came from, shown under the quote.
            </p>
          </div>
          <div>
            <label htmlFor="avatar_initials" className="block text-sm font-medium">
              Avatar initials <span className="text-xs text-muted-foreground">(optional)</span>
            </label>
            <input
              type="text"
              id="avatar_initials"
              name="avatar_initials"
              maxLength={3}
              defaultValue={testimonial?.avatar_initials ?? ""}
              placeholder="SV"
              className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Falls back to the client&apos;s initials when empty.
            </p>
          </div>
        </div>
        <div>
          <label htmlFor="home_excerpt" className="block text-sm font-medium">
            Landing excerpt <span className="text-xs text-muted-foreground">(optional)</span>
          </label>
          <textarea
            id="home_excerpt"
            name="home_excerpt"
            rows={3}
            defaultValue={testimonial?.home_excerpt ?? ""}
            placeholder="A trimmed version of the quote for the homepage"
            className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Shown instead of the full quote. Keep the client&apos;s wording.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="home_sort" className="block text-sm font-medium">
              Landing order
            </label>
            <input
              type="number"
              id="home_sort"
              name="home_sort"
              defaultValue={testimonial?.home_sort ?? 0}
              className="mt-1.5 block w-24 rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <div>
            <label htmlFor="rating" className="block text-sm font-medium">
              Rating
            </label>
            <select
              id="rating"
              name="rating"
              defaultValue={testimonial?.rating ?? 5}
              className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>
                  {value} {value === 1 ? "star" : "stars"}
                </option>
              ))}
            </select>
          </div>
        </div>
      </fieldset>

      {/* Submit */}
      <div className="flex items-center gap-3 border-t border-border pt-6">
        <Button type="submit" loading={isPending}>
          {isEditing ? "Save Changes" : "Add Testimonial"}
        </Button>
        <Button variant="ghost" asChild>
          <Link href="/admin/testimonials">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
