"use client";

import { useRef, useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { inputClass } from "@/components/admin/form-fields";

const BUCKET = "site-audio";
const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/aac": "aac",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/ogg": "ogg",
};

function sanitiseName(name: string): string {
  const base = name.replace(/\.[^.]+$/, "").toLowerCase();
  const slug = base.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug.slice(0, 60) || "audio";
}

function extOf(file: File, mime: string): string {
  if (ALLOWED_MIME[mime]) return ALLOWED_MIME[mime];
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && ["mp3", "m4a", "ogg", "wav", "aac"].includes(fromName)) {
    return fromName;
  }
  return "mp3";
}

/**
 * URL field with an inline uploader for the public `site-audio` bucket.
 *
 * Works uncontrolled with `defaultValue` or controlled with `value` and
 * `onChange`.
 */
export function AudioUploadField({
  label,
  name,
  defaultValue,
  hint,
  idPrefix,
  value,
  onChange,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  hint?: string;
  idPrefix?: string;
  value?: string;
  onChange?: (value: string) => void;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const id = idPrefix ? `${idPrefix}-${name}` : name;
  const currentUrl = value !== undefined ? value : url;

  function updateUrl(next: string) {
    setUrl(next);
    onChange?.(next);
  }

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError(null);

    const mime = (file.type || "").toLowerCase();
    const okExt = /\.(mp3|m4a|ogg|wav|aac)$/i.test(file.name);
    if (!ALLOWED_MIME[mime] && !okExt) {
      setError("Please choose an MP3, M4A, AAC, OGG or WAV file.");
      return;
    }
    if (file.size === 0) {
      setError("Choose an audio file to upload.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Audio must be about 2 MB or smaller.");
      return;
    }

    startTransition(async () => {
      try {
        const now = new Date();
        const month = String(now.getUTCMonth() + 1).padStart(2, "0");
        const random = Math.random().toString(36).slice(2, 10);
        const path = `voice-demo/${now.getUTCFullYear()}/${month}/${random}-${sanitiseName(file.name)}.${extOf(file, mime)}`;
        const supabase = createClient();
        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(path, file, {
            contentType: mime || "audio/mpeg",
            upsert: false,
          });
        if (uploadError) {
          const text = uploadError.message.toLowerCase();
          setError(
            text.includes("row-level security") || text.includes("unauthorized")
              ? "Not allowed: sign in again with an admin account."
              : text.includes("exceeded") || text.includes("too large")
                ? "Audio must be about 2 MB or smaller."
                : "Upload failed. Please try again, or paste a URL instead.",
          );
          return;
        }
        const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
        updateUrl(data.publicUrl);
      } catch {
        setError("Upload failed. Check your connection and try again.");
      }
    });
  }

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type="url"
        inputMode="url"
        value={currentUrl}
        onChange={(event) => updateUrl(event.target.value)}
        className={inputClass}
        placeholder="/audio/voice-demo/sample.mp3"
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={pending}
          aria-busy={pending}
          className="rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium shadow-xs hover:bg-accent disabled:opacity-60"
        >
          {pending ? "Uploading…" : "Upload audio"}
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
        accept="audio/mpeg,audio/mp4,audio/aac,audio/wav,audio/ogg,.mp3,.m4a,.aac,.wav,.ogg"
        className="hidden"
        onChange={handleFile}
      />
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
