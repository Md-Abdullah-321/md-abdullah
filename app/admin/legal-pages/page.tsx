import {
  getLegalPagesAdmin,
  type LegalPage,
} from "@/lib/supabase/site-content";
import { AdminErrorState } from "@/components/admin";
import { LegalPageForm } from "./legal-page-form";
import { LEGAL_EDITOR_FIELDS } from "./config";

export const dynamic = "force-dynamic";

export default async function AdminLegalPagesPage() {
  let pages: LegalPage[] = [];
  let error: string | null = null;

  try {
    pages = await getLegalPagesAdmin();
  } catch (e) {
    console.error("[Admin] Failed to load legal pages:", e);
    error = e instanceof Error ? e.message : "Failed to load legal pages.";
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold">Legal pages</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Edit the Privacy Policy and Terms of Service. The slug and URL are
          fixed.
        </p>
      </div>

      {error && <AdminErrorState message={error} />}

      {pages.length === 0 ? (
        <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No legal pages found. Run the seed migration to create the Privacy
          Policy and Terms of Service rows.
        </p>
      ) : (
        pages.map((page) => (
          <section
            key={page.id}
            className="rounded-lg border border-border p-4 sm:p-6"
          >
            <h2 className="text-lg font-semibold">{page.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Public URL: <code>/{page.slug}</code>
            </p>
            <div className="mt-4">
              <LegalPageForm
                id={page.id}
                slug={page.slug}
                values={page as unknown as Record<string, unknown>}
                fields={LEGAL_EDITOR_FIELDS}
              />
            </div>
          </section>
        ))
      )}
    </div>
  );
}
