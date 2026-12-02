import {
  getHomeDemos,
  getHomeSectionHeads,
  getSiteShell,
  resolveShellLabels,
} from "@/lib/supabase/site-content";
import { renderInline } from "@/lib/content/inline";
import { SectionHead } from "./section-head";

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 4l14 8-14 8z" />
    </svg>
  );
}

export async function HomeDemos() {
  const [heads, demos, shell] = await Promise.all([
    getHomeSectionHeads(),
    getHomeDemos(),
    getSiteShell(),
  ]);

  if (demos.length === 0) return null;
  const head = heads.demos;
  const labels = resolveShellLabels(shell);

  return (
    <section
      id="demos"
      className="rd-section rd-demos"
      aria-labelledby={head?.heading ? "demos-title" : undefined}
    >
      <div className="rd-wrap">
        <SectionHead
          eyebrow={head?.eyebrow}
          heading={head?.heading}
          lead={head?.lead}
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
                    {labels.newTab}
                  </span>
                </div>
              </a>
            );
          })}
        </div>

        {head && (head.link_note || (head.link_label && head.link_href)) && (
          <div className="rd-ytbar">
            {head.link_note && <span>{head.link_note}</span>}
            {head.link_label && head.link_href && (
              <a href={head.link_href} target="_blank" rel="noopener noreferrer">
                {head.link_label}
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
