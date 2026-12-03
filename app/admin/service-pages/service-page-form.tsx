"use client";

import { useActionState, useState, useTransition, type Dispatch, type SetStateAction } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CheckboxField,
  TextAreaField,
  TextField,
} from "@/components/admin/form-fields";
import type {
  ServicePage,
  ServiceProcessStep,
  ServiceFaq,
} from "@/lib/supabase/service-pages";
import {
  itemsFromLines,
  type ServiceItem,
} from "@/lib/service-page-items";
import {
  SERVICE_ICON_OPTIONS,
  HERO_VISUAL_OPTIONS,
} from "@/components/redesign/icons";
import {
  createServicePage,
  deleteServicePage,
  updateServicePage,
  type ActionResult,
} from "./actions";

const initialResult: ActionResult = { success: false };

interface ProcessRow extends ServiceProcessStep {
  key: string;
}
interface FaqRow extends ServiceFaq {
  key: string;
}
interface ItemRow extends ServiceItem {
  key: string;
}

let rowKey = 0;
function nextKey(prefix: string) {
  rowKey += 1;
  return `${prefix}-${rowKey}`;
}

function LinesField({
  label,
  name,
  value,
  hint,
  rows = 3,
}: {
  label: string;
  name: string;
  value: string[];
  hint?: string;
  rows?: number;
}) {
  return (
    <TextAreaField
      label={label}
      name={name}
      rows={rows}
      defaultValue={value.join("\n")}
      hint={hint}
    />
  );
}

