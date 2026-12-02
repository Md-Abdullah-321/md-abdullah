import Image from "next/image";
import type {
  CaseStudyBlock,
  CaseStudyBeforeAfterContent,
  CaseStudyFigureContent,
  CaseStudyFlowContent,
  CaseStudyProofContent,
} from "@/lib/content/case-study-blocks";
import type { CaseStudySection } from "@/lib/supabase/case-study-content";
import { formatStarsLabel, type ShellLabels } from "@/lib/supabase/site-content";
import { renderInline, renderInlineWithLinks } from "@/lib/content/inline";
import { cn } from "@/lib/utils";

function Stars({ rating, labels }: { rating: number; labels: ShellLabels }) {
  const count = Math.min(5, Math.max(1, Math.round(rating || 5)));
  return (
    <span
      className="rd-stars"
      role="img"
      aria-label={formatStarsLabel(labels.stars, count)}
    >
      {"★".repeat(count)}
    </span>
  );
}

function Flow({ content }: { content: CaseStudyFlowContent }) {
  const hasBranches = content.branches.length > 0;
  if (!content.label && content.nodes.length === 0 && !hasBranches) {
    return null;
  }

  return (
    <div className="rd-cs-flow">
      {content.label && (
        <span className="rd-cs-lab">{renderInline(content.label)}</span>
      )}

      {content.nodes.length > 0 && (
        <ol className="rd-cs-chain">
          {content.nodes.map((node, index) => (
            <li className="rd-cs-node" key={`${index}-${node}`}>
              {renderInline(node)}
            </li>
          ))}
        </ol>
      )}

      {hasBranches && (
        <div className="rd-cs-branch">
          {content.branch_label && (
            <span className="rd-cs-lab">{renderInline(content.branch_label)}</span>
          )}
          <div className="rd-cs-brs">
            {content.branches.map((branch, index) => (
              <div className="rd-cs-br" key={`${index}-${branch.node}`}>
                {branch.node && (
                  <span
                    className={cn(
                      "rd-cs-node",
                      branch.kind === "out" && "rd-cs-out",
                      branch.kind === "sold" && "rd-cs-sold",
                    )}
                  >
                    {renderInline(branch.node)}
                  </span>
                )}
                {branch.next && (
                  <>
                    <span className="rd-cs-ar" aria-hidden="true">
                      ↓
                    </span>
                    <b>{renderInline(branch.next)}</b>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function BeforeAfter({ content }: { content: CaseStudyBeforeAfterContent }) {
  const hasBefore = content.before_items.length > 0;
  if (!hasBefore && content.after_items.length === 0) return null;

  return (
    <div className={cn("rd-cs-ba", !hasBefore && "rd-cs-ba-single")}>
      {hasBefore && (
        <div className="rd-cs-bacard rd-cs-b">
          {content.before_title && (
            <h3>{renderInline(content.before_title)}</h3>
          )}
          <ul>
            {content.before_items.map((item, index) => (
              <li key={`${index}-${item}`}>{renderInline(item)}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="rd-cs-bacard rd-cs-a">
        {content.after_title && <h3>{renderInline(content.after_title)}</h3>}
        <ul>
          {content.after_items.map((item, index) => (
            <li key={`${index}-${item}`}>{renderInline(item)}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Proof({
  content,
  labels,
}: {
  content: CaseStudyProofContent;
  labels: ShellLabels;
}) {
  if (content.paragraphs.length === 0 && !content.name) return null;

  return (
    <figure className="rd-cs-cproof">
      <div className="rd-cs-qm" aria-hidden="true">
        “
      </div>
      {content.context && (
        <p className="rd-cs-qctx">{renderInline(content.context)}</p>
      )}
      {content.paragraphs.map((paragraph, index) => (
        <p key={`${index}-${paragraph.slice(0, 12)}`}>
          {renderInlineWithLinks(paragraph)}
        </p>
      ))}
      <figcaption className="rd-cs-who">
        {content.initials && (
          <span className="rd-cs-av" aria-hidden="true">
            {content.initials}
          </span>
        )}
        <div>
          {content.name && <b>{renderInline(content.name)}</b>}
          {content.role && <small>{renderInline(content.role)}</small>}
        </div>
        <span className="rd-cs-src">
          {content.source && (
            <>
              {renderInline(content.source)}
              <br />
            </>
          )}
          <Stars rating={content.rating} labels={labels} />
        </span>
      </figcaption>
    </figure>
  );
}

function FigureBlock({ content }: { content: CaseStudyFigureContent }) {
  if (!content.image_url) return null;

  return (
    <figure className="rd-cs-fig">
      <Image
        src={content.image_url}
        alt={content.alt}
        width={800}
        height={450}
        sizes="(max-width: 1020px) 100vw, 806px"
      />
      {content.caption && (
        <figcaption>{renderInline(content.caption)}</figcaption>
      )}
    </figure>
  );
}

function Block({
  block,
  labels,
}: {
  block: CaseStudyBlock;
  labels: ShellLabels;
}) {
  switch (block.kind) {
    case "paragraph":
      if (!block.content.text) return null;
      return <p>{renderInlineWithLinks(block.content.text)}</p>;
    case "note":
      if (!block.content.text) return null;
      return (
        <p className="rd-cs-note">{renderInlineWithLinks(block.content.text)}</p>
      );
    case "pull":
      if (!block.content.text) return null;
      return <div className="rd-cs-pull">{renderInline(block.content.text)}</div>;
    case "states":
      if (block.content.items.length === 0) return null;
      return (
        <ol className="rd-cs-states">
          {block.content.items.map((item, index) => (
            <li className="rd-cs-state" key={`${index}-${item}`}>
              <i aria-hidden="true">{String(index + 1).padStart(2, "0")}</i>
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ol>
      );
    case "figure":
      return <FigureBlock content={block.content} />;
    case "flow":
      return <Flow content={block.content} />;
    case "before_after":
      return <BeforeAfter content={block.content} />;
    case "proof":
      return <Proof content={block.content} labels={labels} />;
    default:
      return null;
  }
}

/** Renders the ordered sections of a study, each with its blocks. */
export function CaseStudyProse({
  sections,
  labels,
}: {
  sections: CaseStudySection[];
  labels: ShellLabels;
}) {
  return (
    <>
      {sections.map((section, index) => {
        if (!section.heading && section.blocks.length === 0) return null;
        const headingId = section.heading
          ? `case-study-section-${index}`
          : undefined;

        return (
          <div
            className="rd-cs-sec"
            key={section.id}
            aria-labelledby={headingId}
          >
            {section.eyebrow && (
              <span className="rd-eyebrow">{section.eyebrow}</span>
            )}
            {section.heading && (
              <h2 id={headingId}>{renderInline(section.heading)}</h2>
            )}
            {section.blocks.map((block) => (
              <Block block={block} labels={labels} key={block.id} />
            ))}
          </div>
        );
      })}
    </>
  );
}
