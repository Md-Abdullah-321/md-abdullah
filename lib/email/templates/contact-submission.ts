/**
 * Notification email sent to Md when someone submits the contact form.
 *
 * Same chrome as the visitor confirmation: a light grey canvas around a dark
 * emerald card, with color-scheme meta tags and Gmail / Outlook dark-mode
 * re-assertions so clients do not invert the card.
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

interface ContactEmailData {
  name: string;
  email: string;
  company: string | null;
  message: string;
  systems: string | null;
  submittedAt: Date;
  adminUrl?: string;
}

function surfBg(): string {
  return `background-color:${EMAIL_SURF};background-image:linear-gradient(${EMAIL_SURF},${EMAIL_SURF})`;
}

function fieldRow(label: string, valueHtml: string): string {
  return `<tr>
    <td class="rd-email-label" style="padding:8px 0;color:${EMAIL_LABEL};width:100px;vertical-align:top;font-size:14px;font-family:${emailFont};">${escapeHtml(label)}</td>
    <td class="rd-email-ink" style="padding:8px 0;color:${EMAIL_INK};font-weight:500;font-size:15px;vertical-align:top;font-family:${emailFont};">${valueHtml}</td>
  </tr>`;
}

export function renderContactSubmissionEmail(data: ContactEmailData): {
  html: string;
  text: string;
} {
  const dateStr = data.submittedAt.toLocaleString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
    timeZoneName: "short",
  });

  const text = [
    "New Portfolio Inquiry",
    "=====================",
    "",
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    ...(data.company ? [`Company: ${data.company}`] : []),
    ...(data.systems ? [`\nSystems/Tools: ${data.systems}`] : []),
    "",
    "Message:",
    data.message,
    "",
    `Submitted: ${dateStr}`,
    ...(data.adminUrl ? ["", `View in Admin: ${data.adminUrl}`] : []),
  ].join("\n");

  const rows = [
    fieldRow("Name", escapeHtml(data.name)),
    fieldRow(
      "Email",
      `<a class="rd-email-green" href="mailto:${escapeHtml(data.email)}" style="color:${EMAIL_GREEN};text-decoration:underline;">${escapeHtml(data.email)}</a>`,
    ),
    data.company ? fieldRow("Company", escapeHtml(data.company)) : "",
    data.systems
      ? fieldRow(
          "Systems",
          `<span class="rd-email-muted" style="color:${EMAIL_MUTED};font-size:14px;font-weight:400;">${escapeHtml(data.systems)}</span>`,
        )
      : "",
  ]
    .filter(Boolean)
    .join("");

  const button = data.adminUrl
    ? cardCell(emailButton(data.adminUrl, "View in Admin"), "padding-bottom:32px;")
    : cardCell("", "padding-bottom:16px;");

  const card = [
    cardCell(
      `<table role="presentation" cellpadding="0" cellspacing="0"><tr>
        <td class="rd-email-badge" width="40" height="40" bgcolor="${EMAIL_GREEN}" style="width:40px;height:40px;border-radius:12px;background-color:${EMAIL_GREEN};background-image:linear-gradient(${EMAIL_GREEN},${EMAIL_GREEN});text-align:center;vertical-align:middle;font-size:18px;font-weight:800;color:${EMAIL_ON_GREEN};font-family:${emailFont};">MA</td>
        <td class="rd-email-green" style="padding-left:12px;font-size:13px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${EMAIL_GREEN};font-family:${emailFont};">New inquiry</td>
      </tr></table>`,
      "padding-top:32px;padding-bottom:8px;",
    ),
    cardCell(
      `<h1 class="rd-email-ink" style="margin:0;font-size:22px;line-height:1.25;font-weight:700;letter-spacing:-0.02em;color:${EMAIL_INK};font-family:${emailFont};">New portfolio inquiry</h1>`,
      "padding-top:12px;padding-bottom:8px;",
    ),
    cardCell(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${rows}</table>`,
      "padding-top:8px;padding-bottom:16px;",
    ),
    cardCell(
      `<div class="rd-email-surf" style="border:1px solid ${EMAIL_CARD_LINE};border-radius:14px;${surfBg()};padding:16px 18px;">
        <p class="rd-email-label" style="margin:0 0 8px;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:${EMAIL_LABEL};">Message</p>
        <p class="rd-email-ink" style="margin:0;font-size:15px;line-height:1.65;color:${EMAIL_INK};white-space:pre-wrap;">${escapeHtml(data.message)}</p>
      </div>`,
      "padding-bottom:16px;",
    ),
    cardCell(
      `<p class="rd-email-label" style="margin:0;font-size:13px;color:${EMAIL_LABEL};">Submitted ${escapeHtml(dateStr)}</p>`,
      "padding-bottom:24px;",
    ),
    button,
  ].join("");

  const html = emailDocument({
    title: `New inquiry from ${data.name}`,
    header: "Md Abdullah",
    card,
    footer:
      "Sent from the contact form on <a href=\"https://mdabdullah.info\" style=\"color:#3d5248;text-decoration:underline;\">mdabdullah.info</a>",
  });

  return { html, text };
}
