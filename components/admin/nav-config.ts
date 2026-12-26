import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Home,
  UserRound,
  AudioLines,
  FolderOpen,
  MessageSquareQuote,
  Share2,
  LayoutTemplate,
  BookOpen,
  FileText,
  FileQuestion,
  Search,
  Cookie,
  Settings,
  Mail,
} from "lucide-react";

export interface AdminNavItem {
  group: string;
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
}

export interface AdminNavGroup {
  group: string;
  items: AdminNavItem[];
}

/**
 * Single source of truth for admin navigation. The sidebar and the dashboard
 * quick links both read from here, so a new editor only has to be added once.
 */
export const adminNav: AdminNavItem[] = [
  {
    group: "Dashboard",
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    description: "Visitors, leads and quick links.",
  },

  {
    group: "Landing Page",
    label: "Hero & Nav",
    href: "/admin/home-hero",
    icon: Home,
    description:
      "Hero copy, nav links, mobile menu, tool strip, trust badges and intro video.",
  },
  {
    group: "Landing Page",
    label: "Manifesto & About",
    href: "/admin/about",
    icon: UserRound,
    description:
      "Manifesto headline, About portrait, copy and four editorial stats.",
  },
  {
    group: "Landing Page",
    label: "Voice AI & Capabilities",
    href: "/admin/voice-demo",
    icon: AudioLines,
    description:
      "Voice tracks, transcripts, capabilities and four-column editorial index.",
  },
  {
    group: "Landing Page",
    label: "Projects Vault",
    href: "/admin/projects",
    icon: FolderOpen,
    description:
      "Vault heading, marquee ribbon, flagship builds and walkthrough strip.",
  },
  {
    group: "Landing Page",
    label: "Testimonials & Belt",
    href: "/admin/testimonials",
    icon: MessageSquareQuote,
    description:
      "Client quotes, floating project images and the rotating text belt.",
  },
  {
    group: "Landing Page",
    label: "Social & Carousel",
    href: "/admin/social",
    icon: Share2,
    description:
      "Follow Me heading, social links, CTA buttons and seven-photo carousel.",
  },
  {
    group: "Landing Page",
    label: "Let's Talk & Footer",
    href: "/admin/site-shell",
    icon: LayoutTemplate,
    description:
      "Four-step Let's Talk brief, handoff state and footer content.",
  },

  {
    group: "Site & Pages",
    label: "Case Studies",
    href: "/admin/case-studies",
    icon: BookOpen,
    description: "The full case study pages, sections and blocks.",
  },
  {
    group: "Site & Pages",
    label: "Legal Pages",
    href: "/admin/legal-pages",
    icon: FileText,
    description: "Privacy Policy and Terms of Service.",
  },
  {
    group: "Site & Pages",
    label: "404 Page",
    href: "/admin/not-found-page",
    icon: FileQuestion,
    description: "The branded page for unknown URLs.",
  },
  {
    group: "Site & Pages",
    label: "SEO & Structured Data",
    href: "/admin/seo",
    icon: Search,
    description: "Search and social defaults, JSON-LD profile data.",
  },
  {
    group: "Site & Pages",
    label: "Cookie Banner",
    href: "/admin/cookie-consent",
    icon: Cookie,
    description: "Consent banner and Google Tag Manager.",
  },
  {
    group: "Site & Pages",
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
    description: "Profile, contact links and site metadata.",
  },

  {
    group: "Inbox",
    label: "Messages",
    href: "/admin/messages",
    icon: Mail,
    description: "Let's Talk and contact form submissions.",
  },
];

export const adminNavGroups: AdminNavGroup[] = adminNav.reduce<AdminNavGroup[]>(
  (groups, item) => {
    const existing = groups.find((group) => group.group === item.group);
    if (existing) {
      existing.items.push(item);
    } else {
      groups.push({ group: item.group, items: [item] });
    }
    return groups;
  },
  [],
);

/** The current page's nav item, used by the mobile top bar title. */
export function activeNavItem(pathname: string): AdminNavItem | undefined {
  return adminNav.find(
    (item) =>
      pathname === item.href ||
      (item.href !== "/admin" && pathname.startsWith(`${item.href}/`)),
  );
}
