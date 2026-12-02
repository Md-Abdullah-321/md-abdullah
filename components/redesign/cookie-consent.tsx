"use client";

import { useEffect, useRef, useState } from "react";
import { renderInlineWithLinks } from "@/lib/content/inline";

/** Dispatched by the footer "Cookie settings" control to re-open the banner. */
export const CONSENT_OPEN_EVENT = "rd-cookie-consent:open";

const STORAGE_KEY = "rd-cookie-consent";
const COOKIE_NAME = "rd_cookie_consent";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

type Choice = "accepted" | "declined";

function readStoredChoice(): Choice | null {
  try {
    const storage = window.localStorage.getItem(STORAGE_KEY);
    if (storage === "accepted" || storage === "declined") return storage;
  } catch {
    // localStorage can be unavailable in private mode; fall back to cookie.
  }

  try {
    const match = document.cookie.match(
      new RegExp(`(?:^|; )${COOKIE_NAME}=(accepted|declined)`),
    );
    if (match) return match[1] as Choice;
  } catch {
    // Ignore cookie access errors.
  }

  return null;
}

function writeChoice(choice: Choice) {
  try {
    window.localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Ignore — the cookie below still persists the choice.
  }

  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${COOKIE_NAME}=${choice}; Max-Age=${COOKIE_MAX_AGE}; Path=/; SameSite=Lax${secure}`;
  } catch {
    // Ignore.
  }
}

/** Best-effort removal of Google Analytics cookies for this host. */
function clearAnalyticsCookies() {
  try {
    const names = document.cookie
      .split(";")
      .map((entry) => entry.split("=")[0]?.trim())
      .filter((name): name is string => Boolean(name));

    for (const name of names) {
      if (!/^_ga|^_gid$|^_gat/.test(name)) continue;
      document.cookie = `${name}=; Max-Age=0; Path=/`;
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${window.location.hostname}`;
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=.${window.location.hostname}`;
    }
  } catch {
    // Ignore.
  }
}

function loadGtm(gtmId: string | null) {
  if (!gtmId || typeof window === "undefined") return;
  const marker = "__rdGtmLoaded";
  if ((window as unknown as Record<string, unknown>)[marker]) return;
  (window as unknown as Record<string, unknown>)[marker] = true;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });

  const firstScript = document.getElementsByTagName("script")[0];
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}&l=dataLayer`;
  firstScript?.parentNode?.insertBefore(script, firstScript);
}

export interface CookieConsentProps {
  gtmId: string | null;
  heading: string;
  body: string;
  acceptLabel: string;
  declineLabel: string;
  policyLabel: string | null;
  policyHref: string | null;
}

/**
 * Consent banner. Analytics load only after the visitor accepts; declining
 * clears any existing GA cookies. Not a modal: no focus trap and no page
 * overlay — it is a fixed region above the sticky mobile CTA.
 */
export function CookieConsent({
  gtmId,
  heading,
  body,
  acceptLabel,
  declineLabel,
  policyLabel,
  policyHref,
}: CookieConsentProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const regionRef = useRef<HTMLDivElement>(null);

  // Decide on load: load GTM only when a previous choice was "accepted".
  useEffect(() => {
    const stored = readStoredChoice();
    if (stored === "accepted") loadGtm(gtmId);
    // Defer the state update out of the effect body (avoids cascading renders).
    const timer = window.setTimeout(() => {
      setMounted(true);
      if (stored === null) setOpen(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [gtmId]);

  // Re-open from the footer control.
  useEffect(() => {
    function handleOpen() {
      setOpen(true);
      window.requestAnimationFrame(() => regionRef.current?.focus());
    }
    window.addEventListener(CONSENT_OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, handleOpen);
  }, []);

  function accept() {
    writeChoice("accepted");
    setOpen(false);
    loadGtm(gtmId);
  }

  function decline() {
    writeChoice("declined");
    setOpen(false);
    clearAnalyticsCookies();
  }

  if (!mounted || !open) return null;

  const headingId = "rd-cc-title";

  return (
    <div
      ref={regionRef}
      className="rd-cc"
      role="region"
      aria-labelledby={headingId}
      tabIndex={-1}
    >
      <div className="rd-cc-inner">
        <div className="rd-cc-text">
          <h2 id={headingId} className="rd-cc-title">
            {heading}
          </h2>
          <p className="rd-cc-body">{renderInlineWithLinks(body)}</p>
          {policyLabel && policyHref && (
            <a className="rd-cc-policy" href={policyHref}>
              {policyLabel}
            </a>
          )}
        </div>
        <div className="rd-cc-actions">
          <button
            type="button"
            className="rd-btn rd-btn-p"
            onClick={accept}
          >
            {acceptLabel}
          </button>
          <button
            type="button"
            className="rd-btn rd-btn-g"
            onClick={decline}
          >
            {declineLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
