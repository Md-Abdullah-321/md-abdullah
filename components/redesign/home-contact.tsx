import { ContactLink } from "@/components/analytics/contact-link";
import {
  getHomeContact,
  getHomeContactRates,
  getHomeContactWays,
  getHomeSectionHeads,
  resolveHomeContactErrors,
  type HomeContactWay,
} from "@/lib/supabase/site-content";
import { renderInline } from "@/lib/content/inline";
import { SectionIcon } from "./icons";
import { HomeContactForm } from "./home-contact-form";

type ContactMethod = "email" | "whatsapp" | "upwork" | "fiverr" | "linkedin";

function contactMethodFor(href: string): ContactMethod | null {
  const value = href.toLowerCase();
  if (value.startsWith("mailto:")) return "email";
  if (value.includes("wa.me") || value.includes("whatsapp")) return "whatsapp";
  if (value.includes("upwork.com")) return "upwork";
  if (value.includes("fiverr.com")) return "fiverr";
  if (value.includes("linkedin.com")) return "linkedin";
  return null;
}

function Way({ way }: { way: HomeContactWay }) {
  const method = contactMethodFor(way.href);
  const className = `rd-way${way.is_primary ? " rd-primary" : ""}`;

  const content = (
    <>
      <span className="rd-wi">
        <SectionIcon name={way.icon} />
      </span>
      <div>
        <b>{way.title}</b>
        {way.description && (
          <span className="rd-waydesc">{way.description}</span>
        )}
      </div>
      <span className="rd-ar" aria-hidden="true">
        →
      </span>
    </>
  );

  if (method) {
    return (
      <ContactLink
        href={way.href}
        contactMethod={method}
        location="home_contact"
        external={way.new_tab}
        className={className}
      >
        {content}
      </ContactLink>
    );
  }

  return (
    <a
      href={way.href}
      className={className}
      target={way.new_tab ? "_blank" : undefined}
      rel={way.new_tab ? "noopener noreferrer" : undefined}
    >
      {content}
    </a>
  );
}

export async function HomeContact() {
  const [heads, contact, ways, rates] = await Promise.all([
    getHomeSectionHeads(),
    getHomeContact(),
    getHomeContactWays(),
    getHomeContactRates(),
  ]);

  if (!contact && ways.length === 0) return null;
  const head = heads.contact;

  return (
    <section
      id="contact"
      className="rd-section rd-cta-s rd-dark"
      aria-labelledby={head?.heading ? "contact-title" : undefined}
    >
      <div className="rd-wrap">
        <div className="rd-grid">
          <div>
            {head?.eyebrow && (
              <span className="rd-eyebrow">{head.eyebrow}</span>
            )}
            {head?.heading && (
              <h2 className="rd-h2" id="contact-title">
                {renderInline(head.heading)}
              </h2>
            )}
            {head?.lead && (
              <p className="rd-lead">{renderInline(head.lead)}</p>
            )}

            {ways.length > 0 && (
              <div className="rd-ways">
                {ways.map((way) => (
                  <Way way={way} key={way.id} />
                ))}
              </div>
            )}

            {rates.length > 0 && (
              <div className="rd-rates">
                {rates.map((rate) => (
                  <div className="rd-rate" key={rate.id}>
                    <b>{rate.value}</b>
                    <span>{rate.label}</span>
                  </div>
                ))}
              </div>
            )}

            {contact?.email_row_address && (
              <p className="rd-emailrow">
                {contact.email_row_text}{" "}
                <a href={`mailto:${contact.email_row_address}`}>
                  {contact.email_row_address}
                </a>
              </p>
            )}
          </div>

          {contact && (
            <div className="rd-form" id="contact-form">
              {contact.form_heading && (
                <h3>{renderInline(contact.form_heading)}</h3>
              )}
              {contact.form_intro && (
                <p>{renderInline(contact.form_intro)}</p>
              )}
              <HomeContactForm
                nameLabel={contact.name_label}
                namePlaceholder={contact.name_placeholder}
                emailLabel={contact.email_label}
                emailPlaceholder={contact.email_placeholder}
                messageLabel={contact.message_label}
                messagePlaceholder={contact.message_placeholder}
                consentText={contact.consent_text}
                submitLabel={contact.submit_label}
                successMessage={contact.success_message}
                formNote={contact.form_note}
                errors={resolveHomeContactErrors(contact)}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
