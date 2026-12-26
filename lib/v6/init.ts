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

  function setDrawer(open: boolean) {
    if (!burger || !drawer) return;
    burger.setAttribute("aria-expanded", String(open));
    burger.classList.toggle("is-open", open);
    if (open) {
      lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : burger;
      drawer.hidden = false;
      requestAnimationFrame(() => drawer.classList.add("is-open"));
      document.body.style.overflow = "hidden";
      lenis?.stop();
    } else {
      drawer.classList.remove("is-open");
      window.setTimeout(() => {
        if (!drawer.classList.contains("is-open")) drawer.hidden = true;
      }, 350);
      document.body.style.overflow = "";
      lenis?.start();
      lastFocus?.focus();
    }
  }

  if (burger && drawer) {
    on(burger, "click", () => {
      setDrawer(burger.getAttribute("aria-expanded") !== "true");
    });
    drawer.querySelectorAll("a").forEach((a) => {
      on(a, "click", () => setDrawer(false));
    });
  }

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

  const flySection = document.getElementById("reviews");
  const flyQuotes = Array.from(document.querySelectorAll<HTMLElement>(".fly__q"));
  const orbitCards = Array.from(document.querySelectorAll<HTMLElement>(".fly .orbit-card"));
  const ORBIT_VECTORS = [
    { ax: -36, ay: -28, rot: -7, phase: 0.0 },
    { ax: -33, ay: 27, rot: 6, phase: 0.25 },
    { ax: 36, ay: -26, rot: 8, phase: 0.5 },
    { ax: 34, ay: 28, rot: -6, phase: 0.75 },
  ];
  const rCounter = document.getElementById("review-counter");
  const rDotsWrap = document.getElementById("review-dots");
  let reviewIdx = 0;

  function renderReviewDots() {
    if (!rDotsWrap || rDotsWrap.childElementCount) return;
    flyQuotes.forEach((_, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fly__dot" + (idx === reviewIdx ? " is-active" : "");
      btn.setAttribute("aria-label", "Show testimonial " + (idx + 1));
      if (idx === reviewIdx) btn.setAttribute("aria-current", "true");
      on(btn, "click", () => jumpToReview(idx));
      rDotsWrap.appendChild(btn);
    });
  }

  function applyReviewContent(idx: number) {
    if (!flyQuotes[idx]) return;
    reviewIdx = idx;
    if (rCounter) rCounter.textContent = "TESTIMONIALS \u00b7 0" + (idx + 1) + " / 0" + flyQuotes.length;
    flyQuotes.forEach((q, i) => {
      q.classList.toggle("is-on", i === idx);
      q.classList.toggle("is-out", i < idx);
    });
    const rFill = document.getElementById("review-bar-fill");
    if (rFill && window.innerWidth < 761) {
      rFill.style.width = ((idx + 1) / Math.max(1, flyQuotes.length)) * 100 + "%";
    }
    rDotsWrap?.querySelectorAll<HTMLElement>(".fly__dot").forEach((btn, i) => {
      const active = i === idx;
      btn.classList.toggle("is-active", active);
      if (active) btn.setAttribute("aria-current", "true");
      else btn.removeAttribute("aria-current");
    });
  }

  function jumpToReview(nextIdx: number) {
    const targetIdx = (nextIdx + flyQuotes.length) % flyQuotes.length;
    if (flySection && window.innerWidth >= 761 && !prefersReducedMotion) {
      const secTop = flySection.getBoundingClientRect().top + window.scrollY;
      const travel = Math.max(1, flySection.offsetHeight - window.innerHeight);
      const destY = Math.round(secTop + travel * ((targetIdx + 0.35) / flyQuotes.length));
      applyReviewContent(targetIdx);
      if (lenis) lenis.scrollTo(destY);
      else window.scrollTo({ top: destY, behavior: "smooth" });
    } else {
      applyReviewContent(targetIdx);
    }
  }

  on(document.getElementById("review-prev"), "click", () => jumpToReview(reviewIdx - 1));
  on(document.getElementById("review-next"), "click", () => jumpToReview(reviewIdx + 1));
  renderReviewDots();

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
  const fanWrap = document.querySelector<HTMLElement>(".fan-wrap");
  const fanDeck = document.getElementById("fan-deck");
  const fanCards = Array.from(document.querySelectorAll<HTMLElement>(".fan-card"));
  const beltWrap = document.querySelector<HTMLElement>(".belt-3d-wrap");
  const beltRing = document.getElementById("belt-3d-ring");
  const beltStage = document.querySelector<HTMLElement>(".belt-3d-stage");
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
  let prevScrollY = window.scrollY;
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

  let fanPhi = 0;
  let fanVel = 0;
  let fanDrag = false;
  let fanLastX = 0;
  let fanSway = 0;
  let fanTargetSway = 0;
  if (fanDeck && !prefersReducedMotion) {
    fanDeck.classList.add("is-live");
    fanDeck.style.setProperty("--sway", "0");
    on(fanDeck, "pointerdown", (event) => {
      const e = event as PointerEvent;
      fanDrag = true;
      fanLastX = e.clientX;
      fanDeck.classList.add("is-drag");
    });
    on(window, "pointermove", (event) => {
      const e = event as PointerEvent;
      const box = fanDeck.getBoundingClientRect();
      const over = e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
      fanTargetSway = over ? ((e.clientX - box.left) / Math.max(1, box.width) - 0.5) * 11 : 0;
      if (over) {
        fanCards.forEach((card) => {
          const pr = card.getBoundingClientRect();
          card.style.setProperty("--px", clamp(((e.clientX - pr.left) / Math.max(1, pr.width) - 0.5) * 2, -1, 1).toFixed(3));
          card.style.setProperty("--py", clamp(((e.clientY - pr.top) / Math.max(1, pr.height) - 0.5) * 2, -1, 1).toFixed(3));
        });
      }
      if (!fanDrag) return;
      const dx = e.clientX - fanLastX;
      fanLastX = e.clientX;
      fanVel = dx * 0.12;
      fanPhi += dx * 0.12;
    });
    const endFanDrag = () => {
      fanDrag = false;
      fanDeck.classList.remove("is-drag");
    };
    on(window, "pointerup", endFanDrag);
    on(window, "pointercancel", endFanDrag);
  }

  let beltRot = 0;
  let beltVel = 0;
  let beltDrag = false;
  let beltLastX = 0;
  let beltTx = 0;
  let beltTz = 0;
  let beltTargetTx = 0;
  let beltTargetTz = 0;
  let beltPrevT = 0;
  let beltStep = 36;
  let beltRadius = 430;
  const beltItems: HTMLElement[] = [];
  if (beltRing) {
    const BELT_ITEMS = [
      { top: "GOHIGHLEVEL", sub: "CRM & Snapshots" },
      { top: "ELEVENLABS", sub: "Voice AI" },
      { top: "THE OFFICE MANAGER", sub: "9-Step Onboarding" },
      { top: "N8N WORKFLOWS", sub: "Custom APIs" },
      { top: "AMERICAN LIFE", sub: "2,000+ Enrollments" },
      { top: "TWILIO & VAPI", sub: "24/7 Receptionist" },
      { top: "EXECUTIVE SMASH", sub: "Repair Pipeline" },
      { top: "UPWORK TOP RATED", sub: "100% Job Success" },
      { top: "STORYBOOK EXP", sub: "GHL Rebuild" },
      { top: "APTORO", sub: "Direct Partner" },
    ];
    beltRing.innerHTML = "";
    beltStep = 360 / BELT_ITEMS.length;
    BELT_ITEMS.forEach((item) => {
      const div = document.createElement("div");
      div.className = "belt-item";
      div.innerHTML = '<span class="belt-item__top">' + item.top + '</span><span class="belt-item__sub">' + item.sub + "</span>";
      beltRing.appendChild(div);
      beltItems.push(div);
    });
    layoutBelt();
  }

  function layoutBelt() {
    if (!beltItems.length) return;
    const vw = window.innerWidth || 1440;
    beltRadius = vw < 821
      ? Math.round(clamp(1500 * (1 - 260 / Math.max(220, vw - 84)), 150, 280))
      : 430;
    beltItems.forEach((div, idx) => {
      div.style.transform = "rotateY(" + (idx * beltStep).toFixed(2) + "deg) translateZ(" + beltRadius + "px)";
    });
  }

  if (beltRing && !prefersReducedMotion) {
    beltRing.classList.add("is-live");
    on(beltWrap, "pointerdown", (event) => {
      const e = event as PointerEvent;
      beltDrag = true;
      beltLastX = e.clientX;
      beltWrap?.classList.add("is-drag");
    });
    on(window, "pointermove", (event) => {
      const e = event as PointerEvent;
      if (beltWrap) {
        const box = beltWrap.getBoundingClientRect();
        beltTargetTx = clamp(((e.clientY - box.top) / Math.max(1, box.height) - 0.5) * -4, -4, 4);
        beltTargetTz = clamp(((e.clientX - box.left) / Math.max(1, box.width) - 0.5) * 6, -6, 6);
      }
      if (!beltDrag) return;
      const dx = e.clientX - beltLastX;
      beltLastX = e.clientX;
      beltVel = dx * 0.18;
      beltRot += dx * 0.18;
    });
    const endBeltDrag = () => {
      beltDrag = false;
      beltWrap?.classList.remove("is-drag");
    };
    on(window, "pointerup", endBeltDrag);
    on(window, "pointercancel", endBeltDrag);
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
    setVar(flySection, "--fly-p", s);
    setVar(flySection, "--m1", range(s, 0.26, 0.36));
    setVar(flySection, "--m2", range(s, 0.4, 0.85));
    const light = s > 0.31;
    flySection.classList.toggle("is-light", light);
    flySection.setAttribute("data-nav-theme", light ? "light" : "dark");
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
    const fanRect = fanWrap?.getBoundingClientRect();
    const beltRect = beltWrap?.getBoundingClientRect();
    const footRect = footRise?.getBoundingClientRect();
    const quoteBox = flySection?.querySelector<HTMLElement>(".fly__q.is-on")?.getBoundingClientRect();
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

    if (flySection && flyRect && vw >= 761) {
      const exit = stageExit(flyRect, vh);
      if (exit === "below") applyFlyStage(0);
      else if (exit === "above") applyFlyStage(1);
      else {
        const s = clamp01(-flyRect.top / Math.max(1, flyRect.height - vh));
        applyFlyStage(s);
        if (vw > 1080) {
          const n = orbitCards.length;
          orbitCards.forEach((card, i) => {
            const cfg = ORBIT_VECTORS[i] || ORBIT_VECTORS[0];
            const p_i = clamp(1800 + s * (2600 + (n - 1) * 800) - i * 800, 0, 4700);
            const rawK = 1200 / Math.max(1, 5200 - p_i);
            const ok = clamp(rawK, 0.72, 1.12);
            const depth = p_i / 4700;
            const radial = 0.78 + depth * 0.22;
            let ox = cfg.ax * radial;
            const oy = cfg.ay * radial;
            const oo = 0.42 + depth * 0.32;
            const or = cfg.rot + (depth - 0.5) * 8;
            if (quoteBox) {
              const halfW = (card.offsetWidth * ok) / 2;
              const halfH = (card.offsetHeight * ok) / 2;
              const gap = 28;
              const cx = vw / 2 + (ox / 100) * vw;
              const cy = vh / 2 + (oy / 100) * vh;
              const overlaps =
                cx + halfW > quoteBox.left - gap &&
                cx - halfW < quoteBox.right + gap &&
                cy + halfH > quoteBox.top - gap &&
                cy - halfH < quoteBox.bottom + gap;
              if (overlaps) {
                const dir = ox <= 0 ? -1 : 1;
                const targetCx = dir < 0 ? quoteBox.left - gap - halfW : quoteBox.right + gap + halfW;
                const pushed = ((targetCx - vw / 2) / vw) * 100;
                const maxOut = ((vw / 2 - halfW * 0.28) / vw) * 100;
                ox = dir < 0 ? Math.max(-maxOut, Math.min(ox, pushed)) : Math.min(maxOut, Math.max(ox, pushed));
              }
            }
            card.style.setProperty("--ox", ox.toFixed(2));
            card.style.setProperty("--oy", oy.toFixed(2));
            card.style.setProperty("--ok", ok.toFixed(3));
            card.style.setProperty("--oo", clamp(oo, 0.22, 0.78).toFixed(3));
            card.style.setProperty("--or", or.toFixed(2));
          });
        }
        const targetIdx = Math.min(flyQuotes.length - 1, Math.floor(s * flyQuotes.length));
        if (targetIdx !== reviewIdx) applyReviewContent(targetIdx);
      }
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

    if (fanDeck && fanWrap && fanRect && stageExit(fanRect, vh) === "in") {
      const progress = clamp01((vh - fanRect.top) / (vh + fanRect.height * 0.6));
      const f = 0.15 + progress * 0.95;
      fanSway += (fanTargetSway - fanSway) * 0.08;
      if (!fanDrag) {
        fanPhi += fanVel;
        fanVel *= 0.92;
        fanPhi += (0 - fanPhi) * 0.04;
      }
      const sweep = vw < 821 ? 16 : 70;
      const phi = (0.5 - progress) * sweep + fanSway + fanPhi;
      setVar(fanDeck, "--fan-f", f);
      fanDeck.style.setProperty("--phi", phi.toFixed(2) + "deg");
      fanDeck.style.setProperty("--fan-drag", (fanPhi * 0.45).toFixed(2) + "px");
      fanDeck.style.setProperty("--sway", fanSway.toFixed(2));
      fanCards.forEach((card, i) => {
        const idx = Number(card.style.getPropertyValue("--i") || i - 2);
        const angle = idx * 17 * f + phi;
        const facing = Math.cos((angle * Math.PI) / 180);
        const k = clamp01(facing);
        setVar(card, "--k", k);
        setVar(card, "--ax", Math.min(1, Math.abs(idx) / 2));
        card.style.setProperty("--bob", (Math.sin(t / 700 + i) * 6).toFixed(2) + "px");
        card.style.setProperty("--z", String(Math.min(20, Math.round(8 + k * 12))));
        card.style.zIndex = "";
        card.style.visibility = "";
      });
    }

    if (beltRing && beltRect && !prefersReducedMotion) {
      const beltExit = stageExit(beltRect, vh);
      if (beltExit === "in") {
        const dt = beltPrevT ? Math.min(0.05, (t - beltPrevT) / 1000) : 0.016;
        beltPrevT = t;
        if (!beltDrag) {
          beltRot += 9 * dt + (sy - prevScrollY) * 0.07;
          beltRot += beltVel;
          beltVel *= 0.94;
          beltRot = ((beltRot % 360) + 360) % 360;
        }
        beltRot = ((beltRot % 360) + 360) % 360;
        beltTx += (beltTargetTx - beltTx) * 0.08;
        beltTz += (beltTargetTz - beltTz) * 0.08;
        beltRing.style.transform = "rotateY(" + beltRot.toFixed(2) + "deg)";
        const scale = vw < 821 ? 0.78 : 1;
        const faceMin = vw < 821 ? 0.55 : 0.62;
        const states = beltItems.map((item, idx) => {
          const yawDeg = ((beltRot + idx * beltStep) % 360 + 360) % 360;
          const yaw = yawDeg * (Math.PI / 180);
          const facing = Math.cos(yaw);
          const x = Math.sin(yaw) * beltRadius * scale;
          const halfW = 130 * Math.max(0.35, facing) * scale;
          return { facing, x, halfW, mirrored: facing < 0 };
        });
        const visible = new Set<number>();
        if (vw < 821) {
          let best = -1;
          let bestFacing = faceMin;
          states.forEach((state, idx) => {
            if (!state.mirrored && state.facing > bestFacing) {
              bestFacing = state.facing;
              best = idx;
            }
          });
          if (best >= 0) visible.add(best);
        } else {
          const ranked = states
            .map((state, idx) => ({ ...state, idx }))
            .filter((state) => !state.mirrored && state.facing >= faceMin)
            .sort((a, b) => b.facing - a.facing);
          ranked.forEach((state) => {
            const overlaps = [...visible].some((shownIdx) => {
              const other = states[shownIdx];
              return Math.abs(state.x - other.x) < state.halfW + other.halfW + 18;
            });
            if (!overlaps) visible.add(state.idx);
          });
          if (!visible.size) {
            let best = -1;
            let bestFacing = 0.42;
            states.forEach((state, idx) => {
              if (!state.mirrored && state.facing > bestFacing) {
                bestFacing = state.facing;
                best = idx;
              }
            });
            if (best >= 0) visible.add(best);
          }
        }
        beltItems.forEach((item, idx) => {
          const show = visible.has(idx);
          item.style.opacity = show ? "" : "0";
          item.style.visibility = "";
        });
        if (beltStage) {
          beltStage.style.setProperty("--tx", clamp(beltTx, -4, 4).toFixed(2) + "deg");
          beltStage.style.setProperty("--tz", clamp(beltTz, -6, 6).toFixed(2) + "deg");
        }
      }
    }
    prevScrollY = sy;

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
    layoutBelt();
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
      durationSec: 43,
      tag: "Trades Receptionist · 00:43",
      audioUrl: "/audio/voice-demo/emergency-roof-repair.mp3",
      transcript: [
        { speaker: "AI Agent", text: "Hello, you've reached James Neill Roofing Repair. How can I help you?" },
        { speaker: "Caller", text: "We need to have a roof fixed. Got some broken tiles. Is that something you can help with?" },
        { speaker: "AI Agent", text: "Yes, we can help with that. We handle roof repairs and shingle replacement, so broken tiles are right in our wheelhouse. Could you tell me where the property is located?" },
        { speaker: "Caller", text: "Yeah, it's in Jacksonville." },
        { speaker: "AI Agent", text: "Great, Jacksonville is right in our service area. Can you tell me a bit more about the damage, like where on the roof you're seeing the broken tiles?" },
        { speaker: "Caller", text: "Right in the middle. An eagle was flying over and dropped a rock, and it went right through the roof." },
        { speaker: "AI Agent", text: "Oh wow, that's a first. We can definitely take a look at that. Would you like to set up a roof inspection so we can assess the damage?" }
      ]
    },
    {
      id: "dental-aligners",
      title: "Dental Clear Aligners Inquiry",
      duration: "01:25",
      durationSec: 85,
      tag: "Dental Clinic · 01:25",
      audioUrl: "/audio/voice-demo/dental-treatment-enquiry.mp3",
      transcript: [
        { speaker: "AI Agent", text: "Hello, you've reached Downtown Houston Dental. How can I help you?" },
        { speaker: "Caller", text: "Yes, hello there. I'm just phoning because I saw on your website that you're offering Invisalign. Could you tell me a bit about how it works?" },
        { speaker: "AI Agent", text: "Great question. Invisalign uses a series of clear, custom-made trays that gently shift your teeth into place, and you swap to a new set every couple of weeks with check-ins along the way. Most treatment takes around twelve months, and the aligners are removable so there are no food restrictions." },
        { speaker: "Caller", text: "Yeah, that would be good to know. Thank you." },
        { speaker: "AI Agent", text: "Invisalign can help with mild to moderate issues like crooked or crowded teeth, gaps, and bite problems. The best way to confirm is a consultation with Dr. Johnson, who would examine your teeth and create a custom plan." },
        { speaker: "Caller", text: "Possibly. I've just moved into the area, so I'm just getting basic information at the moment." },
        { speaker: "AI Agent", text: "No problem at all, take your time. We're right at 910 Louisiana Street, Suite 190, easy to reach through the downtown tunnel system. Feel free to reach out anytime." }
      ]
    },
    {
      id: "dental-hours",
      title: "Dental Hours & Questions Only",
      duration: "01:22",
      durationSec: 82,
      tag: "FAQ & Routing · 01:22",
      audioUrl: "/audio/voice-demo/dental-hours-and-booking.mp3",
      transcript: [
        { speaker: "Caller", text: "Hello? Is anyone there?" },
        { speaker: "AI Agent", text: "Hello there, and welcome to Louth Dental Care. I'm here and happy to help. What can I do for you today?" },
        { speaker: "Caller", text: "I was just checking to see what your opening hours were." },
        { speaker: "AI Agent", text: "Of course. We're open Monday to Friday from eight in the morning until eight in the evening. On Saturdays from nine until half past four, and on Sundays from nine until half past twelve." },
        { speaker: "Caller", text: "Are you able to book appointments?" },
        { speaker: "AI Agent", text: "I'm not able to book appointments myself, but our team can help you with that. The number is 01507 601 367, or email info@louthdentalcare.co.uk." },
        { speaker: "Caller", text: "Do you do hygienist?" },
        { speaker: "AI Agent", text: "Yes, we do offer hygiene services here at Louth Dental Care. Our hygienists help keep your teeth and gums healthy with professional cleaning and advice." }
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

  function fmtTime(sec: number) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return String(m).padStart(2, "0") + ":" + String(rem).padStart(2, "0");
  }

  function highlightTranscriptTurn(currentTime: number, duration: number) {
    if (!transcriptEl) return;
    const turns = Array.from(transcriptEl.querySelectorAll(".t-turn"));
    if (!turns.length) return;
    const dur = Math.max(1, duration || activeDemo.durationSec || 40);
    const frac = clamp(currentTime / dur, 0, 0.999);
    const activeIdx = currentTime > 0.05 || (audio && !audio.paused)
      ? Math.min(turns.length + -1, Math.floor(frac * turns.length))
      : -1;

    if (activeIdx === lastActiveTurn) return;
    lastActiveTurn = activeIdx;

    turns.forEach((el, idx) => {
      el.classList.toggle("is-active", idx === activeIdx);
    });

    if (activeIdx >= 0 && turns[activeIdx]) {
      const target = turns[activeIdx];
      const pad = 12;
      const cRect = transcriptEl.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      const relTop = tRect.top-cRect.top + transcriptEl.scrollTop;
      const relBottom = relTop + tRect.height;
      const viewTop = transcriptEl.scrollTop;
      const viewBottom = viewTop + transcriptEl.clientHeight;
      let nextTop = viewTop;
      if (activeIdx === 0) {
        nextTop = 0;
      } else if (relTop-pad < viewTop) {
        nextTop = Math.max(0, relTop-pad);
      } else if (relBottom + pad > viewBottom) {
        nextTop = relBottom+pad-transcriptEl.clientHeight;
      }
      const maxTop = Math.max(0, transcriptEl.scrollHeight-transcriptEl.clientHeight);
      nextTop = Math.min(Math.max(0, nextTop), maxTop);
      if (Math.abs(nextTop-viewTop) > 1) {
        if (typeof transcriptEl.scrollTo === "function") {
          transcriptEl.scrollTo({ top: nextTop, behavior: "smooth" });
        } else {
          transcriptEl.scrollTop = nextTop;
        }
      }
    } else if (activeIdx < 0) {
      transcriptEl.scrollTop = 0;
    }
  }

  function loadDemo(demo: (typeof DEMOS)[number], autoPlay: boolean) {
    activeDemo = demo;
    lastActiveTurn = -1;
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
        .map((t, i) => {
          const cls = t.speaker === "AI Agent" ? "t-speaker--ai" : "t-speaker--caller";
          return '<div class="t-turn" data-turn-index="' + i + '"><span class="t-speaker ' + cls + '">' + t.speaker + "</span><p>" + t.text + "</p></div>";
        })
        .join("");
      transcriptEl.scrollTop = 0;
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
      highlightTranscriptTurn(audio.currentTime, Number.isFinite(audio.duration) ? audio.duration : activeDemo.durationSec);
    });
    on(audio, "pause", () => {
      if (playIcon) playIcon.innerHTML = "&#9654;";
      if (playBtn) playBtn.setAttribute("aria-label", "Play audio");
      if (eq) eq.classList.remove("is-playing");
    });
    on(audio, "ended", () => {
      if (playIcon) playIcon.innerHTML = "&#9654;";
      if (playBtn) playBtn.setAttribute("aria-label", "Play audio");
      if (eq) eq.classList.remove("is-playing");
    });
    on(audio, "timeupdate", () => {
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : activeDemo.durationSec;
      if (scrubber) {
        scrubber.max = String(dur);
        scrubber.value = String(audio.currentTime);
      }
      if (timeEl) timeEl.textContent = fmtTime(audio.currentTime) + " / " + fmtTime(dur);
      highlightTranscriptTurn(audio.currentTime, dur);
    });
  }

  on(scrubber, "input", () => {
    if (audio && scrubber) {
      audio.currentTime = Number(scrubber.value);
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : activeDemo.durationSec;
      highlightTranscriptTurn(audio.currentTime, dur);
    }
  });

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
    if (drawer && !drawer.hidden) setDrawer(false);
  });

  return () => {
    destroyed = true;
    cleanups.forEach((fn) => fn());
    revObs?.disconnect();
    if (rafId) cancelAnimationFrame(rafId);
    if (lenis) lenis.destroy();
    document.body.style.overflow = "";
  };
}
