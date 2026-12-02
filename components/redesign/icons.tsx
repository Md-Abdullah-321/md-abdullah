import type { ReactNode } from "react";
import type {
  HomeContactIcon,
  HomeServiceIcon,
} from "@/lib/supabase/site-content";

/**
 * Icons for the landing sections. Paths are copied from the approved mockup;
 * sizing, stroke width and colour come from the section CSS. Unknown keys
 * render nothing so a bad admin value never breaks the page.
 */
type IconName = HomeServiceIcon | HomeContactIcon;

const ICONS: Record<IconName, ReactNode> = {
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </>
  ),
  message: (
    <>
      <path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <path d="M8 9h8M8 13h5" />
    </>
  ),
  crm: (
    <>
      <path d="M4 6h16M4 12h10M4 18h6" />
      <circle cx="18" cy="16" r="3" />
    </>
  ),
  connect: (
    <>
      <circle cx="5" cy="12" r="2.5" />
      <circle cx="19" cy="6" r="2.5" />
      <circle cx="19" cy="18" r="2.5" />
      <path d="M7.5 12h4l4-5.2M11.5 12l4 5.2" />
    </>
  ),
  code: <path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 5l-4 14" />,
  document: (
    <>
      <path d="M5 4h14v16H5z" />
      <path d="M9 9h6M9 13h6" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  whatsapp: <path d="M21 12a9 9 0 0 1-13.4 7.8L3 21l1.3-4.4A9 9 0 1 1 21 12z" />,
  layers: (
    <>
      <path d="M12 3 3 8l9 5 9-5z" />
      <path d="m3 13 9 5 9-5" />
    </>
  ),
  list: <path d="M4 7h16M4 12h16M4 17h10" />,
  linkedin: <path d="M5 9v10M5 5v.01M10 19v-6a3 3 0 0 1 6 0v6" />,
};

export function SectionIcon({ name }: { name: string }) {
  const node = ICONS[name as IconName];
  if (!node) return null;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {node}
    </svg>
  );
}
