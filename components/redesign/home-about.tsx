import Image from "next/image";
import Link from "next/link";
import {
  getHomeAbout,
  getHomeAboutFacts,
} from "@/lib/supabase/site-content";
import { renderInline } from "@/lib/content/inline";

function isExternal(href: string) {
  return href.startsWith("http://") || href.startsWith("https://");
}

export async function HomeAbout() {
  const [about, facts] = await Promise.all([
    getHomeAbout(),
    getHomeAboutFacts(),
  ]);

  if (!about) return null;

  const paragraphs = (about.body ?? "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <section
      id="about"
      className="rd-section rd-about rd-light"
      aria-labelledby={about.heading ? "about-title" : undefined}
    >
      <div className="rd-wrap">
        <div className="rd-grid">
          <div className="rd-apic">
            {about.image_url && (
              <Image
                src={about.image_url}
                alt={about.image_alt ?? ""}
                fill
                sizes="(max-width: 1020px) 520px, 440px"
              />
            )}
            {(about.tag_name || about.tag_label) && (
              <div className="rd-tagx">
                {about.tag_name && <b>{about.tag_name}</b>}
                {about.tag_label}
              </div>
            )}
          </div>

          <div>
            {about.eyebrow && <span className="rd-eyebrow">{about.eyebrow}</span>}
            {about.heading && (
              <h2 className="rd-h2" id="about-title">
                {renderInline(about.heading)}
              </h2>
            )}

            {paragraphs.map((paragraph, index) => (
              <p key={index}>{renderInline(paragraph)}</p>
            ))}

            {facts.length > 0 && (
              <div className="rd-facts">
                {facts.map((fact) => (
                  <div className="rd-fact" key={fact.id}>
                    <small>{fact.label}</small>
                    <b>{fact.value}</b>
                    {fact.note && <span>{fact.note}</span>}
                  </div>
                ))}
              </div>
            )}

            {about.link_label && about.link_href && (
              <p className="rd-morelink">
                {isExternal(about.link_href) ? (
                  <a
                    href={about.link_href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {about.link_label}
                  </a>
                ) : (
                  <Link href={about.link_href}>{about.link_label}</Link>
                )}
              </p>
            )}

            {about.tools_title && about.tools_text && (
              <details className="rd-tools">
                <summary>{about.tools_title}</summary>
                <p>{renderInline(about.tools_text)}</p>
              </details>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
