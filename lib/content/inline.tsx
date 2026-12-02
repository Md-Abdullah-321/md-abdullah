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
