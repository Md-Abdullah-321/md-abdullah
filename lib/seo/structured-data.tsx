import type { SiteSettings } from "@/lib/supabase/settings";
import { SITE_URL } from "@/lib/constants";

/**
 * Generate Person JSON-LD structured data.
 * Used on the About page.
 */
export function generatePersonJsonLd(settings: SiteSettings) {
  const sameAs: string[] = [];
  if (settings.link_linkedin) sameAs.push(settings.link_linkedin);
  if (settings.link_github) sameAs.push(settings.link_github);
  if (settings.link_upwork) sameAs.push(settings.link_upwork);
  if (settings.link_youtube) sameAs.push(settings.link_youtube);
  if (settings.link_twitter) sameAs.push(settings.link_twitter);
  if (settings.link_fiverr) sameAs.push(settings.link_fiverr);

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: settings.name || "Md Abdullah",
    jobTitle: "GoHighLevel Automation & Integration Engineer",
    url: SITE_URL,
    ...(settings.profile_image_url && { image: settings.profile_image_url }),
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
export function generateWebsiteJsonLd(settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: settings.name || "Md Abdullah",
    url: SITE_URL,
    description:
      settings.site_description ||
      "Automation & Integration Engineer helping businesses connect their tools and automate repetitive work.",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/work?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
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
    name: input.title,
    url: `${SITE_URL}/work/${input.slug}`,
    description: input.description,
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
 * Strip the inline copy convention so FAQ answers read as plain text.
 */
function toPlainText(value: string): string {
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/★+/g, "")
    .trim();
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
      name: faq.question,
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
