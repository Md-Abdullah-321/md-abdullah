import type { MetadataRoute } from "next";
import { DEFAULT_SEO } from "@/lib/content/defaults";
import { getThemeColor } from "@/lib/supabase/settings";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const themeColor = await getThemeColor();

  return {
    name: DEFAULT_SEO.siteName,
    short_name: DEFAULT_SEO.siteName,
    description: DEFAULT_SEO.description,
    start_url: "/",
    display: "standalone",
    background_color: themeColor,
    theme_color: themeColor,
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
