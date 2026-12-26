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
  V6Textarea,
  moveItem,
  removeItem,
  replaceItem,
} from "@/components/admin/v6/form-controls";
import { V6_INITIAL_ACTION_STATE } from "@/components/admin/v6/types";
import type { V6HomeContent, V6LitWord } from "@/lib/v6/content";
import { saveManifestoAbout } from "./actions";

export function ManifestoAboutForm({ content }: { content: V6HomeContent }) {
  const [manifesto, setManifesto] = useState(content.manifesto);
  const [about, setAbout] = useState(content.about);
  const [state, formAction, isPending] = useActionState(
    saveManifestoAbout,
    V6_INITIAL_ACTION_STATE,
  );

  return (
    <form action={formAction} className="space-y-8">
      <input
        type="hidden"
        name="patch"
        value={JSON.stringify({ manifesto, about })}
      />
      <V6FormStatus state={state} />

      <V6Section
        title="Manifesto headline"
        description="Each word entry renders as one scroll-lit word span. Mark words as accent to keep them emerald."
      >
        <V6Input
          label="Eyebrow"
          value={manifesto.eyebrow}
          onChange={(value) =>
            setManifesto((current) => ({ ...current, eyebrow: value }))
          }
        />

        <div className="space-y-3">
          <p className="text-sm font-medium">Headline line 1</p>
          {manifesto.headlineLine1.map((word, index) => (
            <V6ItemCard
              key={index}
              title={word.text || `Word ${index + 1}`}
              index={index}
              count={manifesto.headlineLine1.length}
              label="word"
              onMove={(direction) =>
                setManifesto((current) => ({
                  ...current,
                  headlineLine1: moveItem(
                    current.headlineLine1,
                    index,
                    direction,
                  ),
                }))
              }
              onRemove={() =>
                setManifesto((current) => ({
                  ...current,
                  headlineLine1: removeItem(current.headlineLine1, index),
                }))
              }
            >
              <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                <V6Input
                  label="Word or phrase"
                  value={word.text}
                  onChange={(value) =>
                    setManifesto((current) => ({
                      ...current,
                      headlineLine1: replaceItem(current.headlineLine1, index, {
                        ...current.headlineLine1[index],
                        text: value,
                      }),
                    }))
                  }
                />
                <div className="self-end pb-2">
                  <V6Checkbox
                    label="Accent"
                    checked={word.accent}
                    onChange={(checked) =>
                      setManifesto((current) => ({
                        ...current,
                        headlineLine1: replaceItem(
                          current.headlineLine1,
                          index,
                          { ...current.headlineLine1[index], accent: checked },
                        ),
                      }))
                    }
                  />
                </div>
              </div>
            </V6ItemCard>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setManifesto((current) => ({
                ...current,
                headlineLine1: [
                  ...current.headlineLine1,
                  { text: "", accent: false } as V6LitWord,
                ],
              }))
            }
          >
            <Plus className="h-4 w-4" />
            Add word
          </Button>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium">Headline line 2</p>
          {manifesto.headlineLine2.map((word, index) => (
            <V6ItemCard
              key={index}
              title={word.text || `Word ${index + 1}`}
              index={index}
              count={manifesto.headlineLine2.length}
              label="word"
              onMove={(direction) =>
                setManifesto((current) => ({
                  ...current,
                  headlineLine2: moveItem(
                    current.headlineLine2,
                    index,
                    direction,
                  ),
                }))
              }
              onRemove={() =>
                setManifesto((current) => ({
                  ...current,
                  headlineLine2: removeItem(current.headlineLine2, index),
                }))
              }
            >
              <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                <V6Input
                  label="Word or phrase"
                  value={word.text}
                  onChange={(value) =>
                    setManifesto((current) => ({
                      ...current,
                      headlineLine2: replaceItem(current.headlineLine2, index, {
                        ...current.headlineLine2[index],
                        text: value,
                      }),
                    }))
                  }
                />
                <div className="self-end pb-2">
                  <V6Checkbox
                    label="Accent"
                    checked={word.accent}
                    onChange={(checked) =>
                      setManifesto((current) => ({
                        ...current,
                        headlineLine2: replaceItem(
                          current.headlineLine2,
                          index,
                          { ...current.headlineLine2[index], accent: checked },
                        ),
                      }))
                    }
                  />
                </div>
              </div>
            </V6ItemCard>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setManifesto((current) => ({
                ...current,
                headlineLine2: [
                  ...current.headlineLine2,
                  { text: "", accent: false } as V6LitWord,
                ],
              }))
            }
          >
            <Plus className="h-4 w-4" />
            Add word
          </Button>
        </div>
      </V6Section>

      <V6Section
        title="Manifesto copy and buttons"
        description="Two subcopy lines and the two calls to action."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Textarea
            label="Subcopy line 1"
            value={manifesto.subcopyLine1}
            rows={2}
            onChange={(value) =>
              setManifesto((current) => ({ ...current, subcopyLine1: value }))
            }
          />
          <V6Textarea
            label="Subcopy line 2"
            value={manifesto.subcopyLine2}
            rows={2}
            onChange={(value) =>
              setManifesto((current) => ({ ...current, subcopyLine2: value }))
            }
          />
          <V6Input
            label="Primary CTA label"
            value={manifesto.primaryCtaLabel}
            onChange={(value) =>
              setManifesto((current) => ({ ...current, primaryCtaLabel: value }))
            }
          />
          <V6Input
            label="Primary CTA link"
            value={manifesto.primaryCtaHref}
            onChange={(value) =>
              setManifesto((current) => ({ ...current, primaryCtaHref: value }))
            }
          />
          <V6Input
            label="Secondary CTA label"
            value={manifesto.secondaryCtaLabel}
            onChange={(value) =>
              setManifesto((current) => ({
                ...current,
                secondaryCtaLabel: value,
              }))
            }
          />
          <V6Input
            label="Secondary CTA link"
            value={manifesto.secondaryCtaHref}
            onChange={(value) =>
              setManifesto((current) => ({
                ...current,
                secondaryCtaHref: value,
              }))
            }
          />
        </div>
      </V6Section>

      <V6Section
        title="About portrait and copy"
        description="The editorial portrait, scroll-lit lead sentence and paragraphs."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <ImageUploadField
            label="About portrait"
            name="aboutPhotoUrl"
            idPrefix="v6-about"
            value={about.photoUrl}
            onChange={(value) =>
              setAbout((current) => ({ ...current, photoUrl: value }))
            }
          />
          <V6Input
            label="Portrait alt text"
            value={about.photoAlt}
            onChange={(value) =>
              setAbout((current) => ({ ...current, photoAlt: value }))
            }
          />
        </div>
        <V6Input
          label="Eyebrow"
          value={about.eyebrow}
          onChange={(value) =>
            setAbout((current) => ({ ...current, eyebrow: value }))
          }
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <V6Textarea
            label="Lead before"
            value={about.leadBefore}
            rows={2}
            onChange={(value) =>
              setAbout((current) => ({ ...current, leadBefore: value }))
            }
            hint="Words are split automatically for the scroll light."
          />
          <V6Textarea
            label="Lead italic"
            value={about.leadItalic}
            rows={2}
            onChange={(value) =>
              setAbout((current) => ({ ...current, leadItalic: value }))
            }
          />
          <V6Textarea
            label="Lead after"
            value={about.leadAfter}
            rows={2}
            onChange={(value) =>
              setAbout((current) => ({ ...current, leadAfter: value }))
            }
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Textarea
            label="Bold paragraph"
            value={about.boldParagraph}
            rows={3}
            onChange={(value) =>
              setAbout((current) => ({ ...current, boldParagraph: value }))
            }
          />
          <V6Textarea
            label="Body paragraph"
            value={about.bodyParagraph}
            rows={5}
            onChange={(value) =>
              setAbout((current) => ({ ...current, bodyParagraph: value }))
            }
          />
        </div>
        <V6Input
          label="Intro video button label"
          value={about.videoButtonLabel}
          onChange={(value) =>
            setAbout((current) => ({ ...current, videoButtonLabel: value }))
          }
        />
      </V6Section>

      <V6Section
        title="Editorial stats"
        description="Four top-ruled stats with a count-up animation on scroll."
      >
        <div className="space-y-3">
          {about.stats.map((stat, index) => (
            <V6ItemCard
              key={index}
              title={stat.label || `Stat ${index + 1}`}
              index={index}
              count={about.stats.length}
              label="stat"
              onMove={(direction) =>
                setAbout((current) => ({
                  ...current,
                  stats: moveItem(current.stats, index, direction),
                }))
              }
              onRemove={() =>
                setAbout((current) => ({
                  ...current,
                  stats: removeItem(current.stats, index),
                }))
              }
            >
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <V6Input
                  label="Top line"
                  value={stat.top}
                  onChange={(value) =>
                    setAbout((current) => ({
                      ...current,
                      stats: replaceItem(current.stats, index, {
                        ...current.stats[index],
                        top: value,
                      }),
                    }))
                  }
                />
                <V6Input
                  label="Value"
                  value={stat.value}
                  onChange={(value) =>
                    setAbout((current) => ({
                      ...current,
                      stats: replaceItem(current.stats, index, {
                        ...current.stats[index],
                        value: value,
                      }),
                    }))
                  }
                />
                <V6Input
                  label="Suffix"
                  value={stat.suffix}
                  placeholder="% or +"
                  onChange={(value) =>
                    setAbout((current) => ({
                      ...current,
                      stats: replaceItem(current.stats, index, {
                        ...current.stats[index],
                        suffix: value,
                      }),
                    }))
                  }
                />
                <V6Input
                  label="Label"
                  value={stat.label}
                  onChange={(value) =>
                    setAbout((current) => ({
                      ...current,
                      stats: replaceItem(current.stats, index, {
                        ...current.stats[index],
                        label: value,
                      }),
                    }))
                  }
                />
              </div>
            </V6ItemCard>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            setAbout((current) => ({
              ...current,
              stats: [
                ...current.stats,
                { top: "", value: "0", suffix: "", label: "" },
              ],
            }))
          }
        >
          <Plus className="h-4 w-4" />
          Add stat
        </Button>
      </V6Section>

      <div className="border-t border-border pt-6">
        <Button type="submit" loading={isPending}>
          Save Manifesto &amp; About
        </Button>
      </div>
    </form>
  );
}
