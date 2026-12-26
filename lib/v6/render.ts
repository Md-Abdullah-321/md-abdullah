import type {
  V6ContactStep,
  V6FloatingImage,
  V6HeroToolIcon,
  V6HomeContent,
  V6LitWord,
  V6TestimonialQuote,
} from "./content";

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(value: unknown): string {
  return escapeHtml(value);
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function renderWordmark(name: string): string {
  const trimmed = name.trim();
  const space = trimmed.indexOf(" ");
  if (space === -1) return escapeHtml(trimmed);
  return `${escapeHtml(trimmed.slice(0, space))} <em>${escapeHtml(trimmed.slice(space + 1))}</em>`;
}

function renderLitWords(words: V6LitWord[]): string {
  return words
    .map(
      (word) =>
        `<span class="lit-word${word.accent ? " lit-word--accent" : ""}">${escapeHtml(word.text)}</span>`,
    )
    .join("\n");
}

function renderLead(text: string): string {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => `<span class="lit-word">${escapeHtml(word)}</span>`)
    .join(" ");
}

function renderHeadingLines(
  heading: string,
  firstClass: string,
  nextClass: string,
): string {
  const lines = heading
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return `<span class="${firstClass}"></span>`;
  return lines
    .map(
      (line, index) =>
        `<span class="${index === 0 ? firstClass : nextClass}">${escapeHtml(line)}</span>`,
    )
    .join("\n");
}