function RowControls({
  index,
  total,
  onMove,
  onRemove,
  noun,
}: {
  index: number;
  total: number;
  onMove: (index: number, direction: -1 | 1) => void;
  onRemove: (index: number) => void;
  noun: string;
}) {
  return (
    <div className="mt-2 flex items-center gap-1">
      <button
        type="button"
        onClick={() => onMove(index, -1)}
        disabled={index === 0}
        aria-label={`Move ${noun} up`}
        className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
      >
        <ArrowUp className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => onMove(index, 1)}
        disabled={index === total - 1}
        aria-label={`Move ${noun} down`}
        className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
      >
        <ArrowDown className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => onRemove(index)}
        aria-label={`Remove ${noun}`}
        className="rounded-md p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ServicePageForm({ page }: { page: ServicePage | null }) {
  const isEditing = Boolean(page);
  const boundAction = page
    ? updateServicePage.bind(null, page.id)
    : createServicePage;
  const [state, formAction, saving] = useActionState(boundAction, initialResult);
  const [deleting, startDelete] = useTransition();

  const [processRows, setProcessRows] = useState<ProcessRow[]>(() =>
    page && page.process.length > 0
      ? page.process.map((step) => ({ ...step, key: nextKey("process") }))
      : [{ title: "", body: "", key: nextKey("process") }],
  );
  const [faqRows, setFaqRows] = useState<FaqRow[]>(() =>
    page && page.faqs.length > 0
      ? page.faqs.map((faq) => ({ ...faq, key: nextKey("faq") }))
      : [{ q: "", a: "", key: nextKey("faq") }],
  );
  const [whoRows, setWhoRows] = useState<ItemRow[]>(() => {
    const items = itemsFromLines(page?.who_for_items ?? [], page?.who_for ?? []);
    return items.length > 0
      ? items.map((item) => ({ ...item, key: nextKey("who") }))
      : [{ icon: "users", title: "", description: "", key: nextKey("who") }];
  });
  const [deliverableRows, setDeliverableRows] = useState<ItemRow[]>(() => {
    const items = itemsFromLines(
      page?.deliverable_items ?? [],
      page?.deliverables ?? [],
    );
    return items.length > 0
      ? items.map((item) => ({ ...item, key: nextKey("deliv") }))
      : [
          {
            icon: "check",
            title: "",
            description: "",
            key: nextKey("deliv"),
          },
        ];
  });

  function updateProcess(index: number, field: keyof ServiceProcessStep, value: string) {
    setProcessRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  }
  function moveProcess(index: number, direction: -1 | 1) {
    setProcessRows((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }
  function removeProcess(index: number) {
    setProcessRows((prev) => prev.filter((_, i) => i !== index));
  }

  function updateFaq(index: number, field: keyof ServiceFaq, value: string) {
    setFaqRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  }
  function moveFaq(index: number, direction: -1 | 1) {
    setFaqRows((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }
  function removeFaq(index: number) {
    setFaqRows((prev) => prev.filter((_, i) => i !== index));
  }

  function handleDelete() {
    if (!page) return;
    if (!confirm(`Delete "${page.nav_label}"? This cannot be undone.`)) return;
    startDelete(async () => {
      await deleteServicePage(page.id);
    });
  }

  return (
    <div className="space-y-10">
      <form action={formAction} className="space-y-8">
        {state.error && (
          <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {state.error}
          </div>
        )}
        {state.success && isEditing && (
          <div className="rounded-md bg-success/10 px-4 py-3 text-sm text-success">
            Page saved.
          </div>
        )}

        <div className="rounded-md border border-border bg-surface-muted px-4 py-3 text-xs text-muted-foreground">
          Inline markup: <code>*text*</code> = serif italic green emphasis,{" "}
          <code>**text**</code> = bold.
        </div>

        <fieldset className="space-y-4">
          <legend className="text-lg font-semibold">Basics</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Navigation label"
              name="nav_label"
              required
              defaultValue={page?.nav_label}
            />
            <TextField
              label="Slug"
              name="slug"
              required
              defaultValue={page?.slug}
              placeholder="gohighlevel"
              hint="Lowercase letters, numbers and dashes only."
            />
          </div>
          <TextField
            label="Eyebrow"
            name="eyebrow"
            defaultValue={page?.eyebrow}
          />
          <TextAreaField
            label="Headline"
            name="headline"
            required
            rows={2}
            defaultValue={page?.headline}
            hint="Supports *emphasis* and **bold**."
          />
          <TextAreaField
            label="Intro"
            name="intro"
            rows={3}
            defaultValue={page?.intro}
            hint="The one-line value proposition under the headline."
          />
          <div>
            <label htmlFor="hero_visual" className="block text-sm font-medium">
              Hero visual
            </label>
            <select
              id="hero_visual"
              name="hero_visual"
              defaultValue={page?.hero_visual ?? "crm"}
              className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {HERO_VISUAL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Decorative mock UI shown beside the headline.
            </p>
          </div>
          <TextAreaField
            label="Card summary"
            name="card_summary"
            rows={2}
            defaultValue={page?.card_summary}
            hint="Shown on the /services card."
          />
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,auto)]">
            <div className="flex items-end">
              <CheckboxField
                label="Published"
                name="published"
                defaultChecked={page?.published ?? true}
              />
            </div>
            <div>
              <TextField
                label="Sort order"
                name="sort_order"
                type="number"
                defaultValue={String(page?.sort_order ?? 0)}
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="text-lg font-semibold">Price</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Starting at price"
              name="starting_at_price"
              defaultValue={page?.starting_at_price}
              placeholder="$500"
              hint="Leave empty to hide the price."
            />
            <TextField
              label="Price note"
              name="price_note"
              defaultValue={page?.price_note}
              hint="Only shown when a price is set."
            />
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="text-lg font-semibold">Who it&apos;s for</legend>
          <p className="text-sm text-muted-foreground">
            Shown as icon cards. Aim for 3 or 4 items so the grid stays balanced.
          </p>
          <ItemRows
            rows={whoRows}
            setRows={setWhoRows}
            prefix="who"
            iconName="who_icon"
            titleName="who_title"
            titleLabel="Audience"
            noun="audience card"
          />
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="text-lg font-semibold">What you get</legend>
          <p className="text-sm text-muted-foreground">
            Deliverable cards with an icon, a short title and a one-line
            description.
          </p>
          <ItemRows
            rows={deliverableRows}
            setRows={setDeliverableRows}
            prefix="deliv"
            iconName="deliverable_icon"
            titleName="deliverable_title"
            descriptionName="deliverable_description"
            titleLabel="Title"
            noun="deliverable"
          />
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="text-lg font-semibold">Tools and related work</legend>
          <LinesField
            label="Tools"
            name="tools"
            value={page?.tools ?? []}
            hint="One tool per line. Shown as chips."
            rows={3}
          />
          <LinesField
            label="Related case study slugs"
            name="related_case_slugs"
            value={page?.related_case_slugs ?? []}
            hint="One slug per line. Only published case studies are shown."
            rows={3}
          />
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="text-lg font-semibold">How it works</legend>
          <div className="space-y-3">
            {processRows.map((row, index) => (
              <div key={row.key} className="rounded-md border border-border p-3">
                <div className="grid gap-3">
                  <div>
                    <label
                      htmlFor={`process-${index}-title`}
                      className="block text-sm font-medium"
                    >
                      Step title
                    </label>
                    <input
                      id={`process-${index}-title`}
                      name="process_title"
                      value={row.title}
                      onChange={(event) =>
                        updateProcess(index, "title", event.target.value)
                      }
                      className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`process-${index}-body`}
                      className="block text-sm font-medium"
                    >
                      Step body
                    </label>
                    <textarea
                      id={`process-${index}-body`}
                      name="process_body"
                      rows={2}
                      value={row.body}
                      onChange={(event) =>
                        updateProcess(index, "body", event.target.value)
                      }
                      className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                </div>
                <RowControls
                  index={index}
                  total={processRows.length}
                  onMove={moveProcess}
                  onRemove={removeProcess}
                  noun="step"
                />
              </div>
            ))}
          </div>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              setProcessRows((prev) => [
                ...prev,
                { title: "", body: "", key: nextKey("process") },
              ])
            }
          >
            <Plus className="h-4 w-4" />
            Add step
          </Button>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="text-lg font-semibold">FAQ</legend>
          <p className="text-sm text-muted-foreground">
            Questions with an empty answer are hidden on the page and in the
            structured data.
          </p>
          <div className="space-y-3">
            {faqRows.map((row, index) => (
              <div key={row.key} className="rounded-md border border-border p-3">
                <div className="grid gap-3">
                  <div>
                    <label
                      htmlFor={`faq-${index}-q`}
                      className="block text-sm font-medium"
                    >
                      Question
                    </label>
                    <input
                      id={`faq-${index}-q`}
                      name="faq_q"
                      value={row.q}
                      onChange={(event) =>
                        updateFaq(index, "q", event.target.value)
                      }
                      className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`faq-${index}-a`}
                      className="block text-sm font-medium"
                    >
                      Answer
                    </label>
                    <textarea
                      id={`faq-${index}-a`}
                      name="faq_a"
                      rows={3}
                      value={row.a}
                      onChange={(event) =>
                        updateFaq(index, "a", event.target.value)
                      }
                      className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                </div>
                <RowControls
                  index={index}
                  total={faqRows.length}
                  onMove={moveFaq}
                  onRemove={removeFaq}
                  noun="question"
                />
              </div>
            ))}
          </div>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              setFaqRows((prev) => [
                ...prev,
                { q: "", a: "", key: nextKey("faq") },
              ])
            }
          >
            <Plus className="h-4 w-4" />
            Add question
          </Button>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="text-lg font-semibold">Call to action</legend>
          <TextField
            label="CTA heading"
            name="cta_heading"
            defaultValue={page?.cta_heading}
          />
          <TextAreaField
            label="CTA body"
            name="cta_body"
            rows={2}
            defaultValue={page?.cta_body}
          />
          <TextField
            label="CTA label"
            name="cta_label"
            defaultValue={page?.cta_label ?? "Book a free call"}
          />
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="text-lg font-semibold">SEO</legend>
          <TextField
            label="SEO title"
            name="seo_title"
            defaultValue={page?.seo_title}
          />
          <TextAreaField
            label="SEO description"
            name="seo_description"
            rows={3}
            defaultValue={page?.seo_description}
          />
          <TextField
            label="OG / social image"
            name="og_image_url"
            defaultValue={page?.og_image_url}
            hint="An /images/... path or https URL."
          />
        </fieldset>

        <div className="flex items-center gap-3 border-t border-border pt-6">
          <Button type="submit" loading={saving}>
            {isEditing ? "Save page" : "Create page"}
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/admin/service-pages">Cancel</Link>
          </Button>
        </div>
      </form>

      {page && (
        <section className="rounded-lg border border-destructive/30 p-4 sm:p-6">
          <h2 className="text-lg font-semibold">Delete this page</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Removing the page also removes it from the sitemap and the services
            list. This cannot be undone.
          </p>
          <Button
            type="button"
            variant="destructive"
            className="mt-4"
            loading={deleting}
            onClick={handleDelete}
          >
            <Trash2 className="h-4 w-4" />
            Delete page
          </Button>
        </section>
      )}
    </div>
  );
}

