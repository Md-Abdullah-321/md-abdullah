/** Approved v6 landing markup with local asset paths. */
export const V6_MARKUP = `<a class="skip-link" href="#main-content">Skip to content</a>

  <!-- FIXED ARCHITECTURAL BLUEPRINT OVERLAY (mix-blend-mode: difference + crosshairs) -->
  <svg class="grade" id="blueprint-grade" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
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
  </svg>


  <!-- FIXED ADAPTIVE HEADER (mirrors guiferreira.com/en/) -->
  <header class="nav" id="site-nav" data-theme="dark">
    <div class="nav__inner">
      <a class="nav__brand" href="#topo" aria-label="Md Abdullah home">
        <img class="nav__mark" src="/v6/assets/ma-mark.svg" alt="" width="30" height="30">
        <span class="nav__wordmark">Md <em>Abdullah</em></span>
      </a>

      <nav class="nav__links" aria-label="Primary">
        <a href="#about">ABOUT</a>
        <a href="#reviews">REVIEWS</a>
        <a href="#voice-demos">VOICE AI</a>
        <a href="#work">PROJECTS</a>
        <a href="#contact">SURVEY</a>
      </nav>

      <div class="nav__right">
        <a class="nav__handle" href="https://www.upwork.com/freelancers/~01af865d8b1f985f2a" target="_blank" rel="noopener noreferrer">@mdabdullah</a>
        <a class="btn-solid btn-solid--sm" href="#contact">CONTACT</a>
        <button class="nav__burger" type="button" aria-expanded="false" aria-controls="mobile-drawer" aria-label="Open menu">
          <span></span><span></span>
        </button>
      </div>
    </div>

    <nav class="mobile-drawer" id="mobile-drawer" hidden aria-hidden="true" aria-label="Mobile navigation">
      <a href="#about">ABOUT</a>
      <a href="#reviews">REVIEWS</a>
      <a href="#voice-demos">VOICE AI</a>
      <a href="#work">PROJECTS</a>
      <a href="#contact">PROJECT SURVEY</a>
      <a class="btn-solid" href="#contact">START PROJECT SURVEY</a>

      <div class="mobile-drawer__menu">
        <p class="mobile-drawer__label" style="--i:0">MENU</p>
        <div class="mobile-drawer__nav">
          <a class="mobile-drawer__link" href="#about" style="--i:1"><span>01</span><strong>ABOUT</strong></a>
          <a class="mobile-drawer__link" href="#reviews" style="--i:2"><span>02</span><strong>REVIEWS</strong></a>
          <a class="mobile-drawer__link" href="#voice-demos" style="--i:3"><span>03</span><strong>VOICE AI</strong></a>
          <a class="mobile-drawer__link" href="#work" style="--i:4"><span>04</span><strong>PROJECTS</strong></a>
          <a class="mobile-drawer__link" href="#contact" style="--i:5"><span>05</span><strong>SURVEY</strong></a>
        </div>
        <span class="mobile-drawer__divider" style="--i:6" aria-hidden="true"></span>
        <div class="mobile-drawer__social" style="--i:7">
          <a href="https://www.upwork.com/freelancers/~01af865d8b1f985f2a" target="_blank" rel="noopener noreferrer">Upwork</a>
          <a href="https://www.linkedin.com/in/dev-md-abdullah/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="https://www.youtube.com/@automationwithabdullah" target="_blank" rel="noopener noreferrer">YouTube</a>
          <a href="https://www.fiverr.com/s/d0De5Nz" target="_blank" rel="noopener noreferrer">Fiverr</a>
        </div>
        <a class="mobile-drawer__cta" style="--i:8" href="https://calendar.app.google/G5UCGXvNt8g1E7626" target="_blank" rel="noopener noreferrer">BOOK FREE 15-MIN CALL</a>
        <a class="mobile-drawer__cta-outline" style="--i:9" href="#contact">CONTACT</a>
      </div>
    </nav>
  </header>

  <main id="main-content">
    <!-- 1. HERO (single-stage 320vh sticky portal, guiferreira.com/en/ choreography) -->
    <section class="hero" id="topo" data-hero data-nav-theme="dark" style="--p: 0; --a: 0; --b: 0; --mx: 50%; --my: 55%; --r: 0px;">
      <div class="hero__stick">
        <div class="hero__dark" aria-hidden="true"></div>
        <div class="hero__stage">
          <div class="hero__rows" aria-hidden="true">
            <p class="row row--serif">
              <span>I build GHL &amp; AI systems that convert</span><span>I build GHL &amp; AI systems that convert</span><span>I build GHL &amp; AI systems that convert</span><span>I build GHL &amp; AI systems that convert</span><span>I build GHL &amp; AI systems that convert</span><span>I build GHL &amp; AI systems that convert</span>
            </p>
            <p class="row row--sans">
              <span>54+ Projects</span><span>603 Hours</span><span>100% Job Success</span><span>3+ Years</span><span>54+ Projects</span><span>603 Hours</span><span>100% Job Success</span><span>3+ Years</span><span>54+ Projects</span><span>603 Hours</span><span>100% Job Success</span><span>3+ Years</span>
            </p>
          </div>
          <div class="hero__frame">
            <div class="hero__layer hero__layer--base">
              <img class="pic" src="/v6/assets/about-portrait.jpg" alt="" width="900" height="1125">
            </div>
            <div class="hero__layer hero__layer--alt" aria-hidden="true">
              <img class="pic" src="/v6/assets/about-portrait.jpg" alt="" width="900" height="1125">
            </div>
          </div>
          <div class="hero__sign" aria-hidden="true">
            <svg viewBox="0 0 420 140" width="420" height="140" fill="none">
              <text x="210" y="92" text-anchor="middle" fill="#3ddc84" font-family="Fraunces, Georgia, serif" font-style="italic" font-weight="500" font-size="78">Abdullah</text>
            </svg>
          </div>
        </div>
        <div class="hero__hud">
          <div class="wrap hero__content">
            <div class="hero__left">
              <p class="hero__kicker" style="--i:0">Md Abdullah</p>
              <h1 class="hero__title" style="--i:1">
                <span class="hero__sans">AI AUTOMATION &amp; GHL</span>
                <span class="hero__sans">SYSTEMS ARCHITECT</span>
                <span class="hero__serif">FOR MODERN TEAMS</span>
              </h1>

              <div class="hero__rule-row" style="--i:2">
                <span class="accent-rule"></span>
                <span class="micro-label">54+ PROJECTS COMPLETED<br class="hero__rule-br"> <span class="hero__rule-rest">&middot; US, UK &amp; AU BUSINESSES</span></span>
              </div>

              <div class="hero__trust">
                <span class="hero__trust-pill">Upwork Top Rated &middot; 100% JSS &middot; 4.9/5 &middot; 3+ Yrs</span>
              </div>

              <div class="hero__logos" style="--i:3" aria-label="Core platforms">
                <span class="hero-mark" aria-label="GoHighLevel">
                  <svg viewBox="0 0 22 22" width="18" height="18" aria-hidden="true" fill="currentColor">
                    <path d="M3 14.5L7.5 8l3.5 5 4.5-7L19 14.5h-2.6l-1.5-2.9-2.7 4.4-2.8-4.1-2.2 2.6H3z"/>
                    <rect x="3" y="16.5" width="16" height="2" rx="1"/>
                  </svg>
                  <span>GoHighLevel</span>
                </span>
                <span class="hero-mark" aria-label="ElevenLabs">
                  <svg viewBox="0 0 18 20" width="15" height="17" aria-hidden="true" fill="currentColor">
                    <rect x="3" y="3" width="3.8" height="14" rx="0.8"/>
                    <rect x="11.2" y="3" width="3.8" height="14" rx="0.8"/>
                  </svg>
                  <span>ElevenLabs</span>
                </span>
                <span class="hero-mark" aria-label="n8n">
                  <svg viewBox="0 0 24 18" width="20" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="4.5" cy="9" r="2.5" fill="currentColor"/>
                    <circle cx="12" cy="4.5" r="2.5" fill="currentColor"/>
                    <circle cx="19.5" cy="9" r="2.5" fill="currentColor"/>
                    <circle cx="12" cy="13.5" r="2.5" fill="currentColor"/>
                    <path d="M6.8 7.8L9.8 5.8M14.2 5.8L17.2 7.8M6.8 10.2L9.8 12.2M14.2 12.2L17.2 10.2"/>
                  </svg>
                  <span>n8n</span>
                </span>
                <span class="hero-mark" aria-label="Twilio">
                  <svg viewBox="0 0 22 22" width="18" height="18" aria-hidden="true" fill="none">
                    <circle cx="11" cy="11" r="8.5" stroke="currentColor" stroke-width="2.1"/>
                    <circle cx="8.3" cy="8.3" r="1.7" fill="currentColor"/>
                    <circle cx="13.7" cy="8.3" r="1.7" fill="currentColor"/>
                    <circle cx="8.3" cy="13.7" r="1.7" fill="currentColor"/>
                    <circle cx="13.7" cy="13.7" r="1.7" fill="currentColor"/>
                  </svg>
                  <span>twilio</span>
                </span>
                <span class="hero-mark hero-mark--word" aria-label="Upwork">
                  <span>Upwork</span>
                </span>
              </div>
            </div>

            <div class="hero__badges" style="--i:4">
              <div class="laurel-badge">
                <svg class="laurel-svg laurel-svg--l" viewBox="0 0 28 74" width="24" height="64" aria-hidden="true" fill="currentColor">
                  <path d="M22 69c-7-7-12-18-13-31C8 24 12 12 19 4l2 1.5C15 13 11.5 24 12.2 37.5 13 49.5 17.5 59.5 24 66.5L22 69z" opacity="0.72"/>
                  <ellipse cx="14" cy="12" rx="4.5" ry="2.1" transform="rotate(-48 14 12)"/>
                  <ellipse cx="10" cy="21" rx="5" ry="2.2" transform="rotate(-35 10 21)"/>
                  <ellipse cx="8" cy="31" rx="5.2" ry="2.3" transform="rotate(-20 8 31)"/>
                  <ellipse cx="8.5" cy="41" rx="5.2" ry="2.3" transform="rotate(-6 8.5 41)"/>
                  <ellipse cx="11" cy="51" rx="5" ry="2.2" transform="rotate(12 11 51)"/>
                  <ellipse cx="15.5" cy="60" rx="4.6" ry="2.1" transform="rotate(28 15.5 60)"/>
                </svg>
                <div class="laurel-core">
                  <svg class="laurel-star" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="currentColor"><path d="M8 1l2.1 4.4 4.9.7-3.5 3.4.8 4.8L8 12l-4.3 2.3.8-4.8L1 6.1l4.9-.7L8 1z"/></svg>
                  <strong>Upwork Top Rated<br>100% Job Success</strong>
                  <span class="laurel-sub">603 HOURS WORKED</span>
                </div>
                <svg class="laurel-svg laurel-svg--r" viewBox="0 0 28 74" width="24" height="64" aria-hidden="true" fill="currentColor">
                  <path d="M6 69c7-7 12-18 13-31 1-14-3-26-10-34L7 5.5C13 13 16.5 24 15.8 37.5 15 49.5 10.5 59.5 4 66.5L6 69z" opacity="0.72"/>
                  <ellipse cx="14" cy="12" rx="4.5" ry="2.1" transform="rotate(48 14 12)"/>
                  <ellipse cx="18" cy="21" rx="5" ry="2.2" transform="rotate(35 18 21)"/>
                  <ellipse cx="20" cy="31" rx="5.2" ry="2.3" transform="rotate(20 20 31)"/>
                  <ellipse cx="19.5" cy="41" rx="5.2" ry="2.3" transform="rotate(6 19.5 41)"/>
                  <ellipse cx="17" cy="51" rx="5" ry="2.2" transform="rotate(-12 17 51)"/>
                  <ellipse cx="12.5" cy="60" rx="4.6" ry="2.1" transform="rotate(-28 12.5 60)"/>
                </svg>
              </div>
              <div class="laurel-badge">
                <svg class="laurel-svg laurel-svg--l" viewBox="0 0 28 74" width="24" height="64" aria-hidden="true" fill="currentColor">
                  <path d="M22 69c-7-7-12-18-13-31C8 24 12 12 19 4l2 1.5C15 13 11.5 24 12.2 37.5 13 49.5 17.5 59.5 24 66.5L22 69z" opacity="0.72"/>
                  <ellipse cx="14" cy="12" rx="4.5" ry="2.1" transform="rotate(-48 14 12)"/>
                  <ellipse cx="10" cy="21" rx="5" ry="2.2" transform="rotate(-35 10 21)"/>
                  <ellipse cx="8" cy="31" rx="5.2" ry="2.3" transform="rotate(-20 8 31)"/>
                  <ellipse cx="8.5" cy="41" rx="5.2" ry="2.3" transform="rotate(-6 8.5 41)"/>
                  <ellipse cx="11" cy="51" rx="5" ry="2.2" transform="rotate(12 11 51)"/>
                  <ellipse cx="15.5" cy="60" rx="4.6" ry="2.1" transform="rotate(28 15.5 60)"/>
                </svg>
                <div class="laurel-core">
                  <svg class="laurel-star" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="currentColor"><path d="M8 1l2.1 4.4 4.9.7-3.5 3.4.8 4.8L8 12l-4.3 2.3.8-4.8L1 6.1l4.9-.7L8 1z"/></svg>
                  <strong>4.9 / 5.0 Stars<br>20 Client Reviews</strong>
                  <span class="laurel-sub">VERIFIED CLIENTS</span>
                </div>
                <svg class="laurel-svg laurel-svg--r" viewBox="0 0 28 74" width="24" height="64" aria-hidden="true" fill="currentColor">
                  <path d="M6 69c7-7 12-18 13-31 1-14-3-26-10-34L7 5.5C13 13 16.5 24 15.8 37.5 15 49.5 10.5 59.5 4 66.5L6 69z" opacity="0.72"/>
                  <ellipse cx="14" cy="12" rx="4.5" ry="2.1" transform="rotate(48 14 12)"/>
                  <ellipse cx="18" cy="21" rx="5" ry="2.2" transform="rotate(35 18 21)"/>
                  <ellipse cx="20" cy="31" rx="5.2" ry="2.3" transform="rotate(20 20 31)"/>
                  <ellipse cx="19.5" cy="41" rx="5.2" ry="2.3" transform="rotate(6 19.5 41)"/>
                  <ellipse cx="17" cy="51" rx="5" ry="2.2" transform="rotate(-12 17 51)"/>
                  <ellipse cx="12.5" cy="60" rx="4.6" ry="2.1" transform="rotate(-28 12.5 60)"/>
                </svg>
              </div>
              <div class="cert-badge">
                <img class="cert-mark" src="/v6/assets/ma-mark.svg" alt="" width="28" height="28">
                <div>
                  <strong>3+ Years Specialist</strong>
                  <span>GOHIGHLEVEL &amp; VOICE AI</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. MANIFESTO (Dark forest band with scroll-lit typography) -->
    <section class="manifesto" id="manifesto" data-nav-theme="dark">
      <div class="wrap manifesto__inner">
        <p class="micro-label micro-label--muted">BUSINESSES COME TO ME FOR MY ABILITY TO</p>
        <h2 class="manifesto__headline" data-scroll-lit>
          <span class="lit-word">AUTOMATE THE</span>
          <span class="lit-word lit-word--accent">BUSYWORK</span>
          <br>
          <span class="lit-word">AND ANSWER</span>
          <span class="lit-word lit-word--accent">EVERY CALL.</span>
        </h2>
        <p class="manifesto__sub">
          In a world where missed calls and slow follow-up cost real deals,<br>
          having an AI and GoHighLevel system built right is your unfair advantage.
        </p>
        <div class="manifesto__actions">
          <a class="btn-solid" href="#contact">START PROJECT SURVEY</a>
          <a class="btn-outline btn-outline--dark" href="https://calendar.app.google/G5UCGXvNt8g1E7626" target="_blank" rel="noopener noreferrer">BOOK FREE 15-MIN CALL</a>
        </div>
      </div>
    </section>

    <!-- 3. ABOUT ME (Warm archival paper, clean pick-2 portrait, 4 editorial top-ruled stats) -->
    <section class="about" id="about" data-nav-theme="light" data-view>
      <div class="wrap about__grid">
        <div class="about__photo-col reveal">
          <div class="about__photo-frame">
            <img src="/v6/assets/about-editorial.jpg" alt="Md Abdullah smiling outdoors under a clear blue sky" width="1000" height="1250">
          </div>
        </div>

        <div class="about__copy-col reveal">
          <div class="eyebrow-row">
            <span class="accent-rule accent-rule--dark"></span>
            <span class="micro-label micro-label--ink">ABOUT ME</span>
          </div>

          <h2 class="about__lead-serif about__lead" data-scroll-lit>
            <span class="lit-word">I'm</span> <span class="lit-word">Md</span> <span class="lit-word">Abdullah,</span> <em><span class="lit-word">a</span> <span class="lit-word">GoHighLevel</span> <span class="lit-word">and</span> <span class="lit-word">AI</span> <span class="lit-word">Voice</span> <span class="lit-word">specialist</span></em> <span class="lit-word">building</span> <span class="lit-word">systems</span> <span class="lit-word">that</span> <span class="lit-word">book</span> <span class="lit-word">leads</span> <span class="lit-word">while</span> <span class="lit-word">you</span> <span class="lit-word">sleep.</span>
          </h2>

          <p class="about__bold">
            For 3+ years, I've helped agencies and service businesses turn messy pipelines into reliable, automated machines.
          </p>

          <p class="about__body">
            I've delivered 54 completed projects across US, UK, and Australian businesses, from AI phone receptionists that qualify and book callers to end-to-end GoHighLevel CRM pipelines and custom n8n integrations. Every system is tested with live calls and handed over cleanly so your team can rely on it from day one.
          </p>

          <div class="about__video-row">
            <button class="btn-play-link btn-play-link--light" type="button" data-open-video>
              <span class="btn-play-dot" aria-hidden="true">&#9654;</span>
              <span>Watch 5:00 Intro Video</span>
            </button>
          </div>

          <div class="editorial-stats">
            <div class="ed-stat">
              <span class="ed-stat__top">UPWORK</span>
              <strong class="ed-stat__num"><span data-count="100">100</span><span class="ed-stat__accent">%</span></strong>
              <span class="ed-stat__label">JOB SUCCESS</span>
            </div>
            <div class="ed-stat">
              <span class="ed-stat__top">20 REVIEWS</span>
              <strong class="ed-stat__num"><span data-count="4.9">4.9</span></strong>
              <span class="ed-stat__label">CLIENT RATING</span>
            </div>
            <div class="ed-stat">
              <span class="ed-stat__top">DELIVERED</span>
              <strong class="ed-stat__num"><span data-count="54">54</span></strong>
              <span class="ed-stat__label">PROJECTS BUILT</span>
            </div>
            <div class="ed-stat">
              <span class="ed-stat__top">EXPERIENCE</span>
              <strong class="ed-stat__num"><span data-count="3">3</span><span class="ed-stat__accent">+</span></strong>
              <span class="ed-stat__label">YEARS IN GHL &amp; AI</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. TESTIMONIALS FLY STAGE -->
    <section class="fly" id="reviews" data-fly data-nav="dark" data-nav-theme="dark" style="--p: 0; --m1: 0; --m2: 0;" aria-label="Client testimonials">
      <div class="fly__stick">
        <div class="fly__grid" aria-hidden="true"></div>
        <p class="fly__head">
          <span>TESTIMONIALS · <span data-fly-n>01</span> / 05</span>
          <span class="fly__bar"></span>
        </p>
        <figure class="fly__item is-wide" style="--ax:-0.85;--ay:-0.62;--s:2;--r:16/10">
          <figcaption>Instant Lead Tap</figcaption>
          <div class="fly__pic"><img src="/v6/assets/work-instant-lead-tap.svg" alt="Instant Lead Tap outbound engine" width="800" height="450"></div>
        </figure>
        <figure class="fly__item is-wide" style="--ax:0.9;--ay:-0.58;--s:-3;--r:16/10">
          <figcaption>American Life Insurance</figcaption>
          <div class="fly__pic"><img src="/v6/assets/work-american-life.svg" alt="American Life Insurance CRM architecture" width="800" height="450"></div>
        </figure>
        <figure class="fly__item is-wide" style="--ax:-0.92;--ay:0.08;--s:5;--r:16/10">
          <figcaption>ELE Logistics</figcaption>
          <div class="fly__pic"><img src="/v6/assets/work-ele-logistics.svg" alt="ELE Logistics driver recruitment funnel" width="800" height="450"></div>
        </figure>
        <figure class="fly__item is-wide" style="--ax:0.94;--ay:0.12;--s:-2;--r:16/10">
          <figcaption>Virtual Sales Dream</figcaption>
          <div class="fly__pic"><img src="/v6/assets/work-virtual-sales-dream.svg" alt="Virtual Sales Dream member portal" width="800" height="450"></div>
        </figure>
        <figure class="fly__item is-wide" style="--ax:-0.82;--ay:0.78;--s:4;--r:16/10">
          <figcaption>TeemAI Rebuild</figcaption>
          <div class="fly__pic"><img src="/v6/assets/work-teemai-rebuild.svg" alt="TeemAI HTML to GoHighLevel rebuild" width="800" height="450"></div>
        </figure>
        <figure class="fly__item is-wide" style="--ax:0.84;--ay:0.74;--s:-4;--r:16/10">
          <figcaption>StealthSeminar API</figcaption>
          <div class="fly__pic"><img src="/v6/assets/work-stealthseminar-api.svg" alt="StealthSeminar to GoHighLevel webhook bridge" width="800" height="450"></div>
        </figure>
        <figure class="fly__item is-wide" style="--ax:-0.98;--ay:-0.9;--s:6;--r:16/10">
          <figcaption>Executive Smash</figcaption>
          <div class="fly__pic"><img src="/v6/assets/work-executive-smash.jpg" alt="Executive Smash Repairs voice and CRM pipeline" width="800" height="450"></div>
        </figure>
        <figure class="fly__item is-wide" style="--ax:0.98;--ay:0.92;--s:-1;--r:16/10">
          <figcaption>Demo Agent Suite</figcaption>
          <div class="fly__pic"><img src="/v6/assets/work-demo-agent-suite.jpg" alt="Voice AI demo agent suite" width="800" height="450"></div>
        </figure>
        <div class="fly__quotes" aria-live="polite">
          <figure class="fly__q is-on">
            <span class="fly__logo-text">The Office Manager</span>
            <blockquote>
              <p>"MD is an absolute pleasure to work with. He is talented, polite and enthusiastic. His communication is excellent and I look forward to working with him long term. I give him my strongest recommendation."</p>
            </blockquote>
            <figcaption>
              <strong>Chris Cantell</strong>
              <span>The Office Manager · Upwork</span>
              <span class="fly__avatar" aria-hidden="true">CC</span>
            </figcaption>
          </figure>
          <figure class="fly__q">
            <span class="fly__logo-text">American Life Insurance</span>
            <blockquote>
              <p>"I can't recommend this developer highly enough. From start to finish, he went far beyond what was originally outlined in the project. The level of support, professionalism, and attention to detail was outstanding."</p>
            </blockquote>
            <figcaption>
              <strong>Samantha Venegas</strong>
              <span>American Life Insurance · Upwork</span>
              <span class="fly__avatar" aria-hidden="true">SV</span>
            </figcaption>
          </figure>
          <figure class="fly__q">
            <span class="fly__logo-text">Storybook Experience</span>
            <blockquote>
              <p>"Fantastic experience working with MD. He helped me completely recreate a website inside GHL, and his communication and work ethic were outstanding from start to finish."</p>
            </blockquote>
            <figcaption>
              <strong>Greg Pitre</strong>
              <span>Storybook Experience · Upwork</span>
              <span class="fly__avatar" aria-hidden="true">GP</span>
            </figcaption>
          </figure>
          <figure class="fly__q">
            <span class="fly__logo-text">Aptoro</span>
            <blockquote>
              <p>"Abdullah did an excellent job supporting us with our GoHighLevel (GHL) project. He was highly professional, communicated clearly, and delivered all tasks in a timely and efficient manner."</p>
            </blockquote>
            <figcaption>
              <strong>Ardy</strong>
              <span>Aptoro · Direct client</span>
              <span class="fly__avatar" aria-hidden="true">AR</span>
            </figcaption>
          </figure>
          <figure class="fly__q">
            <span class="fly__logo-text">GoHighLevel Deliverability</span>
            <blockquote>
              <p>"Md knows his stuff and delivered exactly what I needed. I would definitely rehire him again."</p>
            </blockquote>
            <figcaption>
              <strong>Upwork Client</strong>
              <span>Mailgun setup for GoHighLevel · Upwork</span>
              <span class="fly__avatar" aria-hidden="true">UC</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>

    <!-- 5. VOICE AI STUDIO & 3 CORE CAPABILITIES (Warm paper, mirrors Gui's duo/talks section) -->
    <section class="duo" id="voice-demos" data-nav-theme="light">
      <div class="wrap">
        <header class="duo__header reveal">
          <h2 class="duo__title">
            <span class="duo__sans">HEAR IT IN ACTION:</span>
            <span class="duo__serif">3 LIVE AI PHONE CALLS</span>
          </h2>
          <p class="duo__lead">Real recorded calls built on GoHighLevel and Voice AI. Pick a scenario, hit play, and follow the live transcript.</p>
        </header>

        <!-- Playable Voice AI Studio Console -->
        <div class="voice-console reveal">
          <div class="voice-console__left">
            <div class="voice-tabs" role="tablist" aria-label="Recorded AI voice calls">
              <button class="voice-tab is-active" type="button" role="tab" aria-selected="true" data-demo-id="roofing-emergency">
                <span class="voice-tab__num">01</span>
                <span class="voice-tab__info">
                  <strong>Emergency Roof Repair</strong>
                  <small>Trades receptionist qualifies damage &amp; books inspection</small>
                </span>
                <span class="voice-tab__dur">00:43</span>
              </button>
              <button class="voice-tab" type="button" role="tab" aria-selected="false" data-demo-id="dental-aligners">
                <span class="voice-tab__num">02</span>
                <span class="voice-tab__info">
                  <strong>Dental Clear Aligners Inquiry</strong>
                  <small>Explains Invisalign steps &amp; clinic location naturally</small>
                </span>
                <span class="voice-tab__dur">01:25</span>
              </button>
              <button class="voice-tab" type="button" role="tab" aria-selected="false" data-demo-id="dental-hours">
                <span class="voice-tab__num">03</span>
                <span class="voice-tab__info">
                  <strong>Dental Hours &amp; Questions Only</strong>
                  <small>Answers FAQs &amp; routes booking neatly to the front desk</small>
                </span>
                <span class="voice-tab__dur">01:22</span>
              </button>
            </div>

            <div class="voice-player">
              <button class="voice-play-btn" type="button" id="voice-play-btn" aria-label="Play audio">
                <span class="play-icon" id="voice-play-icon">&#9654;</span>
              </button>
              <div class="voice-player__mid">
                <div class="voice-player__top">
                  <strong id="voice-now-title">Emergency Roof Repair</strong>
                  <span class="voice-time" id="voice-time">00:00 / 00:43</span>
                </div>
                <input class="voice-scrubber" type="range" id="voice-scrubber" min="0" max="43" value="0" step="0.1" aria-label="Audio progress">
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
              <span class="transcript-pill" id="voice-summary-tag">GoHighLevel + Voice AI</span>
            </div>
            <div class="transcript-body" id="voice-transcript"></div>
          </div>
        </div>

        <!-- 3 Numbered Capability Rows (Gui's Talk Themes layout) -->
        <div class="themes-list reveal">
          <article class="theme-row">
            <div class="theme-row__num">01</div>
            <div class="theme-row__main">
              <span class="micro-label micro-label--accent">CAPABILITY</span>
              <h3>AI VOICE RECEPTIONISTS &amp; OUTBOUND AGENTS</h3>
              <p>Natural phone assistants that answer missed calls in 2 seconds, qualify leads, book straight into your calendar, and sync every note to CRM.</p>
            </div>
            <div class="theme-row__actions">
              <a class="btn-solid btn-solid--sm" href="#contact" data-prefill-need="AI Voice Receptionist">BUILD MY VOICE AGENT</a>
            </div>
          </article>

          <article class="theme-row">
            <div class="theme-row__num">02</div>
            <div class="theme-row__main">
              <span class="micro-label micro-label--accent">CAPABILITY</span>
              <h3>GOHIGHLEVEL CRM, PIPELINES &amp; SUB-ACCOUNTS</h3>
              <p>Clean stages, instant SMS/email follow-ups, calendar sync, no-show recovery, and snapshot setups built to scale across agency clients.</p>
            </div>
            <div class="theme-row__actions">
              <a class="btn-solid btn-solid--sm" href="#contact" data-prefill-need="GoHighLevel CRM & Pipelines">SCOPE MY GHL BUILD</a>
            </div>
          </article>

          <article class="theme-row">
            <div class="theme-row__num">03</div>
            <div class="theme-row__main">
              <span class="micro-label micro-label--accent">CAPABILITY</span>
              <h3>N8N WORKFLOWS &amp; CUSTOM API INTEGRATIONS</h3>
              <p>When native triggers hit a wall, I connect GoHighLevel with ElevenLabs, Twilio, Xero, Slack, and custom webhooks so data flows with zero manual copy-paste.</p>
            </div>
            <div class="theme-row__actions">
              <a class="btn-solid btn-solid--sm" href="#contact" data-prefill-need="n8n & Workflow Automation">CONNECT MY STACK</a>
            </div>
          </article>
        </div>

        <!-- 4-Column Editorial Index (mirrors Gui's "Some of the stages I've stood on") -->
        <div class="index-grid-wrap reveal">
          <p class="micro-label micro-label--ink index-grid-title">TOOLS, STACK &amp; INDUSTRIES I BUILD FOR:</p>
          <div class="editorial-index">
            <div class="idx-cell"><strong>GoHighLevel</strong><span>CRM &middot; PIPELINES &middot; SNAPSHOTS</span></div>
            <div class="idx-cell"><strong>ElevenLabs &amp; Vapi</strong><span>CONVERSATIONAL VOICE AI</span></div>
            <div class="idx-cell"><strong>n8n &amp; Webhooks</strong><span>CUSTOM API AUTOMATION</span></div>
            <div class="idx-cell"><strong>Twilio &amp; Mailgun</strong><span>VOICE &middot; SMS &middot; DELIVERABILITY</span></div>
            <div class="idx-cell"><strong>Roofing &amp; Trades</strong><span>24/7 EMERGENCY CALL INTAKE</span></div>
            <div class="idx-cell"><strong>Dental &amp; Clinics</strong><span>FAQ &amp; PATIENT BOOKING</span></div>
            <div class="idx-cell"><strong>Insurance Agencies</strong><span>MULTI-STAGE LEAD NURTURE</span></div>
            <div class="idx-cell"><strong>Auto &amp; Smash Repairs</strong><span>REPAIR &amp; RENTAL ROUTING</span></div>
          </div>
        </div>
      </div>
    </section>

    <!-- 6. PROJECTS VAULT (Dark forest showcase with marquee ribbon & 4 real flagship builds) -->
    <section class="vault" id="work" data-nav-theme="dark">
      <div class="wrap vault__top reveal">
        <h2 class="vault__headline">
          <span class="vault__sans">I TURN MESSY LEAD FLOWS</span>
          <span class="vault__serif">INTO SYSTEMS THAT BOOK ON AUTOPILOT</span>
        </h2>
        <div class="vault__top-actions">
          <a class="btn-solid" href="#contact">START PROJECT SURVEY</a>
          <a class="btn-outline btn-outline--dark" href="https://www.youtube.com/@automationwithabdullah" target="_blank" rel="noopener noreferrer">WATCH BUILDS ON YOUTUBE</a>
        </div>
      </div>

      <div class="vault__ribbon" aria-hidden="true">
        <div class="vault__ribbon-track">
          <span>54+ PROJECTS COMPLETED &nbsp;&#10022;&nbsp; 100% JOB SUCCESS &nbsp;&#10022;&nbsp; US &middot; UK &middot; AU &nbsp;&#10022;&nbsp; </span>
          <span>54+ PROJECTS COMPLETED &nbsp;&#10022;&nbsp; 100% JOB SUCCESS &nbsp;&#10022;&nbsp; US &middot; UK &middot; AU &nbsp;&#10022;&nbsp; </span>
          <span>54+ PROJECTS COMPLETED &nbsp;&#10022;&nbsp; 100% JOB SUCCESS &nbsp;&#10022;&nbsp; US &middot; UK &middot; AU &nbsp;&#10022;&nbsp; </span>
        </div>
      </div>

      <div class="vault-reel" id="vault-reel" style="--reel-p: 0;">
        <div class="vault-reel__stick">
          <div class="vault__track" id="vault-track">

            <article class="vault-card vault-card--01 reveal" data-bg="#0d241c">
              <span class="vault-card__ghost" aria-hidden="true">01</span>
              <div class="vault-card__media">
                <span class="vault-card__num">01</span>
                <img src="/v6/assets/work-ele-logistics.svg" alt="ELE Logistics driver recruitment funnel and AI intake pipeline" width="800" height="450">
              </div>
              <div class="vault-card__body">
                <span class="micro-label micro-label--accent">GOHIGHLEVEL &middot; APPS SCRIPT &middot; GEMINI AI &middot; A2P SMS</span>
                <h3>ELE Logistics Driver Funnel &amp; AI Intake</h3>
                <p>Automated Indeed driver lead capture, AI resume parsing, CRM pipeline routing, and compliant driver onboarding funnel for a US logistics fleet.</p>
                <a class="vault-card__link" href="#contact">Request similar build &rarr;</a>
              </div>
            </article>

            <article class="vault-card vault-card--02 reveal" data-bg="#10261d">
              <span class="vault-card__ghost" aria-hidden="true">02</span>
              <div class="vault-card__media">
                <span class="vault-card__num">02</span>
                <img src="/v6/assets/work-instant-lead-tap.svg" alt="Instant Lead Tap outbound engine: Instantly outbound, reply webhook, n8n routing, GoHighLevel pipeline and purchase stop" width="800" height="450">
              </div>
              <div class="vault-card__body">
                <span class="micro-label micro-label--accent">GOHIGHLEVEL &middot; INSTANTLY &middot; N8N &middot; WEBHOOKS</span>
                <h3>Instant Lead Tap Outbound &amp; GHL Engine</h3>
                <p>End-to-end cold outreach to GHL pipeline automation, live reply routing, warm follow-up sequences, and purchase-stop logic for The Office Manager.</p>
                <a class="vault-card__link" href="#contact">Request similar build &rarr;</a>
              </div>
            </article>

            <article class="vault-card vault-card--03 reveal" data-bg="#0c2219">
              <span class="vault-card__ghost" aria-hidden="true">03</span>
              <div class="vault-card__media">
                <span class="vault-card__num">03</span>
                <img src="/v6/assets/work-virtual-sales-dream.svg" alt="Virtual Sales Dream member portal and GoHighLevel funnel system" width="800" height="450">
              </div>
              <div class="vault-card__body">
                <span class="micro-label micro-label--accent">GOHIGHLEVEL &middot; MEMBERSHIP &middot; STRIPE &middot; AUTOMATIONS</span>
                <h3>Virtual Sales Dream Member Portal &amp; Funnels</h3>
                <p>Full client portal, coaching membership, automated onboarding, and high-converting funnel system built for Samantha Venegas.</p>
                <a class="vault-card__link" href="#contact">Request similar build &rarr;</a>
              </div>
            </article>

            <article class="vault-card vault-card--04 reveal" data-bg="#12281f">
              <span class="vault-card__ghost" aria-hidden="true">04</span>
              <div class="vault-card__media">
                <span class="vault-card__num">04</span>
                <img src="/v6/assets/work-teemai-rebuild.svg" alt="TeemAI enterprise HTML to GoHighLevel funnel rebuild" width="800" height="450">
              </div>
              <div class="vault-card__body">
                <span class="micro-label micro-label--accent">GOHIGHLEVEL &middot; CUSTOM CSS/JS &middot; FUNNELS</span>
                <h3>TeemAI Enterprise HTML-to-GHL Rebuild</h3>
                <p>232-hour pixel-accurate custom HTML funnel migration and CRM automation architecture for Greg Pitre's TeemAI.</p>
                <a class="vault-card__link" href="#contact">Request similar build &rarr;</a>
              </div>
            </article>

            <article class="vault-card vault-card--05 reveal" data-bg="#0e251c">
              <span class="vault-card__ghost" aria-hidden="true">05</span>
              <div class="vault-card__media">
                <span class="vault-card__num">05</span>
                <img src="/v6/assets/work-stealthseminar-api.svg" alt="StealthSeminar to GoHighLevel live webhook API bridge" width="800" height="450">
              </div>
              <div class="vault-card__body">
                <span class="micro-label micro-label--accent">NODE.JS &middot; LARAVEL &middot; WEBHOOKS &middot; GHL API</span>
                <h3>StealthSeminar to GHL Live Webhook API</h3>
                <p>Custom real-time webinar attendance sync into GoHighLevel pipelines and segmented follow-ups, delivered in under 24 hours.</p>
                <a class="vault-card__link" href="#contact">Request similar build &rarr;</a>
              </div>
            </article>

            <article class="vault-card vault-card--06 reveal" data-bg="#13291f">
              <span class="vault-card__ghost" aria-hidden="true">06</span>
              <div class="vault-card__media">
                <span class="vault-card__num">06</span>
                <img src="/v6/assets/work-executive-smash.jpg" alt="Executive Smash Repairs AI Voice and GoHighLevel CRM pipeline" width="800" height="450">
              </div>
              <div class="vault-card__body">
                <span class="micro-label micro-label--accent">ELEVENLABS VOICE AI &middot; TWILIO &middot; GOHIGHLEVEL</span>
                <h3>Executive Smash Repairs AI Voice &amp; CRM</h3>
                <p>24/7 AI phone reception, repair quote intake, call transcription, and automated CRM booking for an Australian smash repair leader.</p>
                <a class="vault-card__link" href="/work/executive-smash-repairs-workflow-automation">Read case study &rarr;</a>
              </div>
            </article>

            <article class="vault-card vault-card--07 reveal" data-bg="#0b2118">
              <span class="vault-card__ghost" aria-hidden="true">07</span>
              <div class="vault-card__media">
                <span class="vault-card__num">07</span>
                <img src="/v6/assets/work-american-life.svg" alt="American Life Insurance CRM architecture: agency snapshot, multi-subaccount provisioning, lead routing, automated follow-up" width="800" height="450">
              </div>
              <div class="vault-card__body">
                <span class="micro-label micro-label--accent">GOHIGHLEVEL &middot; AGENCY SNAPSHOTS &middot; AUTOMATIONS</span>
                <h3>American Life Insurance Multi-Subaccount Setup</h3>
                <p>Scalable multi-agent CRM architecture, lead routing, and automated follow-up workflows across insurance teams.</p>
                <a class="vault-card__link" href="/work/american-life-insurance-lead-appointment-automation">Read case study &rarr;</a>
              </div>
            </article>

          </div>
          <div class="vault__hud" aria-label="Projects scroll progress">
            <span class="micro-label micro-label--accent" id="vault-counter">01 / 07</span>
            <div class="vault__hud-bar"><span id="vault-bar-fill"></span></div>
            <span class="vault__hud-title" id="vault-active-name">ELE Logistics Funnel</span>
          </div>
        </div>
      </div>

      <div class="wrap">
        <div class="walk-strip reveal">
          <a class="walk-pill" href="https://cap.so/s/pm12m2pc9fwnxmw" target="_blank" rel="noopener noreferrer">
            <span class="walk-pill__play">&#9654;</span>
            <div>
              <strong>CRM Setup Walkthrough</strong>
              <span>Pipelines, follow-ups &amp; calendars</span>
            </div>
          </a>
          <a class="walk-pill" href="https://cap.so/s/4wrbjgegz639jyp" target="_blank" rel="noopener noreferrer">
            <span class="walk-pill__play">&#9654;</span>
            <div>
              <strong>Voice AI Booking Demo</strong>
              <span>Live qualification &amp; CRM update</span>
            </div>
          </a>
          <a class="walk-pill" href="https://cap.so/s/zqvt3pgejwhdqfb" target="_blank" rel="noopener noreferrer">
            <span class="walk-pill__play">&#9654;</span>
            <div>
              <strong>n8n Custom Integrations</strong>
              <span>Connecting GHL beyond native tools</span>
            </div>
          </a>
        </div>
      </div>
    </section>

    <!-- 7. 3D ROTATING TEXT BELT -->
    <section class="turb turb--belt" id="gallery" data-turb data-nav-theme="light" style="--rings: 2;" aria-label="Clients, platforms, and project work">
      <ul class="sr-only">
        <li>GoHighLevel</li>
        <li>ElevenLabs</li>
        <li>n8n</li>
        <li>Twilio</li>
        <li>Vapi</li>
        <li>Upwork</li>
        <li>The Office Manager</li>
        <li>American Life Insurance</li>
        <li>Storybook Experience</li>
        <li>Aptoro</li>
        <li>Executive Smash</li>
        <li>ELE Logistics</li>
        <li>Instant Lead Tap</li>
        <li>Virtual Sales Dream</li>
        <li>TeemAI</li>
        <li>StealthSeminar</li>
      </ul>
      <div class="turb__stage" aria-hidden="true">
        <div class="turb__scene">
          <span class="turb__veil"></span>
          <p class="turb__ring turb__ring--a" data-dir="1">
            <span class="turb__w">GoHighLevel</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">ElevenLabs</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">n8n</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">Twilio</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">Vapi</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">Upwork</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">LinkedIn</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">YouTube</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">Fiverr</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">GoHighLevel</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">ElevenLabs</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">n8n</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">Twilio</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">Vapi</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">Upwork</span><span class="turb__u turb__star">&#10022;</span>
          </p>
          <p class="turb__ring turb__ring--b" data-dir="-1">
            <span class="turb__w">The Office Manager</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">American Life</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">Storybook Experience</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">Aptoro</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">Executive Smash</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">ELE Logistics</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">Instant Lead Tap</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">Virtual Sales Dream</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">TeemAI</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">StealthSeminar</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">The Office Manager</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">American Life</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">Aptoro</span><span class="turb__u turb__star">&#10022;</span>
            <span class="turb__w">Executive Smash</span><span class="turb__u turb__star">&#10022;</span>
          </p>
        </div>
      </div>
    </section>

    <!-- 8. FOLLOW ME AND 3D PHOTO CAROUSEL -->
    <section class="social" id="social" data-nav-theme="light">
      <h2 class="h-stack h-stack--center reveal">
        <b>Follow me on</b>
        <i><span class="h-stack__rule" aria-hidden="true"></span>Social media<span class="h-stack__rule" aria-hidden="true"></span></i>
      </h2>
      <ul class="social__links reveal">
        <li><a href="https://www.upwork.com/freelancers/~01af865d8b1f985f2a" target="_blank" rel="noopener noreferrer">Upwork</a></li>
        <li><a href="https://www.linkedin.com/in/dev-md-abdullah/" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
        <li><a href="https://www.youtube.com/@automationwithabdullah" target="_blank" rel="noopener noreferrer">YouTube</a></li>
        <li><a href="https://www.fiverr.com/s/d0De5Nz" target="_blank" rel="noopener noreferrer">Fiverr</a></li>
      </ul>
      <div class="arc" data-arc>
        <ul class="arc__scene">
          <li class="arc__card" style="--i: -3;">
            <div class="arc__pic"><img class="pic" src="/v6/assets/about-portrait.jpg" alt="Md Abdullah seated outdoors in a brown jacket" width="900" height="1125"></div>
          </li>
          <li class="arc__card" style="--i: -2;">
            <div class="arc__pic"><img class="pic" src="/v6/assets/fan-1.jpg" alt="Md Abdullah outdoors in sunglasses and a brown jacket" width="520" height="720"></div>
          </li>
          <li class="arc__card" style="--i: -1;">
            <div class="arc__pic"><img class="pic" src="/v6/assets/fan-2.jpg" alt="Md Abdullah looking aside in sunglasses and a brown jacket" width="520" height="720"></div>
          </li>
          <li class="arc__card" style="--i: 0;">
            <div class="arc__pic"><img class="pic" src="/v6/assets/fan-3.jpg" alt="Md Abdullah seated on a bench above the clouds" width="560" height="780"></div>
          </li>
          <li class="arc__card" style="--i: 1;">
            <div class="arc__pic"><img class="pic" src="/v6/assets/fan-4.jpg" alt="Md Abdullah smiling outdoors under a blue sky" width="520" height="720"></div>
          </li>
          <li class="arc__card" style="--i: 2;">
            <div class="arc__pic"><img class="pic" src="/v6/assets/fan-5.jpg" alt="Md Abdullah seated on a swing by the water" width="520" height="720"></div>
          </li>
          <li class="arc__card" style="--i: 3;">
            <div class="arc__pic"><img class="pic" src="/v6/assets/about-editorial.jpg" alt="Md Abdullah close portrait under a clear blue sky" width="1000" height="1250"></div>
          </li>
        </ul>
      </div>
      <p class="social__cta-wrap reveal">
        <a class="btn-solid social__btn" href="#contact">START PROJECT SURVEY</a>
        <a class="btn-outline btn-outline--dark social__btn" href="https://calendar.app.google/G5UCGXvNt8g1E7626" target="_blank" rel="noopener noreferrer">BOOK FREE 15-MIN CALL</a>
      </p>
    </section>

    <!-- 8. INTERACTIVE 4-STEP SURVEY CONTACT SECTION (Gui's dark/cream split card + Abdullah's tap-to-pick survey!) -->
    <section class="contact-section" id="contact" data-nav-theme="light">
      <div class="wrap">
        <div class="survey-shell reveal">
          <!-- Left Dark Forest Panel -->
          <aside class="survey-left">
            <div class="survey-left__top">
              <div class="survey-step-badge" id="survey-step-badge">STEP 01 OF 04</div>
              <div class="survey-progress-track">
                <div class="survey-progress-fill" id="survey-progress-fill" style="width: 25%"></div>
              </div>
              <h2 class="survey-left__title">
                <span>LET'S</span>
                <em>BUILD.</em>
              </h2>
              <p class="survey-left__sub">Skip the boring wall of text. Tap your options in 20 seconds and share minimal contact info at the end.</p>

              <!-- Live Summary Receipt -->
              <div class="survey-receipt" id="survey-receipt">
                <span class="micro-label micro-label--accent">YOUR PROJECT BRIEF</span>
                <ul class="receipt-list" id="receipt-list">
                  <li data-slot="need"><span>Need:</span> <strong class="is-empty">Pick on Step 1</strong></li>
                  <li data-slot="stage"><span>Setup:</span> <strong class="is-empty">Pick on Step 2</strong></li>
                  <li data-slot="timeline"><span>Timeline:</span> <strong class="is-empty">Pick on Step 3</strong></li>
                </ul>
              </div>
            </div>

            <div class="survey-left__bottom">
              <div class="rate-pills">
                <span>$15/hr Direct</span>
                <span>$17.25/hr Upwork</span>
              </div>
              <div class="personal-note">
                <img src="/v6/assets/avatar.jpg" alt="Md Abdullah" width="44" height="44">
                <div>
                  <strong>Md Abdullah</strong>
                  <span>Replies come from me personally, not a bot.</span>
                </div>
              </div>
              <a class="direct-call-link" href="https://calendar.app.google/G5UCGXvNt8g1E7626" target="_blank" rel="noopener noreferrer">
                Prefer to talk live? Book a free 15-min call &rarr;
              </a>
            </div>
          </aside>

          <!-- Right Warm Paper Interactive Survey Panel -->
          <div class="survey-right">
            <form id="project-survey-form" novalidate>
              <!-- STEP 1 -->
              <div class="survey-pane is-active" data-step="1">
                <p class="survey-q-num">01 / WHAT DO YOU NEED HELP WITH?</p>
                <h3 class="survey-q-title">Pick what we are building together</h3>
                <div class="option-grid">
                  <button class="opt-card" type="button" data-field="need" data-value="GoHighLevel CRM & Pipelines">
                    <span class="opt-icon">&#9881;</span>
                    <strong>GoHighLevel CRM &amp; Pipelines</strong>
                    <small>Stages, follow-up, calendars &amp; snapshots</small>
                  </button>
                  <button class="opt-card" type="button" data-field="need" data-value="AI Voice Receptionist">
                    <span class="opt-icon">&#9742;</span>
                    <strong>AI Voice Receptionist</strong>
                    <small>24/7 inbound/outbound AI phone assistant</small>
                  </button>
                  <button class="opt-card" type="button" data-field="need" data-value="n8n & Workflow Automation">
                    <span class="opt-icon">&#8644;</span>
                    <strong>n8n &amp; Workflow Automation</strong>
                    <small>Custom APIs, webhooks &amp; cross-app sync</small>
                  </button>
                  <button class="opt-card" type="button" data-field="need" data-value="Funnel or Website Fix">
                    <span class="opt-icon">&#9998;</span>
                    <strong>Funnel or Website Fix</strong>
                    <small>Landing pages, forms &amp; conversion polish</small>
                  </button>
                  <button class="opt-card opt-card--wide" type="button" data-field="need" data-value="Full System Build">
                    <span class="opt-icon">&#10022;</span>
                    <strong>Full System Build (CRM + Voice AI + Automation)</strong>
                    <small>Complete lead-to-booking machine built end to end</small>
                  </button>
                </div>
              </div>

              <!-- STEP 2 -->
              <div class="survey-pane" data-step="2" hidden>
                <p class="survey-q-num">02 / CURRENT SETUP</p>
                <h3 class="survey-q-title">Where is your setup right now?</h3>
                <div class="option-grid">
                  <button class="opt-card" type="button" data-field="stage" data-value="Starting from scratch">
                    <span class="opt-icon">&#10023;</span>
                    <strong>Starting from scratch</strong>
                    <small>Clean slate, ready to build it right the first time</small>
                  </button>
                  <button class="opt-card" type="button" data-field="stage" data-value="Existing setup is messy">
                    <span class="opt-icon">&#9874;</span>
                    <strong>Existing setup is messy</strong>
                    <small>Workflows misfiring, leads slipping through cracks</small>
                  </button>
                  <button class="opt-card" type="button" data-field="stage" data-value="Scaling client sub-accounts">
                    <span class="opt-icon">&#9650;</span>
                    <strong>Scaling client sub-accounts</strong>
                    <small>Agency needing repeatable snapshots &amp; AI rollouts</small>
                  </button>
                  <button class="opt-card" type="button" data-field="stage" data-value="Urgent fix needed">
                    <span class="opt-icon">&#9889;</span>
                    <strong>Urgent fix needed</strong>
                    <small>Something live needs fast troubleshooting</small>
                  </button>
                </div>
              </div>

              <!-- STEP 3 -->
              <div class="survey-pane" data-step="3" hidden>
                <p class="survey-q-num">03 / TIMELINE &amp; ENGAGEMENT</p>
                <h3 class="survey-q-title">How fast and how do you prefer to work?</h3>
                <div class="option-grid">
                  <button class="opt-card" type="button" data-field="timeline" data-value="Urgent this week">
                    <span class="opt-icon">&#9201;</span>
                    <strong>Urgent this week</strong>
                    <small>Need kickoff and momentum right away</small>
                  </button>
                  <button class="opt-card" type="button" data-field="timeline" data-value="Launching this month">
                    <span class="opt-icon">&#128197;</span>
                    <strong>Launching this month</strong>
                    <small>Steady build, test, and smooth handover</small>
                  </button>
                  <button class="opt-card" type="button" data-field="timeline" data-value="Hourly ($15/hr Direct or $17.25/hr Upwork)">
                    <span class="opt-icon">&#9733;</span>
                    <strong>Hourly ($15/hr Direct or $17.25/hr Upwork)</strong>
                    <small>Flexible ongoing support &amp; builds</small>
                  </button>
                  <button class="opt-card" type="button" data-field="timeline" data-value="Fixed project scope">
                    <span class="opt-icon">&#10003;</span>
                    <strong>Fixed project scope</strong>
                    <small>Clear deliverables and flat milestone price</small>
                  </button>
                </div>
              </div>

              <!-- STEP 4: MINIMAL CONTACT INFO -->
              <div class="survey-pane" data-step="4" hidden>
                <p class="survey-q-num">04 / FINAL STEP &middot; MINIMAL CONTACT INFO</p>
                <h3 class="survey-q-title">Where should I send your plan?</h3>

                <div class="selected-chips" id="selected-chips"></div>

                <div class="minimal-fields">
                  <label class="min-field">
                    <span>FIRST NAME *</span>
                    <input type="text" id="contact-name" name="name" placeholder="e.g. Chris" required autocomplete="given-name">
                  </label>
                  <label class="min-field">
                    <span>EMAIL OR WHATSAPP / SLACK *</span>
                    <input type="text" id="contact-reach" name="reach" placeholder="you@company.com or +1 555..." required>
                  </label>
                  <label class="min-field min-field--full">
                    <span>OPTIONAL 1-LINE NOTE</span>
                    <input type="text" id="contact-note" name="note" placeholder="Anything quick I should know before replying?">
                  </label>
                </div>

              </div>

              <!-- HONEST READY-TO-SEND STATE -->
              <div class="survey-pane survey-done" data-step="5" hidden>
                <div class="done-badge">&#10003;</div>
                <p class="survey-q-num">BRIEF READY TO SEND</p>
                <h3 class="survey-q-title">Ready to send, <span id="done-name">friend</span>.</h3>
                <p class="done-copy">Your project brief is compiled below. Send it directly via email, copy it to paste into Slack or WhatsApp, or jump straight onto a quick call.</p>
                <div class="selected-chips" id="done-chips"></div>
                <pre class="done-summary" id="done-summary"></pre>
                <div class="done-actions">
                  <a class="btn-solid" id="done-mailto" href="mailto:abdullah.dev.it@gmail.com">SEND VIA EMAIL</a>
                  <button class="btn-ghost-ink" type="button" id="done-copy">COPY BRIEF</button>
                  <a class="btn-ghost-ink" href="https://calendar.app.google/G5UCGXvNt8g1E7626" target="_blank" rel="noopener noreferrer">BOOK A 15-MIN CALL</a>
                  <button class="btn-back" type="button" id="survey-reset">START ANOTHER BRIEF</button>
                </div>
              </div>

              <p class="survey-error" id="survey-error" role="alert" hidden></p>

              <!-- Survey Footer Controls -->
              <div class="survey-nav" id="survey-nav">
                <button class="btn-back" type="button" id="survey-back" hidden>&larr; Back</button>
                <div class="survey-nav__right">
                  <button class="btn-solid" type="button" id="survey-next">NEXT STEP &rarr;</button>
                  <button class="btn-solid" type="submit" id="survey-submit" hidden>SEND PROJECT BRIEF &rarr;</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  </main>

  <div class="foot__rise" id="foot-rise" aria-hidden="true"><i></i><b></b></div>

  <!-- 9. EDITORIAL DARK FOOTER (mirrors guiferreira.com/en/ footer + spinning circular stamp!) -->
  <footer class="foot" data-nav-theme="dark">
    <div class="wrap foot__inner">
      <div class="foot__top">
        <div class="foot__hero">
          <div class="foot__sig">
            <img src="/v6/assets/ma-mark.svg" alt="" width="34" height="34">
            <span>Md <em>Abdullah</em></span>
          </div>
          <h2 class="foot__title">
            <span class="foot__sans">I BUILD SYSTEMS</span>
            <span class="foot__serif">THAT NEVER SLEEP.</span>
          </h2>
          <div class="foot__ctas">
            <a class="btn-solid" href="#contact">START PROJECT SURVEY</a>
            <a class="btn-outline btn-outline--dark" href="https://calendar.app.google/G5UCGXvNt8g1E7626" target="_blank" rel="noopener noreferrer">BOOK FREE 15-MIN CALL</a>
          </div>
        </div>

        <div class="foot__right-visuals">
          <!-- Spinning Circular Stamp CTA (signature foot-spin animation!) -->
          <a class="spin-stamp" href="#contact" aria-label="Start your project survey">
          <svg class="spin-stamp__svg" viewBox="0 0 180 180" aria-hidden="true">
            <defs>
              <path id="stampCirclePath" d="M 90, 90 m -66, 0 a 66,66 0 1,1 132,0 a 66,66 0 1,1 -132,0"/>
            </defs>
            <text>
              <textPath href="#stampCirclePath" startOffset="0%">
                CLICK HERE TO BUILD SOMETHING AMAZING &#10022; CLICK HERE &#10022;&nbsp;
              </textPath>
            </text>
          </svg>
          <span class="spin-stamp__core" aria-hidden="true">&#8599;</span>
          </a>
          <figure class="foot__portrait">
            <img src="/v6/assets/avatar.jpg" alt="Md Abdullah portrait" width="400" height="400">
          </figure>
        </div>
      </div>

      <div class="foot__cols">
        <nav aria-label="Footer pages">
          <span class="micro-label micro-label--muted">PAGES</span>
          <a href="#about">ABOUT</a>
          <a href="#reviews">REVIEWS</a>
          <a href="#voice-demos">VOICE AI</a>
          <a href="#work">PROJECTS</a>
          <a href="#contact">SURVEY</a>
        </nav>
        <nav aria-label="Social links">
          <span class="micro-label micro-label--muted">CONNECT</span>
          <a href="https://www.upwork.com/freelancers/~01af865d8b1f985f2a" target="_blank" rel="noopener noreferrer">UPWORK</a>
          <a href="https://www.linkedin.com/in/dev-md-abdullah/" target="_blank" rel="noopener noreferrer">LINKEDIN</a>
          <a href="https://www.youtube.com/@automationwithabdullah" target="_blank" rel="noopener noreferrer">YOUTUBE</a>
          <a href="https://www.fiverr.com/s/d0De5Nz" target="_blank" rel="noopener noreferrer">FIVERR</a>
        </nav>
      </div>

      <div class="foot__bottom">
        <span>&copy; 2026 Md Abdullah &middot; Dhaka (UTC+6) &middot; US, UK &amp; AU business hours</span>
        <a class="back-top" href="#topo">BACK TO TOP &uarr;</a>
      </div>
    </div>
  </footer>

  <!-- Cap.so Intro Video Modal -->
  <div class="video-modal" id="video-modal" role="dialog" aria-modal="true" aria-labelledby="video-modal-title" hidden>
    <div class="video-modal__backdrop" data-close-video></div>
    <div class="video-modal__panel">
      <div class="video-modal__head">
        <strong id="video-modal-title">Intro video from Md Abdullah (5:00)</strong>
        <button class="video-modal__close" type="button" data-close-video aria-label="Close video">&times;</button>
      </div>
      <div class="video-modal__frame">
        <iframe id="video-modal-iframe" title="Md Abdullah intro video" allow="autoplay; fullscreen; picture-in-picture"></iframe>
      </div>
    </div>
  </div>`;
