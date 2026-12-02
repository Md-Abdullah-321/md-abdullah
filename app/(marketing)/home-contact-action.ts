"use server";

import { submitContactForm } from "./contact/action";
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

const EMPTY_STATE = {
  success: false,
  errors: {},
  message: "",
};

/**
 * The home contact form adds the consent requirement to the /contact page's
 * server action. Every message comes from `home_contact.error_*`, and the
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

  // Honeypot filled — let the shared action handle it (silent success).
  if (raw.website) {
    const result = await submitContactForm(EMPTY_STATE, formData);
    return { success: result.success, errors: {}, message: result.message };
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

  const result = await submitContactForm(EMPTY_STATE, formData);

  if (result.success) {
    return { success: true, errors: {}, message: result.message };
  }

  const errors = resolveHomeContactErrors(await getHomeContact());
  return {
    success: false,
    errors: {},
    message: errors.generic,
    values,
  };
}
