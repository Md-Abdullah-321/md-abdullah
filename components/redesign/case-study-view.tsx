import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type {
  CaseStudy,
  CaseStudyNeighbors,
  CaseStudyPage,
} from "@/lib/supabase/case-study-content";
import type { ShellLabels, WorkPage } from "@/lib/supabase/site-content";
import type { ResolvedBookingHref } from "@/lib/booking";
import { renderInline } from "@/lib/content/inline";
import { cn } from "@/lib/utils";
import { PageCrumb } from "./page-crumb";
import { HeroVideo } from "./hero-video";
import { CtaBand } from "./cta-band";
import { SectionHead } from "./section-head";
import { CaseStudyProse } from "./case-study-blocks";

/** Turn any common YouTube watch/short/embed URL into an autoplaying embed. */
function toEmbedUrl(videoUrl: string | null): string | null {
  if (!videoUrl) return null;
  try {
    const url = new URL(videoUrl);
    const host = url.hostname.replace(/^www\./, "");
    let id = "";

    if (host === "youtu.be") {
      id = url.pathname.split("/").filter(Boolean)[0] ?? "";
    } else if (host.endsWith("youtube.com") || host === "youtube-nocookie.com") {
      const parts = url.pathname.split("/").filter(Boolean);
      id =
        url.searchParams.get("v") ??
        (parts[0] === "embed" || parts[0] === "shorts" ? parts[1] : "") ??
        "";
    }

    if (!id) return null;
    return `https://www.youtube.com/embed/${id}?autoplay=1`;
  } catch {
    return null;
  }
}

function isInternal(href: string): boolean {
  return href.startsWith("/") || href.startsWith("#");
}

function Hero({
  study,
  page,
  hasVideo,
  labels,
}: {
  study: CaseStudy;
  page: CaseStudyPage;
  hasVideo: boolean;
  labels: ShellLabels;
}) {
  return (
    <section
      className={cn(
        "rd-wk-phero rd-cs-dhero rd-dark",
        !hasVideo && "rd-cs-no-video",
      )}
    >
      <div className="rd-wrap">
        <PageCrumb
          homeLabel={page.crumbHomeLabel}
          middleLabel={page.crumbWorkLabel}
          middleHref={page.crumbWorkHref}
          currentLabel={study.crumbLabel ?? ""}
          ariaLabel={labels.breadcrumb}
        />

        <div className="rd-cs-tags">
          <span className="rd-wk-badge rd-wk-g">{page.caseLabel}</span>
          {study.badges.map((badge) => (
            <span className="rd-wk-badge" key={badge}>
              {badge}
            </span>
          ))}
        </div>

        <h1 className="rd-cs-h1">{renderInline(study.headline)}</h1>
        {study.intro && <p className="rd-cs-sub">{renderInline(study.intro)}</p>}

        <Results study={study} />

        {hasVideo && (
          <div className="rd-cs-dvid">
            <HeroVideo
              posterUrl={study.videoPosterUrl}
              eyebrow={page.videoKicker}
              title={study.videoTitle}
              caption={study.videoNote}
              embedUrl={toEmbedUrl(study.videoUrl)}
              iframeTitle={study.videoEmbedTitle}
              playLabel={page.videoPlayLabel}
              imageSizes="(max-width: 1020px) 90vw, 540px"
            />
          </div>
        )}
      </div>
    </section>
  );
}

