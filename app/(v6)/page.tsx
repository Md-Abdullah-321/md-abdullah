import { V6Landing } from "@/components/v6/v6-landing";
import { getSiteShell } from "@/lib/supabase/site-content";
import { getV6HomeContent } from "@/lib/supabase/v6-content";
import { generateWebsiteJsonLd, JsonLd } from "@/lib/seo/structured-data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [shell, v6Content] = await Promise.all([
    getSiteShell(),
    getV6HomeContent(),
  ]);

  return (
    <>
      <JsonLd
        data={generateWebsiteJsonLd({
          name: shell?.brand_name,
          description: shell?.seo_description,
        })}
      />
      <V6Landing content={v6Content} />
    </>
  );
}
