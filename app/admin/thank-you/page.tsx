import {
  getThankYouPageAdmin,
  type ThankYouPage,
} from "@/lib/supabase/site-content";
import { AdminErrorState } from "@/components/admin";
import { ThankYouForm } from "./thank-you-form";

export const dynamic = "force-dynamic";

export default async function AdminThankYouPage() {
  let row: ThankYouPage | null = null;
  let error: string | null = null;

  try {
    row = await getThankYouPageAdmin();
  } catch (e) {
    console.error("[Admin] Failed to load thank-you page:", e);
    error =
      e instanceof Error ? e.message : "Failed to load the thank-you page.";
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Thank-you page &amp; emails</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The page visitors land on after sending the contact form, plus the
          notification email you receive and the confirmation email they get.
        </p>
      </div>

      {error && <AdminErrorState message={error} />}

      {row ? (
        <section className="rounded-lg border border-border p-4 sm:p-6">
          <ThankYouForm row={row} />
        </section>
      ) : (
        <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No thank-you page row found. Run migration 043 to create it.
        </p>
      )}
    </div>
  );
}
