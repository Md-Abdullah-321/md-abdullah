import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type {
  RelatedCaseStudy,
  ServicePage,
} from "@/lib/supabase/service-pages";
import type { ShellLabels } from "@/lib/supabase/site-content";
import { renderInline } from "@/lib/content/inline";
import { PageCrumb } from "./page-crumb";
import { CtaBand } from "./cta-band";
import { AvailabilityLine } from "./availability-line";
import { VoiceDemo } from "./voice-demo";
import {
  getAvailabilitySettings,
  getBookingSettings,
  resolveBookingHref,
} from "@/lib/booking";

interface ServicePageViewProps {
  page: ServicePage;
  related: RelatedCaseStudy[];
  labels: ShellLabels;
}

function PriceNote({ page }: { page: ServicePage }) {
  if (!page.starting_at_price) return null;

  return (
    <div className="rd-svc-price">
      <b>
        Starting at <span>{renderInline(page.starting_at_price)}</span>
      </b>
      {page.price_note && <span>{renderInline(page.price_note)}</span>}
    </div>
  );
}

function ListSection({
  id,
  heading,
  items,
}: {
  id: string;
  heading: string;
  items: string[];
}) {
  if (items.length === 0) return null;

  return (
    <section className="rd-section rd-light" aria-labelledby={id}>
      <div className="rd-wrap">
        <h2 className="rd-h2" id={id}>
          {heading}
        </h2>
        <ul className="rd-svc-list">
          {items.map((item) => (
            <li key={item}>{renderInline(item)}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export async function ServicePageView({
  page,
  related,
  labels,
}: ServicePageViewProps) {
  const answeredFaqs = page.faqs.filter((faq) => faq.a.trim());
  const [booking, availability] = await Promise.all([
    getBookingSettings(),
    getAvailabilitySettings(),
  ]);
  const cta = resolveBookingHref("/#contact", booking);

  return (
    <>
      <section className="rd-wk-phero rd-dark">
        <div className="rd-wrap">
          <PageCrumb
            homeLabel={labels.breadcrumbHome}
            middleLabel="Services"
            middleHref="/services"
            currentLabel={page.nav_label}
            ariaLabel={labels.breadcrumb}
          />
          {page.eyebrow && <span className="rd-eyebrow">{page.eyebrow}</span>}
          <h1>{renderInline(page.headline)}</h1>
          {page.intro && <p className="rd-sub">{renderInline(page.intro)}</p>}

          <PriceNote page={page} />

          <div className="rd-btns rd-svc-herocta">
            {cta.external ? (
              <a
                className="rd-btn rd-btn-p"
                href={cta.href}
                target={cta.newTab ? "_blank" : undefined}
                rel={cta.newTab ? "noopener noreferrer" : undefined}
                data-cta="book"
              >
                {page.cta_label}
                <ArrowRight aria-hidden="true" />
              </a>
            ) : (
              <Link className="rd-btn rd-btn-p" href={cta.href} data-cta="book">
                {page.cta_label}
                <ArrowRight aria-hidden="true" />
              </Link>
            )}
          </div>
          {availability.enabled && <AvailabilityLine settings={availability} />}
        </div>
      </section>

      <ListSection
        id="who-for"
        heading="Who it's for"
        items={page.who_for}
      />

      <ListSection
        id="what-you-get"
        heading="What you get"
        items={page.deliverables}
      />

      {page.slug === "ai-voice-agents" && <VoiceDemo placement="services" />}

      {(page.process.length > 0 || page.tools.length > 0) && (
        <section className="rd-section rd-dark" aria-labelledby="how-it-works">
          <div className="rd-wrap">
            {page.process.length > 0 && (
              <>
                <h2 className="rd-h2" id="how-it-works">
                  How it works
                </h2>
                <ol className="rd-svc-steps">
                  {page.process.map((step, index) => (
                    <li key={`${index}-${step.title}`}>
                      <span className="rd-svc-num" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h3>{renderInline(step.title)}</h3>
                        {step.body && <p>{renderInline(step.body)}</p>}
                      </div>
                    </li>
                  ))}
                </ol>
              </>
            )}

            {page.tools.length > 0 && (
              <div className="rd-svc-toolswrap">
                <h2 className="rd-svc-subhead">Tools</h2>
                <ul className="rd-svc-tools">
                  {page.tools.map((tool) => (
                    <li key={tool}>{tool}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="rd-section rd-dark" aria-labelledby="related-work">
          <div className="rd-wrap">
            <h2 className="rd-h2" id="related-work">
              Related work
            </h2>
            <div className="rd-wk-cases rd-svc-grid">
              {related.map((study) => (
                <Link
                  className="rd-wk-case rd-svc-card"
                  href={`/work/${study.slug}`}
                  key={study.slug}
                >
                  <div className="rd-wk-body">
                    <h3>{renderInline(study.title)}</h3>
                    {study.summary && (
                      <p className="rd-svc-sum">
                        {renderInline(study.summary)}
                      </p>
                    )}
                    <div className="rd-wk-foot">
                      <span className="rd-wk-go">
                        {labels.readCase}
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

      {answeredFaqs.length > 0 && (
        <section className="rd-section rd-faq" aria-labelledby="faq-title">
          <div className="rd-wrap">
            <h2 className="rd-h2" id="faq-title">
              FAQ
            </h2>
            <div className="rd-faqs">
              {answeredFaqs.map((faq) => (
                <details key={faq.q}>
                  <summary>{faq.q}</summary>
                  <div className="rd-a">
                    <p>{renderInline(faq.a)}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand
        heading={page.cta_heading}
        lead={page.cta_body}
        primaryLabel={page.cta_label}
        primaryHref="/#contact"
        primaryDataCta="book"
      />
    </>
  );
}
