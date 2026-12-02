import Link from "next/link";
import { BookOpen, LayoutTemplate } from "lucide-react";
import { AdminErrorState } from "@/components/admin";
import { getCaseStudiesAdmin } from "@/lib/supabase/case-study-admin";
import { CaseStudiesTable } from "./case-studies-table";

export const dynamic = "force-dynamic";

export default async function AdminCaseStudiesPage() {
  let data: Awaited<ReturnType<typeof getCaseStudiesAdmin>> = {
    studies: [],
    availableProjects: [],
  };
  let error: string | null = null;

  try {
    data = await getCaseStudiesAdmin();
  } catch (e) {
    console.error("[Admin] Failed to load case studies:", e);
    error = e instanceof Error ? e.message : "Failed to load case studies.";
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Case studies</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The full study page behind each public project at{" "}
          <code>/work/&lt;slug&gt;</code>: hero, video, KPIs, sections and
          blocks.
        </p>
      </div>

      {error && <AdminErrorState message={error} />}

      <Link
        href="/admin/case-studies/template"
        className="flex items-center gap-3 rounded-lg border border-border p-4 transition-colors hover:bg-accent"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-surface-muted text-muted-foreground">
          <LayoutTemplate className="h-5 w-5" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold">Page template</span>
          <span className="block text-xs text-muted-foreground">
            Shared labels, breadcrumbs, video labels, snapshot labels, sidebar
            CTA and the prev/next block used by every study.
          </span>
        </span>
      </Link>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-lg font-semibold">Studies</h2>
        </div>

        {data.studies.length === 0 && data.availableProjects.length === 0 ? (
          <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            No published project pages yet. Add a project first, then create a
            case study here.
          </p>
        ) : (
          <CaseStudiesTable
            studies={data.studies}
            availableProjects={data.availableProjects}
          />
        )}
      </section>
    </div>
  );
}
