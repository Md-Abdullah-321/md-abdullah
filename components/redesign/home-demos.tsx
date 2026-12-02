import { getHomeDemos, getHomeSectionHeads } from "@/lib/supabase/site-content";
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
  const [heads, demos] = await Promise.all([
    getHomeSectionHeads(),
    getHomeDemos(),
  ]);

  if (demos.length === 0) return null;
  const head = heads.demos;

  return (
    <section id="demos" className="rd-section rd-demos">
      <div className="rd-wrap">
        <SectionHead
          eyebrow={head?.eyebrow}
          heading={head?.heading}
          lead={head?.lead}
        />

        <div className="rd-dgrid">
          {demos.map((demo) => (
            <a
              className="rd-dcard"
              href={demo.href}
              target="_blank"
              rel="noopener noreferrer"
              key={demo.id}
            >
              <div className="rd-th">
                {demo.tag && <small>{demo.tag}</small>}
                {demo.thumb_title && <b>{renderInline(demo.thumb_title)}</b>}
                <span className="rd-dplay" aria-hidden="true">
                  <PlayIcon />
                </span>
              </div>
              <div className="rd-tx">
                <b>{renderInline(demo.title)}</b>
                {demo.description && <span>{renderInline(demo.description)}</span>}
                <span className="rd-sr">(opens in a new tab)</span>
              </div>
            </a>
          ))}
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
