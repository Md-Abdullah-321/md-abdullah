import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { AdminErrorState } from "@/components/admin";
import { getServicePageAdmin } from "@/lib/supabase/service-pages";
import { ServicePageForm } from "../service-page-form";

export const dynamic = "force-dynamic";

export default async function AdminServicePageEditor(
  props: PageProps<"/admin/service-pages/[id]">,
) {
  const { id } = await props.params;

  let page: Awaited<ReturnType<typeof getServicePageAdmin>> = null;
  let error: string | null = null;

  try {
    page = await getServicePageAdmin(id);
  } catch (e) {
    console.error("[Admin] Failed to load service page:", e);
    error = e instanceof Error ? e.message : "Failed to load the page.";
  }

  if (!page && !error) notFound();

  if (!page) {
    return (
      <div className="space-y-6">
        <Link
          href="/admin/service-pages"
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Service pages
        </Link>
        <AdminErrorState message={error ?? "Service page not found."} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/service-pages"
          className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Service pages
        </Link>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold">{page.nav_label}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              <code>/services/{page.slug}</code> ·{" "}
              {page.published ? "Published" : "Draft"}
            </p>
          </div>
          <Link
            href={`/services/${page.slug}`}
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

      <ServicePageForm page={page} />
    </div>
  );
}
