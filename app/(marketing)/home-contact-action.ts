"use server";

import {
  submitContactForm,
  type ContactFormState,
} from "./contact/action";

export type HomeContactFormState = ContactFormState;

/**
 * The home contact form only adds the consent requirement; everything else
 * (validation, Supabase insert, e-mail notification) runs through the same
 * server action as the /contact page.
 */
export async function submitHomeContactForm(
  prevState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  if (!formData.get("consent")) {
    return {
      success: false,
      errors: {},
      message: "Please tick the box to continue.",
    };
  }

  return submitContactForm(prevState, formData);
}
