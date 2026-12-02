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

interface GaWindow extends Window {
  __rdGtmLoaded?: boolean;
  google_tag_data?: { tidr?: { destination?: unknown } };
  google_tag_manager?: Record<string, unknown>;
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

/**
 * GA4 measurement ids seen on this page. The id lives in the GTM container,
 * not in this codebase, so derive it at runtime from the cookies GTM wrote,
 * the tag data object, or the loaded tag manager destinations.
 */
function collectGa4Ids(): string[] {
  const ids = new Set<string>();
  const win = window as unknown as GaWindow;

  try {
    for (const entry of document.cookie.split(";")) {
      const name = entry.split("=")[0]?.trim() ?? "";
      const match = name.match(/^_ga_(.+)$/);
      if (match?.[1]) ids.add(`G-${match[1]}`);
    }
  } catch {
    // Ignore cookie access errors.
  }

  const destination = win.google_tag_data?.tidr?.destination;
  if (typeof destination === "string" && destination.startsWith("G-")) {
    ids.add(destination);
  } else if (destination && typeof destination === "object") {
    for (const key of Object.keys(destination as Record<string, unknown>)) {
      if (key.startsWith("G-")) ids.add(key);
    }
  }

  const manager = win.google_tag_manager;
  if (manager && typeof manager === "object") {
    for (const key of Object.keys(manager)) {
      if (key.startsWith("G-")) ids.add(key);
    }
  }

  return Array.from(ids);
}

/**
 * Tell GTM/gtag that consent is withdrawn and disable every GA4 id we can
 * find on the page. Must run before the reload that removes GTM entirely.
 */
function withdrawAnalyticsConsent() {
  const win = window as unknown as GaWindow & Record<string, unknown>;

  for (const id of collectGa4Ids()) {
    win[`ga-disable-${id}`] = true;
  }

  const dataLayer = (window.dataLayer = window.dataLayer || []);
  // gtag-style push: GTM expects a raw `arguments` object in the dataLayer.
  const gtag: (...args: unknown[]) => void = function () {
    // eslint-disable-next-line prefer-rest-params -- gtag pushes the arguments object, not an array.
    dataLayer.push(arguments);
  };

  gtag("consent", "update", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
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
    // A declined visitor may still have cookies from an earlier accept on a
    // shared browser: remove them on every load, and never load GTM.
    if (stored === "declined") clearAnalyticsCookies();
    // Defer the state update out of the effect body (avoids cascading renders).
    const timer = window.setTimeout(() => {
      setMounted(true);
      if (stored === null) setOpen(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [gtmId]);

  // While the banner is open, reserve space under the footer so it does not
  // cover the contact links and "Cookie settings" control at the bottom.
  useEffect(() => {
    if (!mounted || !open) return;
    const root = document.documentElement;
    const node = regionRef.current;

    const update = () => {
      if (!node) {
        root.style.setProperty("--rd-cc-h", "0px");
        return;
      }
      // Distance from the viewport bottom to the banner's top: includes both
      // the banner height and its bottom offset (larger at ≤700px).
      const occupied = window.innerHeight - node.getBoundingClientRect().top;
      root.style.setProperty("--rd-cc-h", `${Math.max(0, occupied)}px`);
    };
    root.classList.add("rd-cc-open");
    update();

    const observer =
      node && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(update)
        : null;
    if (node) observer?.observe(node);
    window.addEventListener("resize", update);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
      root.classList.remove("rd-cc-open");
      root.style.removeProperty("--rd-cc-h");
    };
  }, [mounted, open]);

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

    // If GTM already loaded this session, delete the cookies, disable the GA4
    // ids and withdraw consent, then reload so the tag is guaranteed gone.
    // Without a reload the already-running gtag keeps sending hits.
    const gtmWasLoaded = Boolean(
      (window as unknown as GaWindow).__rdGtmLoaded,
    );
    if (gtmWasLoaded) {
      // Withdraw first: it reads the `_ga_<X>` cookie names to find the GA4
      // ids, which the cookie clearing below removes.
      withdrawAnalyticsConsent();
      clearAnalyticsCookies();
      window.location.reload();
      return;
    }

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
