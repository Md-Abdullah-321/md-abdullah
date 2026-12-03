import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { renderInline } from "@/lib/content/inline";
import type {
  AboutItems,
  AboutPage,
} from "@/lib/supabase/about-content";
import type { ShellLabels } from "@/lib/supabase/site-content";
import type { ResolvedBookingHref } from "@/lib/booking";
import { PageCrumb } from "./page-crumb";
import { SectionHead } from "./section-head";
import { HeroVideo } from "./hero-video";
import { CtaBand } from "./cta-band";

function isInternal(href: string): boolean {
  return href.startsWith("/") || href.startsWith("#");
}

function ButtonLink({
  label,
  href,
  variant,
  newTab = false,
  srNewTab,
  isBooking = false,
}: {
  label: string;
  href: string;
  variant: "primary" | "secondary";
  newTab?: boolean;
  srNewTab?: string;
  isBooking?: boolean;
}) {
  const className = variant === "primary" ? "rd-btn rd-btn-p" : "rd-btn rd-btn-g";
  const icon =
    variant === "primary" ? (
      <ArrowRight aria-hidden="true" />
    ) : newTab ? (
      <ExternalLink aria-hidden="true" />
    ) : null;

  const content = (
    <>
      {label}
      {icon}
      {newTab && srNewTab && <span className="rd-sr">{srNewTab}</span>}
    </>
  );

  if (isInternal(href)) {
    return (
      <Link
        className={className}
        href={href}
        target={newTab ? "_blank" : undefined}
        rel={newTab ? "noopener noreferrer" : undefined}
      >
        {content}
      </Link>
    );
  }

  return (
    <a
      className={className}
      href={href}
      target={newTab ? "_blank" : undefined}
      rel={newTab ? "noopener noreferrer" : undefined}
      data-cta={isBooking ? "book" : undefined}
    >
      {content}
    </a>
  );
}

