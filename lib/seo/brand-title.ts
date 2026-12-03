/** Add a "| Site Name" suffix unless the title already has one. */
export function brandedTitle(title: string, siteName: string): string {
  const text = title.trim();
  const name = siteName.trim() || "Md Abdullah";
  if (!text) return name;
  if (text === name || text.endsWith(` | ${name}`)) return text;
  return `${text} | ${name}`;
}
