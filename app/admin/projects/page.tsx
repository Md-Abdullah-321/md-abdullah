import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getV6HomeContentAdmin } from "@/lib/supabase/v6-content";
import { V6DefaultsNotice } from "@/components/admin/v6/v6-defaults-notice";
import { ProjectsVaultForm } from "./projects-vault-form";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const { content, tableReady, updatedAt } = await getV6HomeContentAdmin();

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Projects Vault</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            The homepage Projects Vault: headline, marquee ribbon, seven
            flagship builds and the Cap.so walkthrough strip.
          </p>
        </div>
        <Button asChild variant="outline" className="shrink-0">
          <Link href="/admin/case-studies">
            <BookOpen className="h-4 w-4" />
            Edit Case Studies
          </Link>
        </Button>
      </div>

      {!tableReady && <V6DefaultsNotice />}
      {updatedAt && (
        <p className="text-xs text-muted-foreground">
          Last saved: {new Date(updatedAt).toLocaleString("en-US")}
        </p>
      )}

      <ProjectsVaultForm content={content} />
    </div>
  );
}
