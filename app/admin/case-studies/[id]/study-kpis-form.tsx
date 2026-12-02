"use client";

import { useActionState, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/admin/form-fields";
import type { CaseStudyKpi } from "@/lib/supabase/case-study-admin";
import { saveStudyKpis, type ActionResult } from "../actions";

const initialResult: ActionResult = { success: false };
const MAX_KPIS = 3;

interface KpiRow extends CaseStudyKpi {
  key: string;
}

let kpiKeyCounter = 0;
function withKey(kpi: CaseStudyKpi): KpiRow {
  kpiKeyCounter += 1;
  return { ...kpi, key: `kpi-${kpiKeyCounter}` };
}

export function StudyKpisForm({
  studyId,
  kpis,
}: {
  studyId: string;
  kpis: CaseStudyKpi[];
}) {
  const [rows, setRows] = useState<KpiRow[]>(() =>
    kpis.length > 0
      ? kpis.slice(0, MAX_KPIS).map(withKey)
      : [withKey({ value: "", label: "" })],
  );
  const [state, formAction, saving] = useActionState(
    saveStudyKpis.bind(null, studyId),
    initialResult,
  );
  const listRef = useRef<HTMLDivElement>(null);

  function updateRow(index: number, field: keyof CaseStudyKpi, value: string) {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  }

  function addRow() {
    if (rows.length >= MAX_KPIS) return;
    setRows((prev) => [...prev, withKey({ value: "", label: "" })]);
  }

  function removeRow(index: number) {
    setRows((prev) => prev.filter((_, i) => i !== index));
    // Keep focus inside the list after the removed row disappears.
    requestAnimationFrame(() => {
      const inputs = listRef.current?.querySelectorAll("input");
      inputs?.[Math.min(index, (inputs.length ?? 1) - 1)]?.focus();
    });
  }

  function moveRow(index: number, direction: -1 | 1) {
    setRows((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <section className="rounded-lg border border-border p-4 sm:p-6">
      <h2 className="text-lg font-semibold">KPIs</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Up to three figure/label pairs shown under the hero. Leave both empty to
        hide one.
      </p>

      <form action={formAction} className="mt-4 space-y-4">
        <div aria-live="polite" className="space-y-2">
          {state.error && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {state.error}
            </p>
          )}
          {state.success && (
            <p className="rounded-md bg-success/10 px-3 py-2 text-xs text-success">
              Saved.
            </p>
          )}
        </div>

        <div ref={listRef} className="space-y-3">
          {rows.map((row, index) => (
            <div key={row.key} className="rounded-md border border-border p-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`kpi-${index}-value`}
                    className="block text-sm font-medium"
                  >
                    Value
                  </label>
                  <input
                    id={`kpi-${index}-value`}
                    name="kpi_value"
                    value={row.value}
                    onChange={(event) =>
                      updateRow(index, "value", event.target.value)
                    }
                    maxLength={60}
                    placeholder="2,000+"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor={`kpi-${index}-label`}
                    className="block text-sm font-medium"
                  >
                    Label
                  </label>
                  <input
                    id={`kpi-${index}-label`}
                    name="kpi_label"
                    value={row.label}
                    onChange={(event) =>
                      updateRow(index, "label", event.target.value)
                    }
                    maxLength={160}
                    placeholder="enrollments"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="mt-2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveRow(index, -1)}
                  disabled={index === 0}
                  aria-label="Move KPI up"
                  className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveRow(index, 1)}
                  disabled={index === rows.length - 1}
                  aria-label="Move KPI down"
                  className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => removeRow(index)}
                  aria-label="Remove KPI"
                  className="rounded-md p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={addRow}
            disabled={rows.length >= MAX_KPIS}
          >
            <Plus className="h-4 w-4" />
            Add KPI
          </Button>
          <Button type="submit" size="sm" loading={saving}>
            Save KPIs
          </Button>
        </div>
      </form>
    </section>
  );
}
