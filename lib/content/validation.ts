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
