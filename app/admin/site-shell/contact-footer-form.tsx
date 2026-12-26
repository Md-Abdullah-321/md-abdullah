"use client";

import { useActionState, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import {
  V6Checkbox,
  V6FormStatus,
  V6Input,
  V6ItemCard,
  V6Section,
  V6Select,
  V6StringList,
  V6Textarea,
  moveItem,
  removeItem,
  replaceItem,
} from "@/components/admin/v6/form-controls";
import { V6_INITIAL_ACTION_STATE } from "@/components/admin/v6/types";
import type {
  V6ContactContent,
  V6ContactDone,
  V6ContactOption,
  V6ContactStep,
  V6ContactStep4,
  V6FooterContent,
  V6HomeContent,
} from "@/lib/v6/content";
import { saveContactFooter } from "./actions";

const STEP_FIELD_OPTIONS = [
  { value: "need", label: "need (what they need)" },
  { value: "stage", label: "stage (current setup)" },
  { value: "timeline", label: "timeline (speed and engagement)" },
];

export function ContactFooterForm({ content }: { content: V6HomeContent }) {
  const [contact, setContact] = useState(content.contact);
  const [footer, setFooter] = useState(content.footer);
  const [state, formAction, isPending] = useActionState(
    saveContactFooter,
    V6_INITIAL_ACTION_STATE,
  );

  function updateContact(patch: Partial<V6ContactContent>) {
    setContact((current) => ({ ...current, ...patch }));
  }

  function updateStep(index: number, patch: Partial<V6ContactStep>) {
    setContact((current) => ({
      ...current,
      steps: replaceItem(current.steps, index, {
        ...current.steps[index],
        ...patch,
      }),
    }));
  }

  function updateOption(
    stepIndex: number,
    optionIndex: number,
    patch: Partial<V6ContactOption>,
  ) {
    setContact((current) => {
      const step = current.steps[stepIndex];
      if (!step) return current;
      return {
        ...current,
        steps: replaceItem(current.steps, stepIndex, {
          ...step,
          options: replaceItem(step.options, optionIndex, {
            ...step.options[optionIndex],
            ...patch,
          }),
        }),
      };
    });
  }

  function updateStep4(patch: Partial<V6ContactStep4>) {
    setContact((current) => ({
      ...current,
      step4: { ...current.step4, ...patch },
    }));
  }

  function updateDone(patch: Partial<V6ContactDone>) {
    setContact((current) => ({
      ...current,
      done: { ...current.done, ...patch },
    }));
  }

  function updateFooter(patch: Partial<V6FooterContent>) {
    setFooter((current) => ({ ...current, ...patch }));
  }

  return (
    <form action={formAction} className="space-y-8">
      <input
        type="hidden"
        name="patch"
        value={JSON.stringify({ contact, footer })}
      />
      <V6FormStatus state={state} />

      <V6Section
        title="Let's Talk panel"
        description="The left side of the contact card: title, summary receipt, rates, avatar and direct call link."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Title"
            value={contact.title}
            onChange={(value) => updateContact({ title: value })}
            hint="The first word stays plain, the rest renders in italic serif."
          />
          <V6Input
            label="Recipient email"
            value={contact.recipientEmail}
            onChange={(value) => updateContact({ recipientEmail: value })}
            hint="Used for the mailto handoff when the form is submitted."
          />
        </div>
        <V6Textarea
          label="Subcopy"
          value={contact.subcopy}
          rows={2}
          onChange={(value) => updateContact({ subcopy: value })}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Receipt heading"
            value={contact.receiptLabel}
            onChange={(value) => updateContact({ receiptLabel: value })}
          />
          <V6StringList
            label="Rate pills"
            items={contact.rates}
            onChange={(rates) => updateContact({ rates })}
            addLabel="Add rate pill"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <V6Input
            label="Need row label"
            value={contact.receiptNeedLabel}
            onChange={(value) => updateContact({ receiptNeedLabel: value })}
          />
          <V6Input
            label="Need empty text"
            value={contact.receiptEmptyNeed}
            onChange={(value) => updateContact({ receiptEmptyNeed: value })}
          />
          <V6Input
            label="Setup row label"
            value={contact.receiptSetupLabel}
            onChange={(value) => updateContact({ receiptSetupLabel: value })}
          />
          <V6Input
            label="Setup empty text"
            value={contact.receiptEmptySetup}
            onChange={(value) => updateContact({ receiptEmptySetup: value })}
          />
          <V6Input
            label="Timeline row label"
            value={contact.receiptTimelineLabel}
            onChange={(value) =>
              updateContact({ receiptTimelineLabel: value })
            }
          />
          <V6Input
            label="Timeline empty text"
            value={contact.receiptEmptyTimeline}
            onChange={(value) => updateContact({ receiptEmptyTimeline: value })}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <ImageUploadField
            label="Panel avatar"
            name="contactAvatarUrl"
            idPrefix="v6-contact"
            value={contact.avatarUrl}
            onChange={(value) => updateContact({ avatarUrl: value })}
          />
          <div className="grid gap-4">
            <V6Input
              label="Avatar alt text"
              value={contact.avatarAlt}
              onChange={(value) => updateContact({ avatarAlt: value })}
            />
            <V6Input
              label="Avatar name"
              value={contact.avatarName}
              onChange={(value) => updateContact({ avatarName: value })}
            />
          </div>
        </div>
        <V6Input
          label="Avatar note"
          value={contact.avatarRole}
          onChange={(value) => updateContact({ avatarRole: value })}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Direct call label"
            value={contact.directCallLabel}
            onChange={(value) => updateContact({ directCallLabel: value })}
          />
          <V6Input
            label="Direct call link"
            value={contact.directCallHref}
            onChange={(value) => updateContact({ directCallHref: value })}
          />
        </div>
      </V6Section>

      <V6Section
        title="Steps 1 to 3"
        description="Each step shows a question and a grid of tap-to-pick option cards."
      >
        <div className="space-y-4">
          {contact.steps.map((step, stepIndex) => (
            <div
              key={stepIndex}
              className="space-y-4 rounded-md border border-border p-3"
            >
              <p className="text-sm font-semibold">Step {stepIndex + 1}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <V6Input
                  label="Question number label"
                  value={step.numLabel}
                  onChange={(value) =>
                    updateStep(stepIndex, { numLabel: value })
                  }
                />
                <V6Input
                  label="Question title"
                  value={step.title}
                  onChange={(value) => updateStep(stepIndex, { title: value })}
                />
                <V6Select
                  label="State field"
                  value={step.field}
                  onChange={(value) => updateStep(stepIndex, { field: value })}
                  options={STEP_FIELD_OPTIONS}
                  hint="Internal key used by the brief summary."
                />
              </div>

              <div className="space-y-3 rounded-md border border-dashed border-border p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">Options</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      updateStep(stepIndex, {
                        options: [
                          ...step.options,
                          {
                            icon: "✦",
                            label: "",
                            value: "",
                            description: "",
                            wide: false,
                          },
                        ],
                      })
                    }
                  >
                    <Plus className="h-4 w-4" />
                    Add option
                  </Button>
                </div>
                {step.options.map((option, optionIndex) => (
                  <V6ItemCard
                    key={optionIndex}
                    title={option.label || `Option ${optionIndex + 1}`}
                    index={optionIndex}
                    count={step.options.length}
                    label="option"
                    onMove={(direction) =>
                      updateStep(stepIndex, {
                        options: moveItem(step.options, optionIndex, direction),
                      })
                    }
                    onRemove={() =>
                      updateStep(stepIndex, {
                        options: removeItem(step.options, optionIndex),
                      })
                    }
                  >
                    <div className="grid gap-4 sm:grid-cols-3">
                      <V6Input
                        label="Icon"
                        value={option.icon}
                        onChange={(value) =>
                          updateOption(stepIndex, optionIndex, { icon: value })
                        }
                      />
                      <V6Input
                        label="Label"
                        value={option.label}
                        onChange={(value) =>
                          updateOption(stepIndex, optionIndex, { label: value })
                        }
                      />
                      <V6Input
                        label="Stored value"
                        value={option.value}
                        onChange={(value) =>
                          updateOption(stepIndex, optionIndex, { value: value })
                        }
                      />
                    </div>
                    <V6Input
                      label="Description"
                      value={option.description}
                      onChange={(value) =>
                        updateOption(stepIndex, optionIndex, {
                          description: value,
                        })
                      }
                    />
                    <V6Checkbox
                      label="Wide card"
                      checked={option.wide}
                      onChange={(checked) =>
                        updateOption(stepIndex, optionIndex, { wide: checked })
                      }
                    />
                  </V6ItemCard>
                ))}
              </div>
            </div>
          ))}
        </div>
      </V6Section>

      <V6Section
        title="Step 4"
        description="The final contact details pane."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Number label"
            value={contact.step4.numLabel}
            onChange={(value) => updateStep4({ numLabel: value })}
          />
          <V6Input
            label="Title"
            value={contact.step4.title}
            onChange={(value) => updateStep4({ title: value })}
          />
          <V6Input
            label="Name label"
            value={contact.step4.nameLabel}
            onChange={(value) => updateStep4({ nameLabel: value })}
          />
          <V6Input
            label="Name placeholder"
            value={contact.step4.namePlaceholder}
            onChange={(value) => updateStep4({ namePlaceholder: value })}
          />
          <V6Input
            label="Reach label"
            value={contact.step4.reachLabel}
            onChange={(value) => updateStep4({ reachLabel: value })}
          />
          <V6Input
            label="Reach placeholder"
            value={contact.step4.reachPlaceholder}
            onChange={(value) => updateStep4({ reachPlaceholder: value })}
          />
          <V6Input
            label="Note label"
            value={contact.step4.noteLabel}
            onChange={(value) => updateStep4({ noteLabel: value })}
          />
          <V6Input
            label="Note placeholder"
            value={contact.step4.notePlaceholder}
            onChange={(value) => updateStep4({ notePlaceholder: value })}
          />
          <V6Input
            label="Submit label"
            value={contact.step4.submitLabel}
            onChange={(value) => updateStep4({ submitLabel: value })}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Back button label"
            value={contact.backLabel}
            onChange={(value) => updateContact({ backLabel: value })}
          />
          <V6Input
            label="Next button label"
            value={contact.nextLabel}
            onChange={(value) => updateContact({ nextLabel: value })}
          />
        </div>
      </V6Section>

      <V6Section
        title="Ready-to-send state"
        description="The brief summary and handoff buttons shown after step 4."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Eyebrow"
            value={contact.done.eyebrow}
            onChange={(value) => updateDone({ eyebrow: value })}
          />
          <V6Input
            label="Title prefix"
            value={contact.done.titlePrefix}
            onChange={(value) => updateDone({ titlePrefix: value })}
            hint="The visitor name is appended after this text."
          />
          <V6Input
            label="Email button label"
            value={contact.done.emailButtonLabel}
            onChange={(value) => updateDone({ emailButtonLabel: value })}
          />
          <V6Input
            label="Copy button label"
            value={contact.done.copyButtonLabel}
            onChange={(value) => updateDone({ copyButtonLabel: value })}
          />
          <V6Input
            label="Call button label"
            value={contact.done.bookCallLabel}
            onChange={(value) => updateDone({ bookCallLabel: value })}
          />
          <V6Input
            label="Call button link"
            value={contact.done.bookCallHref}
            onChange={(value) => updateDone({ bookCallHref: value })}
          />
          <V6Input
            label="Reset button label"
            value={contact.done.resetButtonLabel}
            onChange={(value) => updateDone({ resetButtonLabel: value })}
          />
        </div>
        <V6Textarea
          label="Body copy"
          value={contact.done.body}
          rows={2}
          onChange={(value) => updateDone({ body: value })}
        />
      </V6Section>

      <V6Section
        title="Footer hero"
        description="Brand mark, portrait, headline and the two footer CTAs."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <ImageUploadField
            label="Footer brand mark"
            name="footerBrandMarkUrl"
            idPrefix="v6-footer"
            value={footer.brandMarkUrl}
            onChange={(value) => updateFooter({ brandMarkUrl: value })}
          />
          <V6Input
            label="Footer brand name"
            value={footer.brandName}
            onChange={(value) => updateFooter({ brandName: value })}
          />
          <ImageUploadField
            label="Footer portrait"
            name="footerPortraitUrl"
            idPrefix="v6-footer"
            value={footer.portraitUrl}
            onChange={(value) => updateFooter({ portraitUrl: value })}
          />
          <V6Input
            label="Portrait alt text"
            value={footer.portraitAlt}
            onChange={(value) => updateFooter({ portraitAlt: value })}
          />
        </div>
        <V6Textarea
          label="Headline"
          value={footer.headline}
          rows={2}
          onChange={(value) => updateFooter({ headline: value })}
          hint="Line 1 renders in heavy sans, line 2 in italic serif."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Primary CTA label"
            value={footer.ctaLabel}
            onChange={(value) => updateFooter({ ctaLabel: value })}
          />
          <V6Input
            label="Primary CTA link"
            value={footer.ctaHref}
            onChange={(value) => updateFooter({ ctaHref: value })}
          />
          <V6Input
            label="Secondary CTA label"
            value={footer.secondaryCtaLabel}
            onChange={(value) => updateFooter({ secondaryCtaLabel: value })}
          />
          <V6Input
            label="Secondary CTA link"
            value={footer.secondaryCtaHref}
            onChange={(value) => updateFooter({ secondaryCtaHref: value })}
          />
        </div>
      </V6Section>

      <V6Section
        title="Circular stamp and footer details"
        description="The spinning stamp copy, footer link lists and bottom line."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Stamp text"
            value={footer.stampText}
            onChange={(value) => updateFooter({ stampText: value })}
          />
          <V6Input
            label="Stamp aria label"
            value={footer.stampAriaLabel}
            onChange={(value) => updateFooter({ stampAriaLabel: value })}
          />
          <V6Input
            label="Pages heading"
            value={footer.pagesLabel}
            onChange={(value) => updateFooter({ pagesLabel: value })}
          />
          <V6Input
            label="Connect heading"
            value={footer.connectLabel}
            onChange={(value) => updateFooter({ connectLabel: value })}
          />
          <V6Input
            label="Footer email"
            value={footer.email}
            onChange={(value) => updateFooter({ email: value })}
          />
          <V6Input
            label="Location and hours"
            value={footer.location}
            onChange={(value) => updateFooter({ location: value })}
          />
          <V6Input
            label="Copyright"
            value={footer.copyright}
            onChange={(value) => updateFooter({ copyright: value })}
          />
          <V6Input
            label="Back to top label"
            value={footer.backToTopLabel}
            onChange={(value) => updateFooter({ backToTopLabel: value })}
          />
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium">Footer page links</p>
          {footer.pageLinks.map((link, index) => (
            <V6ItemCard
              key={index}
              title={link.label || `Page link ${index + 1}`}
              index={index}
              count={footer.pageLinks.length}
              label="page link"
              onMove={(direction) =>
                setFooter((current) => ({
                  ...current,
                  pageLinks: moveItem(current.pageLinks, index, direction),
                }))
              }
              onRemove={() =>
                setFooter((current) => ({
                  ...current,
                  pageLinks: removeItem(current.pageLinks, index),
                }))
              }
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <V6Input
                  label="Label"
                  value={link.label}
                  onChange={(value) =>
                    setFooter((current) => ({
                      ...current,
                      pageLinks: replaceItem(current.pageLinks, index, {
                        ...current.pageLinks[index],
                        label: value,
                      }),
                    }))
                  }
                />
                <V6Input
                  label="Link"
                  value={link.href}
                  onChange={(value) =>
                    setFooter((current) => ({
                      ...current,
                      pageLinks: replaceItem(current.pageLinks, index, {
                        ...current.pageLinks[index],
                        href: value,
                      }),
                    }))
                  }
                />
              </div>
            </V6ItemCard>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setFooter((current) => ({
                ...current,
                pageLinks: [...current.pageLinks, { label: "", href: "#" }],
              }))
            }
          >
            <Plus className="h-4 w-4" />
            Add page link
          </Button>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium">Footer social links</p>
          {footer.socialLinks.map((link, index) => (
            <V6ItemCard
              key={index}
              title={link.label || `Social link ${index + 1}`}
              index={index}
              count={footer.socialLinks.length}
              label="social link"
              onMove={(direction) =>
                setFooter((current) => ({
                  ...current,
                  socialLinks: moveItem(current.socialLinks, index, direction),
                }))
              }
              onRemove={() =>
                setFooter((current) => ({
                  ...current,
                  socialLinks: removeItem(current.socialLinks, index),
                }))
              }
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <V6Input
                  label="Label"
                  value={link.label}
                  onChange={(value) =>
                    setFooter((current) => ({
                      ...current,
                      socialLinks: replaceItem(current.socialLinks, index, {
                        ...current.socialLinks[index],
                        label: value,
                      }),
                    }))
                  }
                />
                <V6Input
                  label="Link"
                  value={link.href}
                  onChange={(value) =>
                    setFooter((current) => ({
                      ...current,
                      socialLinks: replaceItem(current.socialLinks, index, {
                        ...current.socialLinks[index],
                        href: value,
                      }),
                    }))
                  }
                />
              </div>
            </V6ItemCard>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setFooter((current) => ({
                ...current,
                socialLinks: [
                  ...current.socialLinks,
                  { label: "", href: "" },
                ],
              }))
            }
          >
            <Plus className="h-4 w-4" />
            Add social link
          </Button>
        </div>
      </V6Section>

      <div className="border-t border-border pt-6">
        <Button type="submit" loading={isPending}>
          Save Let&apos;s Talk &amp; Footer
        </Button>
      </div>
    </form>
  );
}
