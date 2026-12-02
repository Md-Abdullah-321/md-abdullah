import {
  getHomeProblems,
  getHomeSectionHeads,
} from "@/lib/supabase/site-content";
import { renderInline } from "@/lib/content/inline";
import { SectionHead } from "./section-head";

function CrossIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="m9 9 6 6M15 9l-6 6" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.6"
      aria-hidden="true"
    >
      <path d="m5 12 5 5 9-10" />
    </svg>
  );
}

export async function HomeProblems() {
  const [heads, problems] = await Promise.all([
    getHomeSectionHeads(),
    getHomeProblems(),
  ]);

  if (problems.length === 0) return null;
  const head = heads.problems;

  return (
    <section
      id="problems"
      className="rd-section rd-light"
      aria-labelledby={head?.heading ? "problems-title" : undefined}
    >
      <div className="rd-wrap">
        <SectionHead
          eyebrow={head?.eyebrow}
          heading={head?.heading}
          lead={head?.lead}
          headingId="problems-title"
        />

        <div className="rd-probs">
          {problems.map((problem) => (
            <article className="rd-prob" key={problem.id}>
              <div className="rd-x">
                <CrossIcon />
                {problem.tag}
              </div>
              <h3>{renderInline(problem.title)}</h3>
              {problem.text && <p>{renderInline(problem.text)}</p>}
              {problem.fix && (
                <div className="rd-ok">
                  <CheckIcon />
                  {renderInline(problem.fix)}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
