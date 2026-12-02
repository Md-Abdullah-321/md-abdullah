import Link from "next/link";
import { DEFAULT_BREADCRUMB_HOME_LABEL } from "@/lib/content/defaults";

interface PageCrumbProps {
  /** Editable "Home" label; falls back to the typed default when empty. */
  homeLabel?: string | null;
  /** Optional middle level, e.g. Work. Omitted for two-level crumbs. */
  middleLabel?: string | null;
  middleHref?: string | null;
  currentLabel: string;
}

/** Home / [Middle] / Current breadcrumb shown in the dark page hero. */
export function PageCrumb({
  homeLabel,
  middleLabel,
  middleHref,
  currentLabel,
}: PageCrumbProps) {
  const label = homeLabel?.trim() || DEFAULT_BREADCRUMB_HOME_LABEL;
  const showMiddle = Boolean(middleLabel && middleHref);

  return (
    <nav className="rd-crumb" aria-label="Breadcrumb">
      <Link href="/">{label}</Link>
      <span aria-hidden="true">/</span>
      {showMiddle && (
        <>
          <Link href={middleHref as string}>{middleLabel}</Link>
          <span aria-hidden="true">/</span>
        </>
      )}
      <span aria-current="page">{currentLabel}</span>
    </nav>
  );
}
