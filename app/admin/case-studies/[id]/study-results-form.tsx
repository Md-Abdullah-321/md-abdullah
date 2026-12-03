"use client";

import { useActionState, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/admin/form-fields";
import type { CaseStudyKpi } from "@/lib/supabase/case-study-admin";
import { saveStudyResults, type ActionResult } from "../actions";

const initialResult: ActionResult = { success: false };
const MAX_RESULTS = 3;

interface ResultRow extends CaseStudyKpi {
  key: string;
}

let resultKeyCounter = 0;
function withKey(result: CaseStudyKpi): ResultRow {
  resultKeyCounter += 1;
  return { ...result, key: `result-${resultKeyCounter}` };
}

export function StudyResultsForm({
  studyId,
  heading,
  results,
}: {
  studyId: string;
  heading: string | null;
  results: CaseStudyKpi[];
}) {
  const [rows, setRows] = useState<ResultRow[]>(() =>
    results.length > 0
      ? results.slice(0, MAX_RESULTS).map(withKey)
      : [withKey({ value: "", label: "" })],
  );
  const [state, formAction, saving] = useActionState(
    saveStudyResults.bind(null, studyId),
    initialResult,
  );
  const listRef = useRef<HTMLDivElement>(null);

  function updateRow(index: number, field: keyof CaseStudyKpi, value: string) {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  }

  function addRow() {
    if (rows.length >= MAX_RESULTS) return;
    setRows((prev) => [...prev, withKey({ value: "", label: "" })]);
  }

  function removeRow(index: number) {
    setRows((prev) => prev.filter((_, i) => i !== index));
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
      <h2 className="text-lg font-semibold">Results strip (shown at the top)</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Up to three figure/label pairs shown under the hero headline, above the
        video. Rows with an empty value or label are dropped, and the strip is
        hidden when there are none.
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

        <div>
          <label
            htmlFor="results_heading"
            className="block text-sm font-medium"
          >
            Heading (optional)
          </label>
          <input
            id="results_heading"
            name="results_heading"
            defaultValue={heading ?? ""}
            maxLength={120}
            placeholder="Results"
            className={inputClass}
          />
        </div>

        <div ref={listRef} className="space-y-3">
          {rows.map((row, index) => (
            <div key={row.key} className="rounded-md border border-border p-3">
              <div className="grid gap-3 sm:grid-cols-[minmax(0,0.7fr)_minmax(0,2fr)]">
                <div>
                  <label
                    htmlFor={`result-${index}-value`}
                    className="block text-sm font-medium"
                  >
                    Value
                  </label>
                  <input
                    id={`result-${index}-value`}
                    name="result_value"
                    value={row.value}
                    onChange={(event) =>
                      updateRow(index, "value", event.target.value)
                    }
                    maxLength={24}
                    placeholder="2,000+"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor={`result-${index}-label`}
                    className="block text-sm font-medium"
                  >
                    Label
                  </label>
                  <input
                    id={`result-${index}-label`}
                    name="result_label"
                    value={row.label}
                    onChange={(event) =>
                      updateRow(index, "label", event.target.value)
                    }
                    maxLength={120}
                    placeholder="enrollments in appointment automations"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="mt-2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveRow(index, -1)}
                  disabled={index === 0}
                  aria-label="Move result up"
                  className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveRow(index, 1)}
                  disabled={index === rows.length - 1}
                  aria-label="Move result down"
                  className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => removeRow(index)}
                  aria-label="Remove result"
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
            disabled={rows.length >= MAX_RESULTS}
          >
            <Plus className="h-4 w-4" />
            Add result
          </Button>
          <Button type="submit" size="sm" loading={saving}>
            Save results
          </Button>
        </div>
      </form>
    </section>
  );
}
