/**
 * Email notification triggers.
 *
 * Each function is one notification type. They never throw: the outcome comes
 * back as a SendResult so the contact action can store it on the lead.
 */

import { SITE_URL } from "@/lib/constants";
import { sendEmail, type SendResult } from "./client";
import { renderContactSubmissionEmail } from "./templates/contact-submission";
import { renderContactConfirmationEmail } from "./templates/contact-confirmation";

interface ContactNotificationData {
  id?: string;
  name: string;
  email: string;
  company: string | null;
  message: string;
  systems: string | null;
  submittedAt: Date;
}

/** Email Md when a new contact form submission is received. */
export async function notifyContactSubmission(
  data: ContactNotificationData,
  recipientEmail: string,
): Promise<SendResult> {
  const adminUrl = data.id ? `${SITE_URL}/admin/messages/${data.id}` : undefined;

  const { html, text } = renderContactSubmissionEmail({ ...data, adminUrl });

  return sendEmail({
    to: recipientEmail,
    subject: `New inquiry from ${data.name}${data.company ? ` (${data.company})` : ""}`,
    html,
    text,
    replyTo: data.email,
    // The shared test sender only delivers to the Resend account owner, which is Md.
    allowTestSenderFallback: true,
  });
}

function fillName(template: string, name: string): string {
  const first = name.trim().split(/\s+/)[0] || name;
  return template.replace(/\{name\}/g, first);
}

/** Send the visitor a branded confirmation. Reply-To is Md so a reply reaches him. */
export async function sendContactConfirmation(
  data: { name: string; email: string; message: string },
  copy: { subject: string; body: string },
  replyTo: string,
): Promise<SendResult> {
  const body = fillName(copy.body, data.name);
  const { html, text } = renderContactConfirmationEmail({
    name: data.name,
    body,
    siteUrl: SITE_URL,
    message: data.message,
  });

  return sendEmail({
    to: data.email,
    subject: fillName(copy.subject, data.name),
    html,
    text,
    replyTo,
  });
}
