import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLegalPage } from "@/lib/supabase/site-content";
import { LegalPageView } from "@/components/redesign/legal-page";

const SLUG = "privacy" as const;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getLegalPage(SLUG);
  if (!page) return {};

  return {
    title: page.seo_title ? { absolute: page.seo_title } : page.title,
    description: page.seo_description ?? undefined,
    alternates: { canonical: `/${SLUG}` },
    openGraph: {
      title: page.seo_title ?? page.title,
      description: page.seo_description ?? undefined,
      url: `/${SLUG}`,
    },
  };
}

export default async function PrivacyPage() {
  const page = await getLegalPage(SLUG);
  if (!page) notFound();

  return <LegalPageView page={page} />;
}
