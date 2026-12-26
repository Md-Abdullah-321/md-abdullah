import Lenis from "lenis";

/**
 * Boots the approved v6 landing interactions: Lenis, scroll choreography,
 * voice studio, survey handoff, and the intro video modal.
 * Returns a cleanup function for React Strict Mode remounts.
 */
export function initV6Home(): () => void {
  const cleanups: Array<() => void> = [];
  let destroyed = false;
  const on = (
    target: Window | Document | Element | null | undefined,
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: AddEventListenerOptions | boolean,
  ) => {
    if (!target) return;
    target.addEventListener(type, listener, options);
    cleanups.push(() => target.removeEventListener(type, listener, options));
  };

  const CAP_EMBED_URL = "https://cap.so/embed/mqtf291b8cnr3ma?autoplay=1";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
  const clamp01 = (v: number) => clamp(v, 0, 1);
  const range = (v: number, a: number, b: number) => clamp01((v - a) / Math.max(0.0001, b - a));
  const setVar = (el: HTMLElement | null, name: string, value: string | number) => {
    if (!el) return;
    el.style.setProperty(name, typeof value === "number" ? value.toFixed(4) : value);
  };

  let lenis: Lenis | null = null;
  let rafId = 0;
  if (!prefersReducedMotion) {
    try {
      lenis = new Lenis({
        anchors: true,
        lerp: 0.09,
        smoothWheel: true,
      });
    } catch {
      lenis = null;
    }
  }

  document.querySelectorAll<HTMLElement>(".btn-solid, .btn-outline").forEach((btn) => {
    if (btn.querySelector(".btn-label")) return;
    const label = (btn.textContent || "").replace(/\s+/g, " ").trim();
    if (!label) return;
    const wrap = document.createElement("span");
    wrap.className = "btn-label";
    wrap.setAttribute("data-label", label);
    wrap.innerHTML = btn.innerHTML;
    btn.innerHTML = "";
    btn.appendChild(wrap);
  });

  const nav = document.getElementById("site-nav");
  const themedSections = Array.from(document.querySelectorAll<HTMLElement>("[data-nav-theme]"));
  const footerEl = document.querySelector<HTMLElement>("footer[data-nav-theme]");

  function updateNavTheme() {
    if (!nav || !themedSections.length) return;
    const probeY = 44;
    let activeTheme = themedSections[0].getAttribute("data-nav-theme") || "dark";
    for (const sec of themedSections) {
      const r = sec.getBoundingClientRect();
      if (r.top <= probeY) activeTheme = sec.getAttribute("data-nav-theme") || "dark";
    }
    const fly = document.getElementById("reviews");
    if (fly?.classList.contains("is-light")) {
      const fr = fly.getBoundingClientRect();
      if (fr.top <= probeY && fr.bottom > probeY) activeTheme = "light";
    }
    if (footerEl) {
      const fr = footerEl.getBoundingClientRect();
      const nearBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;
      if (fr.top <= probeY || (nearBottom && fr.top < window.innerHeight * 0.55)) {
        activeTheme = footerEl.getAttribute("data-nav-theme") || "dark";
      }
    }
    nav.setAttribute("data-theme", activeTheme);
  }

  const burger = document.querySelector<HTMLElement>(".nav__burger");
  const drawer = document.getElementById("mobile-drawer");
  let lastFocus: HTMLElement | null = null;
  let drawerCloseTimer = 0;
  let pendingAnchor = "";

  function scrollToAnchor(hash: string) {
    const id = hash.replace(/^#/, "");
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    if (lenis) {
      lenis.start();
      lenis.scrollTo(target);
    } else {
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  }

  function setDrawer(open: boolean) {
    if (!burger || !drawer) return;
    window.clearTimeout(drawerCloseTimer);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    burger.classList.toggle("is-open", open);
    if (open) {
      pendingAnchor = "";
      lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : burger;
      drawer.hidden = false;
      drawer.setAttribute("aria-hidden", "false");
      requestAnimationFrame(() => drawer.classList.add("is-open"));
      document.body.style.overflow = "hidden";
      document.body.classList.add("v6-menu-open");
      lenis?.stop();
    } else {
      drawer.setAttribute("aria-hidden", "true");
      drawer.classList.remove("is-open");
      const closeDelay = prefersReducedMotion ? 0 : 520;
      drawerCloseTimer = window.setTimeout(() => {
        if (drawer.classList.contains("is-open")) return;
        drawer.hidden = true;
        document.body.style.overflow = "";
        document.body.classList.remove("v6-menu-open");
        lenis?.start();
        lastFocus?.focus({ preventScroll: true });
        if (pendingAnchor) {
          const hash = pendingAnchor;
          pendingAnchor = "";
          scrollToAnchor(hash);
        }
      }, closeDelay);
    }
  }

  if (burger && drawer) {
    on(burger, "click", () => {
      setDrawer(burger.getAttribute("aria-expanded") !== "true");
    });
    drawer.querySelectorAll<HTMLAnchorElement>("a").forEach((a) => {
      on(a, "click", (event) => {
        const href = a.getAttribute("href") || "";
        if (href.startsWith("#")) {
          event.preventDefault();
          if (burger.getAttribute("aria-expanded") === "true") {
            pendingAnchor = href;
            setDrawer(false);
          } else {
            scrollToAnchor(href);
          }
        } else {
          setDrawer(false);
        }
      });
    });
  }

  const preventBackgroundTouch = (event: Event) => {
    if (!drawer || !drawer.classList.contains("is-open")) return;
    const target = event.target;
    if (target instanceof Node && drawer.contains(target)) return;
    const e = event as TouchEvent;
    if (e.cancelable) e.preventDefault();
  };
  on(document, "touchmove", preventBackgroundTouch, { passive: false });

  const heroFrame = document.querySelector<HTMLElement>(".hero__frame");
  const heroHud = document.querySelector<HTMLElement>(".hero__hud");
  const heroSpot = { x: 50, y: 55, r: 0, tx: 50, ty: 55, tr: 0, active: false };
  let heroParked = false;
  if (heroFrame && !prefersReducedMotion) {
    heroSpot.tr = Math.min(window.innerWidth, window.innerHeight) * 0.15;
    if (window.matchMedia("(hover: hover)").matches) {
      on(heroFrame, "pointermove", (event) => {
        const e = event as PointerEvent;
        const box = heroFrame.getBoundingClientRect();
        heroSpot.tx = ((e.clientX - box.left) / Math.max(1, box.width)) * 100;
        heroSpot.ty = ((e.clientY - box.top) / Math.max(1, box.height)) * 100;
        heroSpot.tr = Math.min(window.innerWidth, window.innerHeight) * 0.19;
        heroSpot.active = true;
      });
      on(heroFrame, "pointerleave", () => {
        heroSpot.tr = Math.min(window.innerWidth, window.innerHeight) * 0.15;
        heroSpot.active = false;
      });
      const heroStick = document.querySelector<HTMLElement>(".hero__stick");
      on(heroStick, "pointermove", (event) => {
        const e = event as PointerEvent;
        const box = heroFrame.getBoundingClientRect();
        heroSpot.tx = ((e.clientX - box.left) / Math.max(1, box.width)) * 100;
        heroSpot.ty = ((e.clientY - box.top) / Math.max(1, box.height)) * 100;
        heroSpot.tr = Math.min(window.innerWidth, window.innerHeight) * 0.19;
        heroSpot.active = true;
      });
      on(heroStick, "pointerleave", () => {
        heroSpot.tr = Math.min(window.innerWidth, window.innerHeight) * 0.15;
        heroSpot.active = false;
      });
    }
  }

  let revObs: IntersectionObserver | null = null;
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revObs?.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.01 },
    );
    revealEls.forEach((el) => revObs?.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  const flySection = document.querySelector<HTMLElement>("[data-fly]") || document.getElementById("reviews");
  const flyQuotes = Array.from(document.querySelectorAll<HTMLElement>(".fly__q"));
  const flyItems = Array.from(document.querySelectorAll<HTMLElement>(".fly__item"));
  const flyCount = flySection?.querySelector<HTMLElement>("[data-fly-n]") ?? null;
  let flyQuoteIdx = -1;

  const gradeEl = document.getElementById("blueprint-grade");
  const heroSec = document.querySelector<HTMLElement>("[data-hero]") || document.getElementById("topo");
  const manifestoHead = document.querySelector<HTMLElement>("#manifesto [data-scroll-lit]");
  const aboutLead = document.querySelector<HTMLElement>(".about__lead");
  const aboutSection = document.getElementById("about");
  const vaultReel = document.getElementById("vault-reel");
  const vaultTrack = document.getElementById("vault-track");
  const vaultCards = Array.from(document.querySelectorAll<HTMLElement>(".vault-card"));
  const vaultCounter = document.getElementById("vault-counter");
  const vaultActiveName = document.getElementById("vault-active-name");
  const VAULT_TITLES = [
    "ELE Logistics Funnel",
    "Instant Lead Tap Engine",
    "Virtual Sales Dream Portal",
    "TeemAI GHL Rebuild",
    "StealthSeminar Live API",
    "Executive Smash Repairs",
    "American Life Insurance",
  ];
  const footRise = document.getElementById("foot-rise");
  const countNodes = Array.from(document.querySelectorAll<HTMLElement>("#about [data-count]"));
  const aboutStats = Array.from(document.querySelectorAll<HTMLElement>("#about .ed-stat"));

  function lightWords(root: HTMLElement | null, progress: number, from: number, to: number) {
    if (!root) return;
    const words = Array.from(root.querySelectorAll(".lit-word"));
    if (!words.length) return;
    const lit = Math.round(range(progress, from, to) * words.length);
    words.forEach((w, i) => w.classList.toggle("is-lit", i < lit));
  }

  let lastScrollY = -1;
  let vaultTravel = 0;
  let vaultSkew = 0;
  let vaultPrevX = 0;
  let vaultActive = -1;
  let vaultCardW = 0;
  let vaultGap = 0;
  let vaultPad = 0;
  const reelMq = window.matchMedia("(min-width: 761px)");

  function sizeVaultReel() {
    if (!vaultReel || !vaultTrack) return;
    const pinned = !prefersReducedMotion && reelMq.matches;
    vaultReel.classList.toggle("is-pinned", pinned);
    if (!pinned) {
      vaultReel.style.height = "";
      vaultTravel = 0;
      return;
    }
    const vwNow = window.innerWidth;
    vaultCardW = Math.min(540, vwNow * 0.46);
    vaultGap = clamp(vwNow * 0.06, 48, 96);
    vaultPad = vwNow * 0.12;
    vaultTravel = Math.max(0, vaultTrack.scrollWidth - vwNow);
    vaultReel.style.height = window.innerHeight + vaultTravel * 0.65 + "px";
  }

  sizeVaultReel();
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (!destroyed) sizeVaultReel();
    }).catch(() => {});
  }

  const countFinals = countNodes.map((node) => node.dataset.count || node.textContent || "");
  const aboutScrollOrigin = window.scrollY;
  let aboutCountsArmed = aboutScrollOrigin > 0;
  function formatCount(target: number, value: number, finalText: string) {
    if (target % 1 !== 0) return value.toFixed(1);
    if (finalText === String(Math.round(target))) return String(Math.round(value));
    return String(Math.round(value));
  }
  function applyAboutCounts(progress: number) {
    countNodes.forEach((node, i) => {
      const finalText = countFinals[i] || node.dataset.count || "";
      const target = Number(finalText);
      if (!Number.isFinite(target) || target <= 0 || prefersReducedMotion) {
        node.textContent = finalText;
        return;
      }
      const start = target >= 10 ? Math.max(1, Math.round(target * 0.62)) : Math.max(0.1, Number((target * 0.62).toFixed(1)));
      if (progress >= 0.46) {
        node.textContent = finalText;
        return;
      }
      if (progress <= 0.22) {
        node.textContent = formatCount(target, start, finalText);
        return;
      }
      const t = range(progress, 0.22, 0.46);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = start + (target - start) * eased;
      node.textContent = formatCount(target, value, finalText);
    });
  }

  function stageExit(r: DOMRect, vh: number) {
    if (r.top > vh * 2) return "below" as const;
    if (r.bottom < -vh) return "above" as const;
    return "in" as const;
  }

  function applyHeroStage(p: number, a: number, b: number) {
    if (!heroSec) return;
    setVar(heroSec, "--p", p);
    setVar(heroSec, "--a", a);
    setVar(heroSec, "--b", b);
    heroSec.dataset.navTheme = "dark";
    heroSec.setAttribute("data-nav-theme", "dark");
    if (heroHud) heroHud.style.pointerEvents = a > 0.1 ? "none" : "";
  }

  function applyFlyStage(s: number) {
    if (!flySection) return;
    setVar(flySection, "--p", s);
    setVar(flySection, "--m1", range(s, 0.26, 0.36));
    setVar(flySection, "--m2", range(s, 0.4, 0.85));
    const light = s > 0.31;
    flySection.classList.toggle("is-light", light);
    flySection.dataset.nav = light ? "light" : "dark";
    flySection.setAttribute("data-nav-theme", light ? "light" : "dark");
    const step = 800;
    const span = 2600 + (flyItems.length - 1) * step;
    flyItems.forEach((item, idx) => {
      const p = clamp(1800 + s * span - idx * step, 0, 4700);
      item.style.setProperty("--k", (1200 / (5200 - p)).toFixed(4));
      item.style.setProperty("--o", (clamp01(p / 2200) * clamp01((4700 - p) / 600)).toFixed(3));
    });
    const qIdx = Math.min(flyQuotes.length - 1, Math.floor(s * flyQuotes.length));
    if (qIdx !== flyQuoteIdx && flyQuotes.length) {
      flyQuoteIdx = qIdx;
      flyQuotes.forEach((qEl, idx) => {
        qEl.classList.toggle("is-on", idx === qIdx);
        qEl.classList.toggle("is-out", idx < qIdx);
      });
      if (flyCount) flyCount.textContent = String(qIdx + 1).padStart(2, "0");
    }
  }

  function applyVaultStage(reelP: number) {
    if (!vaultReel) return;
    const x = -reelP * vaultTravel;
    setVar(vaultReel, "--reel-p", reelP);
    setVar(vaultReel, "--rp", Math.max(0.143, reelP));
    setVar(vaultReel, "--reel-x", x.toFixed(1) + "px");
    setVar(vaultReel, "--sk", 0);
    vaultSkew = 0;
    vaultPrevX = x;
  }

  function syncScrollStages(t = 0) {
    const sy = window.scrollY;
    if (!aboutCountsArmed && Math.abs(sy - aboutScrollOrigin) > 0.5) aboutCountsArmed = true;
    const vh = window.innerHeight || 900;
    const vw = window.innerWidth || 1440;
    const maxDocScroll = Math.max(1, document.documentElement.scrollHeight - vh);

    const heroRect = heroSec?.getBoundingClientRect();
    const manifestoRect = manifestoHead?.getBoundingClientRect();
    const aboutLeadRect = aboutLead?.getBoundingClientRect();
    const aboutRect = aboutSection?.getBoundingClientRect();
    const flyRect = flySection?.getBoundingClientRect();
    const vaultRect = vaultReel?.getBoundingClientRect();
    const footRect = footRise?.getBoundingClientRect();
    const footerBox = footerEl?.getBoundingClientRect();

    if (nav) nav.classList.toggle("is-scrolled", sy > 24);

    if (gradeEl && sy !== lastScrollY) {
      lastScrollY = sy;
      setVar(gradeEl, "--gs", clamp01(sy / maxDocScroll));
      setVar(gradeEl, "--gy", (-(sy * 0.06 % 225)).toFixed(2));
    }
    if (gradeEl) {
      setVar(gradeEl, "--gb", Math.sin(t / 1400));
      const hideArc = !!footerBox && footerBox.top < vh * 0.92;
      gradeEl.classList.toggle("is-foot", hideArc);
    }

    if (heroSec && heroRect) {
      const desktopHero = vw >= 761 && !prefersReducedMotion;
      if (heroRect.bottom < -vh) {
        if (!heroParked) {
          applyHeroStage(1, desktopHero ? 1 : 0, desktopHero ? 1 : 0);
          heroParked = true;
        }
      } else {
        heroParked = false;
        if (sy <= 0 || heroRect.top >= 0) {
          applyHeroStage(0, 0, 0);
        } else {
          const s = desktopHero ? clamp01(-heroRect.top / Math.max(1, heroRect.height - vh)) : 0;
          const a = desktopHero ? clamp01((s - 0.02) / (0.4 - 0.02)) : 0;
          const b = desktopHero ? clamp01((s - 0.62) / (0.98 - 0.62)) : 0;
          applyHeroStage(s, a, b);
        }
        if (desktopHero) {
          if (!heroSpot.active) {
            heroSpot.tx = 50 + Math.sin(t / 1900) * 16;
            heroSpot.ty = 58 + Math.cos(t / 2600) * 12;
          }
          heroSpot.x += (heroSpot.tx - heroSpot.x) * 0.1;
          heroSpot.y += (heroSpot.ty - heroSpot.y) * 0.1;
          heroSpot.r += (heroSpot.tr - heroSpot.r) * 0.08;
          const pulse = 1 + Math.sin(t / 420) * 0.04;
          setVar(heroSec, "--mx", heroSpot.x.toFixed(2) + "%");
          setVar(heroSec, "--my", heroSpot.y.toFixed(2) + "%");
          heroSec.style.setProperty("--r", (heroSpot.r * pulse).toFixed(1) + "px");
        }
      }
    }

    if (manifestoHead && manifestoRect) {
      lightWords(manifestoHead, (vh - manifestoRect.top) / (vh + manifestoRect.height), 0.12, 0.4);
    }
    if (aboutLead && aboutLeadRect) {
      const progress = (vh - aboutLeadRect.top) / (vh + aboutLeadRect.height);
      aboutLead.classList.toggle("is-lighting", progress > 0.02 && progress < 0.98);
      lightWords(aboutLead, progress, 0.12, 0.55);
    }
    if (aboutSection && aboutRect) {
      const exit = stageExit(aboutRect, vh);
      if (exit === "in") {
        const progress = clamp01((vh - aboutRect.top) / (vh + aboutRect.height));
        aboutStats.forEach((stat, i) => {
          stat.style.setProperty("--stat-p", clamp01((progress - 0.18 - i * 0.06) / 0.28).toFixed(3));
        });
        if (aboutCountsArmed) applyAboutCounts(progress);
      } else {
        aboutStats.forEach((stat) => {
          stat.style.setProperty("--stat-p", exit === "above" ? "1" : "0");
        });
        if (aboutCountsArmed) applyAboutCounts(exit === "above" ? 1 : 0);
      }
    }

    if (flySection && flyRect && !prefersReducedMotion) {
      const s = clamp01(-flyRect.top / Math.max(1, flyRect.height - vh));
      applyFlyStage(s);
    }

    if (vaultReel && vaultTrack && vaultRect && vaultTravel > 0) {
      const exit = stageExit(vaultRect, vh);
      if (exit === "below") applyVaultStage(0);
      else if (exit === "above") applyVaultStage(1);
      else {
        const reelP = clamp01(-vaultRect.top / Math.max(1, vaultRect.height - vh));
        const x = -reelP * vaultTravel;
        vaultSkew += ((x - vaultPrevX) * 0.1 - vaultSkew) * 0.14;
        if (Math.abs(x - vaultPrevX) < 0.15) vaultSkew *= 0.82;
        vaultPrevX = x;
        setVar(vaultReel, "--reel-p", reelP);
        setVar(vaultReel, "--rp", Math.max(0.143, reelP));
        setVar(vaultReel, "--reel-x", x.toFixed(1) + "px");
        setVar(vaultReel, "--sk", clamp(vaultSkew, -7, 7).toFixed(3));
        const mid = vw / 2;
        const centers = vaultCards.map((_, i) => vaultPad + i * (vaultCardW + vaultGap) + vaultCardW / 2 + x);
        let best = 0;
        let bestDist = Infinity;
        centers.forEach((cx, i) => {
          const dist = Math.abs(cx - mid);
          if (dist < bestDist) {
            bestDist = dist;
            best = i;
          }
        });
        const focus = centers[best] ?? mid;
        vaultCards.forEach((card, i) => {
          const ix = (centers[i] - focus) / vw;
          const ax = Math.min(1, Math.abs(ix));
          setVar(card, "--ix", ix);
          setVar(card, "--ax", ax);
        });
        if (best !== vaultActive) {
          vaultActive = best;
          const tint = vaultCards[best]?.dataset.bg;
          if (tint) vaultReel.style.setProperty("--tint", tint);
          if (vaultCounter) vaultCounter.textContent = "0" + (best + 1) + " / 0" + VAULT_TITLES.length;
          if (vaultActiveName) vaultActiveName.textContent = VAULT_TITLES[best] || "";
        }
      }
    }

    if (footRise && footRect) {
      setVar(footRise, "--v", clamp01((vh - footRect.top) / (vh + footRect.height)));
    }

    updateNavTheme();
  }

  if (!lenis) {
    on(window, "scroll", () => syncScrollStages(performance.now()), { passive: true });
  }
  on(window, "resize", () => {
    sizeVaultReel();
    syncScrollStages(performance.now());
  });
  syncScrollStages(performance.now());

  if (lenis) {
    const raf = (time: number) => {
      lenis?.raf(time);
      syncScrollStages(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
  }

  /* 7. PLAYABLE VOICE AI STUDIO (3 Real MP3 Recordings + Live Transcript Highlight Sync + ARIA Label) */
  const DEMOS = [
    {
      id: "roofing-emergency",
      title: "Emergency Roof Repair",
      duration: "00:43",
      durationSec: 43.44,
      tag: "Trades Receptionist · 00:43",
      audioUrl: "/audio/voice-demo/emergency-roof-repair.mp3",
      transcript: [
        { speaker: "AI Agent", start: 0, end: 3.04, text: "Hello, you've reached James Neill Roofing Repair. How can I help you?" },
        { speaker: "Caller", start: 4.72, end: 10.56, text: "Yeah, so we need to have a roof done. Roof fix, got some broken tiles. Is that something you can help with?" },
        { speaker: "AI Agent", start: 11.14, end: 18.82, text: "Yes, we can help with that. We handle roof repairs and shingle replacement. So broken tiles are right in our wheelhouse. Could you tell me where the property is located?" },
        { speaker: "Caller", start: 19.88, end: 21.26, text: "Yeah, it's in Jacksonville." },
        { speaker: "AI Agent", start: 21.94, end: 28.22, text: "Great, Jacksonville is right in our service area. Can you tell me a bit more about the damage? Like where on the roof you're seeing the broken tiles?" },
        { speaker: "Caller", start: 29, end: 36.26, text: "Right in the middle. An eagle was flying over and dropped a rock, and it went right through the roof." },
        { speaker: "AI Agent", start: 36.7, end: 43.44, text: "Oh, wow, that's a first. We can definitely take a look at that. Would you like to set up a roof inspection so we can assess the damage?" }
      ]
    },
    {
      id: "dental-aligners",
      title: "Dental Clear Aligners Inquiry",
      duration: "01:25",
      durationSec: 85.24,
      tag: "Dental Clinic · 01:25",
      audioUrl: "/audio/voice-demo/dental-treatment-enquiry.mp3",
      transcript: [
        { speaker: "AI Agent", start: 0, end: 3.22, text: "Hello, you've reached Downtown Houston Dental. How can I help you?" },
        { speaker: "Caller", start: 4.08, end: 15.78, text: "Yes, hello there. I'm just phoning because I saw that on your website that you're offering Invisalign. So I've been wanting to straighten my teeth without metal braces. Could you tell me a bit about how it works?" },
        { speaker: "AI Agent", start: 16.64, end: 34.12, text: "Great question. Invisalign uses a series of clear, custom-made trays that gently shift your teeth into place, and you swap to a new set every couple of weeks with check-ins along the way. Most treatment takes around 12 months, and the aligners are removable, so there are no food restrictions. Would you like to know whether you might be a good candidate?" },
        { speaker: "Caller", start: 35.14, end: 36.8, text: "Yeah, that would be good to know. Thank you." },
        { speaker: "AI Agent", start: 37.5, end: 53.48, text: "Invisalign can help with mild to moderate issues like crooked or crowded teeth, gaps, and bite problems such as overbite or underbite. The best way to confirm is a consultation with Dr. Johnson, who would examine your teeth and create a custom plan. Would you like me to tell you more about what happens at that consultation?" },
        { speaker: "Caller", start: 56.44, end: 62.26, text: "Possibly. I've just moved into the area, so I'm just getting basic information at the moment." },
        { speaker: "AI Agent", start: 63.78, end: 74.06, text: "No problem at all. Take your time. We're right at 910 Louisiana Street, Suite 190, easy to reach through the downtown tunnel system. Is there anything else you'd like to know while you're getting settled in?" },
        { speaker: "Caller", start: 74.7, end: 76.24, text: "No, that's all for now. Thank you." },
        { speaker: "AI Agent", start: 77.8, end: 85.24, text: "You're very welcome. Feel free to reach out anytime, and we'd be glad to help whenever you're ready. Have a great day." }
      ]
    },
    {
      id: "dental-hours",
      title: "Dental Hours & Questions Only",
      duration: "01:22",
      durationSec: 82.23,
      tag: "FAQ & Routing · 01:22",
      audioUrl: "/audio/voice-demo/dental-hours-and-booking.mp3",
      transcript: [
        { speaker: "Caller", start: 0, end: 1.7, text: "Hello, is anyone there?" },
        { speaker: "AI Agent", start: 2.52, end: 8.42, text: "Hello there, and welcome to Louth Dental Care. I'm here and happy to help. What can I do for you today?" },
        { speaker: "Caller", start: 9.44, end: 13.74, text: "Yeah, I was just checking to see what your opening hours were." },
        { speaker: "AI Agent", start: 14.54, end: 27.32, text: "Of course. We're open Monday to Friday from 8 in the morning until 8 in the evening. On Saturdays we're open from 9 until half past 4, and on Sundays from 9 until half past 12. Is there anything else you'd like to know?" },
        { speaker: "Caller", start: 28.86, end: 31.34, text: "Yeah, are you able to book appointments?" },
        { speaker: "AI Agent", start: 32.5, end: 43.5, text: "I'm not able to book appointments myself, but our team can help you with that. You can give us a call on 01507 601 367, and they'll get you sorted." },
        { speaker: "AI Agent", start: 44.12, end: 47.8, text: "Would you like the phone number written down, or is there anything else I can help with?" },
        { speaker: "Caller", start: 48.86, end: 50.08, text: "Yeah, write it down, please." },
        { speaker: "AI Agent", start: 50.8, end: 65.18, text: "Sure thing. The number is 01507 601 367. You can also email us at info at louthdentalcare.co.uk if that's easier. Is there anything else I can help you with today?" },
        { speaker: "Caller", start: 65.92, end: 70.66, text: "Yeah, so what do you do? Hygienist?" },
        { speaker: "AI Agent", start: 71.58, end: 82.23, text: "Yes, we do offer hygiene services here at Louth Dental Care." }
      ]
    }
  ];

  const audio = document.getElementById("voice-audio") as HTMLAudioElement | null;
  const playBtn = document.getElementById("voice-play-btn");
  const playIcon = document.getElementById("voice-play-icon");
  const nowTitle = document.getElementById("voice-now-title");
  const timeEl = document.getElementById("voice-time");
  const scrubber = document.getElementById("voice-scrubber") as HTMLInputElement | null;
  const eq = document.getElementById("voice-eq");
  const transcriptEl = document.getElementById("voice-transcript");
  const summaryTag = document.getElementById("voice-summary-tag");
  const voiceTabs = Array.from(document.querySelectorAll(".voice-tab"));

  let activeDemo = DEMOS[0];
  let lastActiveTurn = -1;
  let lastWordIndex = -1;
  let voiceRaf = 0;
  let transcriptUserScrollUntil = 0;
  let transcriptProgrammaticScroll = false;
  let turnNodes: HTMLElement[] = [];
  let wordNodes: HTMLElement[][] = [];

  function fmtTime(sec: number) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return String(m).padStart(2, "0") + ":" + String(rem).padStart(2, "0");
  }

  function escapeTranscript(value: string) {
    return value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function wordWeight(word: string) {
    const letters = word.replace(/[^A-Za-z0-9']/g, "").length;
    let weight = Math.max(1, letters);
    if (/[,;:]/.test(word)) weight += 2.4;
    if (/[.!?]/.test(word)) weight += 4.2;
    return weight;
  }

  function timedWords(text: string, start: number, end: number) {
    const parts = text.match(/\s+|\S+/g) || [];
    const weights = parts.map((part) => (/^\s+$/.test(part) ? 0 : wordWeight(part)));
    const total = weights.reduce((sum, weight) => sum + weight, 0) || 1;
    const span = Math.max(0.05, end - start);
    let cursor = start;
    return parts.map((part, index) => {
      const dur = (weights[index] / total) * span;
      const item = {
        text: part,
        space: weights[index] === 0,
        start: cursor,
        end: cursor + dur,
      };
      cursor += dur;
      return item;
    });
  }

  function turnEnd(turn: (typeof DEMOS)[number]["transcript"][number], index: number) {
    if (Number.isFinite(turn.end)) return turn.end;
    const next = activeDemo.transcript[index + 1];
    return next ? next.start : activeDemo.durationSec;
  }

  function cacheTranscriptNodes() {
    if (!transcriptEl) {
      turnNodes = [];
      wordNodes = [];
      return;
    }
    turnNodes = Array.from(transcriptEl.querySelectorAll<HTMLElement>(".t-turn"));
    wordNodes = turnNodes.map((turn) => Array.from(turn.querySelectorAll<HTMLElement>(".t-word")));
  }

  function activeTurnIndex(currentTime: number) {
    const turns = activeDemo.transcript;
    if (!turns.length || currentTime < turns[0].start) return -1;
    for (let i = 0; i < turns.length; i += 1) {
      const nextStart = turns[i + 1] ? turns[i + 1].start : Number.POSITIVE_INFINITY;
      if (currentTime >= turns[i].start && currentTime < nextStart) return i;
    }
    return turns.length - 1;
  }

  function activeWordIndex(turnIndex: number, currentTime: number) {
    const words = wordNodes[turnIndex] || [];
    if (!words.length) return -1;
    const turn = activeDemo.transcript[turnIndex];
    if (currentTime >= turnEnd(turn, turnIndex)) return -1;
    for (let i = 0; i < words.length; i += 1) {
      const start = Number(words[i].dataset.start);
      const end = Number(words[i].dataset.end);
      if (currentTime >= start && currentTime < end) return i;
    }
    return currentTime >= Number(words[words.length - 1].dataset.start) ? words.length - 1 : -1;
  }

  function scrollActiveTurn(activeIdx: number) {
    if (!transcriptEl || activeIdx < 0 || !turnNodes[activeIdx]) return;
    if (performance.now() < transcriptUserScrollUntil) return;
    const target = turnNodes[activeIdx];
    const pad = 12;
    const cRect = transcriptEl.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    const relTop = tRect.top - cRect.top + transcriptEl.scrollTop;
    const relBottom = relTop + tRect.height;
    const viewTop = transcriptEl.scrollTop;
    const viewBottom = viewTop + transcriptEl.clientHeight;
    let nextTop = viewTop;
    if (activeIdx === 0) {
      nextTop = 0;
    } else if (relTop - pad < viewTop) {
      nextTop = Math.max(0, relTop - pad);
    } else if (relBottom + pad > viewBottom) {
      nextTop = relBottom + pad - transcriptEl.clientHeight;
    }
    const maxTop = Math.max(0, transcriptEl.scrollHeight - transcriptEl.clientHeight);
    nextTop = Math.min(Math.max(0, nextTop), maxTop);
    if (Math.abs(nextTop - viewTop) <= 1) return;
    transcriptProgrammaticScroll = true;
    if (typeof transcriptEl.scrollTo === "function") {
      transcriptEl.scrollTo({ top: nextTop, behavior: "smooth" });
    } else {
      transcriptEl.scrollTop = nextTop;
    }
    window.setTimeout(() => {
      transcriptProgrammaticScroll = false;
    }, 700);
  }

  function syncTranscript(currentTime: number) {
    if (!transcriptEl || !turnNodes.length) return;
    const activeIdx = activeTurnIndex(currentTime);
    const wordIdx = activeIdx >= 0 ? activeWordIndex(activeIdx, currentTime) : -1;
    if (activeIdx === lastActiveTurn && wordIdx === lastWordIndex) return;

    if (activeIdx !== lastActiveTurn) {
      turnNodes.forEach((el, idx) => {
        const on = idx === activeIdx;
        el.classList.toggle("is-active", on);
        if (!on) {
          wordNodes[idx]?.forEach((word) => {
            word.classList.remove("is-current", "is-spoken");
          });
        }
      });
      lastActiveTurn = activeIdx;
      scrollActiveTurn(activeIdx);
    }

    if (activeIdx >= 0) {
      wordNodes[activeIdx]?.forEach((word, idx) => {
        word.classList.toggle("is-current", idx === wordIdx);
        word.classList.toggle("is-spoken", wordIdx >= 0 ? idx < wordIdx : currentTime >= turnEnd(activeDemo.transcript[activeIdx], activeIdx));
      });
    }
    lastWordIndex = wordIdx;
  }

  function stopVoiceLoop() {
    if (!voiceRaf) return;
    cancelAnimationFrame(voiceRaf);
    voiceRaf = 0;
  }

  function startVoiceLoop() {
    if (voiceRaf || !audio) return;
    const tick = () => {
      if (destroyed || !audio || audio.paused || audio.ended) {
        voiceRaf = 0;
        return;
      }
      syncTranscript(audio.currentTime);
      voiceRaf = requestAnimationFrame(tick);
    };
    voiceRaf = requestAnimationFrame(tick);
  }

  function seekTranscript(time: number) {
    if (!audio) return;
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : activeDemo.durationSec;
    audio.currentTime = clamp(time, 0, dur);
    syncTranscript(audio.currentTime);
    if (scrubber) scrubber.value = String(audio.currentTime);
    if (timeEl) timeEl.textContent = fmtTime(audio.currentTime) + " / " + fmtTime(dur);
  }

  function loadDemo(demo: (typeof DEMOS)[number], autoPlay: boolean) {
    activeDemo = demo;
    lastActiveTurn = -1;
    lastWordIndex = -1;
    stopVoiceLoop();
    if (audio) {
      audio.pause();
      audio.src = demo.audioUrl;
      audio.load();
    }
    if (nowTitle) nowTitle.textContent = demo.title;
    if (summaryTag) summaryTag.textContent = demo.tag;
    if (scrubber) {
      scrubber.max = String(demo.durationSec);
      scrubber.value = "0";
    }
    if (timeEl) timeEl.textContent = "00:00 / " + demo.duration;
    if (playIcon) playIcon.innerHTML = "&#9654;";
    if (playBtn) playBtn.setAttribute("aria-label", "Play audio");
    if (eq) eq.classList.remove("is-playing");

    voiceTabs.forEach((tab) => {
      const match = tab.getAttribute("data-demo-id") === demo.id;
      tab.classList.toggle("is-active", match);
      tab.setAttribute("aria-selected", String(match));
    });

    if (transcriptEl) {
      transcriptEl.innerHTML = demo.transcript
        .map((turn, i) => {
          const cls = turn.speaker === "AI Agent" ? "t-speaker--ai" : "t-speaker--caller";
          const end = Number.isFinite(turn.end) ? turn.end : (demo.transcript[i + 1] ? demo.transcript[i + 1].start : demo.durationSec);
          const words = timedWords(turn.text, turn.start, end)
            .map((piece) => {
              if (piece.space) return escapeTranscript(piece.text);
              return '<span class="t-word" data-start="' + piece.start.toFixed(3) + '" data-end="' + piece.end.toFixed(3) + '">' + escapeTranscript(piece.text) + "</span>";
            })
            .join("");
          return '<div class="t-turn" data-turn-index="' + i + '" data-start="' + turn.start + '" data-end="' + end + '"><span class="t-speaker ' + cls + '">' + escapeTranscript(turn.speaker) + "</span><p>" + words + "</p></div>";
        })
        .join("");
      transcriptEl.scrollTop = 0;
      cacheTranscriptNodes();
    }

    if (autoPlay && audio) {
      audio.play().catch(() => {});
    }
  }

  voiceTabs.forEach((tab) => {
    on(tab, "click", () => {
      const id = tab.getAttribute("data-demo-id");
      const found = DEMOS.find((d) => d.id === id);
      if (found) loadDemo(found, false);
    });
  });

  if (playBtn && audio) {
    on(playBtn, "click", () => {
      if (audio.paused) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    });

    on(audio, "play", () => {
      if (playIcon) playIcon.innerHTML = "&#10074;&#10074;";
      if (playBtn) playBtn.setAttribute("aria-label", "Pause audio");
      if (eq) eq.classList.add("is-playing");
      syncTranscript(audio.currentTime);
      startVoiceLoop();
    });
    on(audio, "pause", () => {
      stopVoiceLoop();
      if (playIcon) playIcon.innerHTML = "&#9654;";
      if (playBtn) playBtn.setAttribute("aria-label", "Play audio");
      if (eq) eq.classList.remove("is-playing");
      syncTranscript(audio.currentTime);
    });
    on(audio, "ended", () => {
      stopVoiceLoop();
      if (playIcon) playIcon.innerHTML = "&#9654;";
      if (playBtn) playBtn.setAttribute("aria-label", "Play audio");
      if (eq) eq.classList.remove("is-playing");
      syncTranscript(audio.currentTime);
    });
    on(audio, "timeupdate", () => {
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : activeDemo.durationSec;
      if (scrubber) {
        scrubber.max = String(dur);
        scrubber.value = String(audio.currentTime);
      }
      if (timeEl) timeEl.textContent = fmtTime(audio.currentTime) + " / " + fmtTime(dur);
      syncTranscript(audio.currentTime);
    });
    on(audio, "seeked", () => {
      syncTranscript(audio.currentTime);
    });
  }

  on(scrubber, "input", () => {
    if (audio && scrubber) seekTranscript(Number(scrubber.value));
  });

  on(transcriptEl, "click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const word = target.closest(".t-word");
    const turn = target.closest(".t-turn");
    const raw = word?.getAttribute("data-start") || turn?.getAttribute("data-start");
    const time = raw == null ? NaN : Number(raw);
    if (!Number.isFinite(time)) return;
    seekTranscript(time);
  });

  on(transcriptEl, "scroll", () => {
    if (transcriptProgrammaticScroll) return;
    transcriptUserScrollUntil = performance.now() + 2200;
  }, { passive: true });

  loadDemo(DEMOS[0], false);


  /* 9. INTERACTIVE 4-STEP SURVEY CONTACT FORM (Strict Validation + Honest Ready-to-Send Handoff) */
  const surveyForm = document.getElementById("project-survey-form") as HTMLFormElement | null;
  const panes = Array.from(document.querySelectorAll<HTMLElement>(".survey-pane"));
  const stepBadge = document.getElementById("survey-step-badge");
  const progressFill = document.getElementById("survey-progress-fill");
  const btnBack = document.getElementById("survey-back");
  const btnNext = document.getElementById("survey-next");
  const btnSubmit = document.getElementById("survey-submit");
  const surveyNav = document.getElementById("survey-nav");
  const surveyError = document.getElementById("survey-error");
  const selectedChips = document.getElementById("selected-chips");
  const doneChips = document.getElementById("done-chips");
  const doneName = document.getElementById("done-name");
  const doneSummary = document.getElementById("done-summary");
  const doneMailto = document.getElementById("done-mailto");
  const doneCopy = document.getElementById("done-copy");

  const surveyState = {
    step: 1,
    need: "",
    stage: "",
    timeline: ""
  };
  let compiledBriefText = "";

  function showSurveyError(msg: string) {
    if (!surveyError) return;
    surveyError.textContent = msg;
    surveyError.hidden = false;
  }

  function clearSurveyError() {
    if (!surveyError) return;
    surveyError.textContent = "";
    surveyError.hidden = true;
  }

  function isValidContact(val: string) {
    const trimmed = val.trim();
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const handleRe = /^@[a-zA-Z0-9._-]{2,}$/;
    const urlRe = /^https?:\/\/[^\s]+$/i;
    const phoneCharsRe = /^[+\d\s().-]{7,25}$/;
    const digitCount = (trimmed.match(/\d/g) || []).length;
    return (
      emailRe.test(trimmed) ||
      handleRe.test(trimmed) ||
      urlRe.test(trimmed) ||
      (phoneCharsRe.test(trimmed) && digitCount >= 7)
    );
  }

  function updateReceipt() {
    const slots = [
      { key: "need", fallback: "Pick on Step 1" },
      { key: "stage", fallback: "Pick on Step 2" },
      { key: "timeline", fallback: "Pick on Step 3" }
    ];
    slots.forEach(({ key, fallback }) => {
      const el = document.querySelector('#receipt-list li[data-slot="' + key + '"] strong');
      if (!el) return;
      if (surveyState[key as "need" | "stage" | "timeline"]) {
        el.textContent = surveyState[key as "need" | "stage" | "timeline"];
        el.classList.remove("is-empty");
      } else {
        el.textContent = fallback;
        el.classList.add("is-empty");
      }
    });

    const chosen = [surveyState.need, surveyState.stage, surveyState.timeline].filter(Boolean);
    const chipHtml = chosen.map((c) => '<span class="sel-chip">' + c + "</span>").join("");
    if (selectedChips) selectedChips.innerHTML = chipHtml;
    if (doneChips) doneChips.innerHTML = chipHtml;
  }

  function showStep(n: number) {
    surveyState.step = n;
    panes.forEach((p) => {
      const isMatch = Number(p.getAttribute("data-step")) === n;
      p.hidden = !isMatch;
      p.classList.toggle("is-active", isMatch);
    });

    if (n <= 4) {
      if (stepBadge) stepBadge.textContent = "STEP 0" + n + " OF 04";
      if (progressFill) progressFill.style.width = n * 25 + "%";
      if (surveyNav) surveyNav.hidden = false;
      if (btnBack) btnBack.hidden = n === 1;
      if (btnNext) btnNext.hidden = n === 4;
      if (btnSubmit) btnSubmit.hidden = n !== 4;
    } else {
      if (stepBadge) stepBadge.textContent = "READY TO SEND";
      if (progressFill) progressFill.style.width = "100%";
      if (surveyNav) surveyNav.hidden = true;
    }
    clearSurveyError();
    updateReceipt();
  }

  document.querySelectorAll(".opt-card").forEach((btn) => {
    on(btn, "click", () => {
      const field = btn.getAttribute("data-field");
      const val = btn.getAttribute("data-value");
      if (!field || !val) return;
      if (field === "need" || field === "stage" || field === "timeline") {
        surveyState[field] = val;
      }
      clearSurveyError();

      document.querySelectorAll('.opt-card[data-field="' + field + '"]').forEach((b) => {
        b.classList.toggle("is-selected", b === btn);
      });
      updateReceipt();

      if (surveyState.step < 4) {
        setTimeout(() => showStep(surveyState.step + 1), 220);
      }
    });
  });

  document.querySelectorAll("[data-prefill-need]").forEach((link) => {
    on(link, "click", () => {
      const val = link.getAttribute("data-prefill-need");
      if (!val) return;
      surveyState.need = val;
      document.querySelectorAll('.opt-card[data-field="need"]').forEach((b) => {
        b.classList.toggle("is-selected", b.getAttribute("data-value") === val);
      });
      showStep(2);
    });
  });

  on(btnBack, "click", () => {
    if (surveyState.step > 1) showStep(surveyState.step + -1);
  });

  on(btnNext, "click", () => {
    const requiredField = surveyState.step === 1 ? "need" : surveyState.step === 2 ? "stage" : surveyState.step === 3 ? "timeline" : null;
    if (requiredField && !surveyState[requiredField]) {
      showSurveyError("Pick an option to continue.");
      return;
    }
    if (surveyState.step < 4) showStep(surveyState.step + 1);
  });

  on(surveyForm, "submit", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("contact-name") as HTMLInputElement | null;
    const reachInput = document.getElementById("contact-reach") as HTMLInputElement | null;
    const noteInput = document.getElementById("contact-note") as HTMLInputElement | null;
    const nameVal = nameInput ? nameInput.value.trim() : "";
    const reachVal = reachInput ? reachInput.value.trim() : "";
    const noteVal = noteInput ? noteInput.value.trim() : "";

    if (nameVal.length < 2) {
      showSurveyError("Please enter your first name (at least 2 characters).");
      nameInput?.focus();
      return;
    }
    if (!isValidContact(reachVal)) {
      showSurveyError("Please enter a valid email, WhatsApp number, or @handle so I can reply.");
      reachInput?.focus();
      return;
    }

    compiledBriefText = [
      "Project Brief for Md Abdullah",
      "Name: " + nameVal,
      "Contact: " + reachVal,
      "Need: " + (surveyState.need || "Not specified"),
      "Current Setup: " + (surveyState.stage || "Not specified"),
      "Timeline: " + (surveyState.timeline || "Not specified"),
      noteVal ? "Note: " + noteVal : ""
    ].filter(Boolean).join("\n");

    if (doneName) doneName.textContent = nameVal;
    if (doneSummary) doneSummary.textContent = compiledBriefText;
    if (doneMailto) {
      const subject = encodeURIComponent("Project Brief from " + nameVal + ": " + (surveyState.need || "Automation Inquiry"));
      const body = encodeURIComponent(compiledBriefText);
      doneMailto.setAttribute("href", "mailto:abdullah.dev.it@gmail.com?subject=" + subject + "&body=" + body);
    }
    showStep(5);
  });

  on(doneCopy, "click", () => {
    if (!compiledBriefText || !doneCopy) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(compiledBriefText).then(() => {
        doneCopy.textContent = "COPIED";
        setTimeout(() => { doneCopy.textContent = "COPY BRIEF"; }, 2200);
      }).catch(() => {
        doneCopy.textContent = "COPY BRIEF";
      });
    }
  });

  on(document.getElementById("survey-reset"), "click", () => {
    surveyState.need = "";
    surveyState.stage = "";
    surveyState.timeline = "";
    compiledBriefText = "";
    document.querySelectorAll(".opt-card").forEach((b) => b.classList.remove("is-selected"));
    if (surveyForm) surveyForm.reset();
    showStep(1);
  });

  showStep(1);

  /* 3D text belt and photo carousel, gated to the viewport */
  const turb = document.querySelector<HTMLElement>("[data-turb]");
  const turbStage = turb?.querySelector<HTMLElement>(".turb__stage") ?? null;
  const turbScene = turb?.querySelector<HTMLElement>(".turb__scene") ?? null;
  const turbRings = turb ? Array.from(turb.querySelectorAll<HTMLElement>(".turb__ring")) : [];
  if (turb && turbStage && turbScene && turbRings.length && !prefersReducedMotion) {
    turbRings.forEach((ring) => {
      ring.querySelectorAll<HTMLElement>(".turb__w").forEach((word) => {
        const text = word.textContent ?? "";
        word.textContent = "";
        for (const ch of text) {
          const span = document.createElement("span");
          span.className = "turb__c";
          span.textContent = ch === " " ? "\u00A0" : ch;
          word.appendChild(span);
        }
      });
    });

    const measureTurb = () => {
      if (destroyed || !turb || !turbScene) return;
      turb.classList.remove("is-3d");
      let radius = 0;
      turbRings.map((ring) => {
        const units = Array.from(ring.querySelectorAll<HTMLElement>(".turb__c, .turb__u"));
        const mids = units.map((unit) => unit.offsetLeft + unit.offsetWidth / 2);
        const last = units[units.length - 1];
        if (!last) return null;
        const margin = parseFloat(getComputedStyle(last).marginRight) || parseFloat(getComputedStyle(ring).fontSize) * 0.36;
        const circ = last.offsetLeft + last.offsetWidth + margin;
        const ringRadius = circ / (2 * Math.PI);
        radius = Math.max(radius, ringRadius);
        return { units, mids, circ, ringRadius };
      }).forEach((ring) => {
        if (!ring) return;
        ring.units.forEach((unit, idx) => {
          const mid = ring.mids[idx] ?? 0;
          unit.style.transform = "translateX(-50%) rotateY(" + ((mid / ring.circ) * 360).toFixed(2) + "deg) translateZ(" + ring.ringRadius.toFixed(1) + "px)";
        });
      });
      turbScene.style.setProperty("--r", radius.toFixed(1) + "px");
      turb.classList.add("is-3d");
    };

    measureTurb();
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => measureTurb()).catch(() => {});
    }
    let turbWidth = window.innerWidth;
    on(window, "resize", () => {
      if (window.innerWidth === turbWidth) return;
      turbWidth = window.innerWidth;
      measureTurb();
    });

    let turbAngle = 0;
    let turbSpeed = 0;
    let turbDrag = false;
    let turbLastX = 0;
    let turbLastStamp = 0;
    let turbPointerX = 0;
    let turbPointerY = 0;
    let turbTiltX = 0;
    let turbTiltY = 0;
    let turbLive = false;
    let turbPrev = 0;
    let turbRaf = 0;

    const tickTurb = (now: number) => {
      if (destroyed || !turbLive || !turbScene) return;
      const dt = Math.min(0.05, (now - turbPrev) / 1000 || 0);
      turbPrev = now;
      if (!turbDrag) {
        turbSpeed += (9 - turbSpeed) * Math.min(1, dt * 1.6);
        turbAngle += turbSpeed * dt;
      }
      turbTiltX += (turbPointerX - turbTiltX) * Math.min(1, dt * 3);
      turbTiltY += (turbPointerY - turbTiltY) * Math.min(1, dt * 3);
      turbScene.style.setProperty("--tx", (-turbTiltY * 7).toFixed(2) + "deg");
      turbScene.style.setProperty("--tz", (turbTiltX * 3).toFixed(2) + "deg");
      const spun = turbAngle + window.scrollY * 0.07;
      turbRings.forEach((ring, idx) => {
        const dir = Number(ring.dataset.dir) || 1;
        ring.style.transform = "rotateY(" + (dir * spun * (1 + idx * 0.12) + idx * 47).toFixed(2) + "deg)";
      });
      turbRaf = requestAnimationFrame(tickTurb);
    };

    const turbObs = new IntersectionObserver(([entry]) => {
      const wasLive = turbLive;
      turbLive = !!entry?.isIntersecting;
      if (turbLive && !wasLive) {
        turbPrev = performance.now();
        turbRaf = requestAnimationFrame(tickTurb);
      }
    });
    turbObs.observe(turbStage);
    cleanups.push(() => {
      turbLive = false;
      turbObs.disconnect();
      if (turbRaf) cancelAnimationFrame(turbRaf);
    });

    on(turbStage, "pointerdown", (event) => {
      const e = event as PointerEvent;
      if (e.button !== 0) return;
      turbDrag = true;
      turbLastX = e.clientX;
      turbLastStamp = e.timeStamp;
      turbSpeed = 0;
      turb.classList.add("is-drag");
      turbStage.setPointerCapture(e.pointerId);
    });
    on(turbStage, "pointermove", (event) => {
      const e = event as PointerEvent;
      if (e.pointerType === "mouse") {
        const box = turbStage.getBoundingClientRect();
        turbPointerX = (e.clientX - box.left) / Math.max(1, box.width) * 2 - 1;
        turbPointerY = (e.clientY - box.top) / Math.max(1, box.height) * 2 - 1;
      }
      if (!turbDrag) return;
      const dx = e.clientX - turbLastX;
      const dt = Math.max(1, e.timeStamp - turbLastStamp) / 1000;
      const step = dx * 0.16;
      turbAngle += step;
      turbSpeed = clamp(turbSpeed * 0.5 + (step / dt) * 0.5, -400, 400);
      turbLastX = e.clientX;
      turbLastStamp = e.timeStamp;
    });
    const endTurbDrag = () => {
      turbDrag = false;
      turb.classList.remove("is-drag");
    };
    on(turbStage, "pointerup", endTurbDrag);
    on(turbStage, "pointercancel", endTurbDrag);
    on(turbStage, "pointerleave", () => {
      turbPointerX = 0;
      turbPointerY = 0;
    });
  }

  const arc = document.querySelector<HTMLElement>("[data-arc]");
  const arcCards = arc ? Array.from(arc.querySelectorAll<HTMLElement>(".arc__card")) : [];
  if (arc && arcCards.length && !prefersReducedMotion) {
    const arcSection = arc.closest("section") ?? arc;
    const smooth = (v: number) => v * v * (3 - 2 * v);
    const mid = (arcCards.length - 1) / 2;
    let arcStep = parseFloat(getComputedStyle(arc).getPropertyValue("--step")) || 17;
    let arcPointerX = 0;
    let arcPointerY = 0;
    let arcTiltX = 0;
    let arcTiltY = 0;
    let arcDragPhi = 0;
    let arcDragVel = 0;
    let arcDrag = false;
    let arcMoved = false;
    let arcLastX = 0;
    let arcLastStamp = 0;
    let arcLive = false;
    let arcPrev = 0;
    let arcRaf = 0;
    let arcHover: HTMLElement | null = null;

    on(window, "resize", () => {
      arcStep = parseFloat(getComputedStyle(arc).getPropertyValue("--step")) || 17;
    });

    const tickArc = (now: number) => {
      if (destroyed || !arcLive) return;
      const dt = Math.min(0.05, (now - arcPrev) / 1000 || 0);
      arcPrev = now;
      const rect = arcSection.getBoundingClientRect();
      const progress = clamp01((window.innerHeight - rect.top) / (window.innerHeight + rect.height));
      const fan = smooth(clamp01(progress * 2.4));
      arcTiltX += (arcPointerX - arcTiltX) * Math.min(1, dt * 4);
      arcTiltY += (arcPointerY - arcTiltY) * Math.min(1, dt * 4);
      if (!arcDrag) {
        arcDragPhi += arcDragVel * dt;
        arcDragVel *= Math.pow(0.04, dt);
        arcDragPhi += (0 - arcDragPhi) * Math.min(1, dt * 0.5);
      }
      const phi = (0.5 - progress) * 70 + arcTiltX * 11 + arcDragPhi;
      arc.style.setProperty("--f", fan.toFixed(4));
      arc.style.setProperty("--phi", phi.toFixed(2) + "deg");
      arc.style.setProperty("--tilt", (-arcTiltY * 5).toFixed(2) + "deg");
      arcCards.forEach((card, idx) => {
        const angle = (idx - mid) * arcStep * fan + phi;
        card.style.setProperty("--k", clamp01(1 - Math.abs(angle) / (arcStep * 1.7)).toFixed(3));
        card.style.setProperty("--bob", (Math.sin(now / 1500 + idx * 1.3) * 7).toFixed(1) + "px");
      });
      arcRaf = requestAnimationFrame(tickArc);
    };

    const arcObs = new IntersectionObserver(([entry]) => {
      const wasLive = arcLive;
      arcLive = !!entry?.isIntersecting;
      if (arcLive && !wasLive) {
        arcPrev = performance.now();
        arcRaf = requestAnimationFrame(tickArc);
      }
    });
    arcObs.observe(arcSection);
    cleanups.push(() => {
      arcLive = false;
      arcObs.disconnect();
      if (arcRaf) cancelAnimationFrame(arcRaf);
    });

    const clearArcHover = () => {
      if (!arcHover) return;
      arcHover.style.setProperty("--px", "0");
      arcHover.style.setProperty("--py", "0");
      arcHover = null;
    };
    on(arc, "pointerdown", (event) => {
      const e = event as PointerEvent;
      if (e.button !== 0) return;
      arcDrag = true;
      arcMoved = false;
      arcLastX = e.clientX;
      arcLastStamp = e.timeStamp;
      arcDragVel = 0;
    });
    on(arc, "pointermove", (event) => {
      const e = event as PointerEvent;
      if (e.pointerType === "mouse") {
        const box = arc.getBoundingClientRect();
        arcPointerX = (e.clientX - box.left) / Math.max(1, box.width) * 2 - 1;
        arcPointerY = (e.clientY - box.top) / Math.max(1, box.height) * 2 - 1;
        const card = (e.target as Element | null)?.closest?.(".arc__card");
        const hover = card instanceof HTMLElement ? card : null;
        if (hover !== arcHover) clearArcHover();
        if (hover) {
          const cardBox = hover.getBoundingClientRect();
          hover.style.setProperty("--px", ((e.clientX - cardBox.left) / Math.max(1, cardBox.width) * 2 - 1).toFixed(3));
          hover.style.setProperty("--py", ((e.clientY - cardBox.top) / Math.max(1, cardBox.height) * 2 - 1).toFixed(3));
          arcHover = hover;
        }
      }
      if (!arcDrag) return;
      const dx = e.clientX - arcLastX;
      if (!arcMoved && Math.abs(dx) < 4) return;
      if (!arcMoved) {
        arcMoved = true;
        arc.classList.add("is-drag");
        arc.setPointerCapture(e.pointerId);
      }
      const dt = Math.max(1, e.timeStamp - arcLastStamp) / 1000;
      const step = dx * 0.11;
      arcDragPhi += step;
      arcDragVel = clamp(arcDragVel * 0.5 + (step / dt) * 0.5, -260, 260);
      arcLastX = e.clientX;
      arcLastStamp = e.timeStamp;
    });
    const endArcDrag = () => {
      arcDrag = false;
      arc.classList.remove("is-drag");
    };
    on(arc, "pointerup", endArcDrag);
    on(arc, "pointercancel", endArcDrag);
    on(arc, "pointerleave", () => {
      arcPointerX = 0;
      arcPointerY = 0;
      clearArcHover();
    });
  }

  /* 10. CAP.SO INTRO VIDEO MODAL */
  const vModal = document.getElementById("video-modal");
  const vIframe = document.getElementById("video-modal-iframe") as HTMLIFrameElement | null;
  function openVideo() {
    if (!vModal || !vIframe) return;
    lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    vIframe.src = CAP_EMBED_URL;
    vModal.hidden = false;
    requestAnimationFrame(() => vModal.classList.add("is-open"));
    document.body.style.overflow = "hidden";
    lenis?.stop();
  }
  function closeVideo() {
    if (!vModal || !vIframe) return;
    vModal.classList.remove("is-open");
    window.setTimeout(() => {
      if (!vModal.classList.contains("is-open")) vModal.hidden = true;
    }, 450);
    vIframe.src = "";
    document.body.style.overflow = "";
    lenis?.start();
    lastFocus?.focus();
  }
  document.querySelectorAll("[data-open-video]").forEach((btn) => on(btn, "click", openVideo));
  document.querySelectorAll("[data-close-video]").forEach((el) => on(el, "click", closeVideo));
  on(window, "keydown", (event) => {
    const e = event as KeyboardEvent;
    if (e.key !== "Escape") return;
    if (vModal && !vModal.hidden) closeVideo();
    if (burger && drawer && burger.getAttribute("aria-expanded") === "true") {
      pendingAnchor = "";
      setDrawer(false);
    }
  });

  return () => {
    destroyed = true;
    window.clearTimeout(drawerCloseTimer);
    cleanups.forEach((fn) => fn());
    revObs?.disconnect();
    if (rafId) cancelAnimationFrame(rafId);
    stopVoiceLoop();
    if (lenis) lenis.destroy();
    document.body.style.overflow = "";
    document.body.classList.remove("v6-menu-open");
  };
}
