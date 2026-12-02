import {
  getHomeSectionHeads,
  getHomeServices,
  getSiteShell,
  resolveShellLabels,
} from "@/lib/supabase/site-content";
import { renderInline } from "@/lib/content/inline";
import { SectionHead } from "./section-head";
import { SectionIcon } from "./icons";

export async function HomeServices() {
  const [heads, services, shell] = await Promise.all([
    getHomeSectionHeads(),
    getHomeServices(),
    getSiteShell(),
  ]);

  const main = services.filter((service) => service.kind === "main");
  const also = services.filter((service) => service.kind === "also");

  if (main.length === 0 && also.length === 0) return null;
  const head = heads.services;
  const labels = resolveShellLabels(shell);

  return (
    <section
      id="services"
      className="rd-section rd-services"
      aria-labelledby={head?.heading ? "services-title" : undefined}
    >
      <div className="rd-wrap">
        <SectionHead
          eyebrow={head?.eyebrow}
          heading={head?.heading}
          lead={head?.lead}
          headingId="services-title"
        />

        {main.length > 0 && (
          <div className="rd-svc3">
            {main.map((service) => (
              <article className="rd-svc" key={service.id}>
                <div className="rd-ic">
                  <SectionIcon name={service.icon} />
                </div>
                <h3>{renderInline(service.title)}</h3>
                {service.outcome && (
                  <p className="rd-out">{renderInline(service.outcome)}</p>
                )}
                {service.description && (
                  <p>{renderInline(service.description)}</p>
                )}
                {service.bullets.length > 0 && (
                  <ul>
                    {service.bullets.map((bullet, index) => (
                      <li key={`${service.id}-${index}`}>
                        {renderInline(bullet)}
                      </li>
                    ))}
                  </ul>
                )}
                {service.built_with && (
                  <p className="rd-tg">
                    <b>{labels.builtWith}</b> {service.built_with}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}

        {also.length > 0 && (
          <div className="rd-alsorow">
            {also.map((service) => (
              <div className="rd-also" key={service.id}>
                <div className="rd-ic">
                  <SectionIcon name={service.icon} />
                </div>
                <div>
                  <h3>{renderInline(service.title)}</h3>
                  {service.description && (
                    <p>{renderInline(service.description)}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
