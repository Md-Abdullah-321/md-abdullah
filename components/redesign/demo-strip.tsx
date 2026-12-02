import type { HomeDemo } from "@/lib/supabase/site-content";
import { renderInline } from "@/lib/content/inline";
import { SectionHead } from "./section-head";

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 4l14 8-14 8z" />
    </svg>
  );
}

interface DemoStripProps {
  demos: HomeDemo[];
  eyebrow?: string | null;
  heading?: string | null;
  lead?: string | null;
  linkNote?: string | null;
  linkLabel?: string | null;
  linkHref?: string | null;
  /** Visually-hidden "(opens in a new tab)" text, from site_shell labels. */
  newTabLabel?: string | null;
}

/**
 * The light "see it working" demo gallery. Presentational only — the caller
 * supplies the heading copy and the "more walkthroughs" footer link, so the
 * homepage and the work index can share one implementation.
 */
export function DemoStrip({
  demos,
  eyebrow,
  heading,
  lead,
  linkNote,
  linkLabel,
  linkHref,
  newTabLabel,
}: DemoStripProps) {
  if (demos.length === 0) return null;

  return (
    <section
      id="demos"
      className="rd-section rd-demos"
      aria-labelledby={heading ? "demos-title" : undefined}
    >
      <div className="rd-wrap">
        <SectionHead
          eyebrow={eyebrow}
          heading={heading}
          lead={lead}
          headingId="demos-title"
        />

        <div className="rd-dgrid">
          {demos.map((demo) => {
            const titleId = `demo-${demo.id}-title`;
            const descId = `demo-${demo.id}-desc`;
            const newTabId = `demo-${demo.id}-newtab`;
            return (
              <a
                className="rd-dcard"
                href={demo.href}
                target="_blank"
                rel="noopener noreferrer"
                key={demo.id}
                aria-labelledby={titleId}
                aria-describedby={
                  demo.description ? `${descId} ${newTabId}` : newTabId
                }
              >
                <div className="rd-th">
                  {demo.tag && <small>{demo.tag}</small>}
                  {demo.thumb_title && <b>{renderInline(demo.thumb_title)}</b>}
                  <span className="rd-dplay" aria-hidden="true">
                    <PlayIcon />
                  </span>
                </div>
                <div className="rd-tx">
                  <b id={titleId}>{renderInline(demo.title)}</b>
                  {demo.description && (
                    <span id={descId}>{renderInline(demo.description)}</span>
                  )}
                  <span className="rd-sr" id={newTabId}>
                    {newTabLabel}
                  </span>
                </div>
              </a>
            );
          })}
        </div>

        {(linkNote || (linkLabel && linkHref)) && (
          <div className="rd-ytbar">
            {linkNote && <span>{linkNote}</span>}
            {linkLabel && linkHref && (
              <a href={linkHref} target="_blank" rel="noopener noreferrer">
                {linkLabel}
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
