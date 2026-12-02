import { GoogleTagManager } from "@/components/analytics/google-tag-manager";
import {
  getCookieConsent,
  resolveCookieConsent,
} from "@/lib/supabase/site-content";
import { CookieConsent } from "./cookie-consent";

/**
 * Mounts the consent banner (loading GTM only after "Accept") on public pages.
 * When the banner is disabled in the admin, GTM loads immediately as before.
 * Reads the GTM container id from the server-only environment.
 */
export async function ConsentGate() {
  const gtmId = process.env.GTM_CONTAINER_ID || null;
  const consent = resolveCookieConsent(await getCookieConsent());

  if (!consent.enabled) {
    return <GoogleTagManager id={gtmId} />;
  }

  return (
    <CookieConsent
      gtmId={gtmId}
      heading={consent.heading}
      body={consent.body}
      acceptLabel={consent.acceptLabel}
      declineLabel={consent.declineLabel}
      policyLabel={consent.policyLabel}
      policyHref={consent.policyHref}
    />
  );
}
