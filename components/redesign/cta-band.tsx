import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { renderInline } from "@/lib/content/inline";
import {
  getAvailabilitySettings,
  getBookingSettings,
  resolveBookingHref,
} from "@/lib/booking";
import { AvailabilityLine } from "./availability-line";

interface CtaBandProps {
  eyebrow?: string | null;
  heading?: string | null;
  lead?: string | null;
  primaryLabel?: string | null;
  primaryHref?: string | null;
  secondaryLabel?: string | null;
  secondaryHref?: string | null;
  secondaryNewTab?: boolean;
  primaryDataCta?: string;
}

function isInternal(href: string): boolean {
  return href.startsWith("/") || href.startsWith("#");
}

/**
 * The dark "Let's talk" band shared by the inner pages. Any empty part is
 * hidden; the whole band disappears when there is no heading.
 */
export async function CtaBand({
  eyebrow,
  heading,
  lead,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  secondaryNewTab = false,
  primaryDataCta,
}: CtaBandProps) {
  if (!heading) return null;

  const hasButtons = Boolean(
    (primaryLabel && primaryHref) || (secondaryLabel && secondaryHref),
  );

  const [booking, availability] = await Promise.all([
    getBookingSettings(),
    getAvailabilitySettings(),
  ]);
  const primary = primaryHref ? resolveBookingHref(primaryHref, booking) : null;
  const primaryNewTab = primary?.external ? primary.newTab : false;
  const primaryInternal = primary
    ? !primary.external && isInternal(primary.href)
    : false;

  return (
    <section className="rd-cta-band rd-dark">
      <div className="rd-wrap">
        <div className="rd-row2">
          <div>
            {eyebrow && <span className="rd-eyebrow">{eyebrow}</span>}
            <h2 className="rd-h2">{renderInline(heading)}</h2>
            {lead && <p className="rd-lead">{renderInline(lead)}</p>}
          </div>

          {(hasButtons || availability.enabled) && (
            <div className="rd-cta-actions">
              {hasButtons && (
                <div className="rd-btns">
                  {primaryLabel &&
                    primary &&
                    (primaryInternal ? (
                      <Link
                        className="rd-btn rd-btn-p"
                        href={primary.href}
                        data-cta={primaryDataCta}
                      >
                        {primaryLabel}
                        <ArrowRight aria-hidden="true" />
                      </Link>
                    ) : (
                      <a
                        className="rd-btn rd-btn-p"
                        href={primary.href}
                        target={primaryNewTab ? "_blank" : undefined}
                        rel={primaryNewTab ? "noopener noreferrer" : undefined}
                        data-cta={primary.external ? "book" : primaryDataCta}
                      >
                        {primaryLabel}
                        <ArrowRight aria-hidden="true" />
                      </a>
                    ))}

                  {secondaryLabel &&
                    secondaryHref &&
                    (isInternal(secondaryHref) ? (
                      <Link
                        className="rd-btn rd-btn-g"
                        href={secondaryHref}
                        target={secondaryNewTab ? "_blank" : undefined}
                        rel={secondaryNewTab ? "noopener noreferrer" : undefined}
                      >
                        {secondaryLabel}
                        {secondaryNewTab && <ExternalLink aria-hidden="true" />}
                      </Link>
                    ) : (
                      <a
                        className="rd-btn rd-btn-g"
                        href={secondaryHref}
                        target={secondaryNewTab ? "_blank" : undefined}
                        rel={secondaryNewTab ? "noopener noreferrer" : undefined}
                      >
                        {secondaryLabel}
                        {secondaryNewTab && <ExternalLink aria-hidden="true" />}
                      </a>
                    ))}
                </div>
              )}
              {availability.enabled && (
                <AvailabilityLine settings={availability} />
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
