/**
 * Shared HTML email chrome.
 *
 * Light mode: grey canvas (#f3f5f4) around a dark emerald card, with dark
 * header and footer text. Dark mode (Apple Mail honours prefers-color-scheme
 * and does not invert when color-scheme is declared): the canvas switches to
 * #06100c and the header/footer switch to light, so they stay readable. Every
 * text colour is set inline — nothing relies on inheritance. Gmail / Outlook
 * dark-mode re-assertions keep the same pairings.
 */

export const EMAIL_CANVAS = "#f3f5f4";
export const EMAIL_CANVAS_DARK = "#06100c";
export const EMAIL_HEADER = "#06100c";
export const EMAIL_HEADER_DARK = "#e8f0ec";
export const EMAIL_FOOTER = "#3d5248";
export const EMAIL_FOOTER_DARK = "#9fb5aa";
export const EMAIL_CARD = "#0b1a14";
export const EMAIL_CARD_LINE = "#1b3a2b";
export const EMAIL_SURF = "#10231a";
export const EMAIL_INK = "#e8f0ec";
export const EMAIL_MUTED = "#9fb5aa";
export const EMAIL_LABEL = "#9fb5aa";
export const EMAIL_GREEN = "#3ddc84";
export const EMAIL_ON_GREEN = "#04210f";

const FONT =
  "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Inline background that Gmail's dark-mode invert often leaves alone
 * (background-image) while still setting a solid fallback colour.
 */
export function bg(color: string): string {
  return `background-color:${color};background-image:linear-gradient(${color},${color})`;
}

function paint(color: string): string {
  return `background-color:${color} !important;background-image:linear-gradient(${color},${color}) !important`;
}

const DARK_MODE_CSS = `
:root { color-scheme: light dark; supported-color-schemes: light dark; }
html, body { background-color: ${EMAIL_CANVAS}; }
@media (prefers-color-scheme: dark) {
  html, .rd-email-body, .rd-email-canvas { ${paint(EMAIL_CANVAS_DARK)}; color: ${EMAIL_HEADER_DARK} !important; }
  .rd-email-header, .rd-email-header a { color: ${EMAIL_HEADER_DARK} !important; }
  .rd-email-footer, .rd-email-footer a { color: ${EMAIL_FOOTER_DARK} !important; }
  .rd-email-card { ${paint(EMAIL_CARD)}; border-color: ${EMAIL_CARD_LINE} !important; }
  .rd-email-surf { ${paint(EMAIL_SURF)}; border-color: ${EMAIL_CARD_LINE} !important; }
  .rd-email-ink { color: ${EMAIL_INK} !important; }
  .rd-email-muted { color: ${EMAIL_MUTED} !important; }
  .rd-email-label { color: ${EMAIL_LABEL} !important; }
  .rd-email-green { color: ${EMAIL_GREEN} !important; }
  .rd-email-badge { ${paint(EMAIL_GREEN)}; color: ${EMAIL_ON_GREEN} !important; }
  .rd-email-btn { ${paint(EMAIL_GREEN)}; color: ${EMAIL_ON_GREEN} !important; }
}
/* Outlook.com / new Outlook dark mode (data-ogsc / data-ogsb). */
[data-ogsc] html, [data-ogsb] html,
[data-ogsc] .rd-email-body, [data-ogsb] .rd-email-body,
[data-ogsc] .rd-email-canvas, [data-ogsb] .rd-email-canvas {
  ${paint(EMAIL_CANVAS_DARK)}; color: ${EMAIL_HEADER_DARK} !important;
}
[data-ogsc] .rd-email-header, [data-ogsb] .rd-email-header,
[data-ogsc] .rd-email-header a, [data-ogsb] .rd-email-header a { color: ${EMAIL_HEADER_DARK} !important; }
[data-ogsc] .rd-email-footer, [data-ogsb] .rd-email-footer,
[data-ogsc] .rd-email-footer a, [data-ogsb] .rd-email-footer a { color: ${EMAIL_FOOTER_DARK} !important; }
[data-ogsc] .rd-email-card, [data-ogsb] .rd-email-card {
  ${paint(EMAIL_CARD)}; border-color: ${EMAIL_CARD_LINE} !important;
}
[data-ogsc] .rd-email-surf, [data-ogsb] .rd-email-surf {
  ${paint(EMAIL_SURF)}; border-color: ${EMAIL_CARD_LINE} !important;
}
[data-ogsc] .rd-email-ink, [data-ogsb] .rd-email-ink { color: ${EMAIL_INK} !important; }
[data-ogsc] .rd-email-muted, [data-ogsb] .rd-email-muted { color: ${EMAIL_MUTED} !important; }
[data-ogsc] .rd-email-label, [data-ogsb] .rd-email-label { color: ${EMAIL_LABEL} !important; }
[data-ogsc] .rd-email-green, [data-ogsb] .rd-email-green { color: ${EMAIL_GREEN} !important; }
[data-ogsc] .rd-email-badge, [data-ogsb] .rd-email-badge {
  ${paint(EMAIL_GREEN)}; color: ${EMAIL_ON_GREEN} !important;
}
[data-ogsc] .rd-email-btn, [data-ogsb] .rd-email-btn {
  ${paint(EMAIL_GREEN)}; color: ${EMAIL_ON_GREEN} !important;
}
`.replace(/\n\s+/g, "\n");

