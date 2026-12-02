import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getHomeDemos,
  getHomeSectionHeads,
  getSiteShell,
  getWorkFinders,
  getWorkMoreItems,
  getWorkPage,
  getWorkProjects,
  getWorkStats,
  resolveShellLabels,
} from "@/lib/supabase/site-content";
import { WorkIndexView } from "@/components/redesign/work-index";
import { generateWorkIndexJsonLd, JsonLd } from "@/lib/seo/structured-data";
import { stripInlineMarkdown } from "@/components/ui/rich-text";
import { DEFAULT_SEO } from "@/lib/content/defaults";

export async function generateMetadata(): Promise<Metadata> {
  const [page, shell] = await Promise.all([getWorkPage(), getSiteShell()]);
  const title = stripInlineMarkdown(page?.seo_title ?? "Work");
  const description = page?.seo_description
    ? stripInlineMarkdown(page.seo_description)
    : undefined;
  const image =
    page?.og_image_url || shell?.og_image_url || DEFAULT_SEO.ogImageUrl;
  const imageAlt = shell?.og_image_alt || DEFAULT_SEO.ogImageAlt;
  const siteName = shell?.brand_name || DEFAULT_SEO.siteName;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/work" },
    openGraph: {
      title,
      description,
      url: "/work",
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

export default async function WorkPage() {
  const [page, stats, more, finders, projects, demos, heads, shell] =
    await Promise.all([
      getWorkPage(),
      getWorkStats(),
      getWorkMoreItems(),
      getWorkFinders(),
      getWorkProjects(),
      getHomeDemos(),
      getHomeSectionHeads(),
      getSiteShell(),
    ]);

  if (!page) notFound();

  const demoHead = heads.demos;
  const labels = resolveShellLabels(shell);
  const listed = [
    ...(projects.featured ? [projects.featured] : []),
    ...projects.cases,
  ];
  const description = stripInlineMarkdown(page.seo_description ?? page.sub ?? "");

  return (
    <>
      {listed.length > 0 && (
        <JsonLd
          data={generateWorkIndexJsonLd({
            name: page.heading ?? "Work",
            description,
            projects: listed.map((project) => ({
              title: project.title,
              slug: project.slug,
            })),
          })}
        />
      )}
      <WorkIndexView
        page={page}
        stats={stats}
        more={more}
        finders={finders}
        projects={projects}
        demos={demos}
        demoLinkNote={demoHead?.link_note ?? null}
        demoLinkLabel={demoHead?.link_label ?? null}
        demoLinkHref={demoHead?.link_href ?? null}
        labels={labels}
      />
    </>
  );
}
