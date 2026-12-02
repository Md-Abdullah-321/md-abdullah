import type { Metadata } from "next";
import "./(marketing)/redesign.css";
import { SiteHeader } from "@/components/redesign/site-header";
import { SiteFooter } from "@/components/redesign/site-footer";
import { ConsentGate } from "@/components/redesign/consent-gate";
import { renderInline } from "@/lib/content/inline";
import { stripInlineMarkdown } from "@/components/ui/rich-text";
import {
  getNotFoundPage,
  getSiteShell,
  resolveNotFoundPage,
} from "@/lib/supabase/site-content";

export async function generateMetadata(): Promise<Metadata> {
  const page = resolveNotFoundPage(await getNotFoundPage());

  return {
    title: { absolute: stripInlineMarkdown(page.seoTitle) },
    robots: { index: false, follow: false },
  };
}

export default async function NotFound() {
  const [shell, pageRow] = await Promise.all([
    getSiteShell(),
    getNotFoundPage(),
  ]);
  const page = resolveNotFoundPage(pageRow);

  return (
    <div className="rd-theme flex min-h-screen flex-col">
      {shell?.skip_link_label && (
        <a href="#main" className="rd-skip">
          {shell.skip_link_label}
        </a>
      )}
      <SiteHeader />
      <main id="main" className="flex-1" tabIndex={-1}>
        <section className="rd-404 rd-lhero rd-dark">
          <div className="rd-wrap">
            {page.eyebrow && (
              <span className="rd-eyebrow">{page.eyebrow}</span>
            )}
            <h1>{renderInline(page.heading)}</h1>
            {page.body && <p className="rd-404-body">{page.body}</p>}
            <div className="rd-404-actions">
              {page.primaryLabel && page.primaryHref && (
                <a className="rd-btn rd-btn-p" href={page.primaryHref}>
                  {page.primaryLabel}
                </a>
              )}
              {page.secondaryLabel && page.secondaryHref && (
                <a className="rd-btn rd-btn-g" href={page.secondaryHref}>
                  {page.secondaryLabel}
                </a>
              )}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <ConsentGate />
    </div>
  );
}
