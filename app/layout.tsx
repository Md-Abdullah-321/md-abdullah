import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import { GoogleTagManager } from "@/components/analytics/google-tag-manager";
import { SITE_URL } from "@/lib/constants";
import { DEFAULT_SEO } from "@/lib/content/defaults";
import { getSiteShell } from "@/lib/supabase/site-content";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

const inter = localFont({
  src: "./fonts/Inter-latin-var.woff2",
  weight: "400 800",
  style: "normal",
  variable: "--font-sans",
  display: "swap",
  adjustFontFallback: "Arial",
});

const instrumentSerif = localFont({
  src: [
    {
      path: "./fonts/InstrumentSerif-latin-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/InstrumentSerif-latin-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-serif",
  display: "swap",
  adjustFontFallback: "Arial",
});

export async function generateMetadata(): Promise<Metadata> {
  const shell = await getSiteShell();

  const title = shell?.seo_title || DEFAULT_SEO.title;
  const description = shell?.seo_description || DEFAULT_SEO.description;
  const ogTitle = shell?.og_title || title;
  const ogDescription = shell?.og_description || description;
  const ogImageUrl = shell?.og_image_url || DEFAULT_SEO.ogImageUrl;
  const ogImageAlt = shell?.og_image_alt || DEFAULT_SEO.ogImageAlt;

  return {
    metadataBase: new URL(SITE_URL),
    icons: {
      icon: "/images/favicon%20v1.png",
    },
    title: {
      default: title,
      template: shell?.seo_title_template || DEFAULT_SEO.titleTemplate,
    },
    description,
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: shell?.brand_name || DEFAULT_SEO.siteName,
      url: SITE_URL,
      title: ogTitle,
      description: ogDescription,
      images: [
        {
          url: ogImageUrl,
          alt: ogImageAlt,
          width: 1200,
          height: 630,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [ogImageUrl],
    },
    verification: {
      google: "ln6TtPt0EnU3JsikTLeb_qmOUTwhOpusXI14ezpshK8",
    },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased selection:bg-accent selection:text-accent-foreground">
        <GoogleTagManager />
        {children}
      </body>
    </html>
  );
}


