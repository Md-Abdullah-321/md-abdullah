import Lenis from "lenis";

/**
 * Boots the approved v6 landing interactions: Lenis, scroll choreography,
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

  /* 0. LENIS SMOOTH SCROLL (matches guiferreira.com/en/ inertia) */
  let lenis: Lenis | null = null;
  let rafId = 0;
  let originalScrollTo: typeof window.scrollTo | null = null;
  if (!prefersReducedMotion) {
    try {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t: number) => Math.min(1, 1.001 + Math.pow(2, -10 * t) * -1),
        smoothWheel: true
      });
    } catch {
      lenis = null;
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    on(anchor, "click", (e) => {
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      if (lenis) {
        e.preventDefault();
        lenis.scrollTo(target as HTMLElement, { offset: 0 });
      }
    });
  });

  /* 1. ADAPTIVE HEADER THEME (Dark / Light + Dark Footer bottom probe) */
  const nav = document.getElementById("site-nav");
  const themedSections = Array.from(document.querySelectorAll("[data-nav-theme]"));
  const footerEl = document.querySelector("footer[data-nav-theme]");

  function updateNavTheme() {
    if (!nav || !themedSections.length) return;
    const probeY = 44;
    let activeTheme = themedSections[0].getAttribute("data-nav-theme") || "dark";

    for (const sec of themedSections) {
      const r = sec.getBoundingClientRect();
      if (r.top <= probeY) {
        activeTheme = sec.getAttribute("data-nav-theme") || "dark";
      }
    }

    if (footerEl) {
      const fr = footerEl.getBoundingClientRect();
      const nearBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight + -40;
      if (fr.top <= probeY || (nearBottom && fr.top < window.innerHeight * 0.55)) {
        activeTheme = footerEl.getAttribute("data-nav-theme") || "dark";
      }
    }

    nav.setAttribute("data-theme", activeTheme);
  }

  /* 2. MOBILE NAVIGATION */
  const burger = document.querySelector(".nav__burger");
  const drawer = document.getElementById("mobile-drawer");
  if (burger && drawer) {
    on(burger, "click", () => {
      const open = burger.getAttribute("aria-expanded") === "true";
      burger.setAttribute("aria-expanded", String(!open));
      drawer.hidden = open;
    });
    drawer.querySelectorAll("a").forEach((a) => {
      on(a, "click", () => {
        burger.setAttribute("aria-expanded", "false");
        drawer.hidden = true;
      });
    });
  }

  /* 3. HERO INTERACTIVE LENS */
  const heroStage = document.querySelector(".hero__stage");
  const heroLens = document.getElementById("hero-lens");
  if (heroStage && heroLens) {
    on(heroStage, "pointermove", (event) => {
      const e = event as PointerEvent;
      const r = heroStage.getBoundingClientRect();
      const mx = ((e.clientX + -r.left) / r.width) * 100;
      const my = ((e.clientY + -r.top) / r.height) * 100;
      heroLens.style.setProperty("--mx", mx.toFixed(1) + "%");
      heroLens.style.setProperty("--my", my.toFixed(1) + "%");
    });
  }

  /* 4. SCROLL REVEALS */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealEls.forEach((el) => revObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* 5. TESTIMONIALS "FLY" STAGE (Pinned & Scroll-Scrubbed) */
  const REVIEWS = [
    {
      company: "The Office Manager",
      quote: "MD is an absolute pleasure to work with. He is talented, polite and enthusiastic. His communication is excellent and I look forward to working with him long term. I give him my strongest recommendation.",
      name: "CHRIS CANTELL",
      role: "THE OFFICE MANAGER · UPWORK",
      initials: "CC"
    },
    {
      company: "American Life Insurance",
      quote: "I can't recommend this developer highly enough. From start to finish, he went far beyond what was originally outlined in the project. The level of support, professionalism, and attention to detail was outstanding.",
      name: "SAMANTHA VENEGAS",
      role: "AMERICAN LIFE INSURANCE · UPWORK",
      initials: "SV"
    },
    {
      company: "Storybook Experience",
      quote: "Fantastic experience working with MD. He helped me completely recreate a website inside GHL, and his communication and work ethic were outstanding from start to finish.",
      name: "GREG PITRE",
      role: "STORYBOOK EXPERIENCE · UPWORK",
      initials: "GP"
    },
    {
      company: "Aptoro",
      quote: "Abdullah did an excellent job supporting us with our GoHighLevel (GHL) project. He was highly professional, communicated clearly, and delivered all tasks in a timely and efficient manner.",
      name: "ARDY",
      role: "APTORO · DIRECT CLIENT",
      initials: "AR"
    },
    {
      company: "GoHighLevel Deliverability",
      quote: "Md knows his stuff and delivered exactly what I needed. I would definitely rehire him again.",
      name: "UPWORK CLIENT",
      role: "MAILGUN SETUP FOR GOHIGHLEVEL · UPWORK",
      initials: "UC"
    }
  ];

  let reviewIdx = 0;
  const flySection = document.getElementById("reviews");
  const orbitCards = Array.from(document.querySelectorAll<HTMLElement>(".fly .orbit-card"));
  const ORBIT_VECTORS = [
    { ax: -36, ay: -28, rot: -7, phase: 0.0 },
    { ax: -33, ay: 27, rot: 6, phase: 0.25 },
    { ax: 36, ay: -26, rot: 8, phase: 0.5 },
    { ax: 34, ay: 28, rot: -6, phase: 0.75 }
  ];

  const rStage = document.getElementById("review-stage");
  const rCounter = document.getElementById("review-counter");
  const rFill = document.getElementById("review-bar-fill");
  const rCompany = document.getElementById("review-company");
  const rQuote = document.getElementById("review-quote");
  const rName = document.getElementById("review-name");
  const rRole = document.getElementById("review-role");
  const rInitials = document.getElementById("review-initials");
  const rDotsWrap = document.getElementById("review-dots");

  function renderReviewDots() {
    if (!rDotsWrap) return;
    rDotsWrap.innerHTML = "";
    REVIEWS.forEach((_, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fly__dot" + (idx === reviewIdx ? " is-active" : "");
      btn.setAttribute("aria-label", "Show testimonial " + (idx + 1));
      on(btn, "click", () => jumpToReview(idx));
      rDotsWrap.appendChild(btn);
    });
  }

  function applyReviewContent(idx: number, updateBar: boolean) {
    const item = REVIEWS[idx];
    if (!item) return;
    reviewIdx = idx;
    if (rCounter) rCounter.textContent = "TESTIMONIALS \u00b7 0" + (idx + 1) + " / 0" + REVIEWS.length;
    if (updateBar && rFill) rFill.style.width = ((idx + 1) / REVIEWS.length) * 100 + "%";
    if (rCompany) rCompany.textContent = item.company;
    if (rQuote) rQuote.textContent = "\u201c" + item.quote + "\u201d";
    if (rName) rName.textContent = item.name;
    if (rRole) rRole.textContent = item.role;
    if (rInitials) rInitials.textContent = item.initials;
    renderReviewDots();
  }

  function jumpToReview(nextIdx: number) {
    const targetIdx = (nextIdx + REVIEWS.length) % REVIEWS.length;
    if (flySection && window.innerWidth >= 960 && !prefersReducedMotion) {
      const secTop = flySection.getBoundingClientRect().top + window.scrollY;
      const travel = Math.max(1, flySection.offsetHeight + -window.innerHeight);
      const frac = (targetIdx + 0.35) / REVIEWS.length;
      const destY = Math.round(secTop + travel * frac);
      applyReviewContent(targetIdx, false);
      if (lenis) {
        lenis.scrollTo(destY);
      } else {
        window.scrollTo({ top: destY, behavior: "smooth" });
      }
    } else {
      if (rStage) rStage.classList.add("is-switching");
      setTimeout(() => {
        applyReviewContent(targetIdx, true);
        if (rStage) rStage.classList.remove("is-switching");
      }, 150);
    }
  }

  on(document.getElementById("review-prev"), "click", () => jumpToReview(reviewIdx + -1));
  on(document.getElementById("review-next"), "click", () => jumpToReview(reviewIdx + 1));
  renderReviewDots();

  /* 6. UNIFIED SCROLL CHOREOGRAPHY ENGINE (Blueprint Grade, Hero+Portal, Manifesto, Fly, Vault Reel, Photo Fan) */
  const gradeEl = document.getElementById("blueprint-grade");
  const heroSec = document.getElementById("topo");
  const manifestoHead = document.querySelector("[data-scroll-lit]");
  const manifestoWords = manifestoHead ? Array.from(manifestoHead.querySelectorAll(".lit-word")) : [];
  const vaultReel = document.getElementById("vault-reel");
  const vaultTrack = document.getElementById("vault-track");
  const vaultCounter = document.getElementById("vault-counter");
  const vaultBarFill = document.getElementById("vault-bar-fill");
  const vaultActiveName = document.getElementById("vault-active-name");
  const VAULT_TITLES = [
    "ELE Logistics Funnel",
    "Instant Lead Tap Engine",
    "Virtual Sales Dream Portal",
    "TeemAI GHL Rebuild",
    "StealthSeminar Live API",
    "Executive Smash Repairs",
    "American Life Insurance"
  ];
  const fanWrap = document.querySelector(".fan-wrap");
  const fanDeck = document.getElementById("fan-deck");

  function syncScrollStages() {
    const sy = window.scrollY;
    const vh = window.innerHeight || 900;
    const vw = window.innerWidth || 1440;
    const maxDocScroll = Math.max(1, document.documentElement.scrollHeight + -vh);

    updateNavTheme();

    // A. Fixed Blueprint Grid drift & tilt
    if (gradeEl) {
      const gs = clamp(sy / maxDocScroll, 0, 1);
      const gy = ((sy % 240) / 240) * -28;
      gradeEl.style.setProperty("--gs", gs.toFixed(4));
      gradeEl.style.setProperty("--gy", gy.toFixed(2));
    }

    // B. Pinned Hero + Scroll-Driven Orbital Portal
    if (heroSec) {
      const r = heroSec.getBoundingClientRect();
      let p = 0;
      if (vw >= 960) {
        const travel = Math.max(1, r.height + -vh);
        p = clamp(-r.top / travel, 0, 1);
      } else {
        p = clamp((vh * 0.8 + -r.top) / Math.max(1, r.height), 0, 1);
      }
      const a = clamp(p / 0.42, 0, 1);
      const b = clamp((p + -0.16) / 0.52, 0, 1);
      heroSec.style.setProperty("--p", p.toFixed(4));
      heroSec.style.setProperty("--a", a.toFixed(4));
      heroSec.style.setProperty("--b", b.toFixed(4));
      heroSec.setAttribute("data-portal-front", a > 0.72 ? "true" : "false");
    }

    // C. Manifesto scroll-lit words
    if (manifestoHead && manifestoWords.length) {
      const r = manifestoHead.getBoundingClientRect();
      const progress = clamp((vh * 0.85 + -r.top) / (vh * 0.55), 0, 1);
      const litCount = Math.ceil(progress * manifestoWords.length);
      manifestoWords.forEach((w, i) => w.classList.toggle("is-lit", i < Math.max(2, litCount)));
    }

    // D. Pinned Testimonials Fly Stage
    if (flySection && vw >= 960) {
      const r = flySection.getBoundingClientRect();
      const travel = Math.max(1, r.height + -vh);
      const flyP = clamp(-r.top / travel, 0, 1);
      flySection.style.setProperty("--fly-p", flyP.toFixed(4));

      if (rFill) {
        rFill.style.width = (20 + flyP * 80).toFixed(1) + "%";
      }

      const targetIdx = Math.min(REVIEWS.length + -1, Math.floor(flyP * REVIEWS.length));
      if (targetIdx !== reviewIdx) {
        applyReviewContent(targetIdx, false);
      }

      orbitCards.forEach((card, i) => {
        const cfg = ORBIT_VECTORS[i] || ORBIT_VECTORS[0];
        const wave = Math.sin((flyP * Math.PI * 2) + cfg.phase * Math.PI * 2);
        const radial = 0.68 + 0.36 * ((flyP + cfg.phase) % 1);
        const ox = cfg.ax * radial;
        const oy = cfg.ay * radial + wave * 4;
        const ok = 0.72 + 0.42 * radial;
        const oo = 0.24 + 0.46 * (1 + -Math.abs(radial + -0.88));
        const or = cfg.rot + wave * 5;
        card.style.setProperty("--ox", ox.toFixed(2));
        card.style.setProperty("--oy", oy.toFixed(2));
        card.style.setProperty("--ok", ok.toFixed(3));
        card.style.setProperty("--oo", clamp(oo, 0.18, 0.78).toFixed(3));
        card.style.setProperty("--or", or.toFixed(2));
      });
    }

    // E. Pinned Horizontal Projects Vault Reel
    if (vaultReel && vaultTrack && vw >= 960) {
      const r = vaultReel.getBoundingClientRect();
      const travel = Math.max(1, r.height + -vh);
      const reelP = clamp(-r.top / travel, 0, 1);
      const maxX = Math.max(0, vaultTrack.scrollWidth + -vw + 80);
      const tx = -reelP * maxX;

      vaultReel.style.setProperty("--reel-p", reelP.toFixed(4));
      vaultTrack.style.setProperty("--reel-x", tx.toFixed(1) + "px");

      const activeIdx = Math.min(VAULT_TITLES.length + -1, Math.floor(reelP * VAULT_TITLES.length));
      if (vaultCounter) vaultCounter.textContent = "0" + (activeIdx + 1) + " / 0" + VAULT_TITLES.length;
      const basePct = 100 / VAULT_TITLES.length;
      if (vaultBarFill) vaultBarFill.style.width = (basePct + reelP * (100 + -basePct)).toFixed(1) + "%";
      if (vaultActiveName) vaultActiveName.textContent = VAULT_TITLES[activeIdx];
    }

    // F. Curved 3D Photo Fan (transform-origin: 50% 240%)
    if (fanWrap && fanDeck) {
      const r = fanWrap.getBoundingClientRect();
      const progress = clamp((vh + -r.top) / (vh + r.height * 0.6), 0, 1);
      const fanF = 0.15 + progress * 0.95;
      fanDeck.style.setProperty("--fan-f", fanF.toFixed(3));
    }
  }

  on(window, "scroll", syncScrollStages, { passive: true });
  on(window, "resize", syncScrollStages);
  syncScrollStages();

  if (lenis) {
    let fromLenis = false;
    originalScrollTo = window.scrollTo.bind(window);
    const origScrollTo = originalScrollTo;
    window.scrollTo = ((a: number | ScrollToOptions, b?: number) => {
      if (fromLenis) {
        if (typeof a === "number") origScrollTo(a, b ?? 0);
        else origScrollTo(a);
        return;
      }
      const targetY = typeof a === "object" && a !== null
        ? (typeof a.top === "number" ? a.top : window.scrollY)
        : (typeof b === "number" ? b : window.scrollY);
      fromLenis = true;
      if (typeof a === "number") origScrollTo(a, b ?? 0);
      else origScrollTo(a);
      lenis?.scrollTo(targetY, { immediate: true, force: true });
      fromLenis = false;
      syncScrollStages();
    }) as typeof window.scrollTo;

    function raf(time: number) {
      fromLenis = true;
      lenis?.raf(time);
      fromLenis = false;
      syncScrollStages();
      rafId = requestAnimationFrame(raf);
    }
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

  /* 8. TRUE 3D ROTATING CYLINDER BELT */
  const beltRing = document.getElementById("belt-3d-ring");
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
      { top: "APTORO", sub: "Direct Partner" }
    ];
    const radius = 430;
    const stepAngle = 360 / BELT_ITEMS.length;
    BELT_ITEMS.forEach((item, idx) => {
      const div = document.createElement("div");
      div.className = "belt-item";
      div.style.transform = "rotateY(" + idx * stepAngle + "deg) translateZ(" + radius + "px)";
      div.innerHTML = '<span class="belt-item__top">' + item.top + '</span><span class="belt-item__sub">' + item.sub + "</span>";
      beltRing.appendChild(div);
    });
  }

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
  document.querySelectorAll("[data-open-video]").forEach((btn) => {
    on(btn, "click", () => {
      if (!vModal || !vIframe) return;
      vIframe.src = CAP_EMBED_URL;
      vModal.hidden = false;
      document.body.style.overflow = "hidden";
    });
  });
  function closeVideo() {
    if (!vModal || !vIframe) return;
    vModal.hidden = true;
    vIframe.src = "";
    document.body.style.overflow = "";
  }
  document.querySelectorAll("[data-close-video]").forEach((el) => on(el, "click", closeVideo));
  on(window, "keydown", (event) => {
    const e = event as KeyboardEvent;
    if (e.key === "Escape" && vModal && !vModal.hidden) closeVideo();
  });

  return () => {
    cleanups.forEach((fn) => fn());
    if (rafId) cancelAnimationFrame(rafId);
    if (lenis) lenis.destroy();
    if (originalScrollTo) window.scrollTo = originalScrollTo;
    document.body.style.overflow = "";
  };
}
