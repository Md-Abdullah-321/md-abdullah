import type { Metadata } from "next";
import { ServicesIndexView } from "@/components/redesign/services-index-view";
import { stripInlineMarkdown } from "@/components/ui/rich-text";
import {
  getServicePages,
  getServicesIndex,
} from "@/lib/supabase/service-pages";
import { getSiteShell, resolveShellLabels } from "@/lib/supabase/site-content";
import { DEFAULT_SEO } from "@/lib/content/defaults";
import { brandedTitle } from "@/lib/seo/brand-title";
import {
  generateBreadcrumbJsonLd,
  generateServicesIndexJsonLd,
  JsonLd,
} from "@/lib/seo/structured-data";

export async function generateMetadata(): Promise<Metadata> {
  const [index, shell] = await Promise.all([
    getServicesIndex(),
    getSiteShell(),
  ]);
  const siteName = shell?.brand_name || DEFAULT_SEO.siteName;
  const title = brandedTitle(
    stripInlineMarkdown(index.seo_title || index.headline || "Services"),
    siteName,
  );
  const description = index.seo_description
    ? stripInlineMarkdown(index.seo_description)
    : index.intro
      ? stripInlineMarkdown(index.intro)
      : undefined;
  const image =
    index.og_image_url || shell?.og_image_url || DEFAULT_SEO.ogImageUrl;
  const imageAlt = shell?.og_image_alt || DEFAULT_SEO.ogImageAlt;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/services" },
    openGraph: {
      title,
      description,
      url: "/services",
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

export default async function ServicesPage() {
  const [index, pages, shell] = await Promise.all([
    getServicesIndex(),
    getServicePages(),
    getSiteShell(),
  ]);

  const labels = resolveShellLabels(shell);
  const name = stripInlineMarkdown(index.headline || "Services");
  const description = stripInlineMarkdown(
    index.seo_description || index.intro || name,
  );

  return (
    <>
      <JsonLd
        data={generateServicesIndexJsonLd({
          name,
          description,
          services: pages.map((page) => ({
            name: page.nav_label,
            slug: page.slug,
          })),
        })}
      />
      <JsonLd
        data={generateBreadcrumbJsonLd([
          { name: labels.breadcrumbHome, url: "/" },
          { name: "Services", url: "/services" },
        ])}
      />
      <ServicesIndexView index={index} pages={pages} labels={labels} />
    </>
  );
}
