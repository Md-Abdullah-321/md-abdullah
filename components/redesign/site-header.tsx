import Link from "next/link";
import Image from "next/image";
import { getSiteShell, getNavLinks } from "@/lib/supabase/site-content";
import { getBookingSettings, resolveBookingHref } from "@/lib/booking";
import { DEFAULT_BRAND_HREF, DEFAULT_NAV_ARIA_LABEL } from "@/lib/content/defaults";
import { MobileNav } from "./mobile-nav";
import { HeaderNavLink } from "./header-nav-link";

function isExternal(href: string) {
  return href.startsWith("http://") || href.startsWith("https://");
}

export async function SiteHeader() {
  const [shell, links, booking] = await Promise.all([
    getSiteShell(),
    getNavLinks(),
    getBookingSettings(),
  ]);

  if (!shell && links.header.length === 0) return null;

  const ctaLabel = shell?.header_cta_label ?? null;
  const ctaHref = shell?.header_cta_href ?? null;
  const cta = ctaHref ? resolveBookingHref(ctaHref, booking) : null;
  const ctaNewTab = cta?.external ? cta.newTab : isExternal(ctaHref ?? "");

  return (
    <header className="rd-sitehead">
      <div className="rd-wrap">
        <div className="rd-row">
          {shell ? (
            <Link href={shell.brand_href || DEFAULT_BRAND_HREF} className="rd-brand">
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
          ) : (
            <span />
          )}

          {links.header.length > 0 && (
            <nav
              className="rd-nav"
              aria-label={shell?.nav_aria_label || DEFAULT_NAV_ARIA_LABEL}
            >
              <ul className="rd-nav-list">
                {links.header.map((link) => (
                  <li key={link.id}>
                    <HeaderNavLink link={link} />
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="rd-hactions">
            {ctaLabel && cta && (
              <a
                href={cta.href}
                className="rd-btn rd-btn-p"
                target={ctaNewTab ? "_blank" : undefined}
                rel={ctaNewTab ? "noopener noreferrer" : undefined}
                data-cta={cta.external ? "book" : undefined}
              >
                {ctaLabel}
              </a>
            )}
            <MobileNav
              links={links.header}
              ctaLabel={ctaLabel}
              ctaHref={cta?.href ?? null}
              ctaNewTab={ctaNewTab}
              ctaIsBooking={cta?.external ?? false}
              mobileCtaLabel={shell?.mobile_cta_label ?? null}
              menuLabel={shell?.menu_button_label ?? ""}
              closeMenuLabel={shell?.close_menu_label ?? ""}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
