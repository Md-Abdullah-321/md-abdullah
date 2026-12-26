import { getV6HomeContentAdmin } from "@/lib/supabase/v6-content";
import { V6DefaultsNotice } from "@/components/admin/v6/v6-defaults-notice";
import { HeroNavForm } from "./hero-nav-form";

export const dynamic = "force-dynamic";

export default async function AdminHomeHeroPage() {
  const { content, tableReady, updatedAt } = await getV6HomeContentAdmin();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Hero &amp; Nav</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The top navigation, mobile menu, Hero copy, trust badges, tool strip
          and intro video.
        </p>
      </div>

      {!tableReady && <V6DefaultsNotice />}
      {updatedAt && (
        <p className="text-xs text-muted-foreground">
          Last saved: {new Date(updatedAt).toLocaleString("en-US")}
        </p>
      )}

      <HeroNavForm content={content} />
    </div>
  );
}
