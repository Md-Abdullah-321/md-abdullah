"use client";

import Link from "next/link";
import { useTransition } from "react";
import { Globe, GlobeLock, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ServicePage } from "@/lib/supabase/service-pages";
import { setPublished } from "./actions";

export function ServicePagesTable({ pages }: { pages: ServicePage[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className="px-4 py-3 text-left font-medium">Name</th>
            <th className="px-4 py-3 text-left font-medium">Slug</th>
            <th className="px-4 py-3 text-left font-medium">Status</th>
            <th className="px-4 py-3 text-left font-medium">Order</th>
            <th className="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {pages.map((page) => (
            <Row key={page.id} page={page} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Row({ page }: { page: ServicePage }) {
  const [isPending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      await setPublished(page.id, !page.published);
    });
  }

  return (
    <tr
      className={cn(
        "border-b border-border transition-opacity",
        isPending && "opacity-50",
      )}
    >
      <td className="px-4 py-3 font-medium">{page.nav_label}</td>
      <td className="px-4 py-3 text-muted-foreground">
        <code>/services/{page.slug}</code>
      </td>
      <td className="px-4 py-3">
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
            page.published
              ? "bg-success/10 text-success"
              : "bg-muted text-muted-foreground",
          )}
        >
          {page.published ? (
            <>
              <Globe className="h-3 w-3" /> Published
            </>
          ) : (
            <>
              <GlobeLock className="h-3 w-3" /> Draft
            </>
          )}
        </span>
      </td>
      <td className="px-4 py-3 text-muted-foreground">{page.sort_order}</td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1">
          <Link
            href={`/admin/service-pages/${page.id}`}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            title="Edit"
          >
            <Pencil className="h-4 w-4" />
          </Link>
          <button
            onClick={toggle}
            disabled={isPending}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            title={page.published ? "Unpublish" : "Publish"}
          >
            {page.published ? (
              <GlobeLock className="h-4 w-4" />
            ) : (
              <Globe className="h-4 w-4" />
            )}
          </button>
        </div>
      </td>
    </tr>
  );
}