function Hero({
  page,
  items,
  labels,
  bookingPrimary,
}: {
  page: AboutPage;
  items: AboutItems;
  labels: ShellLabels;
  bookingPrimary: ResolvedBookingHref | null;
}) {
  const hasPrimary = Boolean(page.hero_cta_primary_label && page.hero_cta_primary_href);
  const hasSecondary = Boolean(
    page.hero_cta_secondary_label && page.hero_cta_secondary_href,
  );
  const hasTag = Boolean(page.portrait_tag_name || page.portrait_tag_role);
  const primaryNewTab = bookingPrimary?.external
    ? bookingPrimary.newTab
    : false;

  return (
    <section className="rd-wk-phero rd-dark">
      <div className="rd-wrap">
        <div className="rd-ab-ahero">
          <div>
            <PageCrumb
              homeLabel={labels.breadcrumbHome}
              currentLabel={page.breadcrumb_label ?? ""}
              ariaLabel={labels.breadcrumb}
            />
            {page.eyebrow && <span className="rd-eyebrow">{page.eyebrow}</span>}
            {page.heading && <h1>{renderInline(page.heading)}</h1>}
            {page.sub && <p className="rd-sub">{renderInline(page.sub)}</p>}

            {(hasPrimary || hasSecondary) && (
              <div className="rd-ab-cta">
                {hasPrimary && (
                  <ButtonLink
                    label={page.hero_cta_primary_label as string}
                    href={bookingPrimary?.href ?? (page.hero_cta_primary_href as string)}
                    variant="primary"
                    newTab={primaryNewTab}
                    isBooking={bookingPrimary?.external ?? false}
                  />
                )}
                {hasSecondary && (
                  <ButtonLink
                    label={page.hero_cta_secondary_label as string}
                    href={page.hero_cta_secondary_href as string}
                    variant="secondary"
                    newTab={page.hero_cta_secondary_new_tab}
                    srNewTab={labels.newTab}
                  />
                )}
              </div>
            )}

            {items.meta.length > 0 && (
              <div className="rd-ab-hmeta">
                {items.meta.map((line) => (
                  <span key={line.id}>{renderInline(line.title)}</span>
                ))}
              </div>
            )}
          </div>

          {page.portrait_url && (
            <div className="rd-ab-apic">
              <Image
                src={page.portrait_url}
                alt={page.portrait_alt ?? ""}
                width={page.portrait_width}
                height={page.portrait_height}
                priority
                sizes="(max-width: 1020px) 90vw, 460px"
              />
              {hasTag && (
                <div className="rd-ab-tagx">
                  {page.portrait_tag_name && <b>{page.portrait_tag_name}</b>}
                  {page.portrait_tag_role && <span>{page.portrait_tag_role}</span>}
                </div>
              )}
            </div>
          )}
        </div>

        {items.stat.length > 0 && (
          <div
            className="rd-stats"
            role="group"
            aria-label={page.stats_aria_label || undefined}
          >
            {items.stat.map((stat) => (
              <div className="rd-stat" key={stat.id}>
                <b>{renderInline(stat.title)}</b>
                {stat.body && <span>{renderInline(stat.body)}</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Timeline({
  page,
  items,
}: {
  page: AboutPage;
  items: AboutItems;
}) {
  if (
    !page.timeline_eyebrow &&
    !page.timeline_heading &&
    !page.timeline_lead &&
    items.timeline.length === 0
  ) {
    return null;
  }

  return (
    <section className="rd-section rd-light">
      <div className="rd-wrap">
        <SectionHead
          eyebrow={page.timeline_eyebrow}
          heading={page.timeline_heading}
          lead={page.timeline_lead}
        />

        {items.timeline.length > 0 && (
          <div className="rd-ab-tl">
            {items.timeline.map((entry, index) => (
              <div className="rd-ab-tli" key={entry.id}>
                <div className="rd-ab-no">{index + 1}</div>
                <h3>{renderInline(entry.title)}</h3>
                {entry.kicker && <small>{renderInline(entry.kicker)}</small>}
                {entry.body && <p>{renderInline(entry.body)}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Think({ page, items }: { page: AboutPage; items: AboutItems }) {
  const hasHead =
    page.think_eyebrow || page.think_heading || page.think_lead;
  if (!hasHead && !page.think_body && items.automate.length === 0 && items.leave.length === 0) {
    return null;
  }

  return (
    <section className="rd-section rd-dark rd-ab-think">
      <div className="rd-wrap">
        <SectionHead
          eyebrow={page.think_eyebrow}
          heading={page.think_heading}
          lead={page.think_lead}
        />

        {page.think_body && (
          <p className="rd-lead rd-ab-think-body">{renderInline(page.think_body)}</p>
        )}

        {(items.automate.length > 0 || items.leave.length > 0) && (
          <div className="rd-ab-splitlist">
            {items.automate.length > 0 && (
              <div className="rd-ab-slc rd-ab-slc-a">
                {page.think_automate_heading && (
                  <h3>{page.think_automate_heading}</h3>
                )}
                <ul>
                  {items.automate.map((item) => (
                    <li key={item.id}>{renderInline(item.title)}</li>
                  ))}
                </ul>
              </div>
            )}
            {items.leave.length > 0 && (
              <div className="rd-ab-slc rd-ab-slc-h">
                {page.think_leave_heading && (
                  <h3>{page.think_leave_heading}</h3>
                )}
                <ul>
                  {items.leave.map((item) => (
                    <li key={item.id}>{renderInline(item.title)}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function Process({ page, items }: { page: AboutPage; items: AboutItems }) {
  if (
    !page.process_eyebrow &&
    !page.process_heading &&
    !page.process_lead &&
    items.step.length === 0
  ) {
    return null;
  }

  return (
    <section className="rd-section rd-light">
      <div className="rd-wrap">
        <SectionHead
          eyebrow={page.process_eyebrow}
          heading={page.process_heading}
          lead={page.process_lead}
        />

        {items.step.length > 0 && (
          <ol className="rd-ab-steps">
            {items.step.map((step, index) => (
              <li className="rd-ab-step" key={step.id}>
                <div className="rd-ab-no">{index + 1}</div>
                <h3>{renderInline(step.title)}</h3>
                {step.body && <p>{renderInline(step.body)}</p>}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

function VideoSection({ page }: { page: AboutPage }) {
  const hasVideo = Boolean(
    page.video_poster_url || page.video_title || page.video_embed_url,
  );
  const hasHead =
    page.video_section_eyebrow ||
    page.video_section_heading ||
    page.video_section_lead;

  if (!hasVideo && !hasHead) return null;

  return (
    <section className="rd-section rd-ab-demos">
      <div className="rd-wrap">
        <SectionHead
          eyebrow={page.video_section_eyebrow}
          heading={page.video_section_heading}
          lead={page.video_section_lead}
        />

        {hasVideo && (
          <div className="rd-ab-vidwrap">
            <HeroVideo
              posterUrl={page.video_poster_url}
              eyebrow={page.video_eyebrow}
              title={page.video_title}
              caption={page.video_caption}
              embedUrl={page.video_embed_url}
              iframeTitle={page.video_iframe_title}
              playLabel={page.video_play_label}
              imageSizes="(max-width: 700px) 50vw, 460px"
            />
          </div>
        )}
      </div>
    </section>
  );
}

function Background({ page, items }: { page: AboutPage; items: AboutItems }) {
  const hasHead = page.background_eyebrow || page.background_heading;
  const hasTools = page.tools_label && page.tools_body;
  if (!hasHead && items.background.length === 0 && !page.background_note && !hasTools) {
    return null;
  }

  return (
    <section className="rd-section rd-light">
      <div className="rd-wrap">
        <SectionHead
          eyebrow={page.background_eyebrow}
          heading={page.background_heading}
        />

        {items.background.length > 0 && (
          <div className="rd-ab-kv">
            {items.background.map((card) => (
              <div className="rd-ab-kvc" key={card.id}>
                {card.kicker && <small>{renderInline(card.kicker)}</small>}
                <b>{renderInline(card.title)}</b>
                {card.body && <span>{renderInline(card.body)}</span>}
              </div>
            ))}
          </div>
        )}

        {page.background_note && (
          <p className="rd-ab-note">{renderInline(page.background_note)}</p>
        )}

        {hasTools && (
          <details className="rd-ab-tools">
            <summary>{page.tools_label}</summary>
            <p>{renderInline(page.tools_body)}</p>
          </details>
        )}
      </div>
    </section>
  );
}

export function AboutView({
  page,
  items,
  labels,
  bookingPrimary,
}: {
  page: AboutPage;
  items: AboutItems;
  labels: ShellLabels;
  bookingPrimary: ResolvedBookingHref | null;
}) {
  return (
    <>
      <Hero page={page} items={items} labels={labels} bookingPrimary={bookingPrimary} />
      <Timeline page={page} items={items} />
      <Think page={page} items={items} />
      <Process page={page} items={items} />
      <VideoSection page={page} />
      <Background page={page} items={items} />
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