function ItemRows({
  rows,
  setRows,
  prefix,
  iconName,
  titleName,
  descriptionName,
  titleLabel,
  noun,
}: {
  rows: ItemRow[];
  setRows: Dispatch<SetStateAction<ItemRow[]>>;
  prefix: string;
  iconName: string;
  titleName: string;
  descriptionName?: string;
  titleLabel: string;
  noun: string;
}) {
  function update(index: number, field: keyof ServiceItem, value: string) {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  }
  function move(index: number, direction: -1 | 1) {
    setRows((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }
  function remove(index: number) {
    setRows((prev) =>
      prev.length === 1
        ? prev
        : prev.filter((_, i) => i !== index),
    );
  }

  return (
    <>
      <div className="space-y-3">
        {rows.map((row, index) => (
          <div key={row.key} className="rounded-md border border-border p-3">
            <div className="grid gap-3 sm:grid-cols-[9rem_minmax(0,1fr)]">
              <div>
                <label
                  htmlFor={`${prefix}-${index}-icon`}
                  className="block text-sm font-medium"
                >
                  Icon
                </label>
                <select
                  id={`${prefix}-${index}-icon`}
                  name={iconName}
                  value={row.icon}
                  onChange={(event) => update(index, "icon", event.target.value)}
                  className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {SERVICE_ICON_OPTIONS.map((icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-3">
                <div>
                  <label
                    htmlFor={`${prefix}-${index}-title`}
                    className="block text-sm font-medium"
                  >
                    {titleLabel}
                  </label>
                  <input
                    id={`${prefix}-${index}-title`}
                    name={titleName}
                    value={row.title}
                    onChange={(event) =>
                      update(index, "title", event.target.value)
                    }
                    className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                {descriptionName ? (
                  <div>
                    <label
                      htmlFor={`${prefix}-${index}-desc`}
                      className="block text-sm font-medium"
                    >
                      Description
                    </label>
                    <input
                      id={`${prefix}-${index}-desc`}
                      name={descriptionName}
                      value={row.description}
                      onChange={(event) =>
                        update(index, "description", event.target.value)
                      }
                      className="mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                ) : null}
              </div>
            </div>
            <RowControls
              index={index}
              total={rows.length}
              onMove={move}
              onRemove={remove}
              noun={noun}
            />
          </div>
        ))}
      </div>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        onClick={() =>
          setRows((prev) => [
            ...prev,
            {
              icon: "check",
              title: "",
              description: "",
              key: nextKey(prefix),
            },
          ])
        }
      >
        <Plus className="h-4 w-4" />
        Add {noun}
      </Button>
    </>
  );
}
