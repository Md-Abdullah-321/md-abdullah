/**
 * Single source of truth for the v6 landing page content.
 *
 * Editable from the admin dashboard and stored as a JSONB row in
 * `v6_home_content`. Every field falls back to the verified defaults below.
 */

export interface V6NavLink {
  label: string;
  href: string;
}

export interface V6NavSocialLink {
  label: string;
  href: string;
}

export interface V6NavContent {
  brandMarkUrl: string;
  brandName: string;
  handleLabel: string;
  handleHref: string;
  links: V6NavLink[];
  desktopCtaLabel: string;
  desktopCtaHref: string;
  mobileDrawerLabel: string;
  mobileDrawerHref: string;
  mobilePrimaryCtaLabel: string;
  mobilePrimaryCtaHref: string;
  mobileSecondaryCtaLabel: string;
  mobileSecondaryCtaHref: string;
  socialLinks: V6NavSocialLink[];
}

export interface V6HeroLaurel {
  titleLine1: string;
  titleLine2: string;
  sub: string;
}

export type V6HeroToolIcon =
  | "gohighlevel"
  | "elevenlabs"
  | "n8n"
  | "twilio"
  | "word";

export interface V6HeroTool {
  name: string;
  ariaLabel: string;
  icon: V6HeroToolIcon;
}

export interface V6HeroContent {
  marqueeSerifText: string;
  marqueeStats: string[];
  portraitUrl: string;
  portraitAlt: string;
  signatureText: string;
  kicker: string;
  headlineSansLine1: string;
  headlineSansLine2: string;
  headlineSerif: string;
  ruleLabel: string;
  ruleRest: string;
  trustPill: string;
  platformsAriaLabel: string;
  tools: V6HeroTool[];
  laurels: V6HeroLaurel[];
  certMarkUrl: string;
  certBadgeTitle: string;
  certBadgeSub: string;
  bookingUrl: string;
  introVideoTitle: string;
  introVideoIframeTitle: string;
  introVideoEmbedUrl: string;
}

export interface V6LitWord {
  text: string;
  accent: boolean;
}

export interface V6ManifestoContent {
  eyebrow: string;
  headlineLine1: V6LitWord[];
  headlineLine2: V6LitWord[];
  subcopyLine1: string;
  subcopyLine2: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
}

export interface V6AboutStat {
  top: string;
  value: string;
  suffix: string;
  label: string;
}

export interface V6AboutContent {
  photoUrl: string;
  photoAlt: string;
  eyebrow: string;
  leadBefore: string;
  leadItalic: string;
  leadAfter: string;
  boldParagraph: string;
  bodyParagraph: string;
  videoButtonLabel: string;
  stats: V6AboutStat[];
}

export interface V6TestimonialQuote {
  quote: string;
  author: string;
  role: string;
  meta: string;
  initials: string;
}

export interface V6FloatingImage {
  url: string;
  alt: string;
  caption: string;
}

export interface V6TestimonialsContent {
  eyebrow: string;
  items: V6TestimonialQuote[];
  floatingImages: V6FloatingImage[];
}

export interface V6TranscriptTurn {
  speaker: string;
  start: number;
  end: number;
  text: string;
}

export interface V6VoiceTrack {
  id: string;
  tabLabel: string;
  title: string;
  tag: string;
  duration: string;
  durationSec: number;
  audioUrl: string;
  transcript: V6TranscriptTurn[];
}

export interface V6Capability {
  num: string;
  label: string;
  title: string;
  description: string;
  tags: string[];
  ctaLabel: string;
  ctaHref: string;
  prefillNeed: string;
}

export interface V6IndexItem {
  title: string;
  description: string;
}

export interface V6EditorialIndex {
  heading: string;
  columns: V6IndexItem[][];
  ctaLabel: string;
  ctaHref: string;
}

export interface V6VoiceStudioContent {
  eyebrow: string;
  heading: string;
  subcopy: string;
  transcriptPillPlaceholder: string;
  tracks: V6VoiceTrack[];
  capabilities: V6Capability[];
  editorialIndex: V6EditorialIndex;
}

export interface V6VaultProject {
  title: string;
  hudTitle: string;
  tag: string;
  summary: string;
  imageUrl: string;
  imageAlt: string;
  metrics: string[];
  linkLabel: string;
  linkHref: string;
  openInNewTab: boolean;
}

export interface V6WalkPill {
  title: string;
  description: string;
  href: string;
}

export interface V6VaultContent {
  eyebrow: string;
  heading: string;
  subcopy: string;
  marqueeItems: string[];
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  projects: V6VaultProject[];
  walkPills: V6WalkPill[];
}

export interface V6BeltContent {
  ring1: string[];
  ring2: string[];
  screenReaderItems: string[];
}

export interface V6SocialLink {
  label: string;
  handle: string;
  href: string;
}

export interface V6SocialPhoto {
  url: string;
  alt: string;
  width: number;
  height: number;
}

export interface V6SocialContent {
  eyebrow: string;
  heading: string;
  subcopy: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  links: V6SocialLink[];
  carouselPhotos: V6SocialPhoto[];
}

export interface V6ContactOption {
  icon: string;
  label: string;
  value: string;
  description: string;
  wide: boolean;
}

export interface V6ContactStep {
  numLabel: string;
  title: string;
  field: string;
  options: V6ContactOption[];
}

export interface V6ContactStep4 {
  numLabel: string;
  title: string;
  nameLabel: string;
  namePlaceholder: string;
  reachLabel: string;
  reachPlaceholder: string;
  noteLabel: string;
  notePlaceholder: string;
  submitLabel: string;
}

