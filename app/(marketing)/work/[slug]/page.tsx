import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudyView } from "@/components/redesign/case-study-view";
import { ProjectViewTracker } from "@/components/analytics/project-view-tracker";
import { stripInlineMarkdown } from "@/components/ui/rich-text";
import {
  getCaseStudyBySlug,
  getCaseStudyNeighbors,
  getCaseStudyPage,
  getCaseStudySlugs,
} from "@/lib/supabase/case-study-content";
import {
  getSiteShell,
  getWorkPage,
  resolveShellLabels,
} from "@/lib/supabase/site-content";
import {
  generateBreadcrumbJsonLd,
  generateProjectJsonLd,
  JsonLd,
} from "@/lib/seo/structured-data";
import { getSiteSettings } from "@/lib/supabase/settings";
import { getBookingSettings, resolveBookingHref } from "@/lib/booking";
import { DEFAULT_SEO } from "@/lib/content/defaults";
import { SITE_URL } from "@/lib/constants";

export async function generateStaticParams() {
  const slugs = await getCaseStudySlugs();
  return slugs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata(
  props: PageProps<"/work/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const [study, shell] = await Promise.all([
    getCaseStudyBySlug(slug),
    getSiteShell(),
  ]);
  if (!study) return { title: "Not Found" };

  // An admin seo_title is used exactly as typed; otherwise follow the site
  // pattern "Title | Work | Md Abdullah".
  const adminTitle = stripInlineMarkdown(study.seoTitle ?? "");
  const title = adminTitle
    ? adminTitle
    : `${stripInlineMarkdown(study.projectTitle)} | Work | ${DEFAULT_SEO.siteName}`;
  const description =
    stripInlineMarkdown(study.seoDescription ?? study.intro ?? "") || undefined;
  const siteName = shell?.brand_name || DEFAULT_SEO.siteName;

  // Prefer the study's own og image, then its video poster, then the
  // site-wide default (with dimensions) — matching /work.
  const ownImage = study.ogImageUrl ?? study.videoPosterUrl;
  const image = ownImage || shell?.og_image_url || DEFAULT_SEO.ogImageUrl;
  const imageAlt = shell?.og_image_alt || DEFAULT_SEO.ogImageAlt;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/work/${study.slug}` },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/work/${study.slug}`,
      type: "article",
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

export default async function CaseStudyPage(props: PageProps<"/work/[slug]">) {
  const { slug } = await props.params;

  const [study, page, neighbors, shell, workPage, settings, booking] =
    await Promise.all([
      getCaseStudyBySlug(slug),
      getCaseStudyPage(),
      getCaseStudyNeighbors(slug),
      getSiteShell(),
      getWorkPage(),
      getSiteSettings(),
      getBookingSettings(),
    ]);

  if (!study) notFound();

  const labels = resolveShellLabels(shell);
  const description = stripInlineMarkdown(
    study.seoDescription ?? study.intro ?? "",
  );

  return (
    <>
      <JsonLd
        data={generateProjectJsonLd({
          title: study.projectTitle,
          slug: study.slug,
          description,
          authorName: settings.name || "Md Abdullah",
          authorUrl: SITE_URL,
          about: shell?.project_jsonld_about,
        })}
      />
      <JsonLd
        data={generateBreadcrumbJsonLd([
          { name: page.crumbHomeLabel, url: "/" },
          { name: page.crumbWorkLabel, url: page.crumbWorkHref },
          {
            name: study.crumbLabel ?? study.projectTitle,
            url: `/work/${study.slug}`,
          },
        ])}
      />
      <ProjectViewTracker
        slug={study.slug}
        name={study.projectTitle}
        category={study.snapshotCategory}
      />
      <CaseStudyView
        study={study}
        page={page}
        neighbors={neighbors}
        labels={labels}
        workPage={workPage}
        bookingPrimary={resolveBookingHref(page.sideCtaHref, booking)}
      />
    </>
  );
}
