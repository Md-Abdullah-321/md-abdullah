"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  submitHomeContactForm,
  type HomeContactFormState,
} from "@/app/(marketing)/home-contact-action";
import { renderInlineWithLinks } from "@/lib/content/inline";
import { track } from "@/lib/analytics/client";
import { EVENTS } from "@/lib/analytics/events";
import { trackFirstParty } from "@/lib/analytics/first-party";

const initialState: HomeContactFormState = {
  success: false,
  errors: {},
  message: "",
};

interface ContactErrorLabels {
  nameRequired: string;
  emailRequired: string;
  emailInvalid: string;
  messageRequired: string;
  consentRequired: string;
  summary: string;
  generic: string;
}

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
  errors: ContactErrorLabels;
}

const FIELD_ORDER = ["name", "email", "message", "consent"] as const;
type FieldName = (typeof FIELD_ORDER)[number];

const FIELD_IDS: Record<FieldName, string> = {
  name: "hc-name",
  email: "hc-email",
  message: "hc-message",
  consent: "hc-consent",
};

const ERROR_IDS: Record<FieldName, string> = {
  name: "hc-name-error",
  email: "hc-email-error",
  message: "hc-message-error",
  consent: "hc-consent-error",
};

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
  errors,
}: HomeContactFormProps) {
  const [state, formAction, isPending] = useActionState(
    submitHomeContactForm,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      track(EVENTS.CONTACT_FORM_SUBMITTED);
      trackFirstParty("form_submit");
    }
  }, [state.success]);

  // After a failed submit, move focus to the first invalid field so keyboard
  // and screen-reader users land on what needs fixing.
  useEffect(() => {
    if (state.success) return;
    const firstInvalid = formRef.current?.querySelector<HTMLElement>(
      '[aria-invalid="true"]',
    );
    firstInvalid?.focus();
  }, [state]);

  if (state.success) {
    return (
      <div className="rd-form-success" role="status" aria-live="polite">
        {successMessage ?? state.message}
      </div>
    );
  }

  const values = state.values;
  const fieldErrors = state.errors;

  const activeErrors = FIELD_ORDER.filter((field) => fieldErrors[field]).map(
    (field) => ({
      field,
      id: FIELD_IDS[field],
      message: fieldErrors[field] as string,
    }),
  );

  return (
    <form ref={formRef} action={formAction} className="rd-form-el" noValidate>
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

      {/* Form-level summary. Always in the DOM so the alert announces changes. */}
      <div className="rd-form-summary" role="alert" aria-live="assertive">
        {activeErrors.length > 0 && (
          <>
            <p className="rd-form-error">{state.message || errors.summary}</p>
            <ul className="rd-form-error-list">
              {activeErrors.map(({ field, id, message }) => (
                <li key={field}>
                  <a href={`#${id}`}>{message}</a>
                </li>
              ))}
            </ul>
          </>
        )}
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
          defaultValue={values?.name ?? ""}
          aria-invalid={fieldErrors.name ? true : undefined}
          aria-describedby={ERROR_IDS.name}
          onFocus={() => track(EVENTS.CONTACT_FORM_STARTED)}
        />
        <p id={ERROR_IDS.name} className="rd-err" aria-live="polite">
          {fieldErrors.name || null}
        </p>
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
          defaultValue={values?.email ?? ""}
          aria-invalid={fieldErrors.email ? true : undefined}
          aria-describedby={ERROR_IDS.email}
        />
        <p id={ERROR_IDS.email} className="rd-err" aria-live="polite">
          {fieldErrors.email || null}
        </p>
      </div>

      <div className="rd-fld">
        {messageLabel && <label htmlFor="hc-message">{messageLabel}</label>}
        <textarea
          id="hc-message"
          name="message"
          required
          rows={4}
          placeholder={messagePlaceholder ?? undefined}
          defaultValue={values?.message ?? ""}
          aria-invalid={fieldErrors.message ? true : undefined}
          aria-describedby={ERROR_IDS.message}
        />
        <p id={ERROR_IDS.message} className="rd-err" aria-live="polite">
          {fieldErrors.message || null}
        </p>
      </div>

      <label className="rd-consent">
        <input
          type="checkbox"
          id="hc-consent"
          name="consent"
          value="on"
          required
          defaultChecked={values?.consent ?? false}
          aria-invalid={fieldErrors.consent ? true : undefined}
          aria-describedby={ERROR_IDS.consent}
        />
        <span>{renderInlineWithLinks(consentText)}</span>
      </label>
      <p id={ERROR_IDS.consent} className="rd-err" aria-live="polite">
        {fieldErrors.consent || null}
      </p>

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
