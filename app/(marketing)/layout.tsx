import type { Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { LenisProvider } from "@/components/motion/lenis-provider";
import { MotionProvider } from "@/components/motion/provider";
import { PageEnter } from "@/components/motion/page-enter";
import { SiteHeader } from "@/components/redesign/site-header";
import { SiteFooter } from "@/components/redesign/site-footer";
import { StickyCta } from "@/components/redesign/sticky-cta";
import { ConsentGate } from "@/components/redesign/consent-gate";
import { FirstPartyBeacon } from "@/components/analytics/first-party-beacon";
import { getSiteShell } from "@/lib/supabase/site-content";
import { getBookingSettings, resolveBookingHref } from "@/lib/booking";
import { getThemeColor } from "@/lib/supabase/settings";
import { DEFAULT_STICKY_SHOW_AFTER_PX } from "@/lib/content/defaults";
import "./redesign.css";

/** Dark browser chrome / overscroll tint, matching the manifest and footer. */
export async function generateViewport(): Promise<Viewport> {
  return {
    themeColor: await getThemeColor(),
  };
}

export default async function MarketingLayout({ children }: LayoutProps<"/">) {
  const [shell, booking] = await Promise.all([
    getSiteShell(),
    getBookingSettings(),
  ]);
  const stickyPrimaryHref = shell?.sticky_primary_href ?? null;
  const stickyPrimary = stickyPrimaryHref
    ? resolveBookingHref(stickyPrimaryHref, booking)
    : null;
  // Booking links follow their own setting; any other absolute URL keeps the
  // previous "open externally in a new tab" behaviour.
  const stickyPrimaryNewTab = stickyPrimary?.external
    ? stickyPrimary.newTab
    : /^https?:\/\//.test(stickyPrimaryHref ?? "");

  return (
    <MotionProvider>
      <LenisProvider>
        <div className="rd-theme flex min-h-screen flex-col">
          {shell?.skip_link_label && (
            <a href="#main" className="rd-skip">
              {shell.skip_link_label}
            </a>
          )}
          <SiteHeader />
          {/* PageEnter stays inside main so flex-1 still applies to it */}
          <main id="main" className="flex-1" tabIndex={-1}>
            <PageEnter>{children}</PageEnter>
          </main>
          <SiteFooter />
          <StickyCta
            primaryLabel={shell?.sticky_primary_label ?? null}
            primaryHref={stickyPrimary?.href ?? null}
            primaryNewTab={stickyPrimaryNewTab}
            primaryIsBooking={stickyPrimary?.external ?? false}
            secondaryLabel={shell?.sticky_secondary_label ?? null}
            secondaryHref={shell?.sticky_secondary_href ?? null}
            showAfterPx={shell?.sticky_show_after_px ?? DEFAULT_STICKY_SHOW_AFTER_PX}
          />
          {/* Cookie banner + consent-gated GTM */}
          <ConsentGate />
          {/* Analytics — only on public pages, not admin */}
          <Analytics />
          <FirstPartyBeacon />
        </div>
      </LenisProvider>
    </MotionProvider>
  );
}