function Results({ study }: { study: CaseStudy }) {
  if (study.results.length === 0) return null;

  return (
    <div
      className="rd-cs-results"
      aria-label={study.resultsHeading || "Results"}
    >
      {study.resultsHeading && (
        <p className="rd-cs-results-h">{study.resultsHeading}</p>
      )}
      <div className="rd-cs-results-grid" data-count={study.results.length}>
        {study.results.map((result, index) => (
          <div className="rd-cs-result" key={`${index}-${result.value}`}>
            <b>{renderInline(result.value)}</b>
            <span>{renderInline(result.label)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Kpis({ study }: { study: CaseStudy }) {
  if (study.kpis.length === 0) return null;

  return (
    <div className="rd-cs-kpis">
      {study.kpis.slice(0, 3).map((kpi, index) => (
        <div className="rd-cs-kpi" key={`${index}-${kpi.value}`}>
          <b>{renderInline(kpi.value)}</b>
          <span>{renderInline(kpi.label)}</span>
        </div>
      ))}
    </div>
  );
}

function Snapshot({
  study,
  page,
  labels,
  websiteLabel,
  sideCtaHref,
  sideCtaBooking,
  sideCtaNewTab,
}: {
  study: CaseStudy;
  page: CaseStudyPage;
  labels: ShellLabels;
  websiteLabel: string | null;
  sideCtaHref: string;
  sideCtaBooking: boolean;
  sideCtaNewTab: boolean;
}) {
  const hasFacts =
    Boolean(study.snapshotClient) ||
    Boolean(study.snapshotCategory) ||
    Boolean(study.snapshotRole) ||
    study.builtWith.length > 0 ||
    Boolean(study.videoUrl) ||
    Boolean(study.websiteUrl);

  return (
    <aside className="rd-cs-snap">
      {hasFacts && (
        <div className="rd-cs-snapc">
          <h3>{page.snapshotTitle}</h3>
          <dl>
            {study.snapshotClient && (
              <div>
                <dt>{page.labelClient}</dt>
                <dd>{renderInline(study.snapshotClient)}</dd>
              </div>
            )}
            {study.snapshotCategory && (
              <div>
                <dt>{page.labelCategory}</dt>
                <dd>{renderInline(study.snapshotCategory)}</dd>
              </div>
            )}
            {study.snapshotRole && (
              <div>
                <dt>{page.labelRole}</dt>
                <dd>{renderInline(study.snapshotRole)}</dd>
              </div>
            )}
            {study.builtWith.length > 0 && (
              <div>
                <dt>{page.labelBuiltWith}</dt>
                <dd>
                  <span className="rd-cs-st">
                    {study.builtWith.map((tool) => (
                      <i key={tool}>{tool}</i>
                    ))}
                  </span>
                </dd>
              </div>
            )}
            {study.videoUrl && (
              <div>
                <dt>{page.labelVideo}</dt>
                <dd>
                  <a
                    href={study.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {page.videoLinkLabel} <span aria-hidden="true">↗</span>
                    <span className="rd-sr"> {labels.newTab}</span>
                  </a>
                </dd>
              </div>
            )}
            {study.websiteUrl && (
              <div>
                <dt>{page.labelWebsite}</dt>
                <dd>
                  <a
                    href={study.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {websiteLabel || page.websiteLinkLabel}{" "}
                    <span aria-hidden="true">↗</span>
                    <span className="rd-sr"> {labels.newTab}</span>
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </div>
      )}

      <div className="rd-cs-snapc rd-cs-dk">
        <h3>{page.sideCtaTitle}</h3>
        <p>{renderInline(study.sideCtaText || page.sideCtaDefaultText)}</p>
        {isInternal(sideCtaHref) ? (
          <Link className="rd-btn rd-btn-p" href={sideCtaHref}>
            {page.sideCtaLabel}
            <ArrowRight aria-hidden="true" />
          </Link>
        ) : (
          <a
            className="rd-btn rd-btn-p"
            href={sideCtaHref}
            target={sideCtaNewTab ? "_blank" : undefined}
            rel={sideCtaNewTab ? "noopener noreferrer" : undefined}
            data-cta={sideCtaBooking ? "book" : undefined}
          >
            {page.sideCtaLabel}
            <ArrowRight aria-hidden="true" />
          </a>
        )}
      </div>
    </aside>
  );
}

function MoreWork({
  page,
  neighbors,
}: {
  page: CaseStudyPage;
  neighbors: CaseStudyNeighbors;
}) {
  const { previous, next } = neighbors;
  if (!previous && !next) return null;

  return (
    <section className="rd-dark rd-cs-more" aria-labelledby="more-work-title">
      <div className="rd-wrap">
        <SectionHead
          eyebrow={page.moreEyebrow}
          heading={page.moreHeading}
          headingId="more-work-title"
        />

        <div className="rd-cs-pn">
          {previous && (
            <Link className="rd-cs-pnc" href={`/work/${previous.slug}`}>
              <small>{page.prevLabel}</small>
              <b>{renderInline(previous.title)}</b>
            </Link>
          )}
          {next && (
            <Link
              className="rd-cs-pnc rd-cs-r"
              href={`/work/${next.slug}`}
            >
              <small>{page.nextLabel}</small>
              <b>{renderInline(next.title)}</b>
            </Link>
          )}
        </div>

        {page.backLabel && page.backHref && (
          <div className="rd-cs-back">
            <Link className="rd-btn rd-btn-g" href={page.backHref}>
              {page.backLabel}
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

interface CaseStudyViewProps {
  study: CaseStudy;
  page: CaseStudyPage;
  neighbors: CaseStudyNeighbors;
  labels: ShellLabels;
  workPage: WorkPage | null;
  bookingPrimary: ResolvedBookingHref | null;
}

export function CaseStudyView({
  study,
  page,
  neighbors,
  labels,
  workPage,
  bookingPrimary,
}: CaseStudyViewProps) {
  const hasVideo = Boolean(study.videoUrl);
  const sideCtaHref = bookingPrimary?.href ?? page.sideCtaHref;
  const sideCtaBooking = bookingPrimary?.external ?? false;
  const sideCtaNewTab = bookingPrimary?.external ? bookingPrimary.newTab : false;

  return (
    <>
      <Hero study={study} page={page} hasVideo={hasVideo} labels={labels} />
      {hasVideo && <div className="rd-cs-dhero-pad" aria-hidden="true" />}

      <section
        className={cn("rd-light rd-cs-body", !hasVideo && "rd-cs-body-no-video")}
      >
        <div className="rd-wrap">
          <Kpis study={study} />

          <div className="rd-cs-dlayout">
            <article className="rd-cs-prose">
              <CaseStudyProse sections={study.sections} labels={labels} />
            </article>

            <Snapshot
              study={study}
              page={page}
              labels={labels}
              websiteLabel={workPage?.website_label ?? null}
              sideCtaHref={sideCtaHref}
              sideCtaBooking={sideCtaBooking}
              sideCtaNewTab={sideCtaNewTab}
            />
          </div>
        </div>
      </section>

      <MoreWork page={page} neighbors={neighbors} />

      <CtaBand
        eyebrow={workPage?.cta_eyebrow}
        heading={workPage?.cta_heading}
        lead={workPage?.cta_lead}
        primaryLabel={workPage?.cta_primary_label}
        primaryHref={workPage?.cta_primary_href}
        secondaryLabel={workPage?.cta_secondary_label}
        secondaryHref={workPage?.cta_secondary_href}
        secondaryNewTab={workPage?.cta_secondary_new_tab}
      />
    </>
  );
}
