export function readV6ContentPatch(
  formData: FormData,
): Record<string, unknown> | null {
  const raw = formData.get("patch");
  if (typeof raw !== "string" || !raw.trim()) return null;
  if (raw.length > 600_000) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}