export interface V6ContactDone {
  eyebrow: string;
  titlePrefix: string;
  body: string;
  emailButtonLabel: string;
  copyButtonLabel: string;
  bookCallLabel: string;
  bookCallHref: string;
  resetButtonLabel: string;
}

export interface V6ContactContent {
  title: string;
  subcopy: string;
  receiptLabel: string;
  receiptNeedLabel: string;
  receiptSetupLabel: string;
  receiptTimelineLabel: string;
  receiptEmptyNeed: string;
  receiptEmptySetup: string;
  receiptEmptyTimeline: string;
  rates: string[];
  avatarUrl: string;
  avatarAlt: string;
  avatarName: string;
  avatarRole: string;
  directCallLabel: string;
  directCallHref: string;
  recipientEmail: string;
  backLabel: string;
  nextLabel: string;
  steps: V6ContactStep[];
  step4: V6ContactStep4;
  done: V6ContactDone;
}

export interface V6FooterContent {
  brandMarkUrl: string;
  brandName: string;
  portraitUrl: string;
  portraitAlt: string;
  headline: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  stampText: string;
  stampAriaLabel: string;
  pagesLabel: string;
  pageLinks: V6NavLink[];
  connectLabel: string;
  socialLinks: V6NavLink[];
  email: string;
  location: string;
  copyright: string;
  backToTopLabel: string;
}

export interface V6HomeContent {
  nav: V6NavContent;
  hero: V6HeroContent;
  manifesto: V6ManifestoContent;
  about: V6AboutContent;
  testimonials: V6TestimonialsContent;
  voiceStudio: V6VoiceStudioContent;
  vault: V6VaultContent;
  belt: V6BeltContent;
  social: V6SocialContent;
  contact: V6ContactContent;
  footer: V6FooterContent;
}

const BOOKING_URL = "https://calendar.app.google/G5UCGXvNt8g1E7626";
const UPWORK_URL = "https://www.upwork.com/freelancers/~01af865d8b1f985f2a";
const LINKEDIN_URL = "https://www.linkedin.com/in/dev-md-abdullah/";
const YOUTUBE_URL = "https://www.youtube.com/@automationwithabdullah";
const FIVERR_URL = "https://www.fiverr.com/s/d0De5Nz";
const INTRO_VIDEO_EMBED_URL = "https://cap.so/embed/mqtf291b8cnr3ma?autoplay=1";
const RECIPIENT_EMAIL = "abdullah.dev.it@gmail.com";

