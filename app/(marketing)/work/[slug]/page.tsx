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
import { SITE_URL } from "@/lib/constants";

export async function generateStaticParams() {
  const slugs = await getCaseStudySlugs();
  return slugs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata(
  props: PageProps<"/work/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const study = await getCaseStudyBySlug(slug);
  if (!study) return { title: "Not Found" };

  const title =
    stripInlineMarkdown(study.seoTitle ?? "") ||
    `${stripInlineMarkdown(study.projectTitle)} | Work`;
  const description =
    stripInlineMarkdown(study.seoDescription ?? study.intro ?? "") || undefined;
  const image = study.ogImageUrl ?? study.videoPosterUrl ?? undefined;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/work/${study.slug}` },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/work/${study.slug}`,
      type: "article",
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function CaseStudyPage(props: PageProps<"/work/[slug]">) {
  const { slug } = await props.params;

  const [study, page, neighbors, shell, workPage] = await Promise.all([
    getCaseStudyBySlug(slug),
    getCaseStudyPage(),
    getCaseStudyNeighbors(slug),
    getSiteShell(),
    getWorkPage(),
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
          authorName: "Md Abdullah",
          authorUrl: SITE_URL,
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
      />
    </>
  );
}
