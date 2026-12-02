import {
  getCookieConsentAdmin,
  type CookieConsent,
} from "@/lib/supabase/site-content";
import { AdminErrorState } from "@/components/admin";
import { CookieConsentForm } from "./cookie-consent-form";

export const dynamic = "force-dynamic";

export default async function AdminCookieConsentPage() {
  let row: CookieConsent | null = null;
  let error: string | null = null;

  try {
    row = await getCookieConsentAdmin();
  } catch (e) {
    console.error("[Admin] Failed to load cookie consent:", e);
    error = e instanceof Error ? e.message : "Failed to load the cookie banner.";
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Cookie banner</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Google Tag Manager and Google Analytics load only after a visitor
          accepts. The banner appears once, and the footer “Cookie settings”
          control re-opens it.
        </p>
      </div>

      {error && <AdminErrorState message={error} />}

      {row ? (
        <section className="rounded-lg border border-border p-4 sm:p-6">
          <CookieConsentForm row={row} />
        </section>
      ) : (
        <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No cookie banner row found. Run the seed migration to create it.
        </p>
      )}
    </div>
  );
}
