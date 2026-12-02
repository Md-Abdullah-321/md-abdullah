import {
  getHomeProcessSteps,
  getHomeSectionHeads,
} from "@/lib/supabase/site-content";
import { renderInline } from "@/lib/content/inline";
import { SectionHead } from "./section-head";

export async function HomeProcess() {
  const [heads, steps] = await Promise.all([
    getHomeSectionHeads(),
    getHomeProcessSteps(),
  ]);

  if (steps.length === 0) return null;
  const head = heads.process;

  return (
    <section
      id="process"
      className="rd-section rd-process rd-light"
      aria-labelledby={head?.heading ? "process-title" : undefined}
    >
      <div className="rd-wrap">
        <SectionHead
          eyebrow={head?.eyebrow}
          heading={head?.heading}
          lead={head?.lead}
          headingId="process-title"
        />

        <ol className="rd-steps">
          {steps.map((step, index) => (
            <li className="rd-step" key={step.id}>
              <div className="rd-no">{index + 1}</div>
              <h3>{renderInline(step.title)}</h3>
              {step.text && <p>{renderInline(step.text)}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