export const DEFAULT_V6_HOME_CONTENT: V6HomeContent = {
  nav: {
    brandMarkUrl: "/v6/assets/ma-mark.svg",
    brandName: "Md Abdullah",
    handleLabel: "@mdabdullah",
    handleHref: UPWORK_URL,
    links: [
      { label: "ABOUT", href: "#about" },
      { label: "REVIEWS", href: "#reviews" },
      { label: "VOICE AI", href: "#voice-demos" },
      { label: "PROJECTS", href: "#work" },
      { label: "LET'S TALK", href: "#contact" },
    ],
    desktopCtaLabel: "CONTACT",
    desktopCtaHref: "#contact",
    mobileDrawerLabel: "LET'S TALK",
    mobileDrawerHref: "#contact",
    mobilePrimaryCtaLabel: "BOOK FREE 15-MIN CALL",
    mobilePrimaryCtaHref: BOOKING_URL,
    mobileSecondaryCtaLabel: "LET'S TALK",
    mobileSecondaryCtaHref: "#contact",
    socialLinks: [
      { label: "Upwork", href: UPWORK_URL },
      { label: "LinkedIn", href: LINKEDIN_URL },
      { label: "YouTube", href: YOUTUBE_URL },
      { label: "Fiverr", href: FIVERR_URL },
    ],
  },
  hero: {
    marqueeSerifText: "I build GHL & AI systems that convert",
    marqueeStats: ["54+ Projects", "603 Hours", "100% Job Success", "3+ Years"],
    portraitUrl: "/v6/assets/about-portrait.jpg",
    portraitAlt: "Md Abdullah portrait",
    signatureText: "Abdullah",
    kicker: "Md Abdullah",
    headlineSansLine1: "AI AUTOMATION & GHL",
    headlineSansLine2: "SYSTEMS ARCHITECT",
    headlineSerif: "FOR MODERN TEAMS",
    ruleLabel: "54+ PROJECTS COMPLETED",
    ruleRest: "US, UK & AU BUSINESSES",
    trustPill: "Upwork Top Rated · 100% JSS · 4.9/5 · 3+ Yrs",
    platformsAriaLabel: "Core platforms",
    tools: [
      { name: "GoHighLevel", ariaLabel: "GoHighLevel", icon: "gohighlevel" },
      { name: "ElevenLabs", ariaLabel: "ElevenLabs", icon: "elevenlabs" },
      { name: "n8n", ariaLabel: "n8n", icon: "n8n" },
      { name: "twilio", ariaLabel: "Twilio", icon: "twilio" },
      { name: "Upwork", ariaLabel: "Upwork", icon: "word" },
    ],
    laurels: [
      {
        titleLine1: "Upwork Top Rated",
        titleLine2: "100% Job Success",
        sub: "603 HOURS WORKED",
      },
      {
        titleLine1: "4.9 / 5.0 Stars",
        titleLine2: "20 Client Reviews",
        sub: "VERIFIED CLIENTS",
      },
    ],
    certMarkUrl: "/v6/assets/ma-mark.svg",
    certBadgeTitle: "3+ Years Specialist",
    certBadgeSub: "GOHIGHLEVEL & VOICE AI",
    bookingUrl: BOOKING_URL,
    introVideoTitle: "Intro video from Md Abdullah (5:00)",
    introVideoIframeTitle: "Md Abdullah intro video",
    introVideoEmbedUrl: INTRO_VIDEO_EMBED_URL,
  },
  manifesto: {
    eyebrow: "BUSINESSES COME TO ME FOR MY ABILITY TO",
    headlineLine1: [
      { text: "AUTOMATE THE", accent: false },
      { text: "BUSYWORK", accent: true },
    ],
    headlineLine2: [
      { text: "AND ANSWER", accent: false },
      { text: "EVERY CALL.", accent: true },
    ],
    subcopyLine1:
      "In a world where missed calls and slow follow-up cost real deals,",
    subcopyLine2:
      "having an AI and GoHighLevel system built right is your unfair advantage.",
    primaryCtaLabel: "LET'S TALK",
    primaryCtaHref: "#contact",
    secondaryCtaLabel: "BOOK FREE 15-MIN CALL",
    secondaryCtaHref: BOOKING_URL,
  },
  about: {
    photoUrl: "/v6/assets/about-editorial.jpg",
    photoAlt: "Md Abdullah smiling outdoors under a clear blue sky",
    eyebrow: "ABOUT ME",
    leadBefore: "I'm Md Abdullah,",
    leadItalic: "a GoHighLevel and AI Voice specialist",
    leadAfter: "building systems that book leads while you sleep.",
    boldParagraph:
      "For 3+ years, I've helped agencies and service businesses turn messy pipelines into reliable, automated machines.",
    bodyParagraph:
      "I've delivered 54 completed projects across US, UK, and Australian businesses, from AI phone receptionists that qualify and book callers to end-to-end GoHighLevel CRM pipelines and custom n8n integrations. Every system is tested with live calls and handed over cleanly so your team can rely on it from day one.",
    videoButtonLabel: "Watch 5:00 Intro Video",
    stats: [
      { top: "UPWORK", value: "100", suffix: "%", label: "JOB SUCCESS" },
      { top: "20 REVIEWS", value: "4.9", suffix: "", label: "CLIENT RATING" },
      { top: "DELIVERED", value: "54", suffix: "", label: "PROJECTS BUILT" },
      { top: "EXPERIENCE", value: "3", suffix: "+", label: "YEARS IN GHL & AI" },
    ],
  },
  testimonials: {
    eyebrow: "TESTIMONIALS",
    items: [
      {
        quote:
          "MD is an absolute pleasure to work with. He is talented, polite and enthusiastic. His communication is excellent and I look forward to working with him long term. I give him my strongest recommendation.",
        author: "Chris Cantell",
        role: "The Office Manager",
        meta: "The Office Manager · Upwork",
        initials: "CC",
      },
      {
        quote:
          "I can't recommend this developer highly enough. From start to finish, he went far beyond what was originally outlined in the project. The level of support, professionalism, and attention to detail was outstanding.",
        author: "Samantha Venegas",
        role: "American Life Insurance",
        meta: "American Life Insurance · Upwork",
        initials: "SV",
      },
      {
        quote:
          "Fantastic experience working with MD. He helped me completely recreate a website inside GHL, and his communication and work ethic were outstanding from start to finish.",
        author: "Greg Pitre",
        role: "Storybook Experience",
        meta: "Storybook Experience · Upwork",
        initials: "GP",
      },
      {
        quote:
          "Abdullah did an excellent job supporting us with our GoHighLevel (GHL) project. He was highly professional, communicated clearly, and delivered all tasks in a timely and efficient manner.",
        author: "Ardy",
        role: "Aptoro",
        meta: "Aptoro · Direct client",
        initials: "AR",
      },
      {
        quote:
          "Md knows his stuff and delivered exactly what I needed. I would definitely rehire him again.",
        author: "Upwork Client",
        role: "GoHighLevel Deliverability",
        meta: "Mailgun setup for GoHighLevel · Upwork",
        initials: "UC",
      },
    ],
    floatingImages: [
      {
        url: "/v6/assets/work-instant-lead-tap.svg",
        alt: "Instant Lead Tap outbound engine",
        caption: "Instant Lead Tap",
      },
      {
        url: "/v6/assets/work-american-life.svg",
        alt: "American Life Insurance CRM architecture",
        caption: "American Life Insurance",
      },
      {
        url: "/v6/assets/work-ele-logistics.svg",
        alt: "ELE Logistics driver recruitment funnel",
        caption: "ELE Logistics",
      },
      {
        url: "/v6/assets/work-virtual-sales-dream.svg",
        alt: "Virtual Sales Dream member portal",
        caption: "Virtual Sales Dream",
      },
      {
        url: "/v6/assets/work-teemai-rebuild.svg",
        alt: "TeemAI HTML to GoHighLevel rebuild",
        caption: "TeemAI Rebuild",
      },
      {
        url: "/v6/assets/work-stealthseminar-api.svg",
        alt: "StealthSeminar to GoHighLevel webhook bridge",
        caption: "StealthSeminar API",
      },
      {
        url: "/v6/assets/work-executive-smash.jpg",
        alt: "Executive Smash Repairs voice and CRM pipeline",
        caption: "Executive Smash",
      },
      {
        url: "/v6/assets/work-demo-agent-suite.jpg",
        alt: "Voice AI demo agent suite",
        caption: "Demo Agent Suite",
      },
    ],
  },
  voiceStudio: {
    eyebrow: "HEAR IT IN ACTION:",
    heading: "3 LIVE AI PHONE CALLS",
    subcopy:
      "Real recorded calls built on GoHighLevel and Voice AI. Pick a scenario, hit play, and follow the live transcript.",
    transcriptPillPlaceholder: "GoHighLevel + Voice AI",
    tracks: [
      {
        id: "roofing-emergency",
        tabLabel: "Trades receptionist qualifies damage & books inspection",
        title: "Emergency Roof Repair",
        tag: "Trades Receptionist · 00:43",
        duration: "00:43",
        durationSec: 43.44,
        audioUrl: "/audio/voice-demo/emergency-roof-repair.mp3",
        transcript: [
          {
            speaker: "AI Agent",
            start: 0,
            end: 3.04,
            text: "Hello, you've reached James Neill Roofing Repair. How can I help you?",
          },
          {
            speaker: "Caller",
            start: 4.72,
            end: 10.56,
            text: "Yeah, so we need to have a roof done. Roof fix, got some broken tiles. Is that something you can help with?",
          },
          {
            speaker: "AI Agent",
            start: 11.14,
            end: 18.82,
            text: "Yes, we can help with that. We handle roof repairs and shingle replacement. So broken tiles are right in our wheelhouse. Could you tell me where the property is located?",
          },
          {
            speaker: "Caller",
            start: 19.88,
            end: 21.26,
            text: "Yeah, it's in Jacksonville.",
          },
          {
            speaker: "AI Agent",
            start: 21.94,
            end: 28.22,
            text: "Great, Jacksonville is right in our service area. Can you tell me a bit more about the damage? Like where on the roof you're seeing the broken tiles?",
          },
          {
            speaker: "Caller",
            start: 29,
            end: 36.26,
            text: "Right in the middle. An eagle was flying over and dropped a rock, and it went right through the roof.",
          },
          {
            speaker: "AI Agent",
            start: 36.7,
            end: 43.44,
            text: "Oh, wow, that's a first. We can definitely take a look at that. Would you like to set up a roof inspection so we can assess the damage?",
          },
        ],
      },
      {
        id: "dental-aligners",
        tabLabel: "Explains Invisalign steps & clinic location naturally",
        title: "Dental Clear Aligners Inquiry",
        tag: "Dental Clinic · 01:25",
        duration: "01:25",
        durationSec: 85.24,
        audioUrl: "/audio/voice-demo/dental-treatment-enquiry.mp3",
        transcript: [
          {
            speaker: "AI Agent",
            start: 0,
            end: 3.22,
            text: "Hello, you've reached Downtown Houston Dental. How can I help you?",
          },
          {
            speaker: "Caller",
            start: 4.08,
            end: 15.78,
            text: "Yes, hello there. I'm just phoning because I saw that on your website that you're offering Invisalign. So I've been wanting to straighten my teeth without metal braces. Could you tell me a bit about how it works?",
          },
          {
            speaker: "AI Agent",
            start: 16.64,
            end: 34.12,
            text: "Great question. Invisalign uses a series of clear, custom-made trays that gently shift your teeth into place, and you swap to a new set every couple of weeks with check-ins along the way. Most treatment takes around 12 months, and the aligners are removable, so there are no food restrictions. Would you like to know whether you might be a good candidate?",
          },
          {
            speaker: "Caller",
            start: 35.14,
            end: 36.8,
            text: "Yeah, that would be good to know. Thank you.",
          },
          {
            speaker: "AI Agent",
            start: 37.5,
            end: 53.48,
            text: "Invisalign can help with mild to moderate issues like crooked or crowded teeth, gaps, and bite problems such as overbite or underbite. The best way to confirm is a consultation with Dr. Johnson, who would examine your teeth and create a custom plan. Would you like me to tell you more about what happens at that consultation?",
          },
          {
            speaker: "Caller",
            start: 56.44,
            end: 62.26,
            text: "Possibly. I've just moved into the area, so I'm just getting basic information at the moment.",
          },
          {
            speaker: "AI Agent",
            start: 63.78,
            end: 74.06,
            text: "No problem at all. Take your time. We're right at 910 Louisiana Street, Suite 190, easy to reach through the downtown tunnel system. Is there anything else you'd like to know while you're getting settled in?",
          },
          {
            speaker: "Caller",
            start: 74.7,
            end: 76.24,
            text: "No, that's all for now. Thank you.",
          },
          {
            speaker: "AI Agent",
            start: 77.8,
            end: 85.24,
            text: "You're very welcome. Feel free to reach out anytime, and we'd be glad to help whenever you're ready. Have a great day.",
          },
        ],
      },
      {
        id: "dental-hours",
        tabLabel: "Answers FAQs & routes booking neatly to the front desk",
        title: "Dental Hours & Questions Only",
        tag: "FAQ & Routing · 01:22",
        duration: "01:22",
        durationSec: 82.23,
        audioUrl: "/audio/voice-demo/dental-hours-and-booking.mp3",
        transcript: [
          {
            speaker: "Caller",
            start: 0,
            end: 1.7,
            text: "Hello, is anyone there?",
          },
          {
            speaker: "AI Agent",
            start: 2.52,
            end: 8.42,
            text: "Hello there, and welcome to Louth Dental Care. I'm here and happy to help. What can I do for you today?",
          },
          {
            speaker: "Caller",
            start: 9.44,
            end: 13.74,
            text: "Yeah, I was just checking to see what your opening hours were.",
          },
          {
            speaker: "AI Agent",
            start: 14.54,
            end: 27.32,
            text: "Of course. We're open Monday to Friday from 8 in the morning until 8 in the evening. On Saturdays we're open from 9 until half past 4, and on Sundays from 9 until half past 12. Is there anything else you'd like to know?",
          },
          {
            speaker: "Caller",
            start: 28.86,
            end: 31.34,
            text: "Yeah, are you able to book appointments?",
          },
          {
            speaker: "AI Agent",
            start: 32.5,
            end: 43.5,
            text: "I'm not able to book appointments myself, but our team can help you with that. You can give us a call on 01507 601 367, and they'll get you sorted.",
          },
          {
            speaker: "AI Agent",
            start: 44.12,
            end: 47.8,
            text: "Would you like the phone number written down, or is there anything else I can help with?",
          },
          {
            speaker: "Caller",
            start: 48.86,
            end: 50.08,
            text: "Yeah, write it down, please.",
          },
          {
            speaker: "AI Agent",
            start: 50.8,
            end: 65.18,
            text: "Sure thing. The number is 01507 601 367. You can also email us at info at louthdentalcare.co.uk if that's easier. Is there anything else I can help you with today?",
          },
          {
            speaker: "Caller",
            start: 65.92,
            end: 70.66,
            text: "Yeah, so what do you do? Hygienist?",
          },
          {
            speaker: "AI Agent",
            start: 71.58,
            end: 82.23,
            text: "Yes, we do offer hygiene services here at Louth Dental Care.",
          },
        ],
      },
    ],
    capabilities: [
      {
        num: "01",
        label: "CAPABILITY",
        title: "AI VOICE RECEPTIONISTS & OUTBOUND AGENTS",
        description:
          "Natural phone assistants that answer missed calls in 2 seconds, qualify leads, book straight into your calendar, and sync every note to CRM.",
        tags: [],
        ctaLabel: "BUILD MY VOICE AGENT",
        ctaHref: "#contact",
        prefillNeed: "AI Voice Receptionist",
      },
      {
        num: "02",
        label: "CAPABILITY",
        title: "GOHIGHLEVEL CRM, PIPELINES & SUB-ACCOUNTS",
        description:
          "Clean stages, instant SMS/email follow-ups, calendar sync, no-show recovery, and snapshot setups built to scale across agency clients.",
        tags: [],
        ctaLabel: "SCOPE MY GHL BUILD",
        ctaHref: "#contact",
        prefillNeed: "GoHighLevel CRM & Pipelines",
      },
      {
        num: "03",
        label: "CAPABILITY",
        title: "N8N WORKFLOWS & CUSTOM API INTEGRATIONS",
        description:
          "When native triggers hit a wall, I connect GoHighLevel with ElevenLabs, Twilio, Xero, Slack, and custom webhooks so data flows with zero manual copy-paste.",
        tags: [],
        ctaLabel: "CONNECT MY STACK",
        ctaHref: "#contact",
        prefillNeed: "n8n & Workflow Automation",
      },
    ],
    editorialIndex: {
      heading: "TOOLS, STACK & INDUSTRIES I BUILD FOR:",
      columns: [
        [
          { title: "GoHighLevel", description: "CRM · PIPELINES · SNAPSHOTS" },
          { title: "Roofing & Trades", description: "24/7 EMERGENCY CALL INTAKE" },
        ],
        [
          { title: "ElevenLabs & Vapi", description: "CONVERSATIONAL VOICE AI" },
          { title: "Dental & Clinics", description: "FAQ & PATIENT BOOKING" },
        ],
        [
          { title: "n8n & Webhooks", description: "CUSTOM API AUTOMATION" },
          { title: "Insurance Agencies", description: "MULTI-STAGE LEAD NURTURE" },
        ],
        [
          { title: "Twilio & Mailgun", description: "VOICE · SMS · DELIVERABILITY" },
          { title: "Auto & Smash Repairs", description: "REPAIR & RENTAL ROUTING" },
        ],
      ],
      ctaLabel: "LET'S TALK",
      ctaHref: "#contact",
    },
  },
  vault: {
    eyebrow: "",
    heading: "I TURN MESSY LEAD FLOWS\nINTO SYSTEMS THAT BOOK ON AUTOPILOT",
    subcopy: "",
    marqueeItems: [
      "54+ PROJECTS COMPLETED",
      "100% JOB SUCCESS",
      "US · UK · AU",
    ],
    primaryCtaLabel: "LET'S TALK",
    primaryCtaHref: "#contact",
    secondaryCtaLabel: "WATCH BUILDS ON YOUTUBE",
    secondaryCtaHref: YOUTUBE_URL,
    projects: [
      {
        title: "ELE Logistics Driver Funnel & AI Intake",
        hudTitle: "ELE Logistics Funnel",
        tag: "GOHIGHLEVEL · APPS SCRIPT · GEMINI AI · A2P SMS",
        summary:
          "Automated Indeed driver lead capture, AI resume parsing, CRM pipeline routing, and compliant driver onboarding funnel for a US logistics fleet.",
        imageUrl: "/v6/assets/work-ele-logistics.svg",
        imageAlt: "ELE Logistics driver recruitment funnel and AI intake pipeline",
        metrics: [],
        linkLabel: "Request similar build →",
        linkHref: "#contact",
        openInNewTab: false,
      },
      {
        title: "Instant Lead Tap Outbound & GHL Engine",
        hudTitle: "Instant Lead Tap Engine",
        tag: "GOHIGHLEVEL · INSTANTLY · N8N · WEBHOOKS",
        summary:
          "End-to-end cold outreach to GHL pipeline automation, live reply routing, warm follow-up sequences, and purchase-stop logic for The Office Manager.",
        imageUrl: "/v6/assets/work-instant-lead-tap.svg",
        imageAlt:
          "Instant Lead Tap outbound engine: Instantly outbound, reply webhook, n8n routing, GoHighLevel pipeline and purchase stop",
        metrics: [],
        linkLabel: "Request similar build →",
        linkHref: "#contact",
        openInNewTab: false,
      },
      {
        title: "Virtual Sales Dream Member Portal & Funnels",
        hudTitle: "Virtual Sales Dream Portal",
        tag: "GOHIGHLEVEL · MEMBERSHIP · STRIPE · AUTOMATIONS",
        summary:
          "Full client portal, coaching membership, automated onboarding, and high-converting funnel system built for Samantha Venegas.",
        imageUrl: "/v6/assets/work-virtual-sales-dream.svg",
        imageAlt: "Virtual Sales Dream member portal and GoHighLevel funnel system",
        metrics: [],
        linkLabel: "Request similar build →",
        linkHref: "#contact",
        openInNewTab: false,
      },
      {
        title: "TeemAI Enterprise HTML-to-GHL Rebuild",
        hudTitle: "TeemAI GHL Rebuild",
        tag: "GOHIGHLEVEL · CUSTOM CSS/JS · FUNNELS",
        summary:
          "232-hour pixel-accurate custom HTML funnel migration and CRM automation architecture for Greg Pitre's TeemAI.",
        imageUrl: "/v6/assets/work-teemai-rebuild.svg",
        imageAlt: "TeemAI enterprise HTML to GoHighLevel funnel rebuild",
        metrics: [],
        linkLabel: "Request similar build →",
        linkHref: "#contact",
        openInNewTab: false,
      },
      {
        title: "StealthSeminar to GHL Live Webhook API",
        hudTitle: "StealthSeminar Live API",
        tag: "NODE.JS · LARAVEL · WEBHOOKS · GHL API",
        summary:
          "Custom real-time webinar attendance sync into GoHighLevel pipelines and segmented follow-ups, delivered in under 24 hours.",
        imageUrl: "/v6/assets/work-stealthseminar-api.svg",
        imageAlt: "StealthSeminar to GoHighLevel live webhook API bridge",
        metrics: [],
        linkLabel: "Request similar build →",
        linkHref: "#contact",
        openInNewTab: false,
      },
      {
        title: "Executive Smash Repairs AI Voice & CRM",
        hudTitle: "Executive Smash Repairs",
        tag: "ELEVENLABS VOICE AI · TWILIO · GOHIGHLEVEL",
        summary:
          "24/7 AI phone reception, repair quote intake, call transcription, and automated CRM booking for an Australian smash repair leader.",
        imageUrl: "/v6/assets/work-executive-smash.jpg",
        imageAlt: "Executive Smash Repairs AI Voice and GoHighLevel CRM pipeline",
        metrics: [],
        linkLabel: "Read case study →",
        linkHref: "/work/executive-smash-repairs-workflow-automation",
        openInNewTab: false,
      },
      {
        title: "American Life Insurance Multi-Subaccount Setup",
        hudTitle: "American Life Insurance",
        tag: "GOHIGHLEVEL · AGENCY SNAPSHOTS · AUTOMATIONS",
        summary:
          "Scalable multi-agent CRM architecture, lead routing, and automated follow-up workflows across insurance teams.",
        imageUrl: "/v6/assets/work-american-life.svg",
        imageAlt:
          "American Life Insurance CRM architecture: agency snapshot, multi-subaccount provisioning, lead routing, automated follow-up",
        metrics: [],
        linkLabel: "Read case study →",
        linkHref: "/work/american-life-insurance-lead-appointment-automation",
        openInNewTab: false,
      },
    ],
    walkPills: [
      {
        title: "CRM Setup Walkthrough",
        description: "Pipelines, follow-ups & calendars",
        href: "https://cap.so/s/pm12m2pc9fwnxmw",
      },
      {
        title: "Voice AI Booking Demo",
        description: "Live qualification & CRM update",
        href: "https://cap.so/s/4wrbjgegz639jyp",
      },
      {
        title: "n8n Custom Integrations",
        description: "Connecting GHL beyond native tools",
        href: "https://cap.so/s/zqvt3pgejwhdqfb",
      },
    ],
  },
  belt: {
    ring1: [
      "GoHighLevel",
      "ElevenLabs",
      "n8n",
      "Twilio",
      "Vapi",
      "Upwork",
      "LinkedIn",
      "YouTube",
      "Fiverr",
      "GoHighLevel",
      "ElevenLabs",
      "n8n",
      "Twilio",
      "Vapi",
      "Upwork",
    ],
    ring2: [
      "The Office Manager",
      "American Life",
      "Storybook Experience",
      "Aptoro",
      "Executive Smash",
      "ELE Logistics",
      "Instant Lead Tap",
      "Virtual Sales Dream",
      "TeemAI",
      "StealthSeminar",
      "The Office Manager",
      "American Life",
      "Aptoro",
      "Executive Smash",
    ],
    screenReaderItems: [
      "GoHighLevel",
      "ElevenLabs",
      "n8n",
      "Twilio",
      "Vapi",
      "Upwork",
      "The Office Manager",
      "American Life Insurance",
      "Storybook Experience",
      "Aptoro",
      "Executive Smash",
      "ELE Logistics",
      "Instant Lead Tap",
      "Virtual Sales Dream",
      "TeemAI",
      "StealthSeminar",
    ],
  },
  social: {
    eyebrow: "",
    heading: "Follow me on\nSocial media",
    subcopy: "",
    ctaLabel: "LET'S TALK",
    ctaHref: "#contact",
    secondaryCtaLabel: "BOOK FREE 15-MIN CALL",
    secondaryCtaHref: BOOKING_URL,
    links: [
      { label: "Upwork", handle: "@mdabdullah", href: UPWORK_URL },
      { label: "LinkedIn", handle: "dev-md-abdullah", href: LINKEDIN_URL },
      {
        label: "YouTube",
        handle: "@automationwithabdullah",
        href: YOUTUBE_URL,
      },
      { label: "Fiverr", handle: "s/d0De5Nz", href: FIVERR_URL },
    ],
    carouselPhotos: [
      {
        url: "/v6/assets/about-portrait.jpg",
        alt: "Md Abdullah seated outdoors in a brown jacket",
        width: 900,
        height: 1125,
      },
      {
        url: "/v6/assets/fan-1.jpg",
        alt: "Md Abdullah outdoors in sunglasses and a brown jacket",
        width: 520,
        height: 720,
      },
      {
        url: "/v6/assets/fan-2.jpg",
        alt: "Md Abdullah looking aside in sunglasses and a brown jacket",
        width: 520,
        height: 720,
      },
      {
        url: "/v6/assets/fan-3.jpg",
        alt: "Md Abdullah seated on a bench above the clouds",
        width: 560,
        height: 780,
      },
      {
        url: "/v6/assets/fan-4.jpg",
        alt: "Md Abdullah smiling outdoors under a blue sky",
        width: 520,
        height: 720,
      },
      {
        url: "/v6/assets/fan-5.jpg",
        alt: "Md Abdullah seated on a swing by the water",
        width: 520,
        height: 720,
      },
      {
        url: "/v6/assets/about-editorial.jpg",
        alt: "Md Abdullah close portrait under a clear blue sky",
        width: 1000,
        height: 1250,
      },
    ],
  },
  contact: {
    title: "LET'S BUILD.",
    subcopy:
      "Skip the boring wall of text. Tap your options in 20 seconds and share minimal contact info at the end.",
    receiptLabel: "YOUR PROJECT BRIEF",
    receiptNeedLabel: "Need:",
    receiptSetupLabel: "Setup:",
    receiptTimelineLabel: "Timeline:",
    receiptEmptyNeed: "Pick on Step 1",
    receiptEmptySetup: "Pick on Step 2",
    receiptEmptyTimeline: "Pick on Step 3",
    rates: ["$15/hr Direct", "$17.25/hr Upwork"],
    avatarUrl: "/v6/assets/avatar.jpg",
    avatarAlt: "Md Abdullah",
    avatarName: "Md Abdullah",
    avatarRole: "Replies come from me personally, not a bot.",
    directCallLabel: "Prefer to talk live? Book a free 15-min call →",
    directCallHref: BOOKING_URL,
    recipientEmail: RECIPIENT_EMAIL,
    backLabel: "← Back",
    nextLabel: "NEXT STEP →",
    steps: [
      {
        numLabel: "01 / WHAT DO YOU NEED HELP WITH?",
        title: "Pick what we are building together",
        field: "need",
        options: [
          {
            icon: "⚙",
            label: "GoHighLevel CRM & Pipelines",
            value: "GoHighLevel CRM & Pipelines",
            description: "Stages, follow-up, calendars & snapshots",
            wide: false,
          },
          {
            icon: "☎",
            label: "AI Voice Receptionist",
            value: "AI Voice Receptionist",
            description: "24/7 inbound/outbound AI phone assistant",
            wide: false,
          },
          {
            icon: "⇄",
            label: "n8n & Workflow Automation",
            value: "n8n & Workflow Automation",
            description: "Custom APIs, webhooks & cross-app sync",
            wide: false,
          },
          {
            icon: "✎",
            label: "Funnel or Website Fix",
            value: "Funnel or Website Fix",
            description: "Landing pages, forms & conversion polish",
            wide: false,
          },
          {
            icon: "✦",
            label: "Full System Build (CRM + Voice AI + Automation)",
            value: "Full System Build (CRM + Voice AI + Automation)",
            description: "Complete lead-to-booking machine built end to end",
            wide: true,
          },
        ],
      },
      {
        numLabel: "02 / CURRENT SETUP",
        title: "Where is your setup right now?",
        field: "stage",
        options: [
          {
            icon: "✧",
            label: "Starting from scratch",
            value: "Starting from scratch",
            description: "Clean slate, ready to build it right the first time",
            wide: false,
          },
          {
            icon: "⚒",
            label: "Existing setup is messy",
            value: "Existing setup is messy",
            description: "Workflows misfiring, leads slipping through cracks",
            wide: false,
          },
          {
            icon: "▲",
            label: "Scaling client sub-accounts",
            value: "Scaling client sub-accounts",
            description: "Agency needing repeatable snapshots & AI rollouts",
            wide: false,
          },
          {
            icon: "⚡",
            label: "Urgent fix needed",
            value: "Urgent fix needed",
            description: "Something live needs fast troubleshooting",
            wide: false,
          },
        ],
      },
      {
        numLabel: "03 / TIMELINE & ENGAGEMENT",
        title: "How fast and how do you prefer to work?",
        field: "timeline",
        options: [
          {
            icon: "⏱",
            label: "Urgent this week",
            value: "Urgent this week",
            description: "Need kickoff and momentum right away",
            wide: false,
          },
          {
            icon: "📅",
            label: "Launching this month",
            value: "Launching this month",
            description: "Steady build, test, and smooth handover",
            wide: false,
          },
          {
            icon: "★",
            label: "Hourly ($15/hr Direct or $17.25/hr Upwork)",
            value: "Hourly ($15/hr Direct or $17.25/hr Upwork)",
            description: "Flexible ongoing support & builds",
            wide: false,
          },
          {
            icon: "✓",
            label: "Fixed project scope",
            value: "Fixed project scope",
            description: "Clear deliverables and flat milestone price",
            wide: false,
          },
        ],
      },
    ],
    step4: {
      numLabel: "04 / FINAL STEP · MINIMAL CONTACT INFO",
      title: "Where should I send your plan?",
      nameLabel: "FIRST NAME *",
      namePlaceholder: "e.g. Chris",
      reachLabel: "EMAIL OR WHATSAPP / SLACK *",
      reachPlaceholder: "you@company.com or +1 555...",
      noteLabel: "OPTIONAL 1-LINE NOTE",
      notePlaceholder: "Anything quick I should know before replying?",
      submitLabel: "SEND PROJECT BRIEF →",
    },
    done: {
      eyebrow: "BRIEF READY TO SEND",
      titlePrefix: "Ready to send,",
      body: "Your project brief is compiled below. Send it directly via email, copy it to paste into Slack or WhatsApp, or jump straight onto a quick call.",
      emailButtonLabel: "SEND VIA EMAIL",
      copyButtonLabel: "COPY BRIEF",
      bookCallLabel: "BOOK A 15-MIN CALL",
      bookCallHref: BOOKING_URL,
      resetButtonLabel: "START ANOTHER BRIEF",
    },
  },
  footer: {
    brandMarkUrl: "/v6/assets/ma-mark.svg",
    brandName: "Md Abdullah",
    portraitUrl: "/v6/assets/avatar.jpg",
    portraitAlt: "Md Abdullah portrait",
    headline: "I BUILD SYSTEMS\nTHAT NEVER SLEEP.",
    ctaLabel: "LET'S TALK",
    ctaHref: "#contact",
    secondaryCtaLabel: "BOOK FREE 15-MIN CALL",
    secondaryCtaHref: BOOKING_URL,
    stampText: "CLICK HERE TO BUILD SOMETHING AMAZING ✦ CLICK HERE ✦",
    stampAriaLabel: "Let's talk about your project",
    pagesLabel: "PAGES",
    pageLinks: [
      { label: "ABOUT", href: "#about" },
      { label: "REVIEWS", href: "#reviews" },
      { label: "VOICE AI", href: "#voice-demos" },
      { label: "PROJECTS", href: "#work" },
      { label: "LET'S TALK", href: "#contact" },
    ],
    connectLabel: "CONNECT",
    socialLinks: [
      { label: "UPWORK", href: UPWORK_URL },
      { label: "LINKEDIN", href: LINKEDIN_URL },
      { label: "YOUTUBE", href: YOUTUBE_URL },
      { label: "FIVERR", href: FIVERR_URL },
    ],
    email: RECIPIENT_EMAIL,
    location: "Dhaka (UTC+6) · US, UK & AU business hours",
    copyright: "© 2026 Md Abdullah",
    backToTopLabel: "BACK TO TOP ↑",
  },
};

