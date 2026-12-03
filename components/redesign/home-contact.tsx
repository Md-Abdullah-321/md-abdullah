import { ContactLink } from "@/components/analytics/contact-link";
import {
  getHomeContact,
  getHomeContactRates,
  getHomeContactWays,
  getHomeSectionHeads,
  resolveHomeContactErrors,
  type HomeContactWay,
} from "@/lib/supabase/site-content";
import { getAvailabilitySettings, getBookingSettings, resolveBookingHref } from "@/lib/booking";
import { renderInline } from "@/lib/content/inline";
import { SectionIcon } from "./icons";
import { HomeContactForm } from "./home-contact-form";
import { AvailabilityLine } from "./availability-line";
import { BookingEmbed } from "./booking-embed";

type ContactMethod = "email" | "whatsapp" | "upwork" | "fiverr" | "linkedin";

/** Prefer wrapping an email at @, not mid-local-part. */
function breakAtAt(text: string) {
  const at = text.lastIndexOf("@");
  if (at <= 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <wbr />
      {text.slice(at)}
    </>
  );
}


function contactMethodFor(href: string): ContactMethod | null {
  const value = href.toLowerCase();
  if (value.startsWith("mailto:")) return "email";
  if (value.includes("wa.me") || value.includes("whatsapp")) return "whatsapp";
  if (value.includes("upwork.com")) return "upwork";
  if (value.includes("fiverr.com")) return "fiverr";
  if (value.includes("linkedin.com")) return "linkedin";
  return null;
}

function Way({
  way,
  isBooking,
}: {
  way: HomeContactWay;
  isBooking?: boolean;
}) {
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
          <span className="rd-waydesc">
            {way.description.includes("@")
              ? breakAtAt(way.description)
              : way.description}
          </span>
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
      data-cta={isBooking ? "book" : undefined}
    >
      {content}
    </a>
  );
}

export async function HomeContact() {
  const [heads, contact, ways, rates, booking, availability] = await Promise.all([
    getHomeSectionHeads(),
    getHomeContact(),
    getHomeContactWays(),
    getHomeContactRates(),
    getBookingSettings(),
    getAvailabilitySettings(),
  ]);

  if (!contact && ways.length === 0) return null;
  const head = heads.contact;
  const bookingUrl = booking.booking_url;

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
                {ways.map((way) => {
                  const resolved = resolveBookingHref(way.href, booking);
                  return (
                    <Way
                      way={{
                        ...way,
                        href: resolved.href,
                        new_tab: resolved.external ? resolved.newTab : way.new_tab,
                      }}
                      isBooking={resolved.external}
                      key={way.id}
                    />
                  );
                })}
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

            {availability.enabled && (
              <AvailabilityLine
                settings={availability}
                className="rd-contact-avail"
              />
            )}

            {bookingUrl && (
              <div className="rd-book">
                <h3>Book a time</h3>
                {booking.booking_embed_enabled ? (
                  <BookingEmbed
                    url={bookingUrl}
                    title={booking.booking_embed_title}
                    height={booking.booking_embed_height}
                  />
                ) : (
                  <a
                    className="rd-btn rd-btn-p"
                    href={bookingUrl}
                    target={booking.booking_new_tab ? "_blank" : undefined}
                    rel={booking.booking_new_tab ? "noopener noreferrer" : undefined}
                    data-cta="book"
                  >
                    Book a time
                  </a>
                )}
              </div>
            )}

            {contact?.email_row_address && (
              <p className="rd-emailrow">
                {contact.email_row_text}{" "}
                <a href={`mailto:${contact.email_row_address}`}>
                  {breakAtAt(contact.email_row_address)}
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
