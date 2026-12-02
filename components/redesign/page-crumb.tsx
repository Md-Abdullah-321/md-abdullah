import Link from "next/link";
import {
  DEFAULT_BREADCRUMB_ARIA_LABEL,
  DEFAULT_BREADCRUMB_HOME_LABEL,
} from "@/lib/content/defaults";

interface PageCrumbProps {
  /** Editable "Home" label; falls back to the typed default when empty. */
  homeLabel?: string | null;
  currentLabel: string;
  /** Editable nav aria-label; falls back to the typed default when empty. */
  ariaLabel?: string | null;
}

/** Home / Current breadcrumb shown in the dark page hero. */
export function PageCrumb({
  homeLabel,
  currentLabel,
  ariaLabel,
}: PageCrumbProps) {
  const label = homeLabel?.trim() || DEFAULT_BREADCRUMB_HOME_LABEL;
  const navLabel = ariaLabel?.trim() || DEFAULT_BREADCRUMB_ARIA_LABEL;

  return (
    <nav className="rd-crumb" aria-label={navLabel}>
      <Link href="/">{label}</Link>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{currentLabel}</span>
    </nav>
  );
}
