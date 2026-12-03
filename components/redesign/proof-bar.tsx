import {
  getProofBar,
  getProofBarReviews,
} from "@/lib/supabase/proof-bar-content";
import {
  getSiteShell,
  resolveShellLabels,
} from "@/lib/supabase/site-content";

/**
 * Compact credibility band shown right under the hero. Every item is sourced
 * from `proof_bar` and hidden when empty, so an unfilled field never renders a
 * placeholder. Optional short quotes come from testimonials flagged
 * `show_in_proof_bar`.
 */
export async function ProofBar() {
  const bar = await getProofBar();
  if (!bar || !bar.enabled) return null;

  const reviews =
    bar.show_testimonials && bar.testimonials_limit > 0
      ? await getProofBarReviews(bar.testimonials_limit)
      : [];

  const shell = await getSiteShell();
  const labels = resolveShellLabels(shell);

  const badge = data(bar.upwork_badge);
  const jobSuccess = data(bar.upwork_job_success);
  const rating = data(bar.upwork_rating);
  const reviewCount = data(bar.upwork_reviews);
  const projects = data(bar.projects_completed);
  const years = data(bar.years_experience);
  const hours = data(bar.hours_worked);
  const upworkUrl = data(bar.upwork_url);
  const jobSuccessLabel = data(bar.job_success_label) || "Job Success";
  const reviewsLabelTemplate = data(bar.reviews_label) || "from {n} reviews";
  const reviewsHeading = data(bar.reviews_heading) || "Client reviews";

  const hasRating = Boolean(rating || reviewCount);
  const hasStats = Boolean(
    badge || jobSuccess || hasRating || projects || years || hours,
  );
  const hasLink = Boolean(upworkUrl && bar.upwork_link_label);
  const hasReviews = reviews.length > 0;

  if (!hasStats && !hasLink && !hasReviews) return null;

  return (
    <section className="rd-proofbar">
      <div className="rd-wrap rd-pb-row">
        {hasStats && (
          <ul className="rd-pb-list" aria-label={bar.aria_label}>
            {badge && (
              <li className="rd-pb-item rd-pb-badge">
                <span className="rd-pb-chip">{badge}</span>
              </li>
            )}
            {jobSuccess && (
              <li className="rd-pb-item">
                <b>{jobSuccess}</b>
                <span>{jobSuccessLabel}</span>
              </li>
            )}
            {hasRating && (
              <li className="rd-pb-item">
                {rating && (
                  <b>
                    {rating}
                    <span className="rd-pb-star" aria-hidden="true">
                      ★
                    </span>
                  </b>
                )}
                {reviewCount && (
                  <span>
                    {reviewsLabelTemplate.includes("{n}")
                      ? reviewsLabelTemplate.replace("{n}", reviewCount)
                      : `${reviewsLabelTemplate} ${reviewCount}`}
                  </span>
                )}
              </li>
            )}
            {projects && (
              <li className="rd-pb-item">
                <b>{projects}</b>
                <span>{bar.projects_label}</span>
              </li>
            )}
            {years && (
              <li className="rd-pb-item">
                <b>{years}</b>
                <span>{bar.years_label}</span>
              </li>
            )}
            {hours && (
              <li className="rd-pb-item">
                <b>{hours}</b>
                <span>{bar.hours_label}</span>
              </li>
            )}
          </ul>
        )}

        {hasLink && (
          <a
            className="rd-pb-link"
            href={upworkUrl!}
            target="_blank"
            rel="noopener noreferrer"
          >
            {bar.upwork_link_label}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
            <span className="rd-sr">{labels.newTab}</span>
          </a>
        )}
      </div>

      {hasReviews && (
        <div className="rd-wrap">
          <ul className="rd-pb-reviews" aria-label={reviewsHeading}>
            {reviews.map((review) => (
              <li className="rd-pb-review" key={review.id}>
                <p>&ldquo;{review.text}&rdquo;</p>
                <span className="rd-pb-review-by">
                  <b>{review.client_name}</b>
                  {review.source_label && <small>{review.source_label}</small>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/** Trimmed field value, or null when empty. */
function data(value: string | null | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed === "" ? null : trimmed;
}
