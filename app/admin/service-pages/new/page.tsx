import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ServicePageForm } from "../service-page-form";

export const dynamic = "force-dynamic";

export default function NewServicePage() {
  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/service-pages"
          className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Service pages
        </Link>
        <h1 className="text-2xl font-bold">New service page</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create a page at <code>/services/[slug]</code>. Leave it unpublished
          until the content is ready.
        </p>
      </div>

      <ServicePageForm page={null} />
    </div>
  );
}
