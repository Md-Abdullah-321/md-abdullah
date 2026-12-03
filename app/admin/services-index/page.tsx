import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { AdminErrorState } from "@/components/admin";
import { getServicesIndexAdmin } from "@/lib/supabase/service-pages";
import { ServicesIndexForm } from "./services-index-form";

export const dynamic = "force-dynamic";

export default async function AdminServicesIndexPage() {
  let index: Awaited<ReturnType<typeof getServicesIndexAdmin>> = null;
  let error: string | null = null;

  try {
    index = await getServicesIndexAdmin();
  } catch (e) {
    console.error("[Admin] Failed to load services index:", e);
    error = e instanceof Error ? e.message : "Failed to load the index page.";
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
          <div>
            <h1 className="text-2xl font-bold">Services index</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              The hero, cards heading and call to action on{" "}
              <code>/services</code>.
            </p>
          </div>
          <Link
            href="/services"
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

      {error && <AdminErrorState message={error} />}

      {index ? (
        <ServicesIndexForm index={index} />
      ) : (
        <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No services index row found. Run the seed migration to create it.
        </p>
      )}
    </div>
  );
}
