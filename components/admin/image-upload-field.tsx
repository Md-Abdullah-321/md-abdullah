"use client";

import { useRef, useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { inputClass } from "@/components/admin/form-fields";

const BUCKET = "site-images";
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};
const ACCEPTED_IMAGES =
  "image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml,.jpg,.jpeg,.png,.webp,.avif,.gif,.svg";

function sanitiseName(name: string): string {
  const base = name.replace(/\.[^.]+$/, "").toLowerCase();
  const slug = base.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug.slice(0, 60) || "image";
}

/**
 * URL field with an inline uploader for the public `site-images` bucket.
 *
 * Works uncontrolled with `defaultValue` or controlled with `value` and
 * `onChange`. Relative paths such as `/v6/assets/...` and SVG files preview
 * alongside uploaded Supabase Storage URLs.
 */
export function ImageUploadField({
  label,
  name,
  defaultValue,
  hint,
  altName,
  altLabel,
  defaultAlt,
  idPrefix,
  value,
  onChange,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  hint?: string;
  altName?: string;
  altLabel?: string;
  defaultAlt?: string | null;
  idPrefix?: string;
  value?: string;
  onChange?: (value: string) => void;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [error, setError] = useState<string | null>(null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const id = idPrefix ? `${idPrefix}-${name}` : name;
  const currentUrl = value !== undefined ? value : url;
  const isSvg = /\.svg(?:\?.*)?$/i.test(currentUrl.trim());
  const showPreview = Boolean(currentUrl) && failedUrl !== currentUrl;

  function updateUrl(next: string) {
    setFailedUrl(null);
    setUrl(next);
    onChange?.(next);
  }

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);

    const mime = (file.type || "").toLowerCase();
    const okExt = /\.(jpe?g|png|webp|avif|gif|svg)$/i.test(file.name);
    if (!ALLOWED_MIME[mime] && !okExt) {
      setError(
        "That file isn't a supported image. Please choose a JPEG, PNG, WebP, AVIF, GIF or SVG file.",
      );
      return;
    }
    if (file.size === 0) {
      setError("Choose an image to upload.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Image must be 5 MB or smaller.");
      return;
    }

    const ext = ALLOWED_MIME[mime] || file.name.split(".").pop()?.toLowerCase() || "png";
    const contentType = mime || (ext === "svg" ? "image/svg+xml" : "image/png");

    startTransition(async () => {
      try {
        const now = new Date();
        const month = String(now.getUTCMonth() + 1).padStart(2, "0");
        const random = Math.random().toString(36).slice(2, 10);
        const path = `${now.getUTCFullYear()}/${month}/${random}-${sanitiseName(file.name)}.${ext}`;

        const supabase = createClient();
        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(path, file, { contentType, upsert: false });

        if (uploadError) {
          console.error("[Admin] Image upload error:", uploadError.message);
          const text = uploadError.message.toLowerCase();
          setError(
            text.includes("row-level security") || text.includes("unauthorized")
              ? "Not allowed: sign in again with an admin account."
              : text.includes("exceeded") || text.includes("too large")
                ? "Image must be 5 MB or smaller."
                : text.includes("mime") || text.includes("not supported") || text.includes("invalid")
                  ? "That file isn't a supported image. Please choose a JPEG, PNG, WebP, AVIF, GIF or SVG file."
                  : "Upload failed. Please try again, or use a different image.",
          );
          return;
        }

        const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
        updateUrl(data.publicUrl);
      } catch (e) {
        console.error("[Admin] Image upload exception:", e);
        setError("Upload failed. Check your connection and try again.");
      }
    });
  }

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>

      <div className="flex flex-wrap items-start gap-3">
        <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-md border border-border bg-surface-muted">
          {showPreview ? (
            // Admin preview only; the public site renders the image on its own.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentUrl}
              alt=""
              onError={() => setFailedUrl(currentUrl)}
              className={
                isSvg
                  ? "h-full w-full object-contain p-2"
                  : "h-full w-full object-cover"
              }
            />
          ) : (
            <span className="flex h-full items-center justify-center px-2 text-center text-[11px] text-muted-foreground">
              {currentUrl ? "Preview unavailable" : "No image"}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={pending}
              aria-busy={pending}
              className="rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium shadow-xs hover:bg-accent disabled:opacity-60"
            >
              {pending ? "Uploading…" : "Upload image"}
            </button>
            {currentUrl && (
              <button
                type="button"
                onClick={() => updateUrl("")}
                className="rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium text-muted-foreground shadow-xs hover:bg-accent hover:text-foreground"
              >
                Remove
              </button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept={ACCEPTED_IMAGES}
            onChange={handleFile}
            aria-label={`${label}: choose an image to upload`}
            className="sr-only"
            tabIndex={-1}
          />
          <p className="text-xs text-muted-foreground">
            JPEG, PNG, WebP, AVIF, GIF or SVG · up to 5 MB.
          </p>
          {error && (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          )}
        </div>
      </div>

      <input
        type="text"
        id={id}
        name={name}
        value={currentUrl}
        onChange={(event) => updateUrl(event.target.value)}
        placeholder="/v6/assets/... or https://..."
        className={inputClass}
      />
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}

      {altName && (
        <div>
          <label htmlFor={`${id}-alt`} className="block text-sm font-medium">
            {altLabel ?? "Alt text"}
          </label>
          <input
            type="text"
            id={`${id}-alt`}
            name={altName}
            defaultValue={defaultAlt ?? ""}
            className={inputClass}
          />
        </div>
      )}
    </div>
  );
}
