import type { NextConfig } from "next";

/**
 * Public URL of the `site-images` Storage bucket, so `next/image` can render
 * admin uploads. Derived from NEXT_PUBLIC_SUPABASE_URL at build time; the
 * pattern simply does not apply when the project is unset.
 */
function supabaseImageHost(): string | null {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!raw) return null;
  try {
    return new URL(raw).hostname;
  } catch {
    return null;
  }
}

const supabaseHost = supabaseImageHost();

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "img.youtube.com",
        pathname: "/vi/**",
      },
      {
        protocol: "https",
        hostname: "cdn.loom.com",
        pathname: "/sessions/thumbnails/**",
      },
      ...(supabaseHost
        ? [
            {
              protocol: "https" as const,
              hostname: supabaseHost,
              pathname: "/storage/v1/object/public/site-images/**",
            },
          ]
        : []),
    ],
  },
  allowedDevOrigins: ["192.168.110.242"],
  async redirects() {
    return [
      // The redesigned site keeps contact as a homepage section; old /contact
      // links permanently point at it.
      { source: "/contact", destination: "/#contact", permanent: true },
    ];
  },
};

export default nextConfig;
