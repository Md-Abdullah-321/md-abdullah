import { getHomeHero, getHomeStats } from "@/lib/supabase/site-content";
import { getProofBar } from "@/lib/supabase/proof-bar-content";
import { renderInline } from "@/lib/content/inline";
import { DEFAULT_STATS_ARIA_LABEL } from "@/lib/content/defaults";

export async function TrustStrip() {
  const [hero, stats, proof] = await Promise.all([
    getHomeHero(),
    getHomeStats(),
    getProofBar(),
  ]);
  // The proof bar already shows the same stats and quotes; don't repeat them.
  if (proof?.enabled) return null;

  const testimonial = hero?.trust_testimonial ?? null;
  const quoteText =
    hero?.trust_quote ||
    testimonial?.highlight_text ||
    testimonial?.quote ||
    null;
  const name = testimonial?.client_name ?? null;
  const attribution = hero?.trust_attribution ?? null;

  if (stats.length === 0 && !quoteText) return null;

  return (
    <section
      className="rd-trust"
      aria-label={hero?.stats_aria_label || DEFAULT_STATS_ARIA_LABEL}
    >
      {stats.length > 0 && (
        <div className="rd-wrap">
          <div className="rd-stats">
            {stats.map((stat) => (
              <div className="rd-stat" key={stat.id}>
                <b>{renderInline(stat.value)}</b>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {quoteText && (
        <div className="rd-quote1">
          <div className="rd-wrap">
            <p>&ldquo;{quoteText}&rdquo;</p>
            {(name || attribution) && (
              <div className="rd-by">
                {name && <b>{name}</b>}
                {attribution}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
