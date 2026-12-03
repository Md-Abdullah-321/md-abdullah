/**
 * Confirmation email sent to the visitor after they contact Md.
 *
 * Light grey canvas around a dark emerald card. Table-based, with color-scheme
 * meta tags and Gmail / Outlook dark-mode re-assertions. The copy comes from
 * `thank_you_page` (editable in admin).
 */

import {
  EMAIL_CARD_LINE,
  EMAIL_GREEN,
  EMAIL_INK,
  EMAIL_LABEL,
  EMAIL_MUTED,
  EMAIL_ON_GREEN,
  EMAIL_SURF,
  cardCell,
  emailButton,
  emailDocument,
  emailFont,
  escapeHtml,
} from "../shell";

function surfBg(): string {
  return `background-color:${EMAIL_SURF};background-image:linear-gradient(${EMAIL_SURF},${EMAIL_SURF})`;
}

interface ConfirmationData {
  name: string;
  /** Plain-text body with `{name}` already replaced; blank lines split paragraphs. */
  body: string;
  siteUrl: string;
  /** The visitor's own message, quoted back so they have a copy. */
  message: string;
}

export function renderContactConfirmationEmail(data: ConfirmationData): {
  html: string;
  text: string;
} {
  const paragraphs = data.body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const text = [
    data.body.trim(),
    "",
    "Your message:",
    data.message,
    "",
    data.siteUrl,
  ].join("\n");

  const paragraphHtml = paragraphs
    .map(
      (p) =>
        `<p class="rd-email-ink" style="margin:0 0 16px;font-size:16px;line-height:1.65;color:${EMAIL_INK};">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`,
    )
    .join("");

  const siteHost = data.siteUrl.replace(/^https?:\/\//, "");
  const card = [
    cardCell(
      `<table role="presentation" cellpadding="0" cellspacing="0"><tr>
        <td class="rd-email-badge" width="40" height="40" bgcolor="${EMAIL_GREEN}" style="width:40px;height:40px;border-radius:12px;background-color:${EMAIL_GREEN};background-image:linear-gradient(${EMAIL_GREEN},${EMAIL_GREEN});text-align:center;vertical-align:middle;font-size:18px;font-weight:800;color:${EMAIL_ON_GREEN};font-family:${emailFont};">&#10003;</td>
        <td class="rd-email-green" style="padding-left:12px;font-size:13px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${EMAIL_GREEN};font-family:${emailFont};">Message received</td>
      </tr></table>`,
      "padding-top:32px;padding-bottom:8px;",
    ),
    cardCell(paragraphHtml, "padding-top:16px;padding-bottom:8px;"),
    cardCell(
      `<div class="rd-email-surf" style="border:1px solid ${EMAIL_CARD_LINE};border-radius:14px;${surfBg()};padding:16px 18px;">
        <p class="rd-email-label" style="margin:0 0 8px;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:${EMAIL_LABEL};">Your message</p>
        <p class="rd-email-muted" style="margin:0;font-size:14px;line-height:1.6;color:${EMAIL_MUTED};white-space:pre-wrap;">${escapeHtml(data.message)}</p>
      </div>`,
      "padding-top:8px;padding-bottom:24px;",
    ),
    cardCell(
      emailButton(`${data.siteUrl}/work`, "See my work"),
      "padding-bottom:32px;",
    ),
  ].join("");

  const html = emailDocument({
    title: "I got your message",
    header: "Md Abdullah",
    card,
    footer: `Md Abdullah · <a href="${escapeHtml(data.siteUrl)}" style="color:#3d5248;text-decoration:underline;">${escapeHtml(siteHost)}</a>`,
  });

  return { html, text };
}
