import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type {
  RelatedCaseStudy,
  ServicePage,
} from "@/lib/supabase/service-pages";
import {
  itemsFromLines,
  type ServiceItem,
} from "@/lib/service-page-items";
import type { ShellLabels } from "@/lib/supabase/site-content";
import { renderInline } from "@/lib/content/inline";
import { PageCrumb } from "./page-crumb";
import { CtaBand } from "./cta-band";
import { AvailabilityLine } from "./availability-line";
import { VoiceDemo } from "./voice-demo";
import { SectionIcon } from "./icons";
import { ServiceHeroVisual } from "./service-hero-visual";
import {
  getAvailabilitySettings,
  getBookingSettings,
  resolveBookingHref,
} from "@/lib/booking";

interface ServicePageViewProps {
  page: ServicePage;
  related: RelatedCaseStudy[];
  labels: ShellLabels;
  sharedFaqs?: { q: string; a: string }[];
}

function mergeFaqs(
  shared: { q: string; a: string }[] | undefined,
  page: { q: string; a: string }[],
) {
  const seen = new Set<string>();
  const out: { q: string; a: string }[] = [];
  for (const faq of [...page, ...(shared ?? [])]) {
    const key = faq.q.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(faq);
  }
  return out;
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

function BookButton({
  cta,
  label,
}: {
  cta: { href: string; external: boolean; newTab: boolean };
  label: string;
}) {
  const inner = (
    <>
      {label}
      <ArrowRight aria-hidden="true" />
    </>
  );

  if (cta.external) {
    return (
      <a
        className="rd-btn rd-btn-p"
        href={cta.href}
        target={cta.newTab ? "_blank" : undefined}
        rel={cta.newTab ? "noopener noreferrer" : undefined}
        data-cta="book"
      >
        {inner}
      </a>
    );
  }

  return (
    <Link className="rd-btn rd-btn-p" href={cta.href} data-cta="book">
      {inner}
    </Link>
  );
}

function ItemGrid({
  id,
  heading,
  items,
  tone,
}: {
  id: string;
  heading: string;
  items: ServiceItem[];
  tone: "light" | "dark";
}) {
  if (items.length === 0) return null;
  const rem = items.length % 3;

  return (
    <section
      className={`rd-section rd-sp-section ${tone === "light" ? "rd-light" : "rd-dark"}`}
      aria-labelledby={id}
    >
      <div className="rd-wrap">
        <h2 className="rd-h2" id={id}>
          {heading}
        </h2>
        <ul className="rd-sp-cards" data-count={items.length} data-rem={rem}>
          {items.map((item, index) => (
            <li className="rd-sp-card" key={`${id}-${index}-${item.title}`}>
              {item.icon ? (
                <div className="rd-sp-ic">
                  <SectionIcon name={item.icon} />
                </div>
              ) : null}
              <h3>{renderInline(item.title)}</h3>
              {item.description ? <p>{renderInline(item.description)}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function RelatedCard({
  study,
  readLabel,
}: {
  study: RelatedCaseStudy;
  readLabel: string;
}) {
  return (
    <Link className="rd-sp-case" href={`/work/${study.slug}`}>
      <div className="rd-sp-case-shot">
        {study.image_url ? (
          <Image
            src={study.image_url}
            alt={study.image_alt || study.title}
            fill
            sizes="(max-width: 700px) 100vw, 33vw"
          />
        ) : (
          <div className="rd-sp-case-fallback">
            {study.kicker ? <small>{study.kicker}</small> : null}
            <b>{renderInline(study.visual_title || study.title)}</b>
          </div>
        )}
      </div>
      <div className="rd-sp-case-body">
        {study.kicker || study.client ? (
          <div className="rd-sp-case-meta">
            {study.client ? <span>{study.client}</span> : null}
            {study.kicker ? <span>{study.kicker}</span> : null}
          </div>
        ) : null}
        <h3>{renderInline(study.title)}</h3>
        {study.summary ? <p>{renderInline(study.summary)}</p> : null}
        <span className="rd-wk-go">
          {readLabel}
          <ArrowRight aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

export async function ServicePageView({
  page,
  related,
  labels,
  sharedFaqs,
}: ServicePageViewProps) {
  const answeredFaqs = mergeFaqs(sharedFaqs, page.faqs).filter((faq) =>
    faq.a.trim(),
  );
  const [booking, availability] = await Promise.all([
    getBookingSettings(),
    getAvailabilitySettings(),
  ]);
  const cta = resolveBookingHref("/#contact", booking);
  const whoFor = itemsFromLines(page.who_for_items, page.who_for);
  const deliverables = itemsFromLines(
    page.deliverable_items,
    page.deliverables,
  );
  const showVoice = page.slug === "ai-voice-agents";

  return (
    <>
      <section className="rd-wk-phero rd-sp-hero rd-dark">
        <div className="rd-wrap">
          <PageCrumb
            homeLabel={labels.breadcrumbHome}
            middleLabel="Services"
            middleHref="/services"
            currentLabel={page.nav_label}
            ariaLabel={labels.breadcrumb}
          />
          <div className="rd-sp-hero-grid">
            <div className="rd-sp-hero-copy">
              {page.eyebrow && (
                <span className="rd-eyebrow">{page.eyebrow}</span>
              )}
              <h1>{renderInline(page.headline)}</h1>
              {page.intro && (
                <p className="rd-sub">{renderInline(page.intro)}</p>
              )}
              <PriceNote page={page} />
              <div className="rd-btns rd-svc-herocta">
                <BookButton cta={cta} label={page.cta_label} />
              </div>
              {availability.enabled && (
                <AvailabilityLine settings={availability} />
              )}
            </div>
            <ServiceHeroVisual
              kind={page.hero_visual}
              label={page.nav_label}
            />
          </div>
        </div>
      </section>

      <ItemGrid
        id="who-for"
        heading="Who it's for"
        items={whoFor}
        tone="light"
      />

      <ItemGrid
        id="what-you-get"
        heading="What you get"
        items={deliverables}
        tone="dark"
      />

      {(page.process.length > 0 || page.tools.length > 0) && (
        <section
          className="rd-section rd-sp-section rd-light"
          aria-labelledby={
            page.process.length > 0 ? "how-it-works" : "tools-title"
          }
        >
          <div className="rd-wrap">
            {page.process.length > 0 && (
              <>
                <h2 className="rd-h2" id="how-it-works">
                  How it works
                </h2>
                <ol
                  className="rd-sp-steps"
                  data-count={page.process.length}
                >
                  {page.process.map((step, index) => (
                    <li key={`${index}-${step.title}`}>
                      <div className="rd-sp-step-top">
                        <span className="rd-sp-num" aria-hidden="true">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <h3>{renderInline(step.title)}</h3>
                      {step.body && <p>{renderInline(step.body)}</p>}
                    </li>
                  ))}
                </ol>
              </>
            )}

            {page.tools.length > 0 && (
              <div className="rd-sp-toolswrap">
                <h2
                  className={page.process.length > 0 ? "rd-sp-subhead" : "rd-h2"}
                  id="tools-title"
                >
                  Tools
                </h2>
                <ul className="rd-sp-tools">
                  {page.tools.map((tool) => (
                    <li key={tool}>{tool}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {showVoice && <VoiceDemo placement="services" />}

      {related.length > 0 && (
        <section
          className="rd-section rd-sp-section rd-dark"
          aria-labelledby="related-work"
        >
          <div className="rd-wrap">
            <h2 className="rd-h2" id="related-work">
              Related work
            </h2>
            <div
              className="rd-sp-cases"
              data-count={related.length}
              data-rem={related.length % 3}
            >
              {related.map((study) => (
                <RelatedCard
                  key={study.slug}
                  study={study}
                  readLabel={labels.readCase}
                />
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
