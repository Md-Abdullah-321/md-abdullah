import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ServicePage, ServicesIndex } from "@/lib/supabase/service-pages";
import type { ShellLabels } from "@/lib/supabase/site-content";
import { renderInline } from "@/lib/content/inline";
import { PageCrumb } from "./page-crumb";
import { CtaBand } from "./cta-band";
import { VoiceDemo } from "./voice-demo";
import { AvailabilityLine } from "./availability-line";
import { getAvailabilitySettings } from "@/lib/booking";

interface ServicesIndexViewProps {
  index: ServicesIndex;
  pages: ServicePage[];
  labels: ShellLabels;
}

export async function ServicesIndexView({
  index,
  pages,
  labels,
}: ServicesIndexViewProps) {
  const availability = await getAvailabilitySettings();

  return (
    <>
      <section className="rd-wk-phero rd-dark">
        <div className="rd-wrap">
          <PageCrumb
            homeLabel={labels.breadcrumbHome}
            currentLabel={index.eyebrow || "Services"}
            ariaLabel={labels.breadcrumb}
          />
          {index.eyebrow && (
            <span className="rd-eyebrow">{index.eyebrow}</span>
          )}
          <h1>{renderInline(index.headline)}</h1>
          {index.intro && <p className="rd-sub">{renderInline(index.intro)}</p>}
          {availability.enabled && (
            <AvailabilityLine settings={availability} />
          )}
        </div>
      </section>

      {pages.length > 0 && (
        <section className="rd-section rd-dark" aria-labelledby="services-list">
          <div className="rd-wrap">
            <h2 className="rd-h2" id="services-list">
              Services
            </h2>
            <div className="rd-wk-cases rd-svc-grid">
              {pages.map((page) => (
                <Link
                  className="rd-wk-case rd-svc-card"
                  href={`/services/${page.slug}`}
                  key={page.id}
                >
                  <div className="rd-wk-body">
                    <h3>{page.nav_label}</h3>
                    {page.card_summary && (
                      <p className="rd-svc-sum">
                        {renderInline(page.card_summary)}
                      </p>
                    )}
                    <div className="rd-wk-foot">
                      <span className="rd-wk-go">
                        View service
                        <ArrowRight aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <VoiceDemo placement="services" />

      <CtaBand
        heading={index.cta_heading}
        lead={index.cta_body}
        primaryLabel={index.cta_label}
        primaryHref="/#contact"
        primaryDataCta="book"
      />
    </>
  );
}
