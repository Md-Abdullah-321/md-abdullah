"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RichTextField } from "@/components/admin/rich-text-field";
import { inputClass } from "@/components/admin/form-fields";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import {
  arrayToLines,
  pairsToLines,
  type PairValue,
} from "@/components/admin/table-editor/field-defs";
import {
  createProjectWithRelations,
  updateProjectWithRelations,
} from "./project-relation-actions";

interface ProjectData {
  id?: string;
  title: string;
  slug: string;
  category: string;
  website_url?: string | null;
  website_label?: string | null;
  video_id?: string | null;
  testimonial_id?: string | null;
  short_description: string;
  problem: string;
  solution: string;
  outcome: string;
  context: string;
  workflow: string;
  architecture: string;
  before_state: string;
  after_state: string;
  technologies: string[];
  featured: boolean;
  published: boolean;
  sort_order: number;
  card_image_url?: string | null;
  card_image_alt?: string | null;
  card_category?: string | null;
  card_title?: string | null;
  card_goal?: string | null;
  card_built?: string | null;
  card_result?: string | null;
  card_metrics?: PairValue[] | null;
  card_summary?: string | null;
  home_slot?: "featured" | "more" | null;
  home_sort?: number;
  work_slot?: "featured" | "case" | null;
  work_sort?: number;
  work_kicker?: string | null;
  work_visual_title?: string | null;
  work_visual_text?: string | null;
  work_client?: string | null;
  work_meta?: string | null;
  work_title?: string | null;
  work_goal?: string | null;
  work_built?: string | null;
  work_result?: string | null;
  work_metrics?: PairValue[] | null;
  work_chips?: string[] | null;
  work_badges?: string[] | null;
  work_walkthrough_url?: string | null;
  work_website_url?: string | null;
  work_image_url?: string | null;
  work_image_alt?: string | null;
}

interface Option {
  id: string;
  label: string;
}

const initialResult = { success: false, error: undefined as string | undefined };

const HOME_SLOT_OPTIONS = [
  { value: "", label: "Not on landing page" },
  { value: "featured", label: "Featured card" },
  { value: "more", label: "Compact card" },
];