function initialsFromName(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function renderHeroToolIcon(icon: V6HeroToolIcon): string {
  if (icon === "gohighlevel") {
    return `<svg viewBox="0 0 22 22" width="18" height="18" aria-hidden="true" fill="currentColor">
                  <path d="M3 14.5L7.5 8l3.5 5 4.5-7L19 14.5h-2.6l-1.5-2.9-2.7 4.4-2.8-4.1-2.2 2.6H3z"/>
                  <rect x="3" y="16.5" width="16" height="2" rx="1"/>
                </svg>`;
  }
  if (icon === "elevenlabs") {
    return `<svg viewBox="0 0 18 20" width="15" height="17" aria-hidden="true" fill="currentColor">
                  <rect x="3" y="3" width="3.8" height="14" rx="0.8"/>
                  <rect x="11.2" y="3" width="3.8" height="14" rx="0.8"/>
                </svg>`;
  }
  if (icon === "n8n") {
    return `<svg viewBox="0 0 24 18" width="20" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="4.5" cy="9" r="2.5" fill="currentColor"/>
                  <circle cx="12" cy="4.5" r="2.5" fill="currentColor"/>
                  <circle cx="19.5" cy="9" r="2.5" fill="currentColor"/>
                  <circle cx="12" cy="13.5" r="2.5" fill="currentColor"/>
                  <path d="M6.8 7.8L9.8 5.8M14.2 5.8L17.2 7.8M6.8 10.2L9.8 12.2M14.2 12.2L17.2 10.2"/>
                </svg>`;
  }
  if (icon === "twilio") {
    return `<svg viewBox="0 0 22 22" width="18" height="18" aria-hidden="true" fill="none">
                  <circle cx="11" cy="11" r="8.5" stroke="currentColor" stroke-width="2.1"/>
                  <circle cx="8.3" cy="8.3" r="1.7" fill="currentColor"/>
                  <circle cx="13.7" cy="8.3" r="1.7" fill="currentColor"/>
                  <circle cx="8.3" cy="13.7" r="1.7" fill="currentColor"/>
                  <circle cx="13.7" cy="13.7" r="1.7" fill="currentColor"/>
                </svg>`;
  }
  return "";
}

const LAUREL_LEFT_SVG = `<svg class="laurel-svg laurel-svg--l" viewBox="0 0 28 74" width="24" height="64" aria-hidden="true" fill="currentColor">
                  <path d="M22 69c-7-7-12-18-13-31C8 24 12 12 19 4l2 1.5C15 13 11.5 24 12.2 37.5 13 49.5 17.5 59.5 24 66.5L22 69z" opacity="0.72"/>
                  <ellipse cx="14" cy="12" rx="4.5" ry="2.1" transform="rotate(-48 14 12)"/>
                  <ellipse cx="10" cy="21" rx="5" ry="2.2" transform="rotate(-35 10 21)"/>
                  <ellipse cx="8" cy="31" rx="5.2" ry="2.3" transform="rotate(-20 8 31)"/>
                  <ellipse cx="8.5" cy="41" rx="5.2" ry="2.3" transform="rotate(-6 8.5 41)"/>
                  <ellipse cx="11" cy="51" rx="5" ry="2.2" transform="rotate(12 11 51)"/>
                  <ellipse cx="15.5" cy="60" rx="4.6" ry="2.1" transform="rotate(28 15.5 60)"/>
                </svg>`;

const LAUREL_RIGHT_SVG = `<svg class="laurel-svg laurel-svg--r" viewBox="0 0 28 74" width="24" height="64" aria-hidden="true" fill="currentColor">
                  <path d="M6 69c7-7 12-18 13-31 1-14-3-26-10-34L7 5.5C13 13 16.5 24 15.8 37.5 15 49.5 10.5 59.5 4 66.5L6 69z" opacity="0.72"/>
                  <ellipse cx="14" cy="12" rx="4.5" ry="2.1" transform="rotate(48 14 12)"/>
                  <ellipse cx="18" cy="21" rx="5" ry="2.2" transform="rotate(35 18 21)"/>
                  <ellipse cx="20" cy="31" rx="5.2" ry="2.3" transform="rotate(20 20 31)"/>
                  <ellipse cx="19.5" cy="41" rx="5.2" ry="2.3" transform="rotate(6 19.5 41)"/>
                  <ellipse cx="17" cy="51" rx="5" ry="2.2" transform="rotate(-12 17 51)"/>
                  <ellipse cx="12.5" cy="60" rx="4.6" ry="2.1" transform="rotate(-28 12.5 60)"/>
                </svg>`;

const LAUREL_STAR_SVG =
  '<svg class="laurel-star" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="currentColor"><path d="M8 1l2.1 4.4 4.9.7-3.5 3.4.8 4.8L8 12l-4.3 2.3.8-4.8L1 6.1l4.9-.7L8 1z"/></svg>';

const BLUEPRINT_GRADE = `<svg class="grade" id="blueprint-grade" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g class="grade__fixed">
      <line class="grade__l" style="--i:0" pathLength="1" x1="180" y1="0" x2="180" y2="900"/>
      <line class="grade__l" style="--i:1" pathLength="1" x1="480" y1="0" x2="480" y2="900"/>
      <line class="grade__l" style="--i:2" pathLength="1" x1="720" y1="0" x2="720" y2="900"/>
      <line class="grade__l" style="--i:3" pathLength="1" x1="960" y1="0" x2="960" y2="900"/>
      <line class="grade__l" style="--i:4" pathLength="1" x1="1260" y1="0" x2="1260" y2="900"/>
    </g>
    <g class="grade__drift">
      <line class="grade__l" style="--i:5" pathLength="1" x1="0" y1="225" x2="1440" y2="225"/>
      <line class="grade__l" style="--i:6" pathLength="1" x1="0" y1="450" x2="1440" y2="450"/>
      <line class="grade__l" style="--i:7" pathLength="1" x1="0" y1="675" x2="1440" y2="675"/>
      <line class="grade__l" style="--i:8" pathLength="1" x1="0" y1="900" x2="1440" y2="900"/>
    </g>
    <g class="grade__tilt">
      <path class="grade__m" d="M174 225 H186 M180 219 V231"/>
      <path class="grade__m" d="M474 225 H486 M480 219 V231"/>
      <path class="grade__m" d="M954 225 H966 M960 219 V231"/>
      <path class="grade__m" d="M1254 225 H1266 M1260 219 V231"/>
      <path class="grade__m" d="M174 450 H186 M180 444 V456"/>
      <path class="grade__m" d="M714 450 H726 M720 444 V456"/>
      <path class="grade__m" d="M1254 450 H1266 M1260 444 V456"/>
      <path class="grade__m" d="M474 675 H486 M480 669 V681"/>
      <path class="grade__m" d="M954 675 H966 M960 669 V681"/>
      <circle class="grade__circle" cx="390" cy="450" r="118"/>
      <circle class="grade__circle" cx="1050" cy="450" r="86"/>
    </g>
    <g class="grade__grow">
      <circle cx="390" cy="450" r="168"/>
    </g>
    <circle class="grade__arc" cx="870" cy="450" r="210" pathLength="1"/>
  </svg>`;

const FLY_POSITIONS = [
  { ax: "-0.85", ay: "-0.62", s: "2" },
  { ax: "0.9", ay: "-0.58", s: "-3" },
  { ax: "-0.92", ay: "0.08", s: "5" },
  { ax: "0.94", ay: "0.12", s: "-2" },
  { ax: "-0.82", ay: "0.78", s: "4" },
  { ax: "0.84", ay: "0.74", s: "-4" },
  { ax: "-0.98", ay: "-0.9", s: "6" },
  { ax: "0.98", ay: "0.92", s: "-1" },
];

const VAULT_BACKGROUNDS = [
  "#0d241c",
  "#10261d",
  "#0c2219",
  "#12281f",
  "#0e251c",
  "#13291f",
  "#0b2118",
];

function renderNav(content: V6HomeContent): string {
  const { nav } = content;
  const topLinks = nav.links
    .map(
      (link) =>
        `<a href="${escapeAttr(link.href)}">${escapeHtml(link.label)}</a>`,
    )
    .join("\n      ");
  const desktopLinks = nav.links
    .map(
      (link) =>
        `<a href="${escapeAttr(link.href)}">${escapeHtml(link.label)}</a>`,
    )
    .join("\n        ");
  const firstFour = nav.links.slice(0, 4);
  const drawerLinks = firstFour
    .map(
      (link, index) =>
        `<a class="mobile-drawer__link" href="${escapeAttr(link.href)}" style="--i:${index + 1}"><span>${pad2(index + 1)}</span><strong>${escapeHtml(link.label)}</strong></a>`,
    )
    .join("\n          ");
  const drawerSocial = nav.socialLinks
    .map(
      (link) =>
        `<a href="${escapeAttr(link.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)}</a>`,
    )
    .join("\n          ");

  return `<header class="nav" id="site-nav" data-theme="dark">
    <div class="nav__inner">
      <a class="nav__brand" href="#topo" aria-label="${escapeAttr(nav.brandName)} home">
        <img class="nav__mark" src="${escapeAttr(nav.brandMarkUrl)}" alt="" width="30" height="30">
        <span class="nav__wordmark">${renderWordmark(nav.brandName)}</span>
      </a>

      <nav class="nav__links" aria-label="Primary">
        ${desktopLinks}
      </nav>

      <div class="nav__right">
        <a class="nav__handle" href="${escapeAttr(nav.handleHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(nav.handleLabel)}</a>
        <a class="btn-solid btn-solid--sm" href="${escapeAttr(nav.desktopCtaHref)}">${escapeHtml(nav.desktopCtaLabel)}</a>
        <button class="nav__burger" type="button" aria-expanded="false" aria-controls="mobile-drawer" aria-label="Open menu">
          <span></span><span></span>
        </button>
      </div>
    </div>

    <nav class="mobile-drawer" id="mobile-drawer" hidden aria-hidden="true" aria-label="Mobile navigation">
      ${topLinks}
      <a class="btn-solid" href="${escapeAttr(nav.mobileSecondaryCtaHref)}">${escapeHtml(nav.mobileSecondaryCtaLabel)}</a>

      <div class="mobile-drawer__menu">
        <p class="mobile-drawer__label" style="--i:0">MENU</p>
        <div class="mobile-drawer__nav">
          ${drawerLinks}
          <a class="mobile-drawer__link" href="${escapeAttr(nav.mobileDrawerHref)}" style="--i:5"><span>05</span><strong>${escapeHtml(nav.mobileDrawerLabel)}</strong></a>
        </div>
        <span class="mobile-drawer__divider" style="--i:6" aria-hidden="true"></span>
        <div class="mobile-drawer__social" style="--i:7">
          ${drawerSocial}
        </div>
        <a class="mobile-drawer__cta" style="--i:8" href="${escapeAttr(nav.mobilePrimaryCtaHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(nav.mobilePrimaryCtaLabel)}</a>
        <a class="mobile-drawer__cta-outline" style="--i:9" href="${escapeAttr(nav.mobileSecondaryCtaHref)}">${escapeHtml(nav.mobileSecondaryCtaLabel)}</a>
      </div>
    </nav>
  </header>`;
}

function renderHero(content: V6HomeContent): string {
  const { hero } = content;
  const serifSpans = Array.from(
    { length: 6 },
    () => `<span>${escapeHtml(hero.marqueeSerifText)}</span>`,
  ).join("");
  const statItems: string[] = [];
  for (let cycle = 0; cycle < 3; cycle += 1) {
    for (const stat of hero.marqueeStats) {
      statItems.push(`<span>${escapeHtml(stat)}</span>`);
    }
  }
  const tools = hero.tools
    .map((tool) => {
      const wordClass = tool.icon === "word" ? " hero-mark--word" : "";
      return `<span class="hero-mark${wordClass}" aria-label="${escapeAttr(tool.ariaLabel)}">
                  ${renderHeroToolIcon(tool.icon)}
                  <span>${escapeHtml(tool.name)}</span>
                </span>`;
    })
    .join("\n                ");
  const laurels = hero.laurels
    .map(
      (laurel) => `<div class="laurel-badge">
                ${LAUREL_LEFT_SVG}
                <div class="laurel-core">
                  ${LAUREL_STAR_SVG}
                  <strong>${escapeHtml(laurel.titleLine1)}<br>${escapeHtml(laurel.titleLine2)}</strong>
                  <span class="laurel-sub">${escapeHtml(laurel.sub)}</span>
                </div>
                ${LAUREL_RIGHT_SVG}
              </div>`,
    )
    .join("\n              ");
  const ruleRest = hero.ruleRest
    ? ` <span class="hero__rule-rest">&middot; ${escapeHtml(hero.ruleRest)}</span>`
    : "";
  const trust = hero.trustPill
    ? `<div class="hero__trust">
                <span class="hero__trust-pill">${escapeHtml(hero.trustPill)}</span>
              </div>`
    : "";

  return `<section class="hero" id="topo" data-hero data-nav-theme="dark" style="--p: 0; --a: 0; --b: 0; --mx: 50%; --my: 55%; --r: 0px;">
      <div class="hero__stick">
        <div class="hero__dark" aria-hidden="true"></div>
        <div class="hero__stage">
          <div class="hero__rows" aria-hidden="true">
            <p class="row row--serif">
              ${serifSpans}
            </p>
            <p class="row row--sans">
              ${statItems.join("")}
            </p>
          </div>
          <div class="hero__frame">
            <div class="hero__layer hero__layer--base">
              <img class="pic" src="${escapeAttr(hero.portraitUrl)}" alt="${escapeAttr(hero.portraitAlt)}" width="900" height="1125">
            </div>
            <div class="hero__layer hero__layer--alt" aria-hidden="true">
              <img class="pic" src="${escapeAttr(hero.portraitUrl)}" alt="" width="900" height="1125">
            </div>
          </div>
          <div class="hero__sign" aria-hidden="true">
            <svg viewBox="0 0 420 140" width="420" height="140" fill="none">
              <text x="210" y="92" text-anchor="middle" fill="#3ddc84" font-family="Fraunces, Georgia, serif" font-style="italic" font-weight="500" font-size="78">${escapeHtml(hero.signatureText)}</text>
            </svg>
          </div>
        </div>
        <div class="hero__hud">
          <div class="wrap hero__content">
            <div class="hero__left">
              <p class="hero__kicker" style="--i:0">${escapeHtml(hero.kicker)}</p>
              <h1 class="hero__title" style="--i:1">
                <span class="hero__sans">${escapeHtml(hero.headlineSansLine1)}</span>
                <span class="hero__sans">${escapeHtml(hero.headlineSansLine2)}</span>
                <span class="hero__serif">${escapeHtml(hero.headlineSerif)}</span>
              </h1>

              <div class="hero__rule-row" style="--i:2">
                <span class="accent-rule"></span>
                <span class="micro-label">${escapeHtml(hero.ruleLabel)}<br class="hero__rule-br">${ruleRest}</span>
              </div>

              ${trust}

              <div class="hero__logos" style="--i:3" aria-label="${escapeAttr(hero.platformsAriaLabel)}">
                ${tools}
              </div>
            </div>

            <div class="hero__badges" style="--i:4">
              ${laurels}
              <div class="cert-badge">
                <img class="cert-mark" src="${escapeAttr(hero.certMarkUrl)}" alt="" width="28" height="28">
                <div>
                  <strong>${escapeHtml(hero.certBadgeTitle)}</strong>
                  <span>${escapeHtml(hero.certBadgeSub)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>`;
}

function renderManifesto(content: V6HomeContent): string {
  const { manifesto } = content;
  const subLine2 = manifesto.subcopyLine2
    ? `<br>\n          ${escapeHtml(manifesto.subcopyLine2)}`
    : "";
  return `<section class="manifesto" id="manifesto" data-nav-theme="dark">
      <div class="wrap manifesto__inner">
        <p class="micro-label micro-label--muted">${escapeHtml(manifesto.eyebrow)}</p>
        <h2 class="manifesto__headline" data-scroll-lit>
          ${renderLitWords(manifesto.headlineLine1)}
          <br>
          ${renderLitWords(manifesto.headlineLine2)}
        </h2>
        <p class="manifesto__sub">
          ${escapeHtml(manifesto.subcopyLine1)}${subLine2}
        </p>
        <div class="manifesto__actions">
          <a class="btn-solid" href="${escapeAttr(manifesto.primaryCtaHref)}">${escapeHtml(manifesto.primaryCtaLabel)}</a>
          <a class="btn-outline btn-outline--dark" href="${escapeAttr(manifesto.secondaryCtaHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(manifesto.secondaryCtaLabel)}</a>
        </div>
      </div>
    </section>`;
}

function renderAbout(content: V6HomeContent): string {
  const { about } = content;
  const stats = about.stats
    .map((stat) => {
      const accent = stat.suffix
        ? `<span class="ed-stat__accent">${escapeHtml(stat.suffix)}</span>`
        : "";
      return `<div class="ed-stat">
              <span class="ed-stat__top">${escapeHtml(stat.top)}</span>
              <strong class="ed-stat__num"><span data-count="${escapeAttr(stat.value)}">${escapeHtml(stat.value)}</span>${accent}</strong>
              <span class="ed-stat__label">${escapeHtml(stat.label)}</span>
            </div>`;
    })
    .join("\n            ");
  return `<section class="about" id="about" data-nav-theme="light" data-view>
      <div class="wrap about__grid">
        <div class="about__photo-col reveal">
          <div class="about__photo-frame">
            <img src="${escapeAttr(about.photoUrl)}" alt="${escapeAttr(about.photoAlt)}" width="1000" height="1250">
          </div>
        </div>

        <div class="about__copy-col reveal">
          <div class="eyebrow-row">
            <span class="accent-rule accent-rule--dark"></span>
            <span class="micro-label micro-label--ink">${escapeHtml(about.eyebrow)}</span>
          </div>

          <h2 class="about__lead-serif about__lead" data-scroll-lit>
            ${renderLead(about.leadBefore)} <em>${renderLead(about.leadItalic)}</em> ${renderLead(about.leadAfter)}
          </h2>

          <p class="about__bold">
            ${escapeHtml(about.boldParagraph)}
          </p>

          <p class="about__body">
            ${escapeHtml(about.bodyParagraph)}
          </p>

          <div class="about__video-row">
            <button class="btn-play-link btn-play-link--light" type="button" data-open-video>
              <span class="btn-play-dot" aria-hidden="true">&#9654;</span>
              <span>${escapeHtml(about.videoButtonLabel)}</span>
            </button>
          </div>

          <div class="editorial-stats">
            ${stats}
          </div>
        </div>
      </div>
    </section>`;
}

function renderFlyImage(image: V6FloatingImage, index: number): string {
  const position = FLY_POSITIONS[index % FLY_POSITIONS.length];
  return `<figure class="fly__item is-wide" style="--ax:${position.ax};--ay:${position.ay};--s:${position.s};--r:16/10">
          <figcaption>${escapeHtml(image.caption)}</figcaption>
          <div class="fly__pic"><img src="${escapeAttr(image.url)}" alt="${escapeAttr(image.alt)}" width="800" height="450"></div>
        </figure>`;
}

function renderFlyQuote(quote: V6TestimonialQuote, index: number): string {
  const initials = quote.initials.trim() || initialsFromName(quote.author);
  return `<figure class="fly__q${index === 0 ? " is-on" : ""}">
            <span class="fly__logo-text">${escapeHtml(quote.role)}</span>
            <blockquote>
              <p>&quot;${escapeHtml(quote.quote)}&quot;</p>
            </blockquote>
            <figcaption>
              <strong>${escapeHtml(quote.author)}</strong>
              <span>${escapeHtml(quote.meta)}</span>
              <span class="fly__avatar" aria-hidden="true">${escapeHtml(initials)}</span>
            </figcaption>
          </figure>`;
}

function renderTestimonials(content: V6HomeContent): string {
  const { testimonials } = content;
  const images = testimonials.floatingImages
    .map((image, index) => renderFlyImage(image, index))
    .join("\n        ");
  const quotes = testimonials.items
    .map((quote, index) => renderFlyQuote(quote, index))
    .join("\n          ");
  const total = pad2(testimonials.items.length);
  return `<section class="fly" id="reviews" data-fly data-nav="dark" data-nav-theme="dark" style="--p: 0; --m1: 0; --m2: 0;" aria-label="Client testimonials">
      <div class="fly__stick">
        <div class="fly__grid" aria-hidden="true"></div>
        <p class="fly__head">
          <span>${escapeHtml(testimonials.eyebrow)} &middot; <span data-fly-n>01</span> / ${total}</span>
          <span class="fly__bar"></span>
        </p>
        ${images}
        <div class="fly__quotes" aria-live="polite">
          ${quotes}
        </div>
      </div>
    </section>`;
}

function renderVoiceTabs(content: V6HomeContent): string {
  return content.voiceStudio.tracks
    .map(
      (track, index) => `<button class="voice-tab${index === 0 ? " is-active" : ""}" type="button" role="tab" aria-selected="${index === 0}" data-demo-id="${escapeAttr(track.id)}">
                <span class="voice-tab__num">${pad2(index + 1)}</span>
                <span class="voice-tab__info">
                  <strong>${escapeHtml(track.title)}</strong>
                  <small>${escapeHtml(track.tabLabel)}</small>
                </span>
                <span class="voice-tab__dur">${escapeHtml(track.duration)}</span>
              </button>`,
    )
    .join("\n              ");
}

function renderCapabilities(content: V6HomeContent): string {
  return content.voiceStudio.capabilities
    .map((capability) => {
      const micro = [capability.label, ...capability.tags.filter(Boolean)].filter(
        (part) => part.trim() !== "",
      );
      return `<article class="theme-row">
            <div class="theme-row__num">${escapeHtml(capability.num)}</div>
            <div class="theme-row__main">
              <span class="micro-label micro-label--accent">${escapeHtml(micro.join(" · "))}</span>
              <h3>${escapeHtml(capability.title)}</h3>
              <p>${escapeHtml(capability.description)}</p>
            </div>
            <div class="theme-row__actions">
              <a class="btn-solid btn-solid--sm" href="${escapeAttr(capability.ctaHref)}" data-prefill-need="${escapeAttr(capability.prefillNeed)}">${escapeHtml(capability.ctaLabel)}</a>
            </div>
          </article>`;
    })
    .join("\n\n          ");
}

function renderEditorialIndex(content: V6HomeContent): string {
  const { columns, heading } = content.voiceStudio.editorialIndex;
  const maxRows = columns.reduce((max, column) => Math.max(max, column.length), 0);
  const cells: string[] = [];
  for (let row = 0; row < maxRows; row += 1) {
    for (let col = 0; col < columns.length; col += 1) {
      const item = columns[col]?.[row];
      if (!item) continue;
      cells.push(
        `<div class="idx-cell"><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.description)}</span></div>`,
      );
    }
  }
  return `<div class="index-grid-wrap reveal">
          <p class="micro-label micro-label--ink index-grid-title">${escapeHtml(heading)}</p>
          <div class="editorial-index">
            ${cells.join("\n            ")}
          </div>
        </div>`;
}

function renderVoiceStudio(content: V6HomeContent): string {
  const { voiceStudio } = content;
  const first = voiceStudio.tracks[0];
  const firstTitle = first ? escapeHtml(first.title) : "";
  const firstPill = voiceStudio.transcriptPillPlaceholder
    ? escapeHtml(voiceStudio.transcriptPillPlaceholder)
    : first
      ? escapeHtml(first.tag)
      : "";
  const firstDuration = first ? escapeHtml(first.duration) : "00:00";
  const firstMax = first ? Math.floor(first.durationSec) : 0;
  const tabs = renderVoiceTabs(content);
  const capabilities = renderCapabilities(content);
  const editorialIndex = renderEditorialIndex(content);
  return `<section class="duo" id="voice-demos" data-nav-theme="light">
      <div class="wrap">
        <header class="duo__header reveal">
          <h2 class="duo__title">
            <span class="duo__sans">${escapeHtml(voiceStudio.eyebrow)}</span>
            <span class="duo__serif">${escapeHtml(voiceStudio.heading)}</span>
          </h2>
          <p class="duo__lead">${escapeHtml(voiceStudio.subcopy)}</p>
        </header>

        <div class="voice-console reveal">
          <div class="voice-console__left">
            <div class="voice-tabs" role="tablist" aria-label="Recorded AI voice calls">
              ${tabs}
            </div>

            <div class="voice-player">
              <button class="voice-play-btn" type="button" id="voice-play-btn" aria-label="Play audio">
                <span class="play-icon" id="voice-play-icon">&#9654;</span>
              </button>
              <div class="voice-player__mid">
                <div class="voice-player__top">
                  <strong id="voice-now-title">${firstTitle}</strong>
                  <span class="voice-time" id="voice-time">00:00 / ${firstDuration}</span>
                </div>
                <input class="voice-scrubber" type="range" id="voice-scrubber" min="0" max="${firstMax}" value="0" step="0.1" aria-label="Audio progress">
              </div>
              <div class="voice-eq" id="voice-eq" aria-hidden="true">
                <span></span><span></span><span></span><span></span><span></span>
              </div>
              <audio id="voice-audio" preload="metadata"></audio>
            </div>
          </div>

          <div class="voice-console__right">
            <div class="transcript-head">
              <span class="micro-label">LIVE CALL TRANSCRIPT</span>
              <span class="transcript-pill" id="voice-summary-tag">${firstPill}</span>
            </div>
            <div class="transcript-body" id="voice-transcript"></div>
          </div>
        </div>

        <div class="themes-list reveal">
          ${capabilities}
        </div>

        ${editorialIndex}
      </div>
    </section>`;
}

function renderVaultProjects(content: V6HomeContent): string {
  return content.vault.projects
    .map((project, index) => {
      const number = pad2(index + 1);
      const bg = VAULT_BACKGROUNDS[index % VAULT_BACKGROUNDS.length];
      const metrics = project.metrics.filter(Boolean);
      const tag = [project.tag, ...metrics].filter(Boolean).join(" · ");
      const target = project.openInNewTab
        ? ' target="_blank" rel="noopener noreferrer"'
        : "";
      return `<article class="vault-card vault-card--${number} reveal" data-bg="${bg}" data-hud-title="${escapeAttr(project.hudTitle)}">
              <span class="vault-card__ghost" aria-hidden="true">${number}</span>
              <div class="vault-card__media">
                <span class="vault-card__num">${number}</span>
                <img src="${escapeAttr(project.imageUrl)}" alt="${escapeAttr(project.imageAlt)}" width="800" height="450">
              </div>
              <div class="vault-card__body">
                <span class="micro-label micro-label--accent">${escapeHtml(tag)}</span>
                <h3>${escapeHtml(project.title)}</h3>
                <p>${escapeHtml(project.summary)}</p>
                <a class="vault-card__link" href="${escapeAttr(project.linkHref)}"${target}>${escapeHtml(project.linkLabel)}</a>
              </div>
            </article>`;
    })
    .join("\n\n            ");
}

function renderVault(content: V6HomeContent): string {
  const { vault } = content;
  const marquee = `${vault.marqueeItems
    .map((item) => escapeHtml(item))
    .join(" &nbsp;&#10022;&nbsp; ")} &nbsp;&#10022;&nbsp; `;
  const marqueeSpan = `<span>${marquee}</span>`;
  const projects = renderVaultProjects(content);
  const firstProject = vault.projects[0];
  const total = pad2(vault.projects.length);
  const firstHud = firstProject ? firstProject.hudTitle : "";
  const eyebrow = vault.eyebrow
    ? `<span class="micro-label micro-label--accent vault__eyebrow">${escapeHtml(vault.eyebrow)}</span>`
    : "";
  const subcopy = vault.subcopy
    ? `<p class="vault__sub">${escapeHtml(vault.subcopy)}</p>`
    : "";
  const walkPills = vault.walkPills
    .map(
      (pill) => `<a class="walk-pill" href="${escapeAttr(pill.href)}" target="_blank" rel="noopener noreferrer">
            <span class="walk-pill__play">&#9654;</span>
            <div>
              <strong>${escapeHtml(pill.title)}</strong>
              <span>${escapeHtml(pill.description)}</span>
            </div>
          </a>`,
    )
    .join("\n          ");
  return `<section class="vault" id="work" data-nav-theme="dark">
      <div class="wrap vault__top reveal">
        ${eyebrow}
        <h2 class="vault__headline">
          ${renderHeadingLines(vault.heading, "vault__sans", "vault__serif")}
        </h2>
        ${subcopy}
        <div class="vault__top-actions">
          <a class="btn-solid" href="${escapeAttr(vault.primaryCtaHref)}">${escapeHtml(vault.primaryCtaLabel)}</a>
          <a class="btn-outline btn-outline--dark" href="${escapeAttr(vault.secondaryCtaHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(vault.secondaryCtaLabel)}</a>
        </div>
      </div>

      <div class="vault__ribbon" aria-hidden="true">
        <div class="vault__ribbon-track">
          ${marqueeSpan}
          ${marqueeSpan}
          ${marqueeSpan}
        </div>
      </div>

      <div class="vault-reel" id="vault-reel" style="--reel-p: 0;">
        <div class="vault-reel__stick">
          <div class="vault__track" id="vault-track">

            ${projects}

          </div>
          <div class="vault__hud" aria-label="Projects scroll progress">
            <span class="micro-label micro-label--accent" id="vault-counter">01 / ${total}</span>
            <div class="vault__hud-bar"><span id="vault-bar-fill"></span></div>
            <span class="vault__hud-title" id="vault-active-name">${escapeHtml(firstHud)}</span>
          </div>
        </div>
      </div>

      <div class="wrap">
        <div class="walk-strip reveal">
          ${walkPills}
        </div>
      </div>
    </section>`;
}

function renderBelt(content: V6HomeContent): string {
  const { belt } = content;
  const srItems = belt.screenReaderItems
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("\n        ");
  const ringOne = belt.ring1
    .map(
      (word) =>
        `<span class="turb__w">${escapeHtml(word)}</span><span class="turb__u turb__star">&#10022;</span>`,
    )
    .join("\n            ");
  const ringTwo = belt.ring2
    .map(
      (word) =>
        `<span class="turb__w">${escapeHtml(word)}</span><span class="turb__u turb__star">&#10022;</span>`,
    )
    .join("\n            ");
  return `<section class="turb turb--belt" id="gallery" data-turb data-nav-theme="light" style="--rings: 2;" aria-label="Clients, platforms, and project work">
      <ul class="sr-only">
        ${srItems}
      </ul>
      <div class="turb__stage" aria-hidden="true">
        <div class="turb__scene">
          <span class="turb__veil"></span>
          <p class="turb__ring turb__ring--a" data-dir="1">
            ${ringOne}
          </p>
          <p class="turb__ring turb__ring--b" data-dir="-1">
            ${ringTwo}
          </p>
        </div>
      </div>
    </section>`;
}

function renderSocialCards(content: V6HomeContent): string {
  const { carouselPhotos } = content.social;
  const total = carouselPhotos.length;
  return carouselPhotos
    .map((photo, index) => {
      const offset = total % 2 === 1 ? index - Math.floor(total / 2) : index - (total - 1) / 2;
      const offsetText = Number.isInteger(offset) ? String(offset) : offset.toFixed(1);
      return `<li class="arc__card" style="--i: ${offsetText};">
            <div class="arc__pic"><img class="pic" src="${escapeAttr(photo.url)}" alt="${escapeAttr(photo.alt)}" width="${photo.width || 520}" height="${photo.height || 720}"></div>
          </li>`;
    })
    .join("\n          ");
}

function renderSocial(content: V6HomeContent): string {
  const { social } = content;
  const headingLines = social.heading
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const headingFirst = `<b>${escapeHtml(headingLines[0] ?? "")}</b>`;
  const headingSecond =
    headingLines.length > 1
      ? `<i><span class="h-stack__rule" aria-hidden="true"></span>${escapeHtml(headingLines.slice(1).join(" "))}<span class="h-stack__rule" aria-hidden="true"></span></i>`
      : "";
  const eyebrow = social.eyebrow
    ? `<p class="micro-label micro-label--ink social__eyebrow">${escapeHtml(social.eyebrow)}</p>`
    : "";
  const subcopy = social.subcopy
    ? `<p class="social__sub">${escapeHtml(social.subcopy)}</p>`
    : "";
  const links = social.links
    .map(
      (link) =>
        `<li><a href="${escapeAttr(link.href)}" target="_blank" rel="noopener noreferrer"${link.handle ? ` title="${escapeAttr(link.handle)}"` : ""}>${escapeHtml(link.label)}</a></li>`,
    )
    .join("\n        ");
  const cards = renderSocialCards(content);
  return `<section class="social" id="social" data-nav-theme="light">
      ${eyebrow}
      <h2 class="h-stack h-stack--center reveal">
        ${headingFirst}
        ${headingSecond}
      </h2>
      ${subcopy}
      <ul class="social__links reveal">
        ${links}
      </ul>
      <div class="arc" data-arc>
        <ul class="arc__scene">
          ${cards}
        </ul>
      </div>
      <p class="social__cta-wrap reveal">
        <a class="btn-solid social__btn" href="${escapeAttr(social.ctaHref)}">${escapeHtml(social.ctaLabel)}</a>
        <a class="btn-outline btn-outline--dark social__btn" href="${escapeAttr(social.secondaryCtaHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(social.secondaryCtaLabel)}</a>
      </p>
    </section>`;
}

function renderContactOptions(step: V6ContactStep): string {
  return step.options
    .map(
      (option) => `<button class="opt-card${option.wide ? " opt-card--wide" : ""}" type="button" data-field="${escapeAttr(step.field)}" data-value="${escapeAttr(option.value)}">
                    <span class="opt-icon">${escapeHtml(option.icon)}</span>
                    <strong>${escapeHtml(option.label)}</strong>
                    <small>${escapeHtml(option.description)}</small>
                  </button>`,
    )
    .join("\n                  ");
}

function renderContactForm(content: V6HomeContent): string {
  const { contact } = content;
  const titleParts = contact.title.trim().split(/\s+/);
  const titleFirst = titleParts[0] ?? "";
  const titleRest = titleParts.slice(1).join(" ");
  const receiptSlots = [
    {
      slot: "need",
      label: contact.receiptNeedLabel,
      empty: contact.receiptEmptyNeed,
    },
    {
      slot: "stage",
      label: contact.receiptSetupLabel,
      empty: contact.receiptEmptySetup,
    },
    {
      slot: "timeline",
      label: contact.receiptTimelineLabel,
      empty: contact.receiptEmptyTimeline,
    },
  ];
  const receipt = receiptSlots
    .map(
      (item) =>
        `<li data-slot="${item.slot}"><span>${escapeHtml(item.label)}</span> <strong class="is-empty">${escapeHtml(item.empty)}</strong></li>`,
    )
    .join("\n                  ");
  const rates = contact.rates
    .map((rate) => `<span>${escapeHtml(rate)}</span>`)
    .join("\n                ");
  const stepsHtml = contact.steps
    .map(
      (step, index) => `<div class="survey-pane${index === 0 ? " is-active" : ""}" data-step="${index + 1}"${index === 0 ? "" : " hidden"}>
                <p class="survey-q-num">${escapeHtml(step.numLabel)}</p>
                <h3 class="survey-q-title">${escapeHtml(step.title)}</h3>
                <div class="option-grid">
                  ${renderContactOptions(step)}
                </div>
              </div>`,
    )
    .join("\n\n              ");
  const recipient = contact.recipientEmail || content.footer.email;
  return `<section class="contact-section" id="contact" data-nav-theme="light">
      <div class="wrap">
        <div class="survey-shell reveal">
          <aside class="survey-left">
            <div class="survey-left__top">
              <div class="survey-step-badge" id="survey-step-badge">STEP 01 OF 04</div>
              <div class="survey-progress-track">
                <div class="survey-progress-fill" id="survey-progress-fill" style="width: 25%"></div>
              </div>
              <h2 class="survey-left__title">
                <span>${escapeHtml(titleFirst)}</span>
                ${titleRest ? `<em>${escapeHtml(titleRest)}</em>` : ""}
              </h2>
              <p class="survey-left__sub">${escapeHtml(contact.subcopy)}</p>

              <div class="survey-receipt" id="survey-receipt">
                <span class="micro-label micro-label--accent">${escapeHtml(contact.receiptLabel)}</span>
                <ul class="receipt-list" id="receipt-list">
                  ${receipt}
                </ul>
              </div>
            </div>

            <div class="survey-left__bottom">
              <div class="rate-pills">
                ${rates}
              </div>
              <div class="personal-note">
                <img src="${escapeAttr(contact.avatarUrl)}" alt="${escapeAttr(contact.avatarAlt)}" width="44" height="44">
                <div>
                  <strong>${escapeHtml(contact.avatarName)}</strong>
                  <span>${escapeHtml(contact.avatarRole)}</span>
                </div>
              </div>
              <a class="direct-call-link" href="${escapeAttr(contact.directCallHref)}" target="_blank" rel="noopener noreferrer">
                ${escapeHtml(contact.directCallLabel)}
              </a>
            </div>
          </aside>

          <div class="survey-right">
            <form id="project-survey-form" novalidate>
              ${stepsHtml}

              <div class="survey-pane" data-step="4" hidden>
                <p class="survey-q-num">${escapeHtml(contact.step4.numLabel)}</p>
                <h3 class="survey-q-title">${escapeHtml(contact.step4.title)}</h3>

                <div class="selected-chips" id="selected-chips"></div>

                <div class="minimal-fields">
                  <label class="min-field">
                    <span>${escapeHtml(contact.step4.nameLabel)}</span>
                    <input type="text" id="contact-name" name="name" placeholder="${escapeAttr(contact.step4.namePlaceholder)}" required autocomplete="given-name">
                  </label>
                  <label class="min-field">
                    <span>${escapeHtml(contact.step4.reachLabel)}</span>
                    <input type="text" id="contact-reach" name="reach" placeholder="${escapeAttr(contact.step4.reachPlaceholder)}" required>
                  </label>
                  <label class="min-field min-field--full">
                    <span>${escapeHtml(contact.step4.noteLabel)}</span>
                    <input type="text" id="contact-note" name="note" placeholder="${escapeAttr(contact.step4.notePlaceholder)}">
                  </label>
                </div>
              </div>

              <div class="survey-pane survey-done" data-step="5" hidden>
                <div class="done-badge">&#10003;</div>
                <p class="survey-q-num">${escapeHtml(contact.done.eyebrow)}</p>
                <h3 class="survey-q-title">${escapeHtml(contact.done.titlePrefix)} <span id="done-name">friend</span>.</h3>
                <p class="done-copy">${escapeHtml(contact.done.body)}</p>
                <div class="selected-chips" id="done-chips"></div>
                <pre class="done-summary" id="done-summary"></pre>
                <div class="done-actions">
                  <a class="btn-solid" id="done-mailto" href="mailto:${escapeAttr(recipient)}">${escapeHtml(contact.done.emailButtonLabel)}</a>
                  <button class="btn-ghost-ink" type="button" id="done-copy">${escapeHtml(contact.done.copyButtonLabel)}</button>
                  <a class="btn-ghost-ink" href="${escapeAttr(contact.done.bookCallHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(contact.done.bookCallLabel)}</a>
                  <button class="btn-back" type="button" id="survey-reset">${escapeHtml(contact.done.resetButtonLabel)}</button>
                </div>
              </div>

              <p class="survey-error" id="survey-error" role="alert" hidden></p>

              <div class="survey-nav" id="survey-nav">
                <button class="btn-back" type="button" id="survey-back" hidden>${escapeHtml(contact.backLabel)}</button>
                <div class="survey-nav__right">
                  <button class="btn-solid" type="button" id="survey-next">${escapeHtml(contact.nextLabel)}</button>
                  <button class="btn-solid" type="submit" id="survey-submit" hidden>${escapeHtml(contact.step4.submitLabel)}</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>`;
}

function renderFooter(content: V6HomeContent): string {
  const { footer } = content;
  const pageLinks = footer.pageLinks
    .map(
      (link) =>
        `<a href="${escapeAttr(link.href)}">${escapeHtml(link.label)}</a>`,
    )
    .join("\n          ");
  const socialLinks = footer.socialLinks
    .map(
      (link) =>
        `<a href="${escapeAttr(link.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)}</a>`,
    )
    .join("\n          ");
  return `<footer class="foot" data-nav-theme="dark">
    <div class="wrap foot__inner">
      <div class="foot__top">
        <div class="foot__hero">
          <div class="foot__sig">
            <img src="${escapeAttr(footer.brandMarkUrl)}" alt="" width="34" height="34">
            <span>${renderWordmark(footer.brandName)}</span>
          </div>
          <h2 class="foot__title">
            ${renderHeadingLines(footer.headline, "foot__sans", "foot__serif")}
          </h2>
          <div class="foot__ctas">
            <a class="btn-solid" href="${escapeAttr(footer.ctaHref)}">${escapeHtml(footer.ctaLabel)}</a>
            <a class="btn-outline btn-outline--dark" href="${escapeAttr(footer.secondaryCtaHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(footer.secondaryCtaLabel)}</a>
          </div>
        </div>

        <div class="foot__right-visuals">
          <a class="spin-stamp" href="${escapeAttr(footer.ctaHref)}" aria-label="${escapeAttr(footer.stampAriaLabel)}">
            <svg class="spin-stamp__svg" viewBox="0 0 180 180" aria-hidden="true">
              <defs>
                <path id="stampCirclePath" d="M 90, 90 m -66, 0 a 66,66 0 1,1 132,0 a 66,66 0 1,1 -132,0"/>
              </defs>
              <text>
                <textPath href="#stampCirclePath" startOffset="0%">
                  ${escapeHtml(footer.stampText)}&nbsp;
                </textPath>
              </text>
            </svg>
            <span class="spin-stamp__core" aria-hidden="true">&#8599;</span>
          </a>
          <figure class="foot__portrait">
            <img src="${escapeAttr(footer.portraitUrl)}" alt="${escapeAttr(footer.portraitAlt)}" width="400" height="400">
          </figure>
        </div>
      </div>

      <div class="foot__cols">
        <nav aria-label="Footer pages">
          <span class="micro-label micro-label--muted">${escapeHtml(footer.pagesLabel)}</span>
          ${pageLinks}
        </nav>
        <nav aria-label="Social links">
          <span class="micro-label micro-label--muted">${escapeHtml(footer.connectLabel)}</span>
          ${socialLinks}
        </nav>
      </div>

      <div class="foot__bottom">
        <span>${escapeHtml(footer.copyright)} &middot; ${escapeHtml(footer.location)}</span>
        <a class="back-top" href="#topo">${escapeHtml(footer.backToTopLabel)}</a>
      </div>
    </div>
  </footer>`;
}

function renderVideoModal(content: V6HomeContent): string {
  const { hero } = content;
  return `<div class="video-modal" id="video-modal" role="dialog" aria-modal="true" aria-labelledby="video-modal-title" hidden>
    <div class="video-modal__backdrop" data-close-video></div>
    <div class="video-modal__panel">
      <div class="video-modal__head">
        <strong id="video-modal-title">${escapeHtml(hero.introVideoTitle)}</strong>
        <button class="video-modal__close" type="button" data-close-video aria-label="Close video">&times;</button>
      </div>
      <div class="video-modal__frame">
        <iframe id="video-modal-iframe" title="${escapeAttr(hero.introVideoIframeTitle)}" allow="autoplay; fullscreen; picture-in-picture"></iframe>
      </div>
    </div>
  </div>`;
}

/** Render the complete v6 landing page markup from content. */
export function renderV6Markup(content: V6HomeContent): string {
  return `<a class="skip-link" href="#main-content">Skip to content</a>

  ${BLUEPRINT_GRADE}

  ${renderNav(content)}

  <main id="main-content">
    ${renderHero(content)}

    ${renderManifesto(content)}

    ${renderAbout(content)}

    ${renderTestimonials(content)}

    ${renderVoiceStudio(content)}

    ${renderVault(content)}

    ${renderBelt(content)}

    ${renderSocial(content)}

    ${renderContactForm(content)}
  </main>

  <div class="foot__rise" id="foot-rise" aria-hidden="true"><i></i><b></b></div>

  ${renderFooter(content)}

  ${renderVideoModal(content)}`;
}
