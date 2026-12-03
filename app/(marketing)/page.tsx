import { HomeHero } from "@/components/redesign/home-hero";
import { ProofBar } from "@/components/redesign/proof-bar";
import { TrustStrip } from "@/components/redesign/trust-strip";
import { HomeProblems } from "@/components/redesign/home-problems";
import { HomeDemos } from "@/components/redesign/home-demos";
import { VoiceDemo } from "@/components/redesign/voice-demo";
import { HomeServices } from "@/components/redesign/home-services";
import { HomeCaseStudies } from "@/components/redesign/home-case-studies";
import { HomeReviews } from "@/components/redesign/home-reviews";
import { HomeProcess } from "@/components/redesign/home-process";
import { HomeFaq } from "@/components/redesign/home-faq";
import { HomeAbout } from "@/components/redesign/home-about";
import { HomeContact } from "@/components/redesign/home-contact";
import {
  getHomeFaqs,
  getHomeLayout,
  getSiteShell,
} from "@/lib/supabase/site-content";
import {
  generateFaqJsonLd,
  generateWebsiteJsonLd,
  JsonLd,
} from "@/lib/seo/structured-data";
import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** Home sections keyed by `home_layout.key`, rendered only when visible. */
const SECTIONS: Record<string, () => ReactNode> = {
  hero: () => <HomeHero />,
  proof_bar: () => <ProofBar />,
  trust: () => <TrustStrip />,
  problems: () => <HomeProblems />,
  demos: () => <HomeDemos />,
  services: () => <HomeServices />,
  case_studies: () => <HomeCaseStudies />,
  reviews: () => <HomeReviews />,
  process: () => <HomeProcess />,
  faq: () => <HomeFaq />,
  about: () => <HomeAbout />,
  contact: () => <HomeContact />,
  voice_demo: () => <VoiceDemo placement="home" />,
};

export default async function HomePage() {
  const [shell, faqs, layout] = await Promise.all([
    getSiteShell(),
    getHomeFaqs(),
    getHomeLayout(),
  ]);
  const faqJsonLd = generateFaqJsonLd(faqs);
  const faqVisible = layout.some(
    (section) => section.key === "faq" && section.visible,
  );

  return (
    <>
      <JsonLd
        data={generateWebsiteJsonLd({
          name: shell?.brand_name,
          description: shell?.seo_description,
        })}
      />
      {faqVisible && faqJsonLd.mainEntity.length > 0 && <JsonLd data={faqJsonLd} />}
      {layout
        .filter((section) => section.visible)
        .map((section) => {
          const render = SECTIONS[section.key];
          return render ? <Fragment key={section.key}>{render()}</Fragment> : null;
        })}
    </>
  );
}