export interface EmailDocumentOptions {
  /** Used in the HTML <title> only. */
  title: string;
  /** Small line above the card, on the canvas. */
  header?: string;
  /** The inner rows of the dark emerald card (already escaped). */
  card: string;
  /** Line below the card, on the canvas. May contain a single <a>. */
  footer?: string;
}

/** A link that sits on the canvas (header/footer), not inside the card. */
export function canvasLink(href: string, label: string): string {
  return `<a href="${escapeHtml(href)}" style="color:${EMAIL_FOOTER};text-decoration:underline;">${escapeHtml(label)}</a>`;
}

/** Full HTML document: light canvas in light mode, dark canvas in dark mode. */
export function emailDocument(options: EmailDocumentOptions): string {
  const header = options.header
    ? `<p class="rd-email-header" style="margin:0 0 16px;font-family:${FONT};font-size:13px;font-weight:700;letter-spacing:0.04em;color:${EMAIL_HEADER};">${options.header}</p>`
    : "";
  const footer = options.footer
    ? `<p class="rd-email-footer" style="margin:20px 0 0;font-family:${FONT};font-size:12px;line-height:1.5;color:${EMAIL_FOOTER};">${options.footer}</p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <meta name="x-apple-disable-message-reformatting">
  <title>${escapeHtml(options.title)}</title>
  <!--[if mso]>
  <noscript><xml>
    <o:OfficeDocumentSettings>
      <o:PixelsPerInch>96</o:PixelsPerInch>
    </o:OfficeDocumentSettings>
  </xml></noscript>
  <![endif]-->
  <style type="text/css">${DARK_MODE_CSS}</style>
</head>
<body class="rd-email-body" bgcolor="${EMAIL_CANVAS}" style="margin:0;padding:0;${bg(EMAIL_CANVAS)};color:${EMAIL_HEADER};">
  <div style="display:none;overflow:hidden;line-height:1px;max-height:0;max-width:0;opacity:0;color:${EMAIL_CANVAS};">${escapeHtml(options.title)}</div>
  <table role="presentation" class="rd-email-canvas" width="100%" cellpadding="0" cellspacing="0" bgcolor="${EMAIL_CANVAS}" style="${bg(EMAIL_CANVAS)};border-collapse:collapse;mso-table-lspace:0;mso-table-rspace:0;">
    <tr>
      <td align="center" style="padding:32px 16px;color:${EMAIL_HEADER};">
        <!--[if mso]><table role="presentation" width="560" cellpadding="0" cellspacing="0" align="center"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;border-collapse:collapse;mso-table-lspace:0;mso-table-rspace:0;">
          <tr><td align="left" style="color:${EMAIL_HEADER};">${header}
            <table role="presentation" class="rd-email-card" width="100%" cellpadding="0" cellspacing="0" bgcolor="${EMAIL_CARD}" style="${bg(EMAIL_CARD)};border:1px solid ${EMAIL_CARD_LINE};border-radius:20px;overflow:hidden;border-collapse:separate;mso-table-lspace:0;mso-table-rspace:0;color:${EMAIL_INK};">
              ${options.card}
            </table>
          ${footer}</td></tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function cardCell(inner: string, extraStyle = ""): string {
  return `<tr><td style="padding:0 32px;font-family:${FONT};color:${EMAIL_INK};${extraStyle}">${inner}</td></tr>`;
}

export function emailButton(href: string, label: string): string {
  return `<a class="rd-email-btn" href="${escapeHtml(href)}" style="display:inline-block;${bg(EMAIL_GREEN)};color:${EMAIL_ON_GREEN};text-decoration:none;font-weight:700;font-size:15px;line-height:1;padding:14px 24px;border-radius:999px;font-family:${FONT};">${escapeHtml(label)}</a>`;
}

export const emailFont = FONT;
