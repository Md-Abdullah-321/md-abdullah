import { getV6HomeContentAdmin } from "@/lib/supabase/v6-content";
import { V6DefaultsNotice } from "@/components/admin/v6/v6-defaults-notice";
import { ContactFooterForm } from "./contact-footer-form";

export const dynamic = "force-dynamic";

export default async function AdminSiteShellPage() {
  const { content, tableReady, updatedAt } = await getV6HomeContentAdmin();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Let&apos;s Talk &amp; Footer</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The four-step Let&apos;s Talk brief, its options and handoff state,
          plus the editorial dark footer.
        </p>
      </div>

      {!tableReady && <V6DefaultsNotice />}
      {updatedAt && (
        <p className="text-xs text-muted-foreground">
          Last saved: {new Date(updatedAt).toLocaleString("en-US")}
        </p>
      )}

      <ContactFooterForm content={content} />
    </div>
  );
}
