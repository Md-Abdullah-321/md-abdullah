/**
 * Email client — server-only.
 *
 * Uses Resend for transactional email delivery. Never throws: every outcome is
 * returned as a SendResult so callers can store it and carry on.
 */

import { Resend } from "resend";

let resendClient: Resend | null = null;

function getClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;

  if (!resendClient) {
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

/** Sender used until a from-domain is verified in Resend. Only delivers to the Resend account owner. */
const RESEND_TEST_FROM = "Md Abdullah <onboarding@resend.dev>";
const DEFAULT_FROM = "Md Abdullah <hello@mdabdullah.info>";

export type SendStatus = "sent" | "sent_fallback" | "not_configured" | "failed";

export interface SendResult {
  ok: boolean;
  status: SendStatus;
  error?: string;
}

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /**
   * When the configured from-domain is not verified, retry once from Resend's
   * shared test sender. Only valid for mail to the Resend account owner.
   */
  allowTestSenderFallback?: boolean;
}

export function getFromAddress(): string {
  return process.env.EMAIL_FROM?.trim() || DEFAULT_FROM;
}

function isDomainNotVerified(message: string): boolean {
  return /not verified|verify your domain|domain is not/i.test(message);
}

/** Strip anything that could break out of a header value. */
export function cleanHeader(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

async function attempt(
  client: Resend,
  from: string,
  options: SendEmailOptions,
): Promise<{ error?: string }> {
  try {
    const { error } = await client.emails.send({
      from,
      to: options.to,
      subject: cleanHeader(options.subject),
      html: options.html,
      text: options.text,
      ...(options.replyTo && { replyTo: cleanHeader(options.replyTo) }),
    });
    if (error) return { error: `${error.name}: ${error.message}` };
    return {};
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err) };
  }
}

/** Send a transactional email via Resend. */
export async function sendEmail(options: SendEmailOptions): Promise<SendResult> {
  const client = getClient();
  if (!client) {
    console.warn(
      "[Email] RESEND_API_KEY is not set. Email not sent.",
    );
    return { ok: false, status: "not_configured", error: "RESEND_API_KEY missing" };
  }

  const first = await attempt(client, getFromAddress(), options);
  if (!first.error) return { ok: true, status: "sent" };

  console.error("[Email] Send failed:", first.error);

  if (
    options.allowTestSenderFallback &&
    isDomainNotVerified(first.error) &&
    getFromAddress() !== RESEND_TEST_FROM
  ) {
    const second = await attempt(client, RESEND_TEST_FROM, options);
    if (!second.error) {
      console.warn(
        "[Email] From-domain is not verified in Resend; delivered from onboarding@resend.dev instead.",
      );
      return { ok: true, status: "sent_fallback", error: first.error };
    }
    console.error("[Email] Fallback send failed:", second.error);
    return { ok: false, status: "failed", error: `${first.error} | fallback: ${second.error}` };
  }

  return { ok: false, status: "failed", error: first.error };
}