function TextField({
  id,
  label,
  value,
  placeholder,
}: {
  id: string;
  label: string;
  value?: string | null;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        name={id}
        defaultValue={value ?? ""}
        placeholder={placeholder}
        className={inputClass}
      />
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  options,
  empty,
}: {
  id: string;
  label: string;
  value?: string | null;
  options: Option[];
  empty: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        name={id}
        defaultValue={value ?? ""}
        className={inputClass}
      >
        <option value="">{empty}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function LandingCardFieldset({ project }: { project?: ProjectData }) {
  const [open, setOpen] = useState(
    Boolean(project?.home_slot || project?.card_title),
  );

  return (
    <fieldset className="rounded-md border border-border">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 p-4 text-left"
      >
        <span>
          <span className="block text-lg font-semibold">Landing page card</span>
          <span className="block text-xs text-muted-foreground">
            The card copy shown in the “featured work” block on the homepage.
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="space-y-4 border-t border-border p-4">
          <ImageUploadField
            label="Card image"
            name="card_image_url"
            idPrefix="project-card"
            defaultValue={project?.card_image_url}
            altName="card_image_alt"
            altLabel="Card image alt text"
            defaultAlt={project?.card_image_alt}
            hint="Upload a file, or paste an /images/... path or https URL."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="card_category"
              label="Card category"
              value={project?.card_category}
              placeholder="AI sales demos"
            />
            <TextField
              id="card_title"
              label="Card title"
              value={project?.card_title}
              placeholder="Falls back to the project title when empty"
            />
          </div>

          <TextField
            id="card_goal"
            label="Goal"
            value={project?.card_goal}
            placeholder="What the business needed"
          />
          <TextField
            id="card_built"
            label="What was built"
            value={project?.card_built}
            placeholder="The system behind it"
          />
          <TextField
            id="card_result"
            label="Result"
            value={project?.card_result}
            placeholder="What changed for the business"
          />

          <div>
            <label htmlFor="card_metrics" className="block text-sm font-medium">
              Metrics
            </label>
            <textarea
              id="card_metrics"
              name="card_metrics"
              rows={3}
              defaultValue={pairsToLines(project?.card_metrics)}
              placeholder="2,000+ | enrollments"
              className={inputClass}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              One metric per line as <code>value | label</code>.
            </p>
          </div>

          <div>
            <label htmlFor="card_summary" className="block text-sm font-medium">
              Compact summary
            </label>
            <textarea
              id="card_summary"
              name="card_summary"
              rows={2}
              defaultValue={project?.card_summary ?? ""}
              placeholder="One-line summary for the compact card"
              className={inputClass}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="home_slot" className="block text-sm font-medium">
                Placement
              </label>
              <select
                id="home_slot"
                name="home_slot"
                defaultValue={project?.home_slot ?? ""}
                className={inputClass}
              >
                {HOME_SLOT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="home_sort" className="block text-sm font-medium">
                Landing order
              </label>
              <input
                type="number"
                id="home_sort"
                name="home_sort"
                defaultValue={project?.home_sort ?? 0}
                className={`${inputClass} max-w-24`}
              />
            </div>
          </div>
        </div>
      )}
    </fieldset>
  );
}

const WORK_SLOT_OPTIONS = [
  { value: "", label: "Not on Work page" },
  { value: "featured", label: "Featured" },
  { value: "case", label: "Case card" },
];

function WorkPageFieldset({ project }: { project?: ProjectData }) {
  const [open, setOpen] = useState(
    Boolean(project?.work_slot || project?.work_title),
  );

  return (
    <fieldset className="rounded-md border border-border">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 p-4 text-left"
      >
        <span>
          <span className="block text-lg font-semibold">Work page card</span>
          <span className="block text-xs text-muted-foreground">
            The card copy shown on the /work index. Only published projects with
            a slot set appear there.
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="space-y-4 border-t border-border p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="work_slot" className="block text-sm font-medium">
                Placement
              </label>
              <select
                id="work_slot"
                name="work_slot"
                defaultValue={project?.work_slot ?? ""}
                className={inputClass}
              >
                {WORK_SLOT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="work_sort" className="block text-sm font-medium">
                Work order
              </label>
              <input
                type="number"
                id="work_sort"
                name="work_sort"
                defaultValue={project?.work_sort ?? 0}
                className={`${inputClass} max-w-24`}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="work_kicker"
              label="Kicker"
              value={project?.work_kicker}
              placeholder="Featured walkthrough"
            />
            <TextField
              id="work_title"
              label="Card title"
              value={project?.work_title}
              placeholder="Falls back to the landing card title, then the project title"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="work_client"
              label="Client"
              value={project?.work_client}
              placeholder="Shown above the card title"
            />
            <TextField
              id="work_meta"
              label="Client meta"
              value={project?.work_meta}
              placeholder="· US · Insurance"
            />
          </div>

          <div>
            <label htmlFor="work_visual_title" className="block text-sm font-medium">
              Visual title
            </label>
            <input
              id="work_visual_title"
              name="work_visual_title"
              defaultValue={project?.work_visual_title ?? ""}
              placeholder="The line overlaid on the poster (supports *italic green*)"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="work_visual_text" className="block text-sm font-medium">
              Visual text
            </label>
            <textarea
              id="work_visual_text"
              name="work_visual_text"
              rows={2}
              defaultValue={project?.work_visual_text ?? ""}
              placeholder="The small line under the poster title (featured card)"
              className={inputClass}
            />
          </div>

          <TextField
            id="work_goal"
            label="The goal"
            value={project?.work_goal}
            placeholder="What the business needed"
          />
          <TextField
            id="work_built"
            label="What was built"
            value={project?.work_built}
            placeholder="The system behind it"
          />
          <TextField
            id="work_result"
            label="Result"
            value={project?.work_result}
            placeholder="What changed for the business"
          />

          <div>
            <label htmlFor="work_metrics" className="block text-sm font-medium">
              Metrics
            </label>
            <textarea
              id="work_metrics"
              name="work_metrics"
              rows={3}
              defaultValue={pairsToLines(project?.work_metrics)}
              placeholder="2,000+ | enrollments"
              className={inputClass}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              One metric per line as <code>value | label</code>. Up to three are
              shown on the card.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="work_chips" className="block text-sm font-medium">
                Chips
              </label>
              <textarea
                id="work_chips"
                name="work_chips"
                rows={4}
                defaultValue={arrayToLines(project?.work_chips)}
                placeholder="One chip per line"
                className={inputClass}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                A case with chips renders as the wide CRM tile instead of a
                poster.
              </p>
            </div>
            <div>
              <label htmlFor="work_badges" className="block text-sm font-medium">
                Badges
              </label>
              <textarea
                id="work_badges"
                name="work_badges"
                rows={4}
                defaultValue={arrayToLines(project?.work_badges)}
                placeholder="One badge per line (featured card)"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="work_walkthrough_url"
              label="Walkthrough URL"
              value={project?.work_walkthrough_url}
              placeholder="https://www.youtube.com/watch?v=..."
            />
            <TextField
              id="work_website_url"
              label="Website URL"
              value={project?.work_website_url}
              placeholder="https://example.com"
            />
          </div>

          <ImageUploadField
            label="Poster image"
            name="work_image_url"
            idPrefix="project-work"
            defaultValue={project?.work_image_url}
            altName="work_image_alt"
            altLabel="Poster alt text"
            defaultAlt={project?.work_image_alt}
            hint="Upload a file, or paste an /images/... path or https URL."
          />
        </div>
      )}
    </fieldset>
  );
}

