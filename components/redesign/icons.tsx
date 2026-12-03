import type { ReactNode } from "react";

/**
 * Icons for the landing sections. Paths are copied from the approved mockup;
 * sizing, stroke width and colour come from the section CSS. Unknown keys
 * render nothing so a bad admin value never breaks the page.
 */
const ICONS: Record<string, ReactNode> = {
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
  phone: (
    <>
      <path d="M6.5 3.5h3l1 3.5-2 1.5a12 12 0 0 0 6 6l1.5-2 3.5 1v3c0 .8-.7 1.6-1.6 1.5C10.2 17.4 6.6 13.8 5 7.1 4.9 6.2 5.7 5.5 6.5 5.5z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 2" />
    </>
  ),
  alert: (
    <>
      <path d="M12 4 3 19h18z" />
      <path d="M12 9v5M12 16v.5" />
    </>
  ),
  wrench: (
    <>
      <path d="M14.5 6.5a4 4 0 0 0-5.6 5.6L4 17v3h3l4.9-4.9a4 4 0 0 0 5.6-5.6L15 12l-3-3z" />
    </>
  ),
  workflow: (
    <>
      <rect x="3" y="4" width="6" height="5" rx="1.5" />
      <rect x="15" y="4" width="6" height="5" rx="1.5" />
      <rect x="9" y="15" width="6" height="5" rx="1.5" />
      <path d="M6 9v2.5h12V9M12 11.5V15" />
    </>
  ),
  notes: (
    <>
      <path d="M7 4h8l4 4v12H7z" />
      <path d="M15 4v4h4M9 12h6M9 16h4" />
    </>
  ),
  plug: (
    <>
      <path d="M9 7V3M15 7V3M8 7h8v5a4 4 0 0 1-4 4v5" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="m8.5 12.5 2.5 2.5 4.5-5" />
    </>
  ),
  repeat: (
    <>
      <path d="M17 3v4h-4M7 21v-4h4" />
      <path d="M17 7A7 7 0 0 0 6.5 10M7 17A7 7 0 0 0 17.5 14" />
    </>
  ),
  payments: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M3 10h18M7 15h4" />
    </>
  ),
  migrate: (
    <>
      <rect x="2.5" y="6" width="7" height="12" rx="1.5" />
      <rect x="14.5" y="6" width="7" height="12" rx="1.5" />
      <path d="M11 12h2.5M13.5 12l-1.5-1.5M13.5 12 12 13.5" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M17 13.5c2.5.3 4.5 1.8 4.5 5.5" />
    </>
  ),
  headset: (
    <>
      <path d="M4 13V11a8 8 0 0 1 16 0v2" />
      <path d="M4 13a2 2 0 0 0 2 2h1v-5H6a2 2 0 0 0-2 2zM20 13a2 2 0 0 1-2 2h-1v-5h1a2 2 0 0 1 2 2z" />
      <path d="M17 17v1a3 3 0 0 1-3 3h-1" />
    </>
  ),
  spark: (
    <>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
    </>
  ),
};

export const SERVICE_ICON_OPTIONS = [
  "mic",
  "phone",
  "headset",
  "crm",
  "calendar",
  "mail",
  "message",
  "connect",
  "workflow",
  "plug",
  "code",
  "document",
  "notes",
  "layers",
  "users",
  "clock",
  "alert",
  "wrench",
  "check",
  "repeat",
  "payments",
  "migrate",
  "spark",
  "list",
] as const;

export type ServiceIconName = (typeof SERVICE_ICON_OPTIONS)[number];

export const HERO_VISUAL_OPTIONS = [
  { value: "pipeline", label: "Pipeline board" },
  { value: "flow", label: "Automation flow" },
  { value: "voice", label: "Voice call" },
  { value: "calendar", label: "Calendar" },
  { value: "crm", label: "CRM list" },
] as const;


export function SectionIcon({ name }: { name: string }) {
  const node = ICONS[name];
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
