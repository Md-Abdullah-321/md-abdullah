import Image from "next/image";
import { getHomeHero } from "@/lib/supabase/site-content";
import {
  getAvailabilitySettings,
  getBookingSettings,
  resolveBookingHref,
} from "@/lib/booking";
import { renderInline } from "@/lib/content/inline";
import { AvailabilityLine } from "./availability-line";
import { HeroVideo } from "./hero-video";

function isExternal(href: string) {
  return href.startsWith("http://") || href.startsWith("https://");
}

function ArrowRight() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function ArrowUpRight() {
  return (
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
  );
}

export async function HomeHero() {
  const [hero, booking, availability] = await Promise.all([
    getHomeHero(),
    getBookingSettings(),
    getAvailabilitySettings(),
  ]);
  if (!hero) return null;

  const primary = hero.primary_cta_href
    ? resolveBookingHref(hero.primary_cta_href, booking)
    : null;
  const primaryNewTab = primary?.external
    ? primary.newTab
    : hero.primary_cta_new_tab;

  const hasPrimary = Boolean(hero.primary_cta_label && hero.primary_cta_href);
  const hasSecondary = Boolean(hero.secondary_cta_label && hero.secondary_cta_href);
  const hasProof = Boolean(
    hero.avatar_url || hero.proof_line_1 || hero.proof_line_2,
  );
  const hasVideo = Boolean(
    hero.video_poster_url || hero.video_title || hero.video_embed_url,
  );
  const hasNote = Boolean(
    hero.video_note_text || hero.video_note_link_label || hero.video_note_link_href,
  );

  return (
    <section id="top" className="rd-hero">
      <div className="rd-wrap">
        <div className="rd-grid">
          <div>
            {hero.pill_text && (
              <div className="rd-pill">
                <span className="rd-dot" aria-hidden="true" />
                {hero.pill_text}
              </div>
            )}

            {hero.headline && <h1 className="rd-h1">{renderInline(hero.headline)}</h1>}

            {hero.subheading && <p className="rd-sub">{renderInline(hero.subheading)}</p>}

            {(hasPrimary || hasSecondary) && (
              <div className="rd-cta">
                {hasPrimary && primary && (
                  <a
                    href={primary.href}
                    className="rd-btn rd-btn-p"
                    target={primaryNewTab ? "_blank" : undefined}
                    rel={primaryNewTab ? "noopener noreferrer" : undefined}
                    data-cta={primary.external ? "book" : undefined}
                  >
                    {hero.primary_cta_label}
                    <ArrowRight />
                  </a>
                )}
                {hasSecondary && (
                  <a
                    href={hero.secondary_cta_href!}
                    className="rd-btn rd-btn-g"
                    target={hero.secondary_cta_new_tab ? "_blank" : undefined}
                    rel={hero.secondary_cta_new_tab ? "noopener noreferrer" : undefined}
                  >
                    {hero.secondary_cta_label}
                    <ArrowUpRight />
                  </a>
                )}
              </div>
            )}

            {availability.enabled && (
              <AvailabilityLine settings={availability} />
            )}

            {hasProof && (
              <div className="rd-proof">
                {hero.avatar_url && (
                  <Image
                    className="rd-av"
                    src={hero.avatar_url}
                    alt={hero.avatar_alt ?? ""}
                    width={46}
                    height={46}
                    priority
                  />
                )}
                <span className="rd-pt">
                  {hero.proof_line_1 && <span>{renderInline(hero.proof_line_1)}</span>}
                  {hero.proof_line_2 && <span>{renderInline(hero.proof_line_2)}</span>}
                </span>
              </div>
            )}

            {hero.audience_note && (
              <p className="rd-aud">{renderInline(hero.audience_note)}</p>
            )}
          </div>

          <div>
            {hasVideo && (
              <HeroVideo
                posterUrl={hero.video_poster_url}
                eyebrow={hero.video_eyebrow}
                title={hero.video_title}
                caption={hero.video_caption}
                embedUrl={hero.video_embed_url}
                iframeTitle={hero.video_iframe_title}
                playLabel={hero.video_play_label}
              />
            )}
            {hasNote && (
              <p className="rd-vnote">
                {hero.video_note_text}
                {hero.video_note_link_href && hero.video_note_link_label && (
                  <>
                    {" "}
                    <a
                      href={hero.video_note_link_href}
                      target={
                        isExternal(hero.video_note_link_href) ? "_blank" : undefined
                      }
                      rel={
                        isExternal(hero.video_note_link_href)
                          ? "noopener noreferrer"
                          : undefined
                      }
                    >
                      {hero.video_note_link_label}
                    </a>
                  </>
                )}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
