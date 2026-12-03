"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics/client";
import { EVENTS } from "@/lib/analytics/events";
import { trackFirstParty } from "@/lib/analytics/first-party";

const KEY = "rd-contact-counted";

/**
 * Counts the contact conversion once per browser tab. The form redirects here
 * with `?s=1`; reloading the page or opening it again does not count again.
 * The first-party event is cookieless and honours DNT / GPC (it feeds the
 * admin dashboard's "Form submits"); the Vercel Analytics event is the same one
 * the form used to send.
 */
export function ThankYouTracker() {
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(KEY) === "1") return;
      window.sessionStorage.setItem(KEY, "1");
    } catch {
      // Storage unavailable (private mode): count it, the page is noindex anyway.
    }
    trackFirstParty("form_submit");
    track(EVENTS.CONTACT_FORM_SUBMITTED);
  }, []);

  return null;
}
