/**
 * Shared HTML email chrome.
 *
 * Light grey canvas (#f3f5f4) around a dark emerald card. Table-based, fully
 * inlined, with color-scheme meta tags and Gmail / Outlook dark-mode
 * re-assertions so clients do not invert the card or wash out the canvas.
 */

export const EMAIL_CANVAS = "#f3f5f4";
export const EMAIL_HEADER = "#06100c";
export const EMAIL_FOOTER = "#3d5248";
export const EMAIL_CARD = "#0b1a14";
export const EMAIL_CARD_LINE = "#1b3a2b";
export const EMAIL_SURF = "#10231a";
export const EMAIL_INK = "#d7e6dd";
export const EMAIL_MUTED = "#b9cfc2";
export const EMAIL_LABEL = "#7fa18f";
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
function bg(color: string): string {
  return `background-color:${color};background-image:linear-gradient(${color},${color})`;
}

const DARK_MODE_CSS = `
:root { color-scheme: light dark; supported-color-schemes: light dark; }
@media (prefers-color-scheme: dark) {
  .rd-email-body, .rd-email-canvas { background-color: ${EMAIL_CANVAS} !important; background-image: linear-gradient(${EMAIL_CANVAS},${EMAIL_CANVAS}) !important; }
  .rd-email-header, .rd-email-header a { color: ${EMAIL_HEADER} !important; }
  .rd-email-footer, .rd-email-footer a { color: ${EMAIL_FOOTER} !important; }
  .rd-email-card { background-color: ${EMAIL_CARD} !important; background-image: linear-gradient(${EMAIL_CARD},${EMAIL_CARD}) !important; border-color: ${EMAIL_CARD_LINE} !important; }
  .rd-email-surf { background-color: ${EMAIL_SURF} !important; background-image: linear-gradient(${EMAIL_SURF},${EMAIL_SURF}) !important; border-color: ${EMAIL_CARD_LINE} !important; }
  .rd-email-ink { color: ${EMAIL_INK} !important; }
  .rd-email-muted { color: ${EMAIL_MUTED} !important; }
  .rd-email-label { color: ${EMAIL_LABEL} !important; }
  .rd-email-green { color: ${EMAIL_GREEN} !important; }
  .rd-email-badge { background-color: ${EMAIL_GREEN} !important; background-image: linear-gradient(${EMAIL_GREEN},${EMAIL_GREEN}) !important; color: ${EMAIL_ON_GREEN} !important; }
  .rd-email-btn { background-color: ${EMAIL_GREEN} !important; background-image: linear-gradient(${EMAIL_GREEN},${EMAIL_GREEN}) !important; color: ${EMAIL_ON_GREEN} !important; }
}
/* Outlook.com / new Outlook dark mode (data-ogsc / data-ogsb). */
[data-ogsc] .rd-email-body, [data-ogsb] .rd-email-body,
[data-ogsc] .rd-email-canvas, [data-ogsb] .rd-email-canvas {
  background-color: ${EMAIL_CANVAS} !important; background-image: linear-gradient(${EMAIL_CANVAS},${EMAIL_CANVAS}) !important;
}
[data-ogsc] .rd-email-header, [data-ogsb] .rd-email-header,
[data-ogsc] .rd-email-header a, [data-ogsb] .rd-email-header a { color: ${EMAIL_HEADER} !important; }
[data-ogsc] .rd-email-footer, [data-ogsb] .rd-email-footer,
[data-ogsc] .rd-email-footer a, [data-ogsb] .rd-email-footer a { color: ${EMAIL_FOOTER} !important; }
[data-ogsc] .rd-email-card, [data-ogsb] .rd-email-card {
  background-color: ${EMAIL_CARD} !important; background-image: linear-gradient(${EMAIL_CARD},${EMAIL_CARD}) !important; border-color: ${EMAIL_CARD_LINE} !important;
}
[data-ogsc] .rd-email-surf, [data-ogsb] .rd-email-surf {
  background-color: ${EMAIL_SURF} !important; background-image: linear-gradient(${EMAIL_SURF},${EMAIL_SURF}) !important; border-color: ${EMAIL_CARD_LINE} !important;
}
[data-ogsc] .rd-email-ink, [data-ogsb] .rd-email-ink { color: ${EMAIL_INK} !important; }
[data-ogsc] .rd-email-muted, [data-ogsb] .rd-email-muted { color: ${EMAIL_MUTED} !important; }
[data-ogsc] .rd-email-label, [data-ogsb] .rd-email-label { color: ${EMAIL_LABEL} !important; }
[data-ogsc] .rd-email-green, [data-ogsb] .rd-email-green { color: ${EMAIL_GREEN} !important; }
[data-ogsc] .rd-email-badge, [data-ogsb] .rd-email-badge {
  background-color: ${EMAIL_GREEN} !important; background-image: linear-gradient(${EMAIL_GREEN},${EMAIL_GREEN}) !important; color: ${EMAIL_ON_GREEN} !important;
}
[data-ogsc] .rd-email-btn, [data-ogsb] .rd-email-btn {
  background-color: ${EMAIL_GREEN} !important; background-image: linear-gradient(${EMAIL_GREEN},${EMAIL_GREEN}) !important; color: ${EMAIL_ON_GREEN} !important;
}
`.replace(/\n\s+/g, "\n");

export interface EmailDocumentOptions {
  /** Used in the HTML <title> only. */
  title: string;
  /** Small line above the card, on the light canvas. */
  header?: string;
  /** The inner rows of the dark emerald card (already escaped). */
  card: string;
  /** Line below the card, on the light canvas. May contain a single <a>. */
  footer?: string;
}

/** Full HTML document: light canvas, dark emerald card, dark-mode-safe. */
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
<body class="rd-email-body" style="margin:0;padding:0;${bg(EMAIL_CANVAS)};color:${EMAIL_HEADER};">
  <div style="display:none;overflow:hidden;line-height:1px;max-height:0;max-width:0;opacity:0;">${escapeHtml(options.title)}</div>
  <table role="presentation" class="rd-email-canvas" width="100%" cellpadding="0" cellspacing="0" bgcolor="${EMAIL_CANVAS}" style="${bg(EMAIL_CANVAS)};border-collapse:collapse;mso-table-lspace:0;mso-table-rspace:0;">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <!--[if mso]><table role="presentation" width="560" cellpadding="0" cellspacing="0" align="center"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;border-collapse:collapse;mso-table-lspace:0;mso-table-rspace:0;">
          <tr><td align="left">${header}
            <table role="presentation" class="rd-email-card" width="100%" cellpadding="0" cellspacing="0" bgcolor="${EMAIL_CARD}" style="${bg(EMAIL_CARD)};border:1px solid ${EMAIL_CARD_LINE};border-radius:20px;overflow:hidden;border-collapse:separate;mso-table-lspace:0;mso-table-rspace:0;">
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
  return `<tr><td style="padding:0 32px;font-family:${FONT};${extraStyle}">${inner}</td></tr>`;
}

export function emailButton(href: string, label: string): string {
  return `<a class="rd-email-btn" href="${escapeHtml(href)}" style="display:inline-block;${bg(EMAIL_GREEN)};color:${EMAIL_ON_GREEN};text-decoration:none;font-weight:700;font-size:15px;line-height:1;padding:14px 24px;border-radius:999px;font-family:${FONT};">${escapeHtml(label)}</a>`;
}

export const emailFont = FONT;
