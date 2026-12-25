import Lenis from "lenis";
import { V6_AUDIO } from "@/data/v6-home";

/**
 * Boots landing interactions: Lenis, scroll choreography,
 * voice studio, survey handoff, and the intro video modal.
 * Returns a cleanup function for React Strict Mode remounts.
 */
export function initV6Home(): () => void {
  const cleanups: Array<() => void> = [];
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
  const smoothstep = (v: number) => {
    const x = clamp01(v);
    return x * x * (3 - 2 * x);
  };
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
    drawer.hidden = !open;
    drawer.classList.toggle("is-open", open);
    if (open) {
      lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : burger;
      lenis?.stop();
    } else {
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
  const orbitCards = Array.from(document.querySelectorAll<HTMLElement>(".fly .fly__item"));
  const rCounter = document.getElementById("review-counter");
  const rDotsWrap = document.getElementById("review-dots");
  let reviewIdx = 0;

  function renderReviewDots() {
    if (!rDotsWrap) return;
    rDotsWrap.innerHTML = "";
    flyQuotes.forEach((_, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fly__dot" + (idx === reviewIdx ? " is-active" : "");
      btn.setAttribute("aria-label", "Show testimonial " + (idx + 1));
      on(btn, "click", () => jumpToReview(idx));
      rDotsWrap.appendChild(btn);
    });
  }

  function applyReviewContent(idx: number) {
    if (!flyQuotes[idx]) return;
    reviewIdx = idx;
    if (rCounter) rCounter.textContent = "TESTIMONIALS · 0" + (idx + 1) + " / 0" + flyQuotes.length;
    flyQuotes.forEach((q, i) => {
      q.classList.toggle("is-on", i === idx);
      q.classList.toggle("is-out", i < idx);
    });
    renderReviewDots();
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
  const heroSec = document.getElementById("topo");
  const heroFrame = document.getElementById("hero-frame");
  const manifestoHead = document.querySelector<HTMLElement>("[data-scroll-lit]");
  const aboutLead = document.querySelector<HTMLElement>(".about__lead");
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
  const fanDeck = document.getElementById("fan-deck");
  const fanCards = Array.from(document.querySelectorAll<HTMLElement>(".arc__card"));
  const footRise = document.getElementById("foot-rise");
  const viewSections = Array.from(document.querySelectorAll<HTMLElement>("[data-view]"));
  const countNodes = Array.from(document.querySelectorAll<HTMLElement>("[data-count]"));

  const spot = { x: 50, y: 55, r: 0, tx: 50, ty: 55, tr: 0, active: false };
  if (heroFrame && !prefersReducedMotion && window.matchMedia("(hover: hover)").matches) {
    on(heroFrame, "pointermove", (event) => {
      const e = event as PointerEvent;
      const box = heroFrame.getBoundingClientRect();
      spot.tx = ((e.clientX - box.left) / box.width) * 100;
      spot.ty = ((e.clientY - box.top) / box.height) * 100;
      spot.tr = Math.min(window.innerWidth, window.innerHeight) * 0.19;
      spot.active = true;
    });
    on(heroFrame, "pointerleave", () => {
      spot.tr = 0;
      spot.active = false;
    });
  }
  spot.tr = Math.min(window.innerWidth, window.innerHeight) * 0.15;

  let lastScrollY = -1;
  let vaultTravel = 0;
  let vaultSkew = 0;
  let vaultPrevX = 0;
  let vaultActive = -1;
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
    vaultTravel = Math.max(0, vaultTrack.scrollWidth - window.innerWidth);
    vaultReel.style.height = `${window.innerHeight + vaultTravel * 0.65}px`;
  }

  sizeVaultReel();
  on(window, "resize", sizeVaultReel);
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => sizeVaultReel()).catch(() => {});
  }

  const turb = document.querySelector<HTMLElement>("[data-turb]");
  const turbScene = turb?.querySelector<HTMLElement>(".turb__scene") ?? null;
  const turbRings = turb ? Array.from(turb.querySelectorAll<HTMLElement>(".turb__ring")) : [];
  let turbRot = 0;
  let turbVel = 0;
  let turbDrag = false;
  let turbLastX = 0;
  let turbTx = 0;
  let turbTz = 0;
  let turbTargetTx = 0;
  let turbTargetTz = 0;

  function layoutTurb() {
    if (!turb || !turbScene) return;
    turb.classList.remove("is-3d");
    const measured = turbRings.map((ring) => {
      const units = Array.from(ring.querySelectorAll<HTMLElement>(".turb__c"));
      const widths = units.map((unit) => unit.offsetWidth);
      const gap = Math.max(8, parseFloat(getComputedStyle(ring).fontSize) * 0.18);
      const circ = widths.reduce((sum, width) => sum + width + gap, 0);
      return { units, widths, gap, circ };
    });
    turb.classList.add("is-3d");
    let maxR = 0;
    measured.forEach(({ units, widths, gap, circ }) => {
      if (!units.length || circ <= 0) return;
      const radius = circ / (2 * Math.PI);
      maxR = Math.max(maxR, radius);
      let cursor = 0;
      units.forEach((unit, idx) => {
        const mid = cursor + widths[idx] / 2;
        cursor += widths[idx] + gap;
        unit.style.transform = `translateX(-50%) rotateY(${((mid / circ) * 360).toFixed(2)}deg) translateZ(${radius.toFixed(1)}px)`;
      });
    });
    turbScene.style.setProperty("--r", `${Math.max(280, maxR).toFixed(1)}px`);
  }

  if (turb && !prefersReducedMotion) {
    turbRings.forEach((ring) => {
      ring.querySelectorAll<HTMLElement>(".turb__w").forEach((word) => {
        const text = word.textContent ?? "";
        word.textContent = "";
        for (const ch of text) {
          const span = document.createElement("span");
          span.className = "turb__c";
          span.textContent = ch === " " ? "\u00a0" : ch;
          word.appendChild(span);
        }
      });
    });
    layoutTurb();
    on(window, "resize", layoutTurb);
    on(turb, "pointerdown", (event) => {
      const e = event as PointerEvent;
      turbDrag = true;
      turbLastX = e.clientX;
      turb.classList.add("is-drag");
    });
    on(window, "pointermove", (event) => {
      const e = event as PointerEvent;
      const box = turb.getBoundingClientRect();
      turbTargetTx = ((e.clientY - box.top) / Math.max(1, box.height) - 0.5) * -10;
      turbTargetTz = ((e.clientX - box.left) / Math.max(1, box.width) - 0.5) * 12;
      if (!turbDrag) return;
      const dx = e.clientX - turbLastX;
      turbLastX = e.clientX;
      turbVel = dx * 0.18;
      turbRot += dx * 0.18;
    });
    on(window, "pointerup", () => {
      turbDrag = false;
      turb.classList.remove("is-drag");
    });
  }

  let fanPhi = 0;
  let fanVel = 0;
  let fanDrag = false;
  let fanLastX = 0;
  let fanSway = 0;
  let fanTargetSway = 0;
  if (fanDeck && !prefersReducedMotion) {
    on(fanDeck, "pointerdown", (event) => {
      const e = event as PointerEvent;
      fanDrag = true;
      fanLastX = e.clientX;
      fanDeck.classList.add("is-drag");
    });
    on(window, "pointermove", (event) => {
      const e = event as PointerEvent;
      const box = fanDeck.getBoundingClientRect();
      fanTargetSway = ((e.clientX - box.left) / Math.max(1, box.width) - 0.5) * 11;
      fanCards.forEach((card) => {
        const pic = card.querySelector<HTMLElement>(".arc__pic");
        if (!pic) return;
        const pr = pic.getBoundingClientRect();
        pic.style.setProperty("--px", (((e.clientX - pr.left) / Math.max(1, pr.width) - 0.5) * 2).toFixed(3));
        pic.style.setProperty("--py", (((e.clientY - pr.top) / Math.max(1, pr.height) - 0.5) * 2).toFixed(3));
      });
      if (!fanDrag) return;
      const dx = e.clientX - fanLastX;
      fanLastX = e.clientX;
      fanVel = dx * 0.12;
      fanPhi += dx * 0.12;
    });
    on(window, "pointerup", () => {
      fanDrag = false;
      fanDeck.classList.remove("is-drag");
    });
  }

  function lightWords(root: HTMLElement | null, progress: number, from: number, to: number) {
    if (!root) return;
    const words = Array.from(root.querySelectorAll(".lit-word"));
    if (!words.length) return;
    const lit = Math.round(range(progress, from, to) * words.length);
    words.forEach((w, i) => w.classList.toggle("is-lit", i < lit));
  }

  function syncScrollStages(t = 0) {
    const sy = window.scrollY;
    const vh = window.innerHeight || 900;
    const vw = window.innerWidth || 1440;
    const maxDocScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    updateNavTheme();

    if (gradeEl && sy !== lastScrollY) {
      lastScrollY = sy;
      setVar(gradeEl, "--gs", clamp01(sy / maxDocScroll));
      setVar(gradeEl, "--gy", (-(sy * 0.06 % 300)).toFixed(2));
    }

    if (heroSec) {
      const r = heroSec.getBoundingClientRect();
      if (!(r.bottom < -vh || r.top > vh * 2)) {
        let p = 0;
        if (vw >= 761) {
          p = clamp01(-r.top / Math.max(1, r.height - vh));
        }
        const a = vw >= 761 ? smoothstep(range(p, 0.02, 0.4)) : 0;
        const b = vw >= 761 ? smoothstep(range(p, 0.62, 0.98)) : 0;
        setVar(heroSec, "--p", p);
        setVar(heroSec, "--a", a);
        setVar(heroSec, "--b", b);
        heroSec.setAttribute("data-portal-front", a > 0.72 ? "true" : "false");
        if (!spot.active) {
          spot.tx = 50 + Math.sin(t / 1900) * 16;
          spot.ty = 58 + Math.cos(t / 2600) * 12;
        }
        spot.x += (spot.tx - spot.x) * 0.1;
        spot.y += (spot.ty - spot.y) * 0.1;
        const restR = Math.min(vw, vh) * (spot.active ? 0.19 : 0.15);
        const targetR = (spot.active ? spot.tr : restR) * Math.max(0, 1 - a * 2.5);
        spot.r += (targetR - spot.r) * 0.08;
        const breath = 1 + Math.sin(t / 420) * 0.04;
        setVar(heroSec, "--mx", spot.x.toFixed(2) + "%");
        setVar(heroSec, "--my", spot.y.toFixed(2) + "%");
        setVar(heroSec, "--r", (spot.r * breath).toFixed(1) + "px");
      }
    }

    if (manifestoHead) {
      const r = manifestoHead.getBoundingClientRect();
      lightWords(manifestoHead, (vh - r.top) / (vh + r.height), 0.12, 0.4);
    }
    if (aboutLead) {
      const r = aboutLead.getBoundingClientRect();
      lightWords(aboutLead, (vh - r.top) / (vh + r.height), 0.12, 0.55);
    }

    viewSections.forEach((sec) => {
      const r = sec.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      const progress = clamp01((vh - r.top) / (vh + r.height));
      setVar(sec, "--v", progress);
      const eased = 1 - Math.pow(1 - range(progress, 0.22, 0.46), 3);
      countNodes.forEach((node) => {
        if (!sec.contains(node)) return;
        const target = Number(node.dataset.count || 0);
        const next = target % 1 === 0 ? String(Math.round(target * eased)) : (target * eased).toFixed(1);
        if (node.textContent !== next) node.textContent = next;
      });
      sec.querySelectorAll<HTMLElement>(".ed-stat").forEach((stat, i) => {
        stat.style.setProperty("--stat-p", clamp01((progress - 0.18 - i * 0.06) / 0.28).toFixed(3));
      });
    });

    if (flySection && vw >= 761) {
      const r = flySection.getBoundingClientRect();
      if (!(r.bottom < -vh || r.top > vh * 2)) {
        const s = clamp01(-r.top / Math.max(1, r.height - vh));
        setVar(flySection, "--fly-p", s);
        setVar(flySection, "--m1", range(s, 0.26, 0.36));
        setVar(flySection, "--m2", range(s, 0.4, 0.85));
        const light = s > 0.31;
        flySection.classList.toggle("is-light", light);
        flySection.setAttribute("data-nav-theme", light ? "light" : "dark");
        const n = orbitCards.length;
        const span = 2600 + (n - 1) * 800;
        orbitCards.forEach((card, i) => {
          const p = clamp(1800 + s * span - i * 800, 0, 4700);
          const k = 1200 / (5200 - p);
          const o = clamp01(p / 2200) * clamp01((4700 - p) / 600);
          setVar(card, "--k", k);
          setVar(card, "--o", o);
        });
        const targetIdx = Math.min(flyQuotes.length - 1, Math.floor(s * flyQuotes.length));
        if (targetIdx !== reviewIdx) applyReviewContent(targetIdx);
      }
    }

    if (vaultReel && vaultTrack && vaultTravel > 0) {
      const r = vaultReel.getBoundingClientRect();
      if (!(r.bottom < -vh || r.top > vh * 2)) {
        const reelP = clamp01(-r.top / Math.max(1, r.height - vh));
        const x = -reelP * vaultTravel;
        vaultSkew += ((x - vaultPrevX) * 0.1 - vaultSkew) * 0.14;
        vaultPrevX = x;
        setVar(vaultReel, "--reel-p", reelP);
        setVar(vaultReel, "--rp", reelP);
        setVar(vaultReel, "--reel-x", x.toFixed(1) + "px");
        setVar(vaultReel, "--sk", clamp(vaultSkew, -7, 7).toFixed(3));
        const mid = vw / 2;
        let best = 0;
        let bestDist = Infinity;
        vaultCards.forEach((card, i) => {
          const cr = card.getBoundingClientRect();
          const ix = (cr.left + cr.width / 2 - mid) / (vw * 0.55);
          const ax = Math.min(1, Math.abs(ix));
          setVar(card, "--ix", ix);
          setVar(card, "--ax", ax);
          if (Math.abs(ix) < bestDist) {
            bestDist = Math.abs(ix);
            best = i;
          }
        });
        if (best !== vaultActive) {
          vaultActive = best;
          vaultCards.forEach((card, i) => card.classList.toggle("is-on", i === best));
          const tint = vaultCards[best]?.dataset.bg;
          if (tint) vaultReel.style.setProperty("--tint", tint);
          if (vaultCounter) vaultCounter.textContent = "0" + (best + 1) + " / 0" + VAULT_TITLES.length;
          if (vaultActiveName) vaultActiveName.textContent = VAULT_TITLES[best] || "";
        }
      }
    }

    if (fanDeck) {
      const wrap = fanDeck.closest(".fan-wrap") || fanDeck;
      const r = wrap.getBoundingClientRect();
      if (!(r.bottom < -vh || r.top > vh * 2)) {
        const progress = clamp01((vh - r.top) / (vh + r.height));
        const f = smoothstep(clamp01(progress * 2.4));
        fanSway += (fanTargetSway - fanSway) * 0.08;
        if (!fanDrag) {
          fanPhi += fanVel;
          fanVel *= 0.92;
          fanPhi += (0 - fanPhi) * 0.04;
        }
        const phi = (0.5 - progress) * 70 + fanSway + fanPhi;
        setVar(fanDeck, "--f", f);
        setVar(fanDeck, "--fan-f", f);
        fanDeck.style.setProperty("--phi", phi.toFixed(2) + "deg");
        const mid = (fanCards.length - 1) / 2;
        fanCards.forEach((card, i) => {
          const angle = (i - mid) * 17 * f + phi;
          const k = clamp01(1 - Math.abs(angle) / (17 * 1.7));
          setVar(card, "--k", k);
          card.style.setProperty("--bob", (Math.sin(t / 700 + i) * 7).toFixed(2) + "px");
        });
      }
    }

    if (turb && turbScene && !prefersReducedMotion) {
      if (!turbDrag) {
        turbRot += 9 / 60 + (sy - (lastScrollY < 0 ? sy : lastScrollY)) * 0.07;
        turbRot += turbVel;
        turbVel *= 0.94;
      }
      turbTx += (turbTargetTx - turbTx) * 0.08;
      turbTz += (turbTargetTz - turbTz) * 0.08;
      turbScene.style.setProperty("--tx", turbTx.toFixed(2) + "deg");
      turbScene.style.setProperty("--tz", turbTz.toFixed(2) + "deg");
      turbRings.forEach((ring, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        ring.style.transform = `rotateY(${(turbRot * dir).toFixed(2)}deg)`;
      });
    }

    if (footRise) {
      const r = footRise.getBoundingClientRect();
      const v = clamp01((vh - r.top) / (vh + r.height));
      setVar(footRise, "--v", v);
    }
  }

  if (!lenis) {
    on(window, "scroll", () => syncScrollStages(performance.now()), { passive: true });
  }
  on(window, "resize", () => syncScrollStages(performance.now()));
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
      audioUrl: V6_AUDIO.roofingEmergency,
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
      audioUrl: V6_AUDIO.dentalAligners,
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
      audioUrl: V6_AUDIO.dentalHours,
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


  const vModal = document.getElementById("video-modal");
  const vIframe = document.getElementById("video-modal-iframe") as HTMLIFrameElement | null;
  function openVideo() {
    if (!vModal || !vIframe) return;
    lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    vIframe.src = CAP_EMBED_URL;
    vModal.hidden = false;
    vModal.classList.add("is-open");
    document.body.style.overflow = "hidden";
    lenis?.stop();
  }
  function closeVideo() {
    if (!vModal || !vIframe) return;
    vModal.classList.remove("is-open");
    vModal.hidden = true;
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
    cleanups.forEach((fn) => fn());
    revObs?.disconnect();
    if (rafId) cancelAnimationFrame(rafId);
    if (lenis) lenis.destroy();
    document.body.style.overflow = "";
  };
}
