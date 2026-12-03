import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Home,
  LayoutList,
  Briefcase,
  BookOpen,
  UserRound,
  FileText,
  FileQuestion,
  PartyPopper,
  LayoutTemplate,
  Cookie,
  Settings,
  FolderOpen,
  Video,
  MessageSquareQuote,
  Shield,
  Mail,
  Search,
  Rows3,
  CalendarClock,
  BadgeCheck,
  AudioLines,
  Layers,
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
    group: "Pages",
    label: "Home hero",
    href: "/admin/home-hero",
    icon: Home,
    description: "Hero copy, calls to action, video and trust quote.",
  },
  {
    group: "Pages",
    label: "Page layout",
    href: "/admin/home-layout",
    icon: Rows3,
    description: "Order and visibility of the home page sections.",
  },
  {
    group: "Pages",
    label: "Proof bar",
    href: "/admin/proof-bar",
    icon: BadgeCheck,
    description: "Upwork badge, rating, project count and short quotes under the hero.",
  },
  {
    group: "Pages",
    label: "Voice demo",
    href: "/admin/voice-demo",
    icon: AudioLines,
    description: "ElevenLabs agent demo or audio sample (off until you turn it on).",
  },
  {
    group: "Pages",
    label: "Service pages",
    href: "/admin/service-pages",
    icon: Layers,
    description: "The /services/... pages: copy, starting price, deliverables, process and FAQ.",
  },
  {
    group: "Pages",
    label: "Services index",
    href: "/admin/services-index",
    icon: LayoutTemplate,
    description: "The /services overview: hero copy, call to action and SEO.",
  },
  {
    group: "Pages",
    label: "Landing sections",
    href: "/admin/home-sections",
    icon: LayoutList,
    description: "Every block below the hero.",
  },
  {
    group: "Pages",
    label: "Work page",
    href: "/admin/work-page",
    icon: Briefcase,
    description: "The /work index: hero copy, stats and CTAs.",
  },
  {
    group: "Pages",
    label: "Case studies",
    href: "/admin/case-studies",
    icon: BookOpen,
    description: "The full study page behind each project.",
  },
  {
    group: "Pages",
    label: "About page",
    href: "/admin/about",
    icon: UserRound,
    description: "Hero, timeline, video and background.",
  },
  {
    group: "Pages",
    label: "Legal pages",
    href: "/admin/legal-pages",
    icon: FileText,
    description: "Privacy Policy and Terms of Service.",
  },
  {
    group: "Pages",
    label: "Thank-you page",
    href: "/admin/thank-you",
    icon: PartyPopper,
    description: "The page after the contact form, and the contact emails.",
  },
  {
    group: "Pages",
    label: "404 page",
    href: "/admin/not-found-page",
    icon: FileQuestion,
    description: "The branded page for unknown URLs.",
  },

  {
    group: "Site",
    label: "Booking & availability",
    href: "/admin/booking",
    icon: CalendarClock,
    description: "Booking link or embed, and the hours shown in each visitor's time zone.",
  },
  {
    group: "Site",
    label: "Header & Footer",
    href: "/admin/site-shell",
    icon: LayoutTemplate,
    description: "Shell copy and navigation link groups.",
  },
  {
    group: "Site",
    label: "SEO & structured data",
    href: "/admin/seo",
    icon: Search,
    description: "Search and social defaults, JSON-LD profile data.",
  },
  {
    group: "Site",
    label: "Cookie banner",
    href: "/admin/cookie-consent",
    icon: Cookie,
    description: "Consent banner and Google Tag Manager.",
  },
  {
    group: "Site",
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
    description: "Profile, contact links and site metadata.",
  },

  {
    group: "Content",
    label: "Projects",
    href: "/admin/projects",
    icon: FolderOpen,
    description: "Case studies and portfolio projects.",
  },
  {
    group: "Content",
    label: "Services",
    href: "/admin/services",
    icon: Briefcase,
    description: "Service offerings on the portfolio.",
  },
  {
    group: "Content",
    label: "Videos",
    href: "/admin/videos",
    icon: Video,
    description: "YouTube and Loom walkthroughs.",
  },
  {
    group: "Content",
    label: "Testimonials",
    href: "/admin/testimonials",
    icon: MessageSquareQuote,
    description: "Client quotes shown on the site.",
  },
  {
    group: "Content",
    label: "Proof",
    href: "/admin/proof",
    icon: Shield,
    description: "Credibility evidence and results.",
  },

  {
    group: "Inbox",
    label: "Messages",
    href: "/admin/messages",
    icon: Mail,
    description: "Contact form submissions.",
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
