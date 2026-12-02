"use client";

import { useState } from "react";
import type { FieldDef } from "./field-defs";
import {
  arrayToLines,
  pairsToLines,
} from "./field-defs";
import { inputClass } from "@/components/admin/form-fields";
import { ImageUploadField } from "@/components/admin/image-upload-field";

/** Line under a control showing "n / limit characters", red past the limit. */
function CharCounter({
  id,
  value,
  limit,
  hint,
}: {
  id: string;
  value: string;
  limit: number;
  hint?: React.ReactNode;
}) {
  const over = value.length > limit;
  return (
    <div className="mt-1 flex items-center justify-between gap-2">
      {hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : (
        <span />
      )}
      <p
        id={id}
        className={`shrink-0 text-xs ${
          over ? "text-destructive" : "text-muted-foreground"
        }`}
      >
        {value.length} / {limit} characters
      </p>
    </div>
  );
}

const INLINE_NOTE = (
  <>
    Supports <code>*italic green*</code> and <code>**bold**</code>.
  </>
);

function FieldHint({ field }: { field: FieldDef }) {
  if (!field.hint && !field.inlineCopy) return null;
  // Counter fields render their own hint beside the count.
  if (typeof field.counter === "number") return null;

  return (
    <p className="mt-1 text-xs text-muted-foreground">
      {field.hint}
      {field.hint && field.inlineCopy && " "}
      {field.inlineCopy && INLINE_NOTE}
    </p>
  );
}

function toText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return "";
}

/** Controlled text/textarea so the counter can update as the user types. */
function LimitedControl({
  field,
  id,
  initial,
  multiline,
}: {
  field: FieldDef;
  id: string;
  initial: string;
  multiline: boolean;
}) {
  const [value, setValue] = useState(initial);
  const limit = field.counter!;
  const common = {
    id,
    name: field.name,
    required: field.required,
    maxLength: field.maxLength,
    placeholder: field.placeholder,
    value,
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => setValue(event.target.value),
    "aria-describedby": `${id}-count`,
  } as const;

  return (
    <>
      {multiline ? (
        <textarea {...common} rows={field.rows ?? 3} className={inputClass} />
      ) : (
        <input {...common} type="text" className={inputClass} />
      )}
      <CharCounter
        id={`${id}-count`}
        value={value}
        limit={limit}
        hint={
          field.hint || field.inlineCopy ? (
            <>
              {field.hint}
              {field.hint && field.inlineCopy ? " " : null}
              {field.inlineCopy ? INLINE_NOTE : null}
            </>
          ) : undefined
        }
      />
    </>
  );
}

export function FieldInput({
  field,
  value,
  idPrefix,
}: {
  field: FieldDef;
  value: unknown;
  idPrefix: string;
}) {
  const id = `${idPrefix}-${field.name}`;

  if (field.type === "boolean") {
    return (
      <label htmlFor={id} className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          id={id}
          name={field.name}
          defaultChecked={value === true}
        />
        {field.label}
      </label>
    );
  }

  if (field.type === "image") {
    return (
      <ImageUploadField
        label={field.label}
        name={field.name}
        idPrefix={idPrefix ? `${idPrefix}-image` : undefined}
        defaultValue={toText(value)}
        hint={field.hint}
      />
    );
  }

  const useCounter =
    typeof field.counter === "number" &&
    (field.type === "text" || field.type === "textarea");

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {field.label}
        {field.required && <span className="text-destructive"> *</span>}
      </label>

      {useCounter ? (
        <LimitedControl
          field={field}
          id={id}
          initial={toText(value)}
          multiline={field.type === "textarea"}
        />
      ) : null}

      {!useCounter && field.type === "textarea" && (
        <textarea
          id={id}
          name={field.name}
          rows={field.rows ?? 3}
          required={field.required}
          maxLength={field.maxLength}
          defaultValue={toText(value)}
          placeholder={field.placeholder}
          className={inputClass}
        />
      )}

      {field.type === "lines" && (
        <textarea
          id={id}
          name={field.name}
          rows={field.rows ?? 4}
          defaultValue={arrayToLines(value)}
          placeholder={field.placeholder}
          className={inputClass}
        />
      )}

      {field.type === "pairs" && (
        <textarea
          id={id}
          name={field.name}
          rows={field.rows ?? 4}
          defaultValue={pairsToLines(value)}
          placeholder={field.placeholder ?? "2,000+ | enrollments"}
          className={inputClass}
        />
      )}

      {field.type === "select" && (
        <select
          id={id}
          name={field.name}
          defaultValue={toText(value)}
          required={field.required}
          className={inputClass}
        >
          {field.emptyOptionLabel && (
            <option value="">{field.emptyOptionLabel}</option>
          )}
          {(field.options ?? []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}

      {!useCounter && (field.type === "text" || field.type === "url") && (
        <input
          id={id}
          name={field.name}
          type="text"
          required={field.required}
          maxLength={field.maxLength}
          defaultValue={toText(value)}
          placeholder={field.placeholder}
          className={inputClass}
        />
      )}

      {field.type === "youtube" && (
        <input
          id={id}
          name={field.name}
          type="text"
          required={field.required}
          defaultValue={toText(value)}
          placeholder={field.placeholder ?? "https://www.youtube.com/watch?v=…"}
          className={inputClass}
        />
      )}

      {field.type === "date" && (
        <input
          id={id}
          name={field.name}
          type="date"
          required={field.required}
          defaultValue={toText(value)}
          className={inputClass}
        />
      )}

      {field.type === "number" && (
        <input
          id={id}
          name={field.name}
          type="number"
          defaultValue={toText(value) || "0"}
          className={`${inputClass} max-w-24`}
        />
      )}

      <FieldHint field={field} />
    </div>
  );
}

export function FieldsGrid({
  fields,
  values,
  idPrefix,
  columns = 2,
}: {
  fields: FieldDef[];
  values: Record<string, unknown>;
  idPrefix: string;
  columns?: 1 | 2;
}) {
  const wide: string[] = [
    "textarea",
    "lines",
    "pairs",
    "boolean",
    "image",
    "youtube",
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((field) => {
        const isWide = columns === 1 || wide.includes(field.type);
        return (
          <div key={field.name} className={isWide ? "sm:col-span-2" : undefined}>
            <FieldInput
              field={field}
              value={values[field.name]}
              idPrefix={idPrefix}
            />
          </div>
        );
      })}
    </div>
  );
}
