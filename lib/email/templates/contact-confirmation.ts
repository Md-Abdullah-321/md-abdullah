/**
 * Confirmation email sent to the visitor after they contact Md.
 * Dark emerald, table-based layout with inline styles so it holds up in Gmail
 * and Outlook. The copy comes from `thank_you_page` (editable in admin).
 */

interface ConfirmationData {
  name: string;
  /** Plain-text body with `{name}` already replaced; blank lines split paragraphs. */
  body: string;
  siteUrl: string;
  /** The visitor's own message, quoted back so they have a copy. */
  message: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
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
        `<p style="margin:0 0 16px;font-size:16px;line-height:1.65;color:#d7e6dd;">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`,
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark light">
</head>
<body style="margin:0;padding:0;background:#06100c;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#06100c;">
    <tr><td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#0b1a14;border:1px solid #1b3a2b;border-radius:20px;">
        <tr><td style="padding:32px 32px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td style="width:40px;height:40px;border-radius:12px;background:#3ddc84;text-align:center;vertical-align:middle;font-size:18px;font-weight:800;color:#04210f;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">&#10003;</td>
            <td style="padding-left:12px;font-size:13px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#3ddc84;">Message received</td>
          </tr></table>
        </td></tr>
        <tr><td style="padding:16px 32px 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
          ${paragraphHtml}
        </td></tr>
        <tr><td style="padding:8px 32px 24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
          <div style="border:1px solid #1b3a2b;border-radius:14px;background:#10231a;padding:16px 18px;">
            <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:#7fa18f;">Your message</p>
            <p style="margin:0;font-size:14px;line-height:1.6;color:#b9cfc2;white-space:pre-wrap;">${escapeHtml(data.message)}</p>
          </div>
        </td></tr>
        <tr><td style="padding:0 32px 32px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
          <a href="${escapeHtml(data.siteUrl)}/work" style="display:inline-block;background:#3ddc84;color:#04210f;text-decoration:none;font-weight:700;font-size:15px;padding:13px 24px;border-radius:999px;">See my work</a>
        </td></tr>
      </table>
      <p style="margin:20px 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:12px;color:#5f7a6b;">Md Abdullah · <a href="${escapeHtml(data.siteUrl)}" style="color:#5f7a6b;">${escapeHtml(data.siteUrl.replace(/^https?:\/\//, ""))}</a></p>
    </td></tr>
  </table>
</body>
</html>`;

  return { html, text };
}