export function ProjectFormRelations({
  project,
  videos,
  testimonials,
}: {
  project?: ProjectData;
  videos: Option[];
  testimonials: Option[];
}) {
  const editing = Boolean(project?.id);
  const action = editing
    ? updateProjectWithRelations.bind(null, project!.id!)
    : createProjectWithRelations;
  const [state, formAction, pending] = useActionState(action, initialResult);

  return (
    <form action={formAction} className="space-y-10">
      {state.error && (
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error}
        </div>
      )}
      {state.success && editing && (
        <div className="rounded-md bg-success/10 px-4 py-3 text-sm text-success">
          Project saved successfully.
        </div>
      )}

      <fieldset className="space-y-5">
        <legend className="text-lg font-semibold">Project Details</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField id="title" label="Title" value={project?.title} />
          <TextField
            id="slug"
            label="Slug"
            value={project?.slug}
            placeholder="auto-generated-from-title"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            id="category"
            label="Category"
            value={project?.category}
            placeholder="CRM · Automation"
          />
          <TextField
            id="website_url"
            label="Website URL"
            value={project?.website_url}
            placeholder="https://example.com"
          />
        </div>
        <div className="max-w-md">
          <TextField
            id="website_label"
            label="Website Label (optional)"
            value={project?.website_label}
            placeholder="Visit Website"
          />
        </div>
        <p className="-mt-2 text-xs text-muted-foreground">
          Leave Website URL empty if this project does not have a public
          website.
        </p>
        <RichTextField
          id="short_description"
          name="short_description"
          label="Short Description"
          defaultValue={project?.short_description}
          rows={3}
          placeholder="Brief overview for project listings"
        />
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="text-lg font-semibold">Connected Content</legend>
        <p className="text-sm text-muted-foreground">
          Each project can use one video and one testimonial. The same content
          can be reused across multiple projects.
        </p>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <SelectField
              id="video_id"
              label="Project Video"
              value={project?.video_id}
              options={videos}
              empty="No video selected"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              This video will be displayed on both the homepage and project
              detail page.
            </p>
          </div>
          <SelectField
            id="testimonial_id"
            label="Testimonial"
            value={project?.testimonial_id}
            options={testimonials}
            empty="No testimonial selected"
          />
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="text-lg font-semibold">Technologies</legend>
        <TextField
          id="technologies"
          label="Technology names"
          value={project?.technologies?.join(", ")}
          placeholder="CRM, Automation, API"
        />
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="text-lg font-semibold">Case Study</legend>
        <RichTextField
          id="context"
          name="context"
          label="Business Context"
          defaultValue={project?.context}
          placeholder="Describe the business situation and client"
        />
        <RichTextField
          id="problem"
          name="problem"
          label="Problem"
          defaultValue={project?.problem}
          placeholder="What wasn't working?"
        />
        <RichTextField
          id="solution"
          name="solution"
          label="Solution"
          defaultValue={project?.solution}
          placeholder="What was built or connected?"
        />
        <RichTextField
          id="outcome"
          name="outcome"
          label="Outcome"
          defaultValue={project?.outcome}
          rows={4}
          placeholder="What changed — measurable where possible"
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <RichTextField
            id="before_state"
            name="before_state"
            label="Before State"
            defaultValue={project?.before_state}
            rows={4}
            placeholder="How it worked before"
          />
          <RichTextField
            id="after_state"
            name="after_state"
            label="After State"
            defaultValue={project?.after_state}
            rows={4}
            placeholder="How it works now"
          />
        </div>
        <RichTextField
          id="workflow"
          name="workflow"
          label="Workflow"
          defaultValue={project?.workflow}
          placeholder="Step-by-step automation flow"
        />
        <RichTextField
          id="architecture"
          name="architecture"
          label="Architecture"
          defaultValue={project?.architecture}
          placeholder="System architecture / connected systems"
        />
      </fieldset>

      <LandingCardFieldset project={project} />

      <WorkPageFieldset project={project} />

      <fieldset className="space-y-5">
        <legend className="text-lg font-semibold">Publishing</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              name="published"
              defaultChecked={project?.published ?? false}
              className="h-4 w-4 rounded border-input"
            />
            Published
          </label>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={project?.featured ?? false}
              className="h-4 w-4 rounded border-input"
            />
            Featured on homepage
          </label>
          <div>
            <label htmlFor="sort_order" className="block text-sm font-medium">
              Sort Order
            </label>
            <input
              type="number"
              id="sort_order"
              name="sort_order"
              defaultValue={project?.sort_order ?? 0}
              className={`${inputClass} max-w-24`}
            />
          </div>
        </div>
      </fieldset>

      <div className="flex items-center gap-3 border-t border-border pt-6">
        <Button type="submit" loading={pending}>
          {editing ? "Save Changes" : "Create Project"}
        </Button>
        <Button variant="ghost" asChild>
          <Link href="/admin/projects">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
