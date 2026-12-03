import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServicePageView } from "@/components/redesign/service-page-view";
import { stripInlineMarkdown } from "@/components/ui/rich-text";
import {
  getRelatedCaseStudies,
  getServicePageBySlug,
  getServicePageSlugs,
  getServicesIndex,
} from "@/lib/supabase/service-pages";
import { getSiteShell, resolveShellLabels } from "@/lib/supabase/site-content";
import {
  generateBreadcrumbJsonLd,
  generateFaqJsonLd,
  generateServiceJsonLd,
  JsonLd,
} from "@/lib/seo/structured-data";
import { DEFAULT_SEO } from "@/lib/content/defaults";
import { SITE_URL } from "@/lib/constants";
import { brandedTitle } from "@/lib/seo/brand-title";

function mergeFaqs(
  shared: { q: string; a: string }[],
  page: { q: string; a: string }[],
) {
  const seen = new Set<string>();
  const out: { q: string; a: string }[] = [];
  for (const faq of [...page, ...shared]) {
    const key = faq.q.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(faq);
  }
  return out;
}

export async function generateStaticParams() {
  const slugs = await getServicePageSlugs();
  return slugs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata(
  props: PageProps<"/services/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const [page, shell] = await Promise.all([
    getServicePageBySlug(slug),
    getSiteShell(),
  ]);
  if (!page) return { title: "Not Found" };

  const siteName = shell?.brand_name || DEFAULT_SEO.siteName;
  const title = brandedTitle(
    stripInlineMarkdown(page.seo_title || page.headline || page.nav_label),
    siteName,
  );
  const description = page.seo_description
    ? stripInlineMarkdown(page.seo_description)
    : page.intro
      ? stripInlineMarkdown(page.intro)
      : undefined;
  const ownImage = page.og_image_url;
  const image = ownImage || shell?.og_image_url || DEFAULT_SEO.ogImageUrl;
  const imageAlt = shell?.og_image_alt || DEFAULT_SEO.ogImageAlt;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/services/${page.slug}` },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/services/${page.slug}`,
      type: "website",
      siteName,
      images: [
        ownImage
          ? { url: image }
          : { url: image, alt: imageAlt, width: 1200, height: 630 },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function ServicePage(
  props: PageProps<"/services/[slug]">,
) {
  const { slug } = await props.params;

  const [page, shell, index] = await Promise.all([
    getServicePageBySlug(slug),
    getSiteShell(),
    getServicesIndex(),
  ]);

  if (!page) notFound();

  const related = await getRelatedCaseStudies(page.related_case_slugs);
  const labels = resolveShellLabels(shell);
  const description = stripInlineMarkdown(
    page.seo_description ?? page.intro ?? page.nav_label,
  );
  const answeredFaqs = mergeFaqs(index.shared_faqs, page.faqs)
    .filter((faq) => faq.a.trim())
    .map((faq) => ({ question: faq.q, answer: faq.a }));

  return (
    <>
      <JsonLd
        data={generateServiceJsonLd({
          name: page.nav_label,
          description,
          url: `/services/${page.slug}`,
          providerName: shell?.brand_name || DEFAULT_SEO.siteName,
          jobTitle: shell?.person_job_title,
          areaServed: shell?.person_area_served ?? [],
          serviceType: page.nav_label,
        })}
      />
      <JsonLd
        data={generateBreadcrumbJsonLd([
          { name: labels.breadcrumbHome, url: "/" },
          { name: "Services", url: "/services" },
          { name: page.nav_label, url: `/services/${page.slug}` },
        ])}
      />
      {answeredFaqs.length > 0 && (
        <JsonLd data={generateFaqJsonLd(answeredFaqs)} />
      )}
      <ServicePageView page={page} related={related} labels={labels} sharedFaqs={index.shared_faqs} />
    </>
  );
}
