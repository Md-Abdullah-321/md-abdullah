"use client";

import { useActionState, useEffect } from "react";
import {
  submitHomeContactForm,
  type HomeContactFormState,
} from "@/app/(marketing)/home-contact-action";
import { renderInlineWithLinks } from "@/lib/content/inline";
import { track } from "@/lib/analytics/client";
import { EVENTS } from "@/lib/analytics/events";

const initialState: HomeContactFormState = {
  success: false,
  errors: {},
  message: "",
};

interface HomeContactFormProps {
  nameLabel: string | null;
  namePlaceholder: string | null;
  emailLabel: string | null;
  emailPlaceholder: string | null;
  messageLabel: string | null;
  messagePlaceholder: string | null;
  consentText: string | null;
  submitLabel: string | null;
  successMessage: string | null;
  formNote: string | null;
}

export function HomeContactForm({
  nameLabel,
  namePlaceholder,
  emailLabel,
  emailPlaceholder,
  messageLabel,
  messagePlaceholder,
  consentText,
  submitLabel,
  successMessage,
  formNote,
}: HomeContactFormProps) {
  const [state, formAction, isPending] = useActionState(
    submitHomeContactForm,
    initialState,
  );

  useEffect(() => {
    if (state.success) track(EVENTS.CONTACT_FORM_SUBMITTED);
  }, [state.success]);

  if (state.success) {
    return (
      <div className="rd-form-success" role="status" aria-live="polite">
        {successMessage ?? state.message}
      </div>
    );
  }

  const errors = state.errors;

  return (
    <form action={formAction} className="rd-form-el" noValidate>
      <div className="rd-hp" aria-hidden="true">
        <label htmlFor="hc-website">Website</label>
        <input
          type="text"
          id="hc-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="rd-fld">
        {nameLabel && <label htmlFor="hc-name">{nameLabel}</label>}
        <input
          type="text"
          id="hc-name"
          name="name"
          required
          autoComplete="name"
          placeholder={namePlaceholder ?? undefined}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "hc-name-error" : undefined}
          onFocus={() => track(EVENTS.CONTACT_FORM_STARTED)}
        />
        {errors.name && (
          <p id="hc-name-error" className="rd-err" aria-live="polite">
            {errors.name}
          </p>
        )}
      </div>

      <div className="rd-fld">
        {emailLabel && <label htmlFor="hc-email">{emailLabel}</label>}
        <input
          type="email"
          id="hc-email"
          name="email"
          required
          autoComplete="email"
          placeholder={emailPlaceholder ?? undefined}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "hc-email-error" : undefined}
        />
        {errors.email && (
          <p id="hc-email-error" className="rd-err" aria-live="polite">
            {errors.email}
          </p>
        )}
      </div>

      <div className="rd-fld">
        {messageLabel && <label htmlFor="hc-message">{messageLabel}</label>}
        <textarea
          id="hc-message"
          name="message"
          required
          rows={4}
          placeholder={messagePlaceholder ?? undefined}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "hc-message-error" : undefined}
        />
        {errors.message && (
          <p id="hc-message-error" className="rd-err" aria-live="polite">
            {errors.message}
          </p>
        )}
      </div>

      <label className="rd-consent">
        <input type="checkbox" name="consent" value="on" required />
        <span>{renderInlineWithLinks(consentText)}</span>
      </label>

      {state.message && !state.success && (
        <p className="rd-form-error" role="alert">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        className="rd-btn rd-btn-p"
        disabled={isPending}
        aria-busy={isPending}
      >
        {submitLabel}
      </button>

      {formNote && (
        <div className="rd-notes">
          <span>{formNote}</span>
        </div>
      )}
    </form>
  );
}
