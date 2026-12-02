import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminErrorState } from "@/components/admin";
import { getCaseStudyPageAdmin } from "@/lib/supabase/case-study-admin";
import { CASE_STUDY_PAGE_GROUPS } from "../config";
import { CaseStudyPageForm } from "./template-form";

export const dynamic = "force-dynamic";

export default async function AdminCaseStudyTemplatePage() {
  let page: Awaited<ReturnType<typeof getCaseStudyPageAdmin>> = null;
  let error: string | null = null;

  try {
    page = await getCaseStudyPageAdmin();
  } catch (e) {
    console.error("[Admin] Failed to load case study template:", e);
    error = e instanceof Error ? e.message : "Failed to load the page template.";
  }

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
        <h1 className="text-2xl font-bold">Case study template</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Shared copy for every <code>/work/&lt;slug&gt;</code> page. Leave a
          field empty to use the built-in default.
        </p>
      </div>

      {error && <AdminErrorState message={error} />}

      {page ? (
        <CaseStudyPageForm
          id={page.id}
          values={page as unknown as Record<string, unknown>}
          groups={CASE_STUDY_PAGE_GROUPS}
        />
      ) : (
        <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No page template row found. Run the case-study seed migration to create
          it.
        </p>
      )}
    </div>
  );
}
