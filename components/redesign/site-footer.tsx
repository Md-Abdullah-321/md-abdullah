import Link from "next/link";
import Image from "next/image";
import {
  getSiteShell,
  getNavLinks,
  getCookieConsent,
  resolveCookieConsent,
} from "@/lib/supabase/site-content";
import type { NavLink } from "@/lib/supabase/site-content";
import { DEFAULT_BRAND_HREF } from "@/lib/content/defaults";
import { CookieSettingsButton } from "./cookie-settings-button";

function FooterLink({ link }: { link: NavLink }) {
  return (
    <a
      href={link.href}
      target={link.open_in_new_tab ? "_blank" : undefined}
      rel={link.open_in_new_tab ? "noopener noreferrer" : undefined}
    >
      {link.label}
    </a>
  );
}

export async function SiteFooter() {
  const [shell, links, consentRow] = await Promise.all([
    getSiteShell(),
    getNavLinks(),
    getCookieConsent(),
  ]);

  const consent = resolveCookieConsent(consentRow);

  const hasAnyLink =
    links.footer_pages.length > 0 ||
    links.footer_elsewhere.length > 0 ||
    links.footer_contact.length > 0 ||
    links.footer_legal.length > 0;

  if (!shell && !hasAnyLink) return null;

  return (
    <footer className="rd-footer">
      <div className="rd-wrap">
        <div className="rd-grid">
          {/* Brand */}
          <div>
            {shell && (
              <>
                <Link
                  href={shell.brand_href || DEFAULT_BRAND_HREF}
                  className="rd-brand"
                >
                  {shell.brand_logo_url ? (
                    <Image
                      src={shell.brand_logo_url}
                      alt=""
                      aria-hidden="true"
                      width={53}
                      height={36}
                      className="rd-mark-img"
                      unoptimized={shell.brand_logo_url.endsWith(".svg")}
                    />
                  ) : (
                    <span className="rd-mark" aria-hidden="true">
                      {shell.brand_mark}
                    </span>
                  )}
                  {shell.brand_name}
                </Link>
                {shell.footer_tagline && (
                  <p className="rd-tagline">{shell.footer_tagline}</p>
                )}
              </>
            )}
          </div>

          {/* Pages */}
          {links.footer_pages.length > 0 && (
            <div>
              {shell?.footer_pages_heading && (
                <div className="rd-fh">{shell.footer_pages_heading}</div>
              )}
              {links.footer_pages.map((link) => (
                <FooterLink key={link.id} link={link} />
              ))}
            </div>
          )}

          {/* Elsewhere */}
          {links.footer_elsewhere.length > 0 && (
            <div>
              {shell?.footer_elsewhere_heading && (
                <div className="rd-fh">{shell.footer_elsewhere_heading}</div>
              )}
              {links.footer_elsewhere.map((link) => (
                <FooterLink key={link.id} link={link} />
              ))}
            </div>
          )}

          {/* Contact */}
          {(links.footer_contact.length > 0 || shell?.footer_location) && (
            <div>
              {shell?.footer_contact_heading && (
                <div className="rd-fh">{shell.footer_contact_heading}</div>
              )}
              {links.footer_contact.map((link) => (
                <FooterLink key={link.id} link={link} />
              ))}
              {shell?.footer_location && (
                <span className="rd-t">{shell.footer_location}</span>
              )}
            </div>
          )}
        </div>

        {(shell?.footer_copyright ||
          links.footer_legal.length > 0 ||
          consent.enabled) && (
          <div className="rd-bot">
            <span>{shell?.footer_copyright}</span>
            <span className="rd-ll">
              {consent.enabled && (
                <CookieSettingsButton label={consent.settingsLabel} />
              )}
              {links.footer_legal.map((link) => (
                <FooterLink key={link.id} link={link} />
              ))}
            </span>
          </div>
        )}
      </div>
    </footer>
  );
}
