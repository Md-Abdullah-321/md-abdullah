import type { Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { ConsentGate } from "@/components/redesign/consent-gate";
import { FirstPartyBeacon } from "@/components/analytics/first-party-beacon";
import "./v6-home.css";
import "./v6-parity.css";
import "./v6-consent.css";

export const viewport: Viewport = {
  themeColor: "#06100c",
};

export default function V6HomeLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <link
        rel="preload"
        href="/fonts/v6/bricolage-latin.woff2"
        as="font"
        type="font/woff2"
        crossOrigin="anonymous"
      />
      <link
        rel="preload"
        href="/fonts/v6/fraunces-latin.woff2"
        as="font"
        type="font/woff2"
        crossOrigin="anonymous"
      />
      {children}
      <ConsentGate />
      <Analytics />
      <FirstPartyBeacon />
    </>
  );
}
