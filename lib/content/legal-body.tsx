import Link from "next/link";
import { Fragment, type ReactNode } from "react";

/**
 * Parser for the plain-text legal body convention stored in `legal_pages.body`.
 *
 *   `## Heading`            → h2
 *   blank line              → new paragraph
 *   single newline in a p   → <br>
 *   line starting `- `      → bullet list item
 *   `**bold**`, `*italic*`  → emphasis
 *   `[label](href)`         → link (http(s) opens in a new tab)
 *
 * `parseLegalBody` is pure and free of JSX so it stays easy to unit-test;
 * `renderLegalBody` turns the blocks into React nodes. Malformed or
 * unterminated inline markup is rendered literally — there is no
 * dangerouslySetInnerHTML anywhere.
 */

export type LegalBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

const INLINE_TOKEN = /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*)/g;

/** Normalise line endings so `\r\n` and lone `\r` behave like `\n`. */
function normalize(text: string): string {
  return text.replace(/\r\n?/g, "\n");
}

export function parseLegalBody(text: string | null | undefined): LegalBlock[] {
  if (!text) return [];

  const lines = normalize(text).split("\n");
  const blocks: LegalBlock[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    const joined = paragraph.join("\n").trim();
    if (joined) blocks.push({ type: "paragraph", text: joined });
    paragraph = [];
  };

  const flushList = () => {
    if (list.length === 0) return;
    blocks.push({ type: "list", items: list });
    list = [];
  };

  const flushAll = () => {
    flushParagraph();
    flushList();
  };

  for (const rawLine of lines) {
    const line = rawLine.replace(/\s+$/, "");
    const trimmed = line.trimStart();

    if (trimmed === "") {
      flushAll();
      continue;
    }

    if (trimmed.startsWith("## ")) {
      flushAll();
      const heading = trimmed.slice(3).trim();
      if (heading) blocks.push({ type: "heading", text: heading });
      continue;
    }

    if (trimmed.startsWith("- ")) {
      flushParagraph();
      const item = trimmed.slice(2).trim();
      if (item) list.push(item);
      continue;
    }

    flushList();
    paragraph.push(trimmed);
  }

  flushAll();
  return blocks;
}

function pushText(
  nodes: ReactNode[],
  text: string,
  counter: { key: number },
): void {
  if (!text) return;

  const segments = text.split("\n");
  segments.forEach((segment, index) => {
    if (index > 0) nodes.push(<br key={`br-${counter.key++}`} />);
    if (segment) nodes.push(segment);
  });
}

function renderLink(label: string, href: string, key: number): ReactNode {
  const value = href.trim();
  const linkKey = `link-${key}`;

  if (/^https?:\/\//i.test(value)) {
    return (
      <a
        key={linkKey}
        href={value}
        target="_blank"
        rel="noopener noreferrer"
      >
        {label}
      </a>
    );
  }

  if (value.startsWith("/") || value.startsWith("#")) {
    return (
      <Link key={linkKey} href={value}>
        {label}
      </Link>
    );
  }

  return (
    <a key={linkKey} href={value}>
      {label}
    </a>
  );
}

function renderLegalInline(text: string): ReactNode {
  const nodes: ReactNode[] = [];
  const counter = { key: 0 };
  const re = new RegExp(INLINE_TOKEN.source, "g");
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      pushText(nodes, text.slice(lastIndex, match.index), counter);
    }

    const full = match[0];
    const label = match[2];
    const href = match[3];
    const bold = match[4];
    const italic = match[5];

    if (label !== undefined && href !== undefined) {
      if (href.trim() === "") {
        pushText(nodes, full, counter);
      } else {
        nodes.push(renderLink(label, href, counter.key++));
      }
    } else if (bold !== undefined) {
      nodes.push(<strong key={`bold-${counter.key++}`}>{bold}</strong>);
    } else if (italic !== undefined) {
      nodes.push(<em key={`italic-${counter.key++}`}>{italic}</em>);
    } else {
      pushText(nodes, full, counter);
    }

    lastIndex = re.lastIndex;
  }

  if (lastIndex < text.length) {
    pushText(nodes, text.slice(lastIndex), counter);
  }

  return nodes.length ? <Fragment>{nodes}</Fragment> : null;
}

export function renderLegalBody(
  text: string | null | undefined,
): ReactNode {
  const blocks = parseLegalBody(text);
  if (blocks.length === 0) return null;

  return (
    <Fragment>
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          return <h2 key={`h-${index}`}>{renderLegalInline(block.text)}</h2>;
        }

        if (block.type === "list") {
          return (
            <ul key={`ul-${index}`}>
              {block.items.map((item, itemIndex) => (
                <li key={`li-${index}-${itemIndex}`}>
                  {renderLegalInline(item)}
                </li>
              ))}
            </ul>
          );
        }

        return <p key={`p-${index}`}>{renderLegalInline(block.text)}</p>;
      })}
    </Fragment>
  );
}
