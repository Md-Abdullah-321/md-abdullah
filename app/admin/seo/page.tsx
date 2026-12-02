import { getSiteShell, type SiteShell } from "@/lib/supabase/site-content";
import { AdminErrorState } from "@/components/admin";
import { SITE_SEO_GROUPS } from "@/components/admin/table-editor/table-configs";
import { SeoCard } from "./seo-card";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  let shell: SiteShell | null = null;
  let error: string | null = null;

  try {
    shell = await getSiteShell();
  } catch (e) {
    console.error("[Admin] Failed to load SEO settings:", e);
    error = e instanceof Error ? e.message : "Failed to load SEO settings.";
  }

  const values = (shell ?? {}) as unknown as Record<string, unknown>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">SEO &amp; structured data</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The site-wide title, description and social preview, plus the Person
          and case-study JSON-LD that search engines read. Each card saves on
          its own.
        </p>
      </div>

      {error && <AdminErrorState message={error} />}

      {shell ? (
        SITE_SEO_GROUPS.map((group) => (
          <section
            key={group.id}
            className="scroll-mt-6 rounded-lg border border-border p-4 sm:p-6"
          >
            <h2 className="text-lg font-semibold">{group.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {group.description}
            </p>
            <div className="mt-4">
              <SeoCard id={shell.id} group={group} values={values} />
            </div>
          </section>
        ))
      ) : (
        <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No site shell row found. Run the seed migration to create it.
        </p>
      )}
    </div>
  );
}
