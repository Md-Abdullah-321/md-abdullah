import type { MetadataRoute } from "next";
import { getCaseStudySlugs } from "@/lib/supabase/case-study-content";
import { SITE_URL } from "@/lib/constants";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/work`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.3 },
  ];

  // Dynamic: published case studies only
  let caseStudyPages: MetadataRoute.Sitemap = [];
  try {
    const studies = await getCaseStudySlugs();
    caseStudyPages = studies.map((study) => ({
      url: `${SITE_URL}/work/${study.slug}`,
      lastModified: study.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }));
  } catch {
    // Graceful fallback if Supabase unavailable
  }

  return [...staticPages, ...caseStudyPages];
}
