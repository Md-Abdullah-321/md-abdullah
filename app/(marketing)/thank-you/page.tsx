import type { Metadata } from "next";
import Link from "next/link";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { renderInline } from "@/lib/content/inline";
import { stripInlineMarkdown } from "@/components/ui/rich-text";
import { getThankYouPage, resolveThankYouPage } from "@/lib/supabase/site-content";
import { getCaseStudyLinks } from "@/lib/supabase/case-study-content";
import { ThankYouTracker } from "./thank-you-tracker";
import "./thank-you.css";

/** Particle burst: angle (deg), distance (px) and size (px) per particle. */
const BURST = [
  [0, 120, 8], [26, 96, 5], [52, 128, 7], [78, 92, 5], [104, 124, 8],
  [130, 100, 5], [156, 126, 7], [180, 94, 5], [206, 122, 8], [232, 98, 5],
  [258, 128, 7], [284, 94, 5], [310, 124, 8], [336, 100, 5],
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const page = resolveThankYouPage(await getThankYouPage());

  return {
    title: { absolute: stripInlineMarkdown(page.seoTitle) },
    robots: { index: false, follow: false, nocache: true },
  };
}

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ s?: string; c?: string }>;
}) {
  const [row, studies, params] = await Promise.all([
    getThankYouPage(),
    getCaseStudyLinks(),
    searchParams,
  ]);
  const page = resolveThankYouPage(row);
  const submitted = params.s === "1";
  const confirmed = params.c === "1";

  return (
    <>
      {submitted && <ThankYouTracker />}

      <section className="rd-lhero rd-dark rd-ty">
        <div className="rd-ty-glow" aria-hidden="true" />
        <div className="rd-wrap rd-ty-inner">
          <div className="rd-ty-badge" aria-hidden="true">
            <span className="rd-ty-pulse" />
            <span className="rd-ty-pulse rd-ty-pulse-2" />
            <span className="rd-ty-burst">
              {BURST.map(([angle, distance, size], i) => (
                <i
                  key={i}
                  style={
                    {
                      "--a": `${angle}deg`,
                      "--d": `${distance}px`,
                      "--s": `${size}px`,
                      "--i": i,
                    } as React.CSSProperties
                  }
                />
              ))}
            </span>
            <svg viewBox="0 0 120 120" className="rd-ty-svg" focusable="false">
              <circle className="rd-ty-ring" cx="60" cy="60" r="54" />
              <path className="rd-ty-check" d="M37 62 l16 16 l30 -35" />
            </svg>
          </div>

          <span className="rd-eyebrow rd-ty-r" style={{ "--i": 0 } as React.CSSProperties}>
            {page.eyebrow}
          </span>
          <h1 className="rd-ty-r" style={{ "--i": 1 } as React.CSSProperties}>
            {renderInline(page.heading)}
          </h1>
          <p className="rd-ty-lead rd-ty-r" style={{ "--i": 2 } as React.CSSProperties}>
            {page.body}
          </p>
          {confirmed && page.confirmationNote && (
            <p
              className="rd-ty-note rd-ty-r"
              style={{ "--i": 3 } as React.CSSProperties}
              role="status"
            >
              <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                <path d="M3 6.5 10 11l7-4.5M4 4h12a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" />
              </svg>
              {page.confirmationNote}
            </p>
          )}
          <div className="rd-ty-actions rd-ty-r" style={{ "--i": 4 } as React.CSSProperties}>
            <Link className="rd-btn rd-btn-p" href={page.primaryHref}>
              {page.primaryLabel}
            </Link>
            <Link className="rd-btn rd-btn-g" href={page.workAllHref}>
              {page.workAllLabel}
            </Link>
          </div>
        </div>
      </section>

      {page.steps.length > 0 && (
        <section className="rd-ty-sec rd-ty-steps" aria-labelledby="ty-steps-h">
          <div className="rd-wrap">
            {page.stepsHeading && (
              <Reveal as="div">
                <h2 id="ty-steps-h" className="rd-ty-h2">
                  {renderInline(page.stepsHeading)}
                </h2>
              </Reveal>
            )}
            <RevealGroup as="ol" className="rd-ty-list" stagger={0.1}>
              {page.steps.map((step, i) => (
                <RevealItem as="li" key={i} className="rd-ty-step">
                  <span className="rd-ty-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3>{step.title}</h3>
                  {step.description && <p>{step.description}</p>}
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>
      )}

      {studies.length > 0 && (
        <section className="rd-ty-sec rd-ty-work" aria-labelledby="ty-work-h">
          <div className="rd-wrap">
            {page.workHeading && (
              <Reveal as="div">
                <h2 id="ty-work-h" className="rd-ty-h2">
                  {renderInline(page.workHeading)}
                </h2>
              </Reveal>
            )}
            <RevealGroup as="ul" className="rd-ty-cases" stagger={0.06}>
              {studies.map((study) => (
                <RevealItem as="li" key={study.slug}>
                  <Link className="rd-ty-case" href={`/work/${study.slug}`}>
                    <span>{study.title}</span>
                    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                      <path d="M4 10h11m0 0-4.5-4.5M15 10l-4.5 4.5" />
                    </svg>
                  </Link>
                </RevealItem>
              ))}
            </RevealGroup>
            <div className="rd-ty-more">
              <Link className="rd-btn rd-btn-g" href={page.workAllHref}>
                {page.workAllLabel}
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
