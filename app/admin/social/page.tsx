import { getV6HomeContentAdmin } from "@/lib/supabase/v6-content";
import { V6DefaultsNotice } from "@/components/admin/v6/v6-defaults-notice";
import { SocialCarouselForm } from "./social-form";

export const dynamic = "force-dynamic";

export default async function AdminSocialPage() {
  const { content, tableReady, updatedAt } = await getV6HomeContentAdmin();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Social &amp; Carousel</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The Follow Me heading, social links, CTA buttons and the seven-photo
          3D carousel.
        </p>
      </div>

      {!tableReady && <V6DefaultsNotice />}
      {updatedAt && (
        <p className="text-xs text-muted-foreground">
          Last saved: {new Date(updatedAt).toLocaleString("en-US")}
        </p>
      )}

      <SocialCarouselForm content={content} />
    </div>
  );
}
