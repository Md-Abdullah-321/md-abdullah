import { renderInline } from "@/lib/content/inline";

interface SectionHeadProps {
  eyebrow?: string | null;
  heading?: string | null;
  lead?: string | null;
  headingId?: string;
}

/**
 * The shared `shead` block: eyebrow + h2 on the left, lead on the right.
 * Any empty field is omitted; if all are empty the block renders nothing.
 */
export function SectionHead({ eyebrow, heading, lead, headingId }: SectionHeadProps) {
  if (!eyebrow && !heading && !lead) return null;

  return (
    <div className="rd-shead">
      <div>
        {eyebrow && <span className="rd-eyebrow">{eyebrow}</span>}
        {heading && (
          <h2 className="rd-h2" id={headingId}>
            {renderInline(heading)}
          </h2>
        )}
      </div>
      {lead && <p className="rd-lead">{renderInline(lead)}</p>}
    </div>
  );
}
