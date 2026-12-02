import {
  getNotFoundPageAdmin,
  type NotFoundPage,
} from "@/lib/supabase/site-content";
import { AdminErrorState } from "@/components/admin";
import { NotFoundPageForm } from "./not-found-page-form";

export const dynamic = "force-dynamic";

export default async function AdminNotFoundPage() {
  let row: NotFoundPage | null = null;
  let error: string | null = null;

  try {
    row = await getNotFoundPageAdmin();
  } catch (e) {
    console.error("[Admin] Failed to load 404 page:", e);
    error = e instanceof Error ? e.message : "Failed to load the 404 page.";
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">404 page</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The branded page shown for unknown URLs. It is rendered inside the
          site header and footer, and the browser title comes from here.
        </p>
      </div>

      {error && <AdminErrorState message={error} />}

      {row ? (
        <section className="rounded-lg border border-border p-4 sm:p-6">
          <NotFoundPageForm row={row} />
        </section>
      ) : (
        <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No 404 page row found. Run the seed migration to create it.
        </p>
      )}
    </div>
  );
}
