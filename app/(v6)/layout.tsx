import type { Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { ConsentGate } from "@/components/redesign/consent-gate";
import { FirstPartyBeacon } from "@/components/analytics/first-party-beacon";
import "./v6-home.css";
import "./v6-consent.css";

export const viewport: Viewport = {
  themeColor: "#06100c",
};

export default function V6HomeLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {children}
      <ConsentGate />
      <Analytics />
      <FirstPartyBeacon />
    </>
  );
}
