/**
 * Pure service-page item helpers. Safe to import from Client Components
 * (no Next or Supabase clients).
 */

export interface ServiceItem {
  icon: string;
  title: string;
  description: string;
}

export const HERO_VISUAL_DEFAULT = "crm";

const FALLBACK_ICONS = [
  "check",
  "crm",
  "calendar",
  "connect",
  "document",
  "notes",
  "layers",
  "phone",
];

export function itemsFromLines(
  items: ServiceItem[],
  lines: string[],
): ServiceItem[] {
  if (items.length > 0) return items;
  return lines.map((title, index) => ({
    icon: FALLBACK_ICONS[index % FALLBACK_ICONS.length],
    title,
    description: "",
  }));
}
