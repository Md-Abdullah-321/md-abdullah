"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/admin/form-fields";
import type { NavArea, NavLink } from "@/lib/supabase/site-content";
import {
  createNavLink,
  updateNavLink,
  deleteNavLink,
  type ActionResult,
} from "./actions";

const initialResult: ActionResult = { success: false };

const AREA_ORDER: NavArea[] = [
  "header",
  "footer_pages",
  "footer_elsewhere",
  "footer_contact",
  "footer_legal",
];

const AREA_LABELS: Record<NavArea, string> = {
  header: "Header",
  footer_pages: "Footer — Pages",
  footer_elsewhere: "Footer — Elsewhere",
  footer_contact: "Footer — Contact",
  footer_legal: "Footer — Legal",
};

function NavLinkRow({ link }: { link: NavLink }) {
  const boundAction = updateNavLink.bind(null, link.id, link.area);
  const [state, formAction, isPending] = useActionState(boundAction, initialResult);

  return (
    <div className="rounded-md border border-border p-3">
      <form action={formAction} className="grid gap-2 md:grid-cols-[1.2fr_1.6fr_auto_auto_auto_auto] md:items-end">
        <div>
          <label htmlFor={`label-${link.id}`} className="block text-xs font-medium">Label</label>
          <input id={`label-${link.id}`} name="label" defaultValue={link.label} className={inputClass} />
        </div>
        <div>
          <label htmlFor={`href-${link.id}`} className="block text-xs font-medium">Link</label>
          <input id={`href-${link.id}`} name="href" defaultValue={link.href} className={inputClass} />
        </div>
        <div>
          <label htmlFor={`sort-${link.id}`} className="block text-xs font-medium">Order</label>
          <input id={`sort-${link.id}`} name="sort_order" type="number" defaultValue={link.sort_order} className={`${inputClass} w-20`} />
        </div>
        <label className="flex items-center gap-2 pb-2 text-xs font-medium">
          <input type="checkbox" name="open_in_new_tab" defaultChecked={link.open_in_new_tab} />
          New tab
        </label>
        <label className="flex items-center gap-2 pb-2 text-xs font-medium">
          <input type="checkbox" name="published" defaultChecked={link.published} />
          Published
        </label>
        <Button type="submit" size="sm" loading={isPending}>Save</Button>
      </form>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-xs text-destructive">{state.error}</span>
        <form action={deleteNavLink.bind(null, link.id)}>
          <Button type="submit" size="sm" variant="destructive">Delete</Button>
        </form>
      </div>
    </div>
  );
}

function AddNavLinkForm({ area, nextOrder }: { area: NavArea; nextOrder: number }) {
  const boundAction = createNavLink.bind(null, area);
  const [state, formAction, isPending] = useActionState(boundAction, initialResult);

  return (
    <form action={formAction} className="grid gap-2 rounded-md border border-dashed border-border p-3 md:grid-cols-[1.2fr_1.6fr_auto_auto_auto_auto] md:items-end">
      <div>
        <label className="block text-xs font-medium">New label</label>
        <input name="label" className={inputClass} placeholder="Label" />
      </div>
      <div>
        <label className="block text-xs font-medium">New link</label>
        <input name="href" className={inputClass} placeholder="/path, #anchor or https://..." />
      </div>
      <div>
        <label className="block text-xs font-medium">Order</label>
        <input name="sort_order" type="number" defaultValue={nextOrder} className={`${inputClass} w-20`} />
      </div>
      <label className="flex items-center gap-2 pb-2 text-xs font-medium">
        <input type="checkbox" name="open_in_new_tab" />
        New tab
      </label>
      <label className="flex items-center gap-2 pb-2 text-xs font-medium">
        <input type="checkbox" name="published" defaultChecked />
        Published
      </label>
      <Button type="submit" size="sm" variant="secondary" loading={isPending}>Add</Button>
      {state.error && (
        <p className="text-xs text-destructive md:col-span-6">{state.error}</p>
      )}
    </form>
  );
}

export function NavLinksManager({ links }: { links: NavLink[] }) {
  return (
    <div className="space-y-8">
      {AREA_ORDER.map((area) => {
        const areaLinks = links.filter((link) => link.area === area);
        const nextOrder =
          areaLinks.reduce((max, link) => Math.max(max, link.sort_order), 0) + 1;

        return (
          <section key={area} className="space-y-3">
            <h2 className="text-base font-semibold">{AREA_LABELS[area]}</h2>
            {areaLinks.length > 0 ? (
              <div className="space-y-2">
                {areaLinks.map((link) => (
                  <NavLinkRow key={link.id} link={link} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No links in this group yet.</p>
            )}
            <AddNavLinkForm area={area} nextOrder={nextOrder} />
          </section>
        );
      })}
    </div>
  );
}
