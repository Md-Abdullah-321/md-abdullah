"use client";

import { useActionState, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import {
  V6FormStatus,
  V6Input,
  V6ItemCard,
  V6NumberField,
  V6Section,
  V6Textarea,
  moveItem,
  removeItem,
  replaceItem,
} from "@/components/admin/v6/form-controls";
import { V6_INITIAL_ACTION_STATE } from "@/components/admin/v6/types";
import type { V6HomeContent, V6SocialPhoto } from "@/lib/v6/content";
import { saveSocial } from "./actions";

export function SocialCarouselForm({ content }: { content: V6HomeContent }) {
  const [social, setSocial] = useState(content.social);
  const [state, formAction, isPending] = useActionState(
    saveSocial,
    V6_INITIAL_ACTION_STATE,
  );

  function updatePhoto(index: number, patch: Partial<V6SocialPhoto>) {
    setSocial((current) => ({
      ...current,
      carouselPhotos: replaceItem(current.carouselPhotos, index, {
        ...current.carouselPhotos[index],
        ...patch,
      }),
    }));
  }

  return (
    <form action={formAction} className="space-y-8">
      <input type="hidden" name="patch" value={JSON.stringify({ social })} />
      <V6FormStatus state={state} />

      <V6Section
        title="Section heading"
        description="Optional eyebrow and subcopy, the two-line heading, and the two buttons."
      >
        <V6Input
          label="Eyebrow (optional)"
          value={social.eyebrow}
          onChange={(value) =>
            setSocial((current) => ({ ...current, eyebrow: value }))
          }
        />
        <V6Textarea
          label="Heading"
          value={social.heading}
          rows={2}
          onChange={(value) =>
            setSocial((current) => ({ ...current, heading: value }))
          }
          hint="Line 1 renders as heavy sans, line 2 between the accent rules in italic serif."
        />
        <V6Textarea
          label="Subcopy (optional)"
          value={social.subcopy}
          rows={2}
          onChange={(value) =>
            setSocial((current) => ({ ...current, subcopy: value }))
          }
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Primary CTA label"
            value={social.ctaLabel}
            onChange={(value) =>
              setSocial((current) => ({ ...current, ctaLabel: value }))
            }
          />
          <V6Input
            label="Primary CTA link"
            value={social.ctaHref}
            onChange={(value) =>
              setSocial((current) => ({ ...current, ctaHref: value }))
            }
          />
          <V6Input
            label="Secondary CTA label"
            value={social.secondaryCtaLabel}
            onChange={(value) =>
              setSocial((current) => ({ ...current, secondaryCtaLabel: value }))
            }
          />
          <V6Input
            label="Secondary CTA link"
            value={social.secondaryCtaHref}
            onChange={(value) =>
              setSocial((current) => ({ ...current, secondaryCtaHref: value }))
            }
          />
        </div>
      </V6Section>

      <V6Section
        title="Social links"
        description="The text links under the heading."
      >
        <div className="space-y-3">
          {social.links.map((link, index) => (
            <V6ItemCard
              key={index}
              title={link.label || `Social link ${index + 1}`}
              index={index}
              count={social.links.length}
              label="social link"
              onMove={(direction) =>
                setSocial((current) => ({
                  ...current,
                  links: moveItem(current.links, index, direction),
                }))
              }
              onRemove={() =>
                setSocial((current) => ({
                  ...current,
                  links: removeItem(current.links, index),
                }))
              }
            >
              <div className="grid gap-4 sm:grid-cols-3">
                <V6Input
                  label="Label"
                  value={link.label}
                  onChange={(value) =>
                    setSocial((current) => ({
                      ...current,
                      links: replaceItem(current.links, index, {
                        ...current.links[index],
                        label: value,
                      }),
                    }))
                  }
                />
                <V6Input
                  label="Handle"
                  value={link.handle}
                  onChange={(value) =>
                    setSocial((current) => ({
                      ...current,
                      links: replaceItem(current.links, index, {
                        ...current.links[index],
                        handle: value,
                      }),
                    }))
                  }
                />
                <V6Input
                  label="Link"
                  value={link.href}
                  onChange={(value) =>
                    setSocial((current) => ({
                      ...current,
                      links: replaceItem(current.links, index, {
                        ...current.links[index],
                        href: value,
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
            setSocial((current) => ({
              ...current,
              links: [
                ...current.links,
                { label: "", handle: "", href: "" },
              ],
            }))
          }
        >
          <Plus className="h-4 w-4" />
          Add social link
        </Button>
      </V6Section>

      <V6Section
        title="3D photo carousel"
        description="The seven photos that fan across the stage. Keep the count odd for a centered card."
      >
        <div className="space-y-4">
          {social.carouselPhotos.map((photo, index) => (
            <V6ItemCard
              key={index}
              title={photo.alt || `Photo ${index + 1}`}
              index={index}
              count={social.carouselPhotos.length}
              label="photo"
              onMove={(direction) =>
                setSocial((current) => ({
                  ...current,
                  carouselPhotos: moveItem(
                    current.carouselPhotos,
                    index,
                    direction,
                  ),
                }))
              }
              onRemove={() =>
                setSocial((current) => ({
                  ...current,
                  carouselPhotos: removeItem(
                    current.carouselPhotos,
                    index,
                  ),
                }))
              }
            >
              <ImageUploadField
                label="Photo"
                name={`carouselPhotoUrl${index}`}
                idPrefix="v6-social"
                value={photo.url}
                onChange={(value) => updatePhoto(index, { url: value })}
              />
              <V6Input
                label="Alt text"
                value={photo.alt}
                onChange={(value) => updatePhoto(index, { alt: value })}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <V6NumberField
                  label="Width"
                  value={photo.width}
                  step="1"
                  onChange={(value) => updatePhoto(index, { width: value })}
                />
                <V6NumberField
                  label="Height"
                  value={photo.height}
                  step="1"
                  onChange={(value) => updatePhoto(index, { height: value })}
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
            setSocial((current) => ({
              ...current,
              carouselPhotos: [
                ...current.carouselPhotos,
                {
                  url: "/v6/assets/",
                  alt: "",
                  width: 520,
                  height: 720,
                },
              ],
            }))
          }
        >
          <Plus className="h-4 w-4" />
          Add photo
        </Button>
      </V6Section>

      <div className="border-t border-border pt-6">
        <Button type="submit" loading={isPending}>
          Save Social &amp; Carousel
        </Button>
      </div>
    </form>
  );
}
