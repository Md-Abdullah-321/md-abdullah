import { getHomeFaqs, getHomeSectionHeads } from "@/lib/supabase/site-content";
import { renderInline } from "@/lib/content/inline";
import { SectionHead } from "./section-head";

export async function HomeFaq() {
  const [heads, allFaqs] = await Promise.all([
    getHomeSectionHeads(),
    getHomeFaqs(),
  ]);

  const faqs = allFaqs.filter((faq) => Boolean(faq.answer && faq.answer.trim()));
  if (faqs.length === 0) return null;
  const head = heads.faq;

  return (
    <section
      id="faq"
      className="rd-section rd-faq"
      aria-labelledby={head?.heading ? "faq-title" : undefined}
    >
      <div className="rd-wrap">
        <SectionHead
          eyebrow={head?.eyebrow}
          heading={head?.heading}
          lead={head?.lead}
          headingId="faq-title"
        />

        <div className="rd-faqs">
          {faqs.map((faq) => (
            <details key={faq.id}>
              <summary>{faq.question}</summary>
              <div className="rd-a">
                <p>{renderInline(faq.answer)}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
