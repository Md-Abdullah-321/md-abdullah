"use server";

import {
  processContactSubmission,
  type ContactFormState,
} from "@/lib/contact/submit";

export type { ContactFormState };

/** Server action for the standalone contact form component. */
export async function submitContactForm(
  _prevState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const result = await processContactSubmission(formData);
  if (result.success) {
    return { ...result, message: "Message received. I'll get back to you soon." };
  }
  return {
    ...result,
    message:
      result.message ||
      "Something went wrong. Please try again or reach out directly.",
  };
}
