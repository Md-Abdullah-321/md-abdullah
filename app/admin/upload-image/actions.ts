"use server";

import { requireAuth } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

const BUCKET = "site-images";
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

export interface UploadImageResult {
  url?: string;
  error?: string;
}

function sanitiseName(name: string): string {
  const base = name.replace(/\.[^.]+$/, "").toLowerCase();
  const slug = base.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug.slice(0, 60) || "image";
}

/**
 * Upload one image to the public `site-images` bucket and return its URL.
 * Auth is enforced here independently of the proxy. The stored path is
 * generated server-side (`yyyy/mm/<random>-<slug>.<ext>`); any client-provided
 * path or name is ignored apart from the base filename for readability.
 */
export async function uploadSiteImage(
  formData: FormData,
): Promise<UploadImageResult> {
  try {
    await requireAuth();
  } catch {
    return { error: "Authentication required." };
  }

  const entry = formData.get("file");
  if (
    !entry ||
    typeof entry === "string" ||
    typeof entry.arrayBuffer !== "function" ||
    entry.size === 0
  ) {
    return { error: "Choose an image to upload." };
  }
  const file = entry;

  if (file.size > MAX_BYTES) {
    return { error: "Image must be 5 MB or smaller." };
  }

  const mime = (file.type || "").toLowerCase();
  if (!ALLOWED_MIME.has(mime)) {
    return { error: "Use a JPEG, PNG, WebP, AVIF or GIF image." };
  }

  const extension = EXTENSION_BY_MIME[mime] ?? "bin";
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const random = Math.random().toString(36).slice(2, 10);
  const path = `${year}/${month}/${random}-${sanitiseName(file.name)}.${extension}`;

  try {
    const supabase = await createClient();
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, { contentType: mime, upsert: false });

    if (error) {
      console.error("[Admin] Image upload error:", error.message);
      return { error: "Upload failed. Please try again." };
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return { url: data.publicUrl };
  } catch (e) {
    console.error("[Admin] Image upload exception:", e);
    return { error: "Upload failed. Please try again." };
  }
}
