"use client";

import Link from "next/link";
import {
  useActionState,
  useTransition,
  useRef,
  useEffect,
  useState,
} from "react";
import {
  Pencil,
  ExternalLink,
  Plus,
  Globe,
  GlobeLock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/admin/form-fields";
import type {
  CaseStudyAdminListRow,
  CaseStudyCandidateProject,
} from "@/lib/supabase/case-study-admin";
import {
  createCaseStudyForProject,
  setStudyPublished,
  type ActionResult,
} from "./actions";

const initialResult: ActionResult = { success: false };

function PublishedBadge({ published }: { published: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
        published
          ? "bg-success/10 text-success"
          : "bg-muted text-muted-foreground",
      )}
    >
      {published ? (
        <>
          <Globe className="h-3 w-3" /> Published
        </>
      ) : (
        <>
          <GlobeLock className="h-3 w-3" /> Draft
        </>
      )}
    </span>
  );
}

function StudyRow({ study }: { study: CaseStudyAdminListRow }) {
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    startTransition(async () => {
      await setStudyPublished(study.id, !study.published);
    });
  }

  return (
    <li
      className={cn(
        "rounded-md border border-border p-3",
        isPending && "opacity-60",
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{study.projectTitle}</p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            <code>/work/{study.slug}</code>
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <PublishedBadge published={study.published} />
            <span>
              {study.sectionCount} section{study.sectionCount === 1 ? "" : "s"}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {study.blockCount} block{study.blockCount === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button asChild size="sm" variant="outline">
            <Link href={`/admin/case-studies/${study.id}`}>
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </Link>
          </Button>
          <Button asChild size="sm" variant="ghost">
            <Link href={`/work/${study.slug}`} target="_blank" rel="noreferrer">
              <ExternalLink className="h-3.5 w-3.5" />
              View live
              <span aria-hidden="true">↗</span>
            </Link>
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleToggle}
            loading={isPending}
            disabled={isPending}
          >
            {study.published ? "Unpublish" : "Publish"}
          </Button>
        </div>
      </div>
    </li>
  );
}

function CreateCaseStudyForm({
  project,
}: {
  project: CaseStudyCandidateProject;
}) {
  const [state, formAction, saving] = useActionState(
    createCaseStudyForProject.bind(null, project.id),
    initialResult,
  );
  const [open, setOpen] = useState(false);
  const headlineRef = useRef<HTMLInputElement>(null);
  const formId = `create-study-${project.id}`;

  useEffect(() => {
    if (open) headlineRef.current?.focus();
  }, [open]);

  return (
    <li className="rounded-md border border-dashed border-border">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={formId}
        className="flex w-full flex-col items-start gap-1 p-3 text-left"
      >
        <span className="flex items-center gap-2 text-sm font-medium">
          <Plus className="h-4 w-4" />
          Create case study
        </span>
        <span className="text-xs text-muted-foreground">
          {project.title} — <code>/work/{project.slug}</code>
        </span>
      </button>

      {open && (
        <form
          id={formId}
          action={formAction}
          className="space-y-3 border-t border-border p-3"
        >
          {state.error && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {state.error}
            </p>
          )}
          <div>
            <label
              htmlFor={`${formId}-headline`}
              className="block text-sm font-medium"
            >
              Headline <span className="text-destructive">*</span>
            </label>
            <input
              ref={headlineRef}
              id={`${formId}-headline`}
              name="headline"
              required
              maxLength={200}
              defaultValue={project.title}
              className={inputClass}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              The H1 of the study. You can refine it and add every other field
              on the next screen.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button type="submit" size="sm" loading={saving}>
              Create case study
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </li>
  );
}

export function CaseStudiesTable({
  studies,
  availableProjects,
}: {
  studies: CaseStudyAdminListRow[];
  availableProjects: CaseStudyCandidateProject[];
}) {
  return (
    <div className="space-y-6">
      {studies.length > 0 && (
        <ul className="space-y-2">
          {studies.map((study) => (
            <StudyRow key={study.id} study={study} />
          ))}
        </ul>
      )}

      {availableProjects.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">Projects without a page</h3>
          <p className="text-xs text-muted-foreground">
            Create a case study row for a project so it gets a{" "}
            <code>/work/&lt;slug&gt;</code> page. It starts empty.
          </p>
          <ul className="space-y-2">
            {availableProjects.map((project) => (
              <CreateCaseStudyForm key={project.id} project={project} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
