import { getV6HomeContentAdmin } from "@/lib/supabase/v6-content";
import { V6DefaultsNotice } from "@/components/admin/v6/v6-defaults-notice";
import { ManifestoAboutForm } from "./manifesto-about-form";

export const dynamic = "force-dynamic";

export default async function AdminAboutPage() {
  const { content, tableReady, updatedAt } = await getV6HomeContentAdmin();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Manifesto &amp; About</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The scroll-lit Manifesto band and the About section with its portrait
          and four editorial stats.
        </p>
      </div>

      {!tableReady && <V6DefaultsNotice />}
      {updatedAt && (
        <p className="text-xs text-muted-foreground">
          Last saved: {new Date(updatedAt).toLocaleString("en-US")}
        </p>
      )}

      <ManifestoAboutForm content={content} />
    </div>
  );
}
