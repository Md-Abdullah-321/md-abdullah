import { HomeHero } from "@/components/redesign/home-hero";
import { TrustStrip } from "@/components/redesign/trust-strip";
import { HomeProblems } from "@/components/redesign/home-problems";
import { HomeDemos } from "@/components/redesign/home-demos";
import { HomeServices } from "@/components/redesign/home-services";
import { HomeCaseStudies } from "@/components/redesign/home-case-studies";
import { HomeReviews } from "@/components/redesign/home-reviews";
import { HomeProcess } from "@/components/redesign/home-process";
import { HomeFaq } from "@/components/redesign/home-faq";
import { HomeAbout } from "@/components/redesign/home-about";
import { HomeContact } from "@/components/redesign/home-contact";
import { getHomeFaqs, getSiteShell } from "@/lib/supabase/site-content";
import {
  generateFaqJsonLd,
  generateWebsiteJsonLd,
  JsonLd,
} from "@/lib/seo/structured-data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [shell, faqs] = await Promise.all([getSiteShell(), getHomeFaqs()]);
  const faqJsonLd = generateFaqJsonLd(faqs);

  return (
    <>
      <JsonLd
        data={generateWebsiteJsonLd({
          name: shell?.brand_name,
          description: shell?.seo_description,
        })}
      />
      {faqJsonLd.mainEntity.length > 0 && <JsonLd data={faqJsonLd} />}
      <HomeHero />
      <TrustStrip />
      <HomeProblems />
      <HomeDemos />
      <HomeServices />
      <HomeCaseStudies />
      <HomeReviews />
      <HomeProcess />
      <HomeFaq />
      <HomeAbout />
      <HomeContact />
    </>
  );
}
