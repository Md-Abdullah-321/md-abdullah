"use server";

import { redirect } from "next/navigation";
import { processContactSubmission } from "@/lib/contact/submit";
import {
  validateContactForm,
  hasErrors,
  type ContactFormData,
} from "@/lib/validations/contact";
import {
  getHomeContact,
  resolveHomeContactErrors,
} from "@/lib/supabase/site-content";

/** The values the visitor typed; returned so a failed submit keeps them. */
export interface HomeContactValues {
  name: string;
  email: string;
  message: string;
  consent: boolean;
}

export interface HomeContactErrors {
  name?: string;
  email?: string;
  message?: string;
  consent?: string;
}

export interface HomeContactFormState {
  success: boolean;
  errors: HomeContactErrors;
  message: string;
  /** Only set on a failed submit — never echoed on success. */
  values?: HomeContactValues;
}

/**
 * The home contact form adds the consent requirement to the shared submission
 * logic (`lib/contact/submit`). Every message comes from `home_contact.error_*`, and the
 * submitted values ride along in the state so the form can restore them after
 * React resets the uncontrolled fields. Nothing is inserted or sent while a
 * field is invalid or consent is missing.
 */
export async function submitHomeContactForm(
  _prevState: HomeContactFormState,
  formData: FormData,
): Promise<HomeContactFormState> {
  const raw: ContactFormData = {
    name: formData.get("name") as string ?? "",
    email: formData.get("email") as string ?? "",
    company: formData.get("company") as string ?? "",
    message: formData.get("message") as string ?? "",
    systems: formData.get("systems") as string ?? "",
    website: formData.get("website") as string ?? "",
  };

  // Honeypot filled — look like a success, store and send nothing.
  if (raw.website) {
    redirect("/thank-you");
  }

  const values: HomeContactValues = {
    name: raw.name,
    email: raw.email,
    message: raw.message,
    consent: Boolean(formData.get("consent")),
  };

  const fieldErrors = validateContactForm(raw);

  if (hasErrors(fieldErrors) || !values.consent) {
    const errors = resolveHomeContactErrors(await getHomeContact());
    const stateErrors: HomeContactErrors = {};

    if (fieldErrors.name) {
      stateErrors.name =
        raw.name.trim() === "" ? errors.nameRequired : fieldErrors.name;
    }

    if (fieldErrors.email) {
      if (raw.email.trim() === "") {
        stateErrors.email = errors.emailRequired;
      } else if (fieldErrors.email === "Please enter a valid email address.") {
        stateErrors.email = errors.emailInvalid;
      } else {
        stateErrors.email = fieldErrors.email;
      }
    }

    if (fieldErrors.message) {
      stateErrors.message =
        raw.message.trim() === "" ? errors.messageRequired : fieldErrors.message;
    }

    if (!values.consent) {
      stateErrors.consent = errors.consentRequired;
    }

    return {
      success: false,
      errors: stateErrors,
      message: errors.summary,
      values,
    };
  }

  const result = await processContactSubmission(formData, {
    consent: values.consent,
  });

  // Success: leave the form behind. `s` marks a real submission so the page
  // counts the conversion once; `c` says the confirmation email went out.
  if (result.success) {
    redirect(result.confirmed ? "/thank-you?s=1&c=1" : "/thank-you?s=1");
  }

  const errors = resolveHomeContactErrors(await getHomeContact());
  return {
    success: false,
    errors: {},
    message:
      result.reason === "rate_limited" ? errors.rateLimited : errors.generic,
    values,
  };
}
