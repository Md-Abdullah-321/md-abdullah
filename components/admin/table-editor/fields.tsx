import type { FieldDef } from "./field-defs";
import {
  arrayToLines,
  pairsToLines,
} from "./field-defs";
import { inputClass } from "@/components/admin/form-fields";
import { ImageUploadField } from "@/components/admin/image-upload-field";

const INLINE_NOTE = (
  <>
    Supports <code>*italic green*</code> and <code>**bold**</code>.
  </>
);

function FieldHint({ field }: { field: FieldDef }) {
  if (!field.hint && !field.inlineCopy) return null;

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

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {field.label}
        {field.required && <span className="text-destructive"> *</span>}
      </label>

      {field.type === "textarea" && (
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

      {(field.type === "text" || field.type === "url") && (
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
  const wide: string[] = ["textarea", "lines", "pairs", "boolean", "image"];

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
