import type { Metadata } from "next";
import { getAboutItems, getAboutPage } from "@/lib/supabase/about-content";
import { getSiteShell, resolveShellLabels } from "@/lib/supabase/site-content";
import { getSiteSettings } from "@/lib/supabase/settings";
import { AboutView } from "@/components/redesign/about-page";
import { stripInlineMarkdown } from "@/components/ui/rich-text";
import {
  generateBreadcrumbJsonLd,
  generatePersonJsonLd,
  JsonLd,
} from "@/lib/seo/structured-data";
import {
  DEFAULT_ABOUT_PAGE,
  DEFAULT_BREADCRUMB_HOME_LABEL,
  DEFAULT_SEO,
} from "@/lib/content/defaults";

export async function generateMetadata(): Promise<Metadata> {
  const [page, shell] = await Promise.all([getAboutPage(), getSiteShell()]);
  const row = page ?? DEFAULT_ABOUT_PAGE;
  const title = stripInlineMarkdown(row.seo_title || "About");
  const description = row.seo_description
    ? stripInlineMarkdown(row.seo_description)
    : undefined;
  const image =
    row.og_image_url || shell?.og_image_url || DEFAULT_SEO.ogImageUrl;
  const imageAlt = shell?.og_image_alt || DEFAULT_SEO.ogImageAlt;
  const siteName = shell?.brand_name || DEFAULT_SEO.siteName;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/about" },
    openGraph: {
      title,
      description,
      url: "/about",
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

export default async function AboutPage() {
  const [page, items, shell, settings] = await Promise.all([
    getAboutPage(),
    getAboutItems(),
    getSiteShell(),
    getSiteSettings(),
  ]);

  const row = page ?? DEFAULT_ABOUT_PAGE;
  const labels = resolveShellLabels(shell);
  const crumbLabel = stripInlineMarkdown(row.breadcrumb_label || "About");
  const jobTitle = row.portrait_tag_role
    ? stripInlineMarkdown(row.portrait_tag_role)
    : undefined;

  return (
    <>
      <JsonLd data={generatePersonJsonLd(settings, { jobTitle })} />
      <JsonLd
        data={generateBreadcrumbJsonLd([
          { name: DEFAULT_BREADCRUMB_HOME_LABEL, url: "/" },
          { name: crumbLabel, url: "/about" },
        ])}
      />
      <AboutView page={row} items={items} labels={labels} />
    </>
  );
}
