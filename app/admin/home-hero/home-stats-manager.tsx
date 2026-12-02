"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/admin/form-fields";
import type { HomeStat } from "@/lib/supabase/site-content";
import {
  createHomeStat,
  updateHomeStat,
  deleteHomeStat,
  type ActionResult,
} from "./actions";

const initialResult: ActionResult = { success: false };

function StatRow({ stat }: { stat: HomeStat }) {
  const boundAction = updateHomeStat.bind(null, stat.id);
  const [state, formAction, isPending] = useActionState(boundAction, initialResult);

  return (
    <div className="rounded-md border border-border p-3">
      <form action={formAction} className="grid gap-2 md:grid-cols-[1fr_1.6fr_auto_auto_auto] md:items-end">
        <div>
          <label htmlFor={`value-${stat.id}`} className="block text-xs font-medium">Value</label>
          <input id={`value-${stat.id}`} name="value" defaultValue={stat.value} className={inputClass} />
        </div>
        <div>
          <label htmlFor={`label-${stat.id}`} className="block text-xs font-medium">Label</label>
          <input id={`label-${stat.id}`} name="label" defaultValue={stat.label} className={inputClass} />
        </div>
        <div>
          <label htmlFor={`sort-${stat.id}`} className="block text-xs font-medium">Order</label>
          <input id={`sort-${stat.id}`} name="sort_order" type="number" defaultValue={stat.sort_order} className={`${inputClass} w-20`} />
        </div>
        <label className="flex items-center gap-2 pb-2 text-xs font-medium">
          <input type="checkbox" name="published" defaultChecked={stat.published} />
          Published
        </label>
        <Button type="submit" size="sm" loading={isPending}>Save</Button>
      </form>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-xs text-destructive">{state.error}</span>
        <form action={deleteHomeStat.bind(null, stat.id)}>
          <Button type="submit" size="sm" variant="destructive">Delete</Button>
        </form>
      </div>
    </div>
  );
}

function AddStatForm({ nextOrder }: { nextOrder: number }) {
  const [state, formAction, isPending] = useActionState(createHomeStat, initialResult);

  return (
    <form action={formAction} className="grid gap-2 rounded-md border border-dashed border-border p-3 md:grid-cols-[1fr_1.6fr_auto_auto_auto] md:items-end">
      <div>
        <label className="block text-xs font-medium">New value</label>
        <input name="value" className={inputClass} placeholder="e.g. 100%" />
      </div>
      <div>
        <label className="block text-xs font-medium">New label</label>
        <input name="label" className={inputClass} placeholder="Label" />
      </div>
      <div>
        <label className="block text-xs font-medium">Order</label>
        <input name="sort_order" type="number" defaultValue={nextOrder} className={`${inputClass} w-20`} />
      </div>
      <label className="flex items-center gap-2 pb-2 text-xs font-medium">
        <input type="checkbox" name="published" defaultChecked />
        Published
      </label>
      <Button type="submit" size="sm" variant="secondary" loading={isPending}>Add</Button>
      {state.error && (
        <p className="text-xs text-destructive md:col-span-5">{state.error}</p>
      )}
    </form>
  );
}

export function HomeStatsManager({ stats }: { stats: HomeStat[] }) {
  const nextOrder =
    stats.reduce((max, stat) => Math.max(max, stat.sort_order), 0) + 1;

  return (
    <div className="space-y-3">
      {stats.length > 0 ? (
        <div className="space-y-2">
          {stats.map((stat) => (
            <StatRow key={stat.id} stat={stat} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No stats yet.</p>
      )}
      <AddStatForm nextOrder={nextOrder} />
    </div>
  );
}
