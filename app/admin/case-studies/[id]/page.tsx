import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { AdminErrorState } from "@/components/admin";
import { getCaseStudyAdmin } from "@/lib/supabase/case-study-admin";
import {
  STUDY_BASICS_FIELDS,
  STUDY_SEO_FIELDS,
  STUDY_SNAPSHOT_FIELDS,
  STUDY_VIDEO_FIELDS,
} from "../config";
import { StudyCardForm } from "./study-card-form";
import { StudyKpisForm } from "./study-kpis-form";
import { StudyResultsForm } from "./study-results-form";
import { SectionsManager } from "./sections-manager";

export const dynamic = "force-dynamic";

export default async function AdminCaseStudyPage(
  props: PageProps<"/admin/case-studies/[id]">,
) {
  const { id } = await props.params;

  let study: Awaited<ReturnType<typeof getCaseStudyAdmin>> = null;
  let error: string | null = null;

  try {
    study = await getCaseStudyAdmin(id);
  } catch (e) {
    console.error("[Admin] Failed to load case study:", e);
    error = e instanceof Error ? e.message : "Failed to load the case study.";
  }

  if (!study && !error) notFound();

  if (!study) {
    return (
      <div className="space-y-6">
        <Link
          href="/admin/case-studies"
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Case studies
        </Link>
        <AdminErrorState message={error ?? "Case study not found."} />
      </div>
    );
  }

  const values = study as unknown as Record<string, unknown>;

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/case-studies"
          className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Case studies
        </Link>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold">{study.projectTitle}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              <code>/work/{study.slug}</code> ·{" "}
              {study.published ? "Published" : "Draft"}
            </p>
          </div>
          <Link
            href={`/work/${study.slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Preview
            <ExternalLink className="h-3.5 w-3.5" />
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>

      <StudyCardForm
        studyId={study.id}
        scope="basics"
        title="Basics"
        description="Publish state, breadcrumb label, badges, headline and intro."
        fields={STUDY_BASICS_FIELDS}
        values={values}
      />

      <StudyCardForm
        studyId={study.id}
        scope="video"
        title="Video"
        description="The hero walkthrough: URL, poster, title and accessible embed name."
        fields={STUDY_VIDEO_FIELDS}
        values={values}
      />

      <StudyKpisForm studyId={study.id} kpis={study.kpis} />

      <StudyResultsForm
        studyId={study.id}
        heading={study.resultsHeading}
        results={study.results}
      />

      <StudyCardForm
        studyId={study.id}
        scope="snapshot"
        title="Snapshot"
        description="The facts card beside the study and its sidebar call-to-action."
        fields={STUDY_SNAPSHOT_FIELDS}
        values={values}
      />

      <StudyCardForm
        studyId={study.id}
        scope="seo"
        title="SEO"
        description="Search title, description and the social share image."
        fields={STUDY_SEO_FIELDS}
        values={values}
      />

      <SectionsManager studyId={study.id} sections={study.sections} />
    </div>
  );
}
