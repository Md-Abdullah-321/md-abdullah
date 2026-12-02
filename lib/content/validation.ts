/**
 * Shared validators for editable link / image fields.
 */

/** Absolute or in-site link: '/', '#', 'mailto:', 'tel:', 'http://', 'https://'. */
export function isValidHref(value: string): boolean {
  const v = value.trim();
  if (!v) return false;
  return (
    v.startsWith("/") ||
    v.startsWith("#") ||
    v.startsWith("mailto:") ||
    v.startsWith("tel:") ||
    v.startsWith("http://") ||
    v.startsWith("https://")
  );
}

/** Image reference: an '/images/...' path or an https URL. */
export function isValidImageRef(value: string): boolean {
  const v = value.trim();
  if (!v) return false;
  return v.startsWith("/images/") || v.startsWith("https://");
}

/** Optional href — empty is allowed, otherwise must be a valid link. */
export function isValidOptionalHref(value: string | null | undefined): boolean {
  const v = (value ?? "").trim();
  return v === "" || isValidHref(v);
}

/** Optional image — empty is allowed, otherwise must be a valid image ref. */
export function isValidOptionalImage(value: string | null | undefined): boolean {
  const v = (value ?? "").trim();
  return v === "" || isValidImageRef(v);
}

/**
 * YouTube watch, short or embed URL. Mirrors the public renderer's
 * `toEmbedUrl` parsing so any URL the page can play is accepted here.
 */
export function isYouTubeUrl(value: string): boolean {
  const v = value.trim();
  if (!v) return false;
  try {
    const url = new URL(v);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      return url.pathname.split("/").filter(Boolean).length > 0;
    }
    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      const parts = url.pathname.split("/").filter(Boolean);
      return (
        Boolean(url.searchParams.get("v")) ||
        parts[0] === "embed" ||
        parts[0] === "shorts"
      );
    }
    return false;
  } catch {
    return false;
  }
}

/** Optional YouTube URL — empty is allowed, otherwise must be a YouTube link. */
export function isValidOptionalYouTube(
  value: string | null | undefined,
): boolean {
  const v = (value ?? "").trim();
  return v === "" || isYouTubeUrl(v);
}

/** Six-digit hex colour, e.g. "#06100c". */
export function isHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value.trim());
}
