import Link from "next/link";
import { getSiteShell, getNavLinks } from "@/lib/supabase/site-content";
import type { NavLink } from "@/lib/supabase/site-content";
import { DEFAULT_BRAND_HREF } from "@/lib/content/defaults";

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
  const [shell, links] = await Promise.all([getSiteShell(), getNavLinks()]);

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
                  <span className="rd-mark" aria-hidden="true">
                    {shell.brand_mark}
                  </span>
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

        {(shell?.footer_copyright || links.footer_legal.length > 0) && (
          <div className="rd-bot">
            <span>{shell?.footer_copyright}</span>
            {links.footer_legal.length > 0 && (
              <span className="rd-ll">
                {links.footer_legal.map((link) => (
                  <FooterLink key={link.id} link={link} />
                ))}
              </span>
            )}
          </div>
        )}
      </div>
    </footer>
  );
}
