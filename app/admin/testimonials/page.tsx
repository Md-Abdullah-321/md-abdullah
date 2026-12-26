import { getV6HomeContentAdmin } from "@/lib/supabase/v6-content";
import { V6DefaultsNotice } from "@/components/admin/v6/v6-defaults-notice";
import { TestimonialsBeltForm } from "./testimonials-belt-form";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  const { content, tableReady, updatedAt } = await getV6HomeContentAdmin();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Testimonials &amp; Belt</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The scroll-driven testimonial stage, its eight floating project
          images and the two rings of the rotating text belt.
        </p>
      </div>

      {!tableReady && <V6DefaultsNotice />}
      {updatedAt && (
        <p className="text-xs text-muted-foreground">
          Last saved: {new Date(updatedAt).toLocaleString("en-US")}
        </p>
      )}

      <TestimonialsBeltForm content={content} />
    </div>
  );
}
