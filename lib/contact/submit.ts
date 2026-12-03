import { createHash, randomUUID } from "node:crypto";
import { headers } from "next/headers";
import {
  validateContactForm,
  sanitizeContactForm,
  hasErrors,
  type ContactFormData,
  type ValidationErrors,
} from "@/lib/validations/contact";

export type ContactFailure = "rate_limited" | "invalid" | "failed";

export interface ContactFormState {
  success: boolean;
  errors: ValidationErrors;
  message: string;
  /** Why a submit failed, so callers can pick the right editable message. */
  reason?: ContactFailure;
  /** True when the visitor's confirmation email was sent. */
  confirmed?: boolean;
}

/**
 * Hourly, hashed rate-limit key. The raw IP never reaches the database and the
 * key changes every hour, so it cannot be used to follow a visitor around.
 */
async function rateKey(): Promise<string> {
  const h = await headers();
  const ip =
    h.get("x-real-ip") ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  const bucket = new Date().toISOString().slice(0, 13);
  return createHash("sha256").update(`contact|${ip}|${bucket}`).digest("hex");
}

/**
 * Stores the lead through the `submit_contact` database function, then emails
 * Md and (when enabled) the visitor through Resend. The lead is the source of
 * truth: an email failure is recorded on the row but never fails the submit.
 */
export async function processContactSubmission(
  formData: FormData,
  options: { consent?: boolean } = {},
): Promise<ContactFormState> {
  const raw: ContactFormData = {
    name: (formData.get("name") as string) ?? "",
    email: (formData.get("email") as string) ?? "",
    company: (formData.get("company") as string) ?? "",
    message: (formData.get("message") as string) ?? "",
    systems: (formData.get("systems") as string) ?? "",
    website: (formData.get("website") as string) ?? "",
  };

  // Honeypot: bots fill the hidden field. Pretend it worked, store nothing.
  if (raw.website) {
    return { success: true, errors: {}, message: "" };
  }

  const errors = validateContactForm(raw);
  if (hasErrors(errors)) {
    return {
      success: false,
      errors,
      message: "Please fix the errors above.",
      reason: "invalid",
    };
  }

  const data = sanitizeContactForm(raw);
  const id = randomUUID();

  try {
    const { createPublicClient } = await import("@/lib/supabase/public");
    const supabase = createPublicClient();

    const { data: outcome, error } = await supabase.rpc("submit_contact", {
      p_id: id,
      p_name: data.name,
      p_email: data.email,
      p_company: data.company || null,
      p_message: data.message,
      p_systems: data.systems || null,
      p_consent: options.consent ?? null,
      p_rate_key: await rateKey(),
    } as never);

    if (error) {
      console.error("[Contact] submit_contact failed:", error.code, error.message);
      return { success: false, errors: {}, message: "", reason: "failed" };
    }

    if (outcome === "rate_limited") {
      return { success: false, errors: {}, message: "", reason: "rate_limited" };
    }
    if (outcome !== "ok") {
      console.error("[Contact] submit_contact rejected the input:", outcome);
      return { success: false, errors: {}, message: "", reason: "invalid" };
    }

    // The lead is stored. Now the emails.
    let notifyStatus = "skipped";
    let confirmStatus = "skipped";
    let emailError: string | null = null;

    try {
      const [{ getThankYouPage, resolveThankYouPage }, notifications] =
        await Promise.all([
          import("@/lib/supabase/site-content"),
          import("@/lib/email/notifications"),
        ]);
      const settings = resolveThankYouPage(await getThankYouPage());

      const [notify, confirm] = await Promise.all([
        notifications.notifyContactSubmission(
          {
            id,
            name: data.name,
            email: data.email,
            company: data.company || null,
            message: data.message,
            systems: data.systems || null,
            submittedAt: new Date(),
          },
          settings.notifyEmail,
        ),
        settings.confirmEnabled
          ? notifications.sendContactConfirmation(
              { name: data.name, email: data.email, message: data.message },
              { subject: settings.confirmSubject, body: settings.confirmBody },
              settings.notifyEmail,
            )
          : Promise.resolve(null),
      ]);

      notifyStatus = notify.status;
      confirmStatus = confirm ? confirm.status : "disabled";
      emailError =
        [notify.error && `notify: ${notify.error}`, confirm?.error && `confirm: ${confirm.error}`]
          .filter(Boolean)
          .join(" | ") || null;

      if (!notify.ok) {
        console.error("[Contact] Notification email failed for lead", id, emailError);
      }

      await supabase.rpc("mark_contact_emails", {
        p_id: id,
        p_notify: notifyStatus,
        p_confirm: confirmStatus,
        p_error: emailError,
      } as never);

      return {
        success: true,
        errors: {},
        message: "",
        confirmed: Boolean(confirm?.ok),
      };
    } catch (emailErr) {
      // Non-fatal: the lead is already stored and visible in /admin/messages.
      console.error("[Contact] Email step crashed for lead", id, emailErr);
      return { success: true, errors: {}, message: "", confirmed: false };
    }
  } catch (err) {
    console.error("[Contact] Unexpected error:", err);
    return { success: false, errors: {}, message: "", reason: "failed" };
  }
}
