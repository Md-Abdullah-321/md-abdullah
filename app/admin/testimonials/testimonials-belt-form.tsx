"use client";

import { useActionState, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import {
  V6FormStatus,
  V6Input,
  V6ItemCard,
  V6Section,
  V6StringList,
  V6Textarea,
  moveItem,
  removeItem,
  replaceItem,
} from "@/components/admin/v6/form-controls";
import { V6_INITIAL_ACTION_STATE } from "@/components/admin/v6/types";
import type {
  V6FloatingImage,
  V6HomeContent,
  V6TestimonialQuote,
} from "@/lib/v6/content";
import { saveTestimonialsBelt } from "./actions";

export function TestimonialsBeltForm({ content }: { content: V6HomeContent }) {
  const [testimonials, setTestimonials] = useState(content.testimonials);
  const [belt, setBelt] = useState(content.belt);
  const [state, formAction, isPending] = useActionState(
    saveTestimonialsBelt,
    V6_INITIAL_ACTION_STATE,
  );

  function updateQuote(index: number, patch: Partial<V6TestimonialQuote>) {
    setTestimonials((current) => ({
      ...current,
      items: replaceItem(current.items, index, {
        ...current.items[index],
        ...patch,
      }),
    }));
  }

  function updateImage(index: number, patch: Partial<V6FloatingImage>) {
    setTestimonials((current) => ({
      ...current,
      floatingImages: replaceItem(current.floatingImages, index, {
        ...current.floatingImages[index],
        ...patch,
      }),
    }));
  }

  return (
    <form action={formAction} className="space-y-8">
      <input
        type="hidden"
        name="patch"
        value={JSON.stringify({ testimonials, belt })}
      />
      <V6FormStatus state={state} />

      <V6Section
        title="Fly stage heading"
        description="Shown above the rotating client quotes."
      >
        <V6Input
          label="Eyebrow"
          value={testimonials.eyebrow}
          onChange={(value) =>
            setTestimonials((current) => ({ ...current, eyebrow: value }))
          }
        />
      </V6Section>

      <V6Section
        title="Client quotes"
        description="Five quotes shown one at a time as visitors scroll."
      >
        <div className="space-y-4">
          {testimonials.items.map((quote, index) => (
            <V6ItemCard
              key={index}
              title={quote.author || `Quote ${index + 1}`}
              index={index}
              count={testimonials.items.length}
              label="quote"
              onMove={(direction) =>
                setTestimonials((current) => ({
                  ...current,
                  items: moveItem(current.items, index, direction),
                }))
              }
              onRemove={() =>
                setTestimonials((current) => ({
                  ...current,
                  items: removeItem(current.items, index),
                }))
              }
            >
              <V6Textarea
                label="Quote"
                value={quote.quote}
                rows={3}
                onChange={(value) => updateQuote(index, { quote: value })}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <V6Input
                  label="Author"
                  value={quote.author}
                  onChange={(value) => updateQuote(index, { author: value })}
                />
                <V6Input
                  label="Role / logo text"
                  value={quote.role}
                  onChange={(value) => updateQuote(index, { role: value })}
                />
                <V6Input
                  label="Meta line"
                  value={quote.meta}
                  onChange={(value) => updateQuote(index, { meta: value })}
                />
                <V6Input
                  label="Initials"
                  value={quote.initials}
                  onChange={(value) =>
                    updateQuote(index, { initials: value })
                  }
                  hint="Leave empty to build initials from the author name."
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
            setTestimonials((current) => ({
              ...current,
              items: [
                ...current.items,
                {
                  quote: "",
                  author: "",
                  role: "",
                  meta: "",
                  initials: "",
                },
              ],
            }))
          }
        >
          <Plus className="h-4 w-4" />
          Add quote
        </Button>
      </V6Section>

      <V6Section
        title="Floating project images"
        description="The eight background project visuals that drift around the quotes."
      >
        <div className="space-y-4">
          {testimonials.floatingImages.map((image, index) => (
            <V6ItemCard
              key={index}
              title={image.caption || `Image ${index + 1}`}
              index={index}
              count={testimonials.floatingImages.length}
              label="image"
              onMove={(direction) =>
                setTestimonials((current) => ({
                  ...current,
                  floatingImages: moveItem(
                    current.floatingImages,
                    index,
                    direction,
                  ),
                }))
              }
              onRemove={() =>
                setTestimonials((current) => ({
                  ...current,
                  floatingImages: removeItem(
                    current.floatingImages,
                    index,
                  ),
                }))
              }
            >
              <ImageUploadField
                label="Image"
                name={`floatingImageUrl${index}`}
                idPrefix="v6-testimonials"
                value={image.url}
                onChange={(value) => updateImage(index, { url: value })}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <V6Input
                  label="Alt text"
                  value={image.alt}
                  onChange={(value) => updateImage(index, { alt: value })}
                />
                <V6Input
                  label="Caption"
                  value={image.caption}
                  onChange={(value) => updateImage(index, { caption: value })}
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
            setTestimonials((current) => ({
              ...current,
              floatingImages: [
                ...current.floatingImages,
                { url: "/v6/assets/", alt: "", caption: "" },
              ],
            }))
          }
        >
          <Plus className="h-4 w-4" />
          Add image
        </Button>
      </V6Section>

      <V6Section
        title="3D rotating text belt"
        description="Two rings of words that spin in 3D below the projects."
      >
        <V6StringList
          label="Ring 1"
          description="Heavy sans ring. Duplicate entries are kept as-is."
          items={belt.ring1}
          onChange={(items) =>
            setBelt((current) => ({ ...current, ring1: items }))
          }
          addLabel="Add ring 1 word"
        />
        <V6StringList
          label="Ring 2"
          description="Italic serif ring."
          items={belt.ring2}
          onChange={(items) =>
            setBelt((current) => ({ ...current, ring2: items }))
          }
          addLabel="Add ring 2 word"
        />
        <V6StringList
          label="Screen-reader summary"
          description="Accessible list announced before the animated belt."
          items={belt.screenReaderItems}
          onChange={(items) =>
            setBelt((current) => ({ ...current, screenReaderItems: items }))
          }
          addLabel="Add summary item"
        />
      </V6Section>

      <div className="border-t border-border pt-6">
        <Button type="submit" loading={isPending}>
          Save Testimonials &amp; Belt
        </Button>
      </div>
    </form>
  );
}
