import Image from "next/image";
import Link from "next/link";
import {
  getHomeProjects,
  getHomeSectionHeads,
  getSiteShell,
  resolveShellLabels,
} from "@/lib/supabase/site-content";
import { renderInline } from "@/lib/content/inline";
import { getBookingSettings, resolveBookingHref } from "@/lib/booking";
import { SectionHead } from "./section-head";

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

function isExternal(href: string) {
  return href.startsWith("http://") || href.startsWith("https://");
}

export async function HomeCaseStudies() {
  const [heads, projects, shell, booking] = await Promise.all([
    getHomeSectionHeads(),
    getHomeProjects(),
    getSiteShell(),
    getBookingSettings(),
  ]);

  const { featured, more } = projects;
  if (featured.length === 0 && more.length === 0) return null;
  const head = heads.work;
  const labels = resolveShellLabels(shell);

  return (
    <section
      id="work"
      className="rd-section rd-work rd-dark"
      aria-labelledby={head?.heading ? "work-title" : undefined}
    >
      <div className="rd-wrap">
        <SectionHead
          eyebrow={head?.eyebrow}
          heading={head?.heading}
          lead={head?.lead}
          headingId="work-title"
        />

        {featured.length > 0 && (
          <div className="rd-cases">
            {featured.map((project) => (
              <article className="rd-case" key={project.id}>
                <div className="rd-shot">
                  {project.image_url && (
                    <Image
                      src={project.image_url}
                      alt={project.image_alt ?? ""}
                      fill
                      sizes="(max-width: 700px) 100vw, (max-width: 1020px) 50vw, 588px"
                    />
                  )}
                  {project.category && (
                    <span className="rd-cat">{project.category}</span>
                  )}
                </div>

                <div className="rd-body">
                  <h3>{renderInline(project.title)}</h3>

                  {(project.goal || project.built || project.result) && (
                    <dl>
                      {project.goal && (
                        <div>
                          <dt>{labels.goal}</dt>
                          <dd>{renderInline(project.goal)}</dd>
                        </div>
                      )}
                      {project.built && (
                        <div>
                          <dt>{labels.built}</dt>
                          <dd>{renderInline(project.built)}</dd>
                        </div>
                      )}
                      {project.result && (
                        <div>
                          <dt>{labels.result}</dt>
                          <dd>{renderInline(project.result)}</dd>
                        </div>
                      )}
                    </dl>
                  )}

                  {project.metrics.length > 0 && (
                    <div className="rd-mtiles">
                      {project.metrics.slice(0, 3).map((metric, index) => (
                        <div className="rd-mt" key={`${project.id}-${index}`}>
                          <b>{renderInline(metric.value)}</b>
                          <span>{renderInline(metric.label)}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="rd-foot">
                    <Link href={project.href}>
                      {labels.readCase}
                      <span className="rd-sr">
                        {" "}
                        {labels.for} {project.title}
                      </span>{" "}
                      ↗
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {more.length > 0 && (
          <div className="rd-more">
            {more.map((project) => (
              <Link className="rd-mini" href={project.href} key={project.id}>
                <h3>{renderInline(project.title)}</h3>
                {project.summary && <p>{renderInline(project.summary)}</p>}
              </Link>
            ))}
          </div>
        )}

        {head?.cta_label && head.cta_href && (
          <div className="rd-worknote">
            <span />
            {(() => {
              const cta = resolveBookingHref(head.cta_href, booking);
              const external = cta.external || isExternal(cta.href);
              if (external) {
                return (
                  <a
                    className="rd-btn rd-btn-g"
                    href={cta.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cta={cta.external ? "book" : undefined}
                  >
                    {head.cta_label} <ArrowRight />
                  </a>
                );
              }
              return (
                <Link className="rd-btn rd-btn-g" href={cta.href}>
                  {head.cta_label} <ArrowRight />
                </Link>
              );
            })()}
          </div>
        )}
      </div>
    </section>
  );
}
