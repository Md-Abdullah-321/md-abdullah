/**
 * Google Tag Manager loader.
 *
 * Renders Google's standard inline snippet so the gtm.js loader is present in
 * the server-rendered HTML (required for Google's "Test your website" tool).
 * Only used directly when the cookie banner is disabled in the admin — the
 * consent banner injects the same loader on the client after "Accept".
 *
 * No noscript <iframe>: it cannot be consent-gated and includes no content
 * this site relies on.
 */
export function GoogleTagManager({ id }: { id: string | null }) {
  if (!id) return null;

  return (
    // eslint-disable-next-line @next/next/next-script-for-ga -- Inline GTM loader must be server-rendered for Google's tag tester.
    <script
      dangerouslySetInnerHTML={{
        __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${id}');`,
      }}
    />
  );
}
