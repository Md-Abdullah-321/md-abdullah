import {
  getSiteShell,
  getNavLinksAdmin,
  type NavLink,
  type SiteShell,
} from "@/lib/supabase/site-content";
import { SiteShellForm } from "./site-shell-form";
import { NavLinksManager } from "./nav-links-manager";

export const dynamic = "force-dynamic";

export default async function AdminSiteShellPage() {
  let shell: SiteShell | null = null;
  let links: NavLink[] = [];
  let error: string | null = null;

  try {
    [shell, links] = await Promise.all([getSiteShell(), getNavLinksAdmin()]);
  } catch (e) {
    console.error("[Admin] Failed to load site shell:", e);
    error = e instanceof Error ? e.message : "Failed to load site shell.";
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold">Header &amp; Footer</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Site shell copy plus every navigation link group. Changes apply across
          the public site.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <section>
        <h2 className="mb-4 text-lg font-semibold">Site shell</h2>
        {shell ? (
          <SiteShellForm shell={shell} />
        ) : (
          <p className="text-sm text-muted-foreground">
            No site shell row found. Run the seed migration to create it.
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-1 text-lg font-semibold">Navigation links</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Publish, reorder, edit or remove links in each area.
        </p>
        <NavLinksManager links={links} />
      </section>
    </div>
  );
}
