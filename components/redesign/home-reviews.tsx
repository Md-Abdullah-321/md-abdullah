import {
  formatStarsLabel,
  getHomeReviews,
  getHomeSectionHeads,
  getSiteShell,
  resolveShellLabels,
} from "@/lib/supabase/site-content";
import {
  getProofBar,
  getProofBarReviews,
} from "@/lib/supabase/proof-bar-content";
import { getBookingSettings, resolveBookingHref } from "@/lib/booking";
import { renderInline } from "@/lib/content/inline";
import { SectionHead } from "./section-head";

export async function HomeReviews() {
  const [heads, reviews, shell, booking, proofBar] = await Promise.all([
    getHomeSectionHeads(),
    getHomeReviews(),
    getSiteShell(),
    getBookingSettings(),
    getProofBar(),
  ]);

  const proofIds = new Set<string>();
  if (
    proofBar?.enabled &&
    proofBar.show_testimonials &&
    proofBar.testimonials_limit > 0
  ) {
    const proofReviews = await getProofBarReviews(proofBar.testimonials_limit);
    for (const review of proofReviews) proofIds.add(review.id);
  }
  const uniqueReviews = reviews.filter((review) => !proofIds.has(review.id));

  if (uniqueReviews.length === 0) return null;
  const head = heads.reviews;
  const labels = resolveShellLabels(shell);

  const hasCta = Boolean(
    head?.body_title &&
      head?.body_text &&
      head?.cta_label &&
      head?.cta_href,
  );

  return (
    <section
      id="reviews"
      className="rd-section rd-reviews rd-dark"
      aria-labelledby={head?.heading ? "reviews-title" : undefined}
    >
      <div className="rd-wrap">
        <SectionHead
          eyebrow={head?.eyebrow}
          heading={head?.heading}
          lead={head?.lead}
          headingId="reviews-title"
        />

        <div className="rd-rgrid">
          {uniqueReviews.map((review) => (
            <figure
              className={`rd-rv${review.featured ? " rd-big" : ""}`}
              key={review.id}
            >
              <div
                className="rd-stars"
                role="img"
                aria-label={formatStarsLabel(labels.stars, review.rating)}
              >
                {"★".repeat(review.rating)}
              </div>
              <blockquote className="rd-q">{review.text}</blockquote>
              <figcaption className="rd-who">
                <span className="rd-av" aria-hidden="true">
                  {review.initials}
                </span>
                <div>
                  <b>{review.client_name}</b>
                  {review.source_label && <small>{review.source_label}</small>}
                </div>
              </figcaption>
            </figure>
          ))}

          {hasCta && head && (
            <div className="rd-rv rd-cta-card">
              <h3>{renderInline(head.body_title)}</h3>
              <p>{renderInline(head.body_text)}</p>
              {(() => {
                const cta = resolveBookingHref(head.cta_href!, booking);
                const props = {
                  className: "rd-btn rd-btn-p",
                  href: cta.href,
                  ...(cta.external
                    ? {
                        target: cta.newTab ? "_blank" : undefined,
                        rel: cta.newTab ? "noopener noreferrer" : undefined,
                        "data-cta": "book",
                      }
                    : {}),
                };
                return <a {...props}>{head.cta_label}</a>;
              })()}
            </div>
          )}
        </div>

        {head && (head.note_text || (head.link_label && head.link_href)) && (
          <div className="rd-rnote">
            {head.note_text && <span>{head.note_text}</span>}
            {head.link_label && head.link_href && (
              <a
                href={head.link_href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {head.link_label}
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
