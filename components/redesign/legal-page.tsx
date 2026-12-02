import type { LegalPage } from "@/lib/supabase/site-content";
import { renderLegalBody } from "@/lib/content/legal-body";
import { DEFAULT_LAST_UPDATED_LABEL } from "@/lib/content/defaults";
import { PageCrumb } from "./page-crumb";
import { CtaBand } from "./cta-band";

/** "2026-12-02" → "December 2026" (UTC, so the day cannot shift a month). */
function formatMonthYear(value: string): string | null {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function LegalPageView({
  page,
  breadcrumbLabel,
  breadcrumbHomeLabel,
  lastUpdatedLabel,
}: {
  page: LegalPage;
  breadcrumbLabel?: string | null;
  /** Shell-level "Home" crumb; page-level field wins when present. */
  breadcrumbHomeLabel?: string | null;
  /** Shell-level label before the date; falls back to the typed default. */
  lastUpdatedLabel?: string | null;
}) {
  const updated = formatMonthYear(page.last_updated);
  const updatedLabel =
    lastUpdatedLabel?.trim() || DEFAULT_LAST_UPDATED_LABEL;
  const governingHeading = page.governing_law_heading?.trim() ?? "";
  const governingBody = page.governing_law_body?.trim() ?? "";
  const showGoverningLaw = Boolean(governingHeading && governingBody);

  return (
    <>
      <section className="rd-lhero rd-dark">
        <div className="rd-wrap">
          <PageCrumb
            homeLabel={page.breadcrumb_home_label || breadcrumbHomeLabel}
            currentLabel={page.title}
            ariaLabel={breadcrumbLabel}
          />
          {page.eyebrow && <span className="rd-eyebrow">{page.eyebrow}</span>}
          <h1>{page.title}</h1>
          {updated && (
            <p className="rd-updated">
              {updatedLabel} {updated}
            </p>
          )}
        </div>
      </section>

      <section className="rd-light">
        <div className="rd-wrap">
          <article className="rd-legal">
            {renderLegalBody(page.body)}
            {showGoverningLaw && (
              <>
                <h2>{governingHeading}</h2>
                {renderLegalBody(governingBody)}
              </>
            )}
          </article>
        </div>
      </section>

      <CtaBand
        eyebrow={page.cta_eyebrow}
        heading={page.cta_heading}
        lead={page.cta_lead}
        primaryLabel={page.cta_primary_label}
        primaryHref={page.cta_primary_href}
        secondaryLabel={page.cta_secondary_label}
        secondaryHref={page.cta_secondary_href}
        secondaryNewTab={page.cta_secondary_new_tab}
      />
    </>
  );
}
