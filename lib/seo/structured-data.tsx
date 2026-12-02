import type { SiteSettings } from "@/lib/supabase/settings";
import { SITE_URL } from "@/lib/constants";
import { DEFAULT_SEO } from "@/lib/content/defaults";
import { stripInlineMarkdown } from "@/components/ui/rich-text";

/** Plain text for structured data: strips inline copy markup and stars. */
function toPlainText(value: string): string {
  return stripInlineMarkdown(value).replace(/★+/g, "").trim();
}

/**
 * Generate Person JSON-LD structured data.
 * Used on the About page. `jobTitle` can be overridden with the page's own
 * editable role so the structured data matches the visible positioning.
 */
export function generatePersonJsonLd(
  settings: SiteSettings,
  options?: { jobTitle?: string | null },
) {
  const sameAs: string[] = [];
  if (settings.link_linkedin) sameAs.push(settings.link_linkedin);
  if (settings.link_github) sameAs.push(settings.link_github);
  if (settings.link_upwork) sameAs.push(settings.link_upwork);
  if (settings.link_youtube) sameAs.push(settings.link_youtube);
  if (settings.link_twitter) sameAs.push(settings.link_twitter);
  if (settings.link_fiverr) sameAs.push(settings.link_fiverr);

  const jobTitle = options?.jobTitle?.trim();

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: settings.name || "Md Abdullah",
    jobTitle: jobTitle || "GoHighLevel Automation & Integration Engineer",
    url: SITE_URL,
    image: settings.profile_image_url || `${SITE_URL}/icon-512.png`,
    ...(settings.public_email && { email: settings.public_email }),
    knowsAbout: [
      "GoHighLevel",
      "Business process automation",
      "CRM integrations",
      "n8n",
      "AI voice agents",
    ],
    areaServed: ["US", "GB", "AU"],
    ...(sameAs.length > 0 && { sameAs }),
  };
}

/**
 * Generate WebSite JSON-LD structured data.
 */
export function generateWebsiteJsonLd(input: {
  name?: string | null;
  description?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: toPlainText(input.name || DEFAULT_SEO.siteName),
    url: SITE_URL,
    description: toPlainText(input.description || DEFAULT_SEO.description),
  };
}

/**
 * Generate CreativeWork JSON-LD for a project case study.
 * Used on project detail pages (/work/[slug]).
 */
export function generateProjectJsonLd(input: {
  title: string;
  slug: string;
  description: string;
  authorName: string;
  authorUrl: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: toPlainText(input.title),
    url: `${SITE_URL}/work/${input.slug}`,
    description: toPlainText(input.description),
    author: {
      "@type": "Person",
      name: input.authorName,
      url: input.authorUrl,
    },
    about: "Business process automation",
    inLanguage: "en",
  };
}

/**
 * Generate BreadcrumbList JSON-LD from ordered crumbs.
 * `url` values are site-relative paths; SITE_URL is prepended.
 */
export function generateBreadcrumbJsonLd(
  items: { name: string; url: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.url}`,
    })),
  };
}

/**
 * Generate CollectionPage + ItemList JSON-LD for the Work index (/work).
 * Only the published projects actually shown on the page are listed.
 */
export function generateWorkIndexJsonLd(input: {
  name: string;
  description: string;
  projects: { title: string; slug: string }[];
}) {
  const items = input.projects.map((project, index) => ({
    "@type": "ListItem",
    position: index + 1,
    url: `${SITE_URL}/work/${project.slug}`,
    name: toPlainText(project.title),
  }));

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: toPlainText(input.name),
    description: toPlainText(input.description),
    url: `${SITE_URL}/work`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items,
    },
    inLanguage: "en",
  };
}

/**
 * Generate FAQPage JSON-LD from published FAQ rows.
 */
export function generateFaqJsonLd(
  faqs: { question: string; answer: string | null }[],
) {
  const mainEntity = faqs
    .filter((faq) => Boolean(faq.answer && faq.answer.trim()))
    .map((faq) => ({
      "@type": "Question",
      name: toPlainText(faq.question),
      acceptedAnswer: {
        "@type": "Answer",
        text: toPlainText(faq.answer as string),
      },
    }));

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity,
  };
}

/**
 * Render JSON-LD script tag.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
