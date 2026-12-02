import Link from "next/link";
import { DEFAULT_BREADCRUMB_HOME_LABEL } from "@/lib/content/defaults";

interface PageCrumbProps {
  /** Editable "Home" label; falls back to the typed default when empty. */
  homeLabel?: string | null;
  currentLabel: string;
}

/** Home / Current breadcrumb shown in the dark page hero. */
export function PageCrumb({ homeLabel, currentLabel }: PageCrumbProps) {
  const label = homeLabel?.trim() || DEFAULT_BREADCRUMB_HOME_LABEL;

  return (
    <nav className="rd-crumb" aria-label="Breadcrumb">
      <Link href="/">{label}</Link>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{currentLabel}</span>
    </nav>
  );
}