function mergeNewItem(sample: unknown, raw: unknown): unknown {
  if (sample === null || sample === undefined) return raw;
  if (typeof sample === "string") return typeof raw === "string" ? raw : "";
  if (typeof sample === "number") {
    const value = typeof raw === "number" ? raw : Number(raw);
    return Number.isFinite(value) ? value : 0;
  }
  if (typeof sample === "boolean") {
    return typeof raw === "boolean" ? raw : false;
  }
  if (Array.isArray(sample)) {
    if (!Array.isArray(raw)) return [];
    return raw.map((entry) => mergeNewItem(sample[0], entry));
  }
  if (typeof sample === "object") {
    const source =
      raw && typeof raw === "object" && !Array.isArray(raw)
        ? (raw as Record<string, unknown>)
        : {};
    const template = sample as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(template)) {
      out[key] = mergeNewItem(template[key], source[key]);
    }
    return out;
  }
  return raw;
}

function mergeValue(fallback: unknown, raw: unknown): unknown {
  if (raw === undefined || raw === null) return fallback;
  if (typeof fallback === "string") {
    return typeof raw === "string" && raw.trim() !== "" ? raw : fallback;
  }
  if (typeof fallback === "number") {
    const value = typeof raw === "number" ? raw : Number(raw);
    return Number.isFinite(value) ? value : fallback;
  }
  if (typeof fallback === "boolean") {
    return typeof raw === "boolean" ? raw : fallback;
  }
  if (Array.isArray(fallback)) {
    if (!Array.isArray(raw) || raw.length === 0) return fallback;
    return raw.map((item, index) => {
      if (index < fallback.length) return mergeValue(fallback[index], item);
      return mergeNewItem(fallback[0], item);
    });
  }
  if (fallback && typeof fallback === "object") {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return fallback;
    const fallbackRecord = fallback as Record<string, unknown>;
    const rawRecord = raw as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(fallbackRecord)) {
      out[key] = mergeValue(fallbackRecord[key], rawRecord[key]);
    }
    return out;
  }
  return fallback;
}

/** Merge a partial JSONB content payload over the verified defaults. */
export function mergeV6Content(raw: unknown): V6HomeContent {
  return mergeValue(DEFAULT_V6_HOME_CONTENT, raw) as V6HomeContent;
}
