"use server";

import {
  submitContactForm,
  type ContactFormState,
} from "./contact/action";
import {
  validateContactForm,
  hasErrors,
  type ContactFormData,
} from "@/lib/validations/contact";

export type HomeContactFormState = ContactFormState;

/**
 * The home contact form adds the consent requirement to the /contact page's
 * server action. Field validation and the consent check run together so an
 * empty submit shows every field error plus the consent message at once;
 * nothing is inserted or sent while consent is missing.
 */
export async function submitHomeContactForm(
  prevState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const raw: ContactFormData = {
    name: formData.get("name") as string ?? "",
    email: formData.get("email") as string ?? "",
    company: formData.get("company") as string ?? "",
    message: formData.get("message") as string ?? "",
    systems: formData.get("systems") as string ?? "",
    website: formData.get("website") as string ?? "",
  };

  // Honeypot filled — let the shared action handle it (silent success).
  if (raw.website) {
    return submitContactForm(prevState, formData);
  }

  const errors = validateContactForm(raw);
  const consentGiven = Boolean(formData.get("consent"));

  if (hasErrors(errors) || !consentGiven) {
    return {
      success: false,
      errors,
      message: consentGiven
        ? "Please fix the errors above."
        : "Please tick the box to continue.",
    };
  }

  return submitContactForm(prevState, formData);
}
