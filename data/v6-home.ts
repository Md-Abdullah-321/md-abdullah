/**
 * Central image and media paths for the v6 landing page.
 * Phase 2 can swap these for admin-managed URLs without hunting through markup.
 */
export const V6_ASSETS = {
  mark: "/v6/assets/ma-mark.svg",
  heroPortrait: "/v6/assets/about-portrait.jpg",
  portalPortrait: "/v6/assets/portal-portrait.jpg",
  aboutEditorial: "/v6/assets/about-editorial.jpg",
  aboutPortrait: "/v6/assets/about-portrait.jpg",
  avatar: "/v6/assets/avatar.jpg",
  heroBg: "/v6/assets/hero-bg.jpg",
  fan: [
    "/v6/assets/fan-1.jpg",
    "/v6/assets/fan-2.jpg",
    "/v6/assets/fan-3.jpg",
    "/v6/assets/fan-4.jpg",
    "/v6/assets/fan-5.jpg",
  ],
  work: {
    eleLogistics: "/v6/assets/work-ele-logistics.svg",
    instantLeadTap: "/v6/assets/work-instant-lead-tap.svg",
    virtualSalesDream: "/v6/assets/work-virtual-sales-dream.svg",
    teemaiRebuild: "/v6/assets/work-teemai-rebuild.svg",
    stealthSeminar: "/v6/assets/work-stealthseminar-api.svg",
    executiveSmash: "/v6/assets/work-executive-smash.jpg",
    americanLife: "/v6/assets/work-american-life.svg",
    americanLifePhoto: "/v6/assets/work-american-life.jpg",
    demoAgentSuite: "/v6/assets/work-demo-agent-suite.jpg",
    officeManager: "/v6/assets/work-office-manager-ai.jpg",
  },
} as const;

export const V6_AUDIO = {
  roofingEmergency: "/audio/voice-demo/emergency-roof-repair.mp3",
  dentalAligners: "/audio/voice-demo/dental-treatment-enquiry.mp3",
  dentalHours: "/audio/voice-demo/dental-hours-and-booking.mp3",
} as const;

export const V6_CASE_STUDIES = {
  executiveSmash: "/work/executive-smash-repairs-workflow-automation",
  americanLife: "/work/american-life-insurance-lead-appointment-automation",
} as const;
