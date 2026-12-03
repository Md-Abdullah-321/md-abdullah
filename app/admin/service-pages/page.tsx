import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getServicePagesAdmin } from "@/lib/supabase/service-pages";
import { ServicePagesTable } from "./service-pages-table";

export const dynamic = "force-dynamic";

export default async function AdminServicePagesPage() {
  let pages: Awaited<ReturnType<typeof getServicePagesAdmin>> = [];
  let error: string | null = null;

  try {
    pages = await getServicePagesAdmin();
  } catch (e) {
    console.error("[Admin] Failed to load service pages:", e);
    error = e instanceof Error ? e.message : "Failed to load service pages.";
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Service pages</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            The pages listed under /services, and the copy for the index page.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href="/admin/services-index">Index page</Link>
          </Button>
          <Button asChild>
            <Link href="/admin/service-pages/new">
              <Plus className="h-4 w-4" />
              New page
            </Link>
          </Button>
        </div>
      </div>

      <div className="mt-8">
        {error ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </div>
        ) : pages.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-12 text-center">
            <p className="text-sm font-medium text-muted-foreground">
              No service pages yet.
            </p>
            <Button asChild className="mt-4" variant="outline" size="sm">
              <Link href="/admin/service-pages/new">
                <Plus className="h-4 w-4" />
                Create a page
              </Link>
            </Button>
          </div>
        ) : (
          <ServicePagesTable pages={pages} />
        )}
      </div>
    </div>
  );
}
