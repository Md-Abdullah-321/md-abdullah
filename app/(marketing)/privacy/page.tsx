import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLegalPage, getSiteShell } from "@/lib/supabase/site-content";
import { LegalPageView } from "@/components/redesign/legal-page";
import { stripInlineMarkdown } from "@/components/ui/rich-text";
import { DEFAULT_SEO } from "@/lib/content/defaults";

const SLUG = "privacy" as const;

export async function generateMetadata(): Promise<Metadata> {
  const [page, shell] = await Promise.all([getLegalPage(SLUG), getSiteShell()]);
  if (!page) return {};

  const title = stripInlineMarkdown(page.seo_title ?? page.title);
  const description = page.seo_description
    ? stripInlineMarkdown(page.seo_description)
    : undefined;
  const image =
    page.og_image_url || shell?.og_image_url || DEFAULT_SEO.ogImageUrl;
  const imageAlt = shell?.og_image_alt || DEFAULT_SEO.ogImageAlt;
  const siteName = shell?.brand_name || DEFAULT_SEO.siteName;

  return {
    title: page.seo_title ? { absolute: title } : title,
    description,
    alternates: { canonical: `/${SLUG}` },
    openGraph: {
      title,
      description,
      url: `/${SLUG}`,
      type: "website",
      siteName,
      images: [{ url: image, alt: imageAlt, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function PrivacyPage() {
  const [page, shell] = await Promise.all([getLegalPage(SLUG), getSiteShell()]);
  if (!page) notFound();

  return (
    <LegalPageView
      page={page}
      breadcrumbLabel={shell?.label_breadcrumb}
      breadcrumbHomeLabel={shell?.label_breadcrumb_home}
      lastUpdatedLabel={shell?.label_last_updated}
    />
  );
}
