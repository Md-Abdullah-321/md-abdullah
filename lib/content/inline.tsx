import Link from "next/link";
import { Fragment, type ReactNode } from "react";

/**
 * Renders the small inline copy convention stored in the DB:
 *   *text*   → serif italic green emphasis (<em>)
 *   **text** → bold (<strong>)
 *   ★★★★★    → amber "stars" span (aria-hidden)
 *
 * Plain React nodes — never dangerouslySetInnerHTML.
 */
const TOKEN = /(\*\*([^*]+)\*\*|\*([^*]+)\*|(★+))/g;

export function renderInline(text: string | null | undefined): ReactNode {
  if (!text) return null;

  const nodes: ReactNode[] = [];
  const re = new RegExp(TOKEN.source, "g");
  let lastIndex = 0;
  let key = 0;
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] !== undefined) {
      nodes.push(<strong key={key++}>{match[2]}</strong>);
    } else if (match[3] !== undefined) {
      nodes.push(<em key={key++}>{match[3]}</em>);
    } else if (match[4] !== undefined) {
      nodes.push(
        <span key={key++} className="rd-stars" aria-hidden="true">
          {match[4]}
        </span>,
      );
    }

    lastIndex = re.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes.length ? <Fragment>{nodes}</Fragment> : null;
}

/**
 * Same conventions as `renderInline`, plus [label](href) links.
 * Links stay in the same tab and are underlined; internal paths use next/link.
 */
const LINK_TOKEN =
  /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|(★+))/g;

export function renderInlineWithLinks(
  text: string | null | undefined,
): ReactNode {
  if (!text) return null;

  const nodes: ReactNode[] = [];
  const re = new RegExp(LINK_TOKEN.source, "g");
  let lastIndex = 0;
  let key = 0;
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] !== undefined && match[3] !== undefined) {
      const label = match[2];
      const href = match[3];
      const className = "rd-inline-link";

      nodes.push(
        href.startsWith("/") ? (
          <Link className={className} href={href} key={key++}>
            {label}
          </Link>
        ) : (
          <a className={className} href={href} key={key++}>
            {label}
          </a>
        ),
      );
    } else if (match[4] !== undefined) {
      nodes.push(<strong key={key++}>{match[4]}</strong>);
    } else if (match[5] !== undefined) {
      nodes.push(<em key={key++}>{match[5]}</em>);
    } else if (match[6] !== undefined) {
      nodes.push(
        <span key={key++} className="rd-stars" aria-hidden="true">
          {match[6]}
        </span>,
      );
    }

    lastIndex = re.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes.length ? <Fragment>{nodes}</Fragment> : null;
}
