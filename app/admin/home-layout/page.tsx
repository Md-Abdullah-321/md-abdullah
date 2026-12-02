import {
  getHomeLayoutAdmin,
  type HomeLayoutRow,
} from "@/lib/supabase/site-content";
import { AdminErrorState } from "@/components/admin";
import { HomeLayoutList } from "./home-layout-list";

export const dynamic = "force-dynamic";

export default async function AdminHomeLayoutPage() {
  let rows: HomeLayoutRow[] = [];
  let error: string | null = null;

  try {
    rows = await getHomeLayoutAdmin();
  } catch (e) {
    console.error("[Admin] Failed to load home layout:", e);
    error = e instanceof Error ? e.message : "Failed to load the home layout.";
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Page layout</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose the order the homepage sections appear in and hide the ones you
          do not want to show.
        </p>
      </div>

      {error && <AdminErrorState message={error} />}

      <div className="rounded-md border border-border bg-surface-muted px-4 py-3 text-xs text-muted-foreground">
        Header and footer links that jump to a section (for example
        <code className="mx-1">#demos</code>) only work while that section is
        visible. Hiding a section leaves its content saved — it just stops
        rendering.
      </div>

      <HomeLayoutList rows={rows} />
    </div>
  );
}
