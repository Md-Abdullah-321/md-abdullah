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
  V6Select,
  V6StringList,
  moveItem,
  removeItem,
  replaceItem,
} from "@/components/admin/v6/form-controls";
import { V6_INITIAL_ACTION_STATE } from "@/components/admin/v6/types";
import type { V6HeroToolIcon, V6HomeContent } from "@/lib/v6/content";
import { saveHeroNav } from "./actions";

const TOOL_ICONS: { value: V6HeroToolIcon; label: string }[] = [
  { value: "gohighlevel", label: "GoHighLevel" },
  { value: "elevenlabs", label: "ElevenLabs" },
  { value: "n8n", label: "n8n" },
  { value: "twilio", label: "Twilio" },
  { value: "word", label: "Wordmark (no icon)" },
];

export function HeroNavForm({ content }: { content: V6HomeContent }) {
  const [nav, setNav] = useState(content.nav);
  const [hero, setHero] = useState(content.hero);
  const [state, formAction, isPending] = useActionState(
    saveHeroNav,
    V6_INITIAL_ACTION_STATE,
  );

  return (
    <form action={formAction} className="space-y-8">
      <input type="hidden" name="patch" value={JSON.stringify({ nav, hero })} />
      <V6FormStatus state={state} />

      <V6Section
        title="Brand and desktop header"
        description="The fixed header brand, handle link and the desktop Contact button."
      >
        <ImageUploadField
          label="Brand mark"
          name="navBrandMarkUrl"
          idPrefix="v6-hero-nav"
          value={nav.brandMarkUrl}
          onChange={(value) =>
            setNav((current) => ({ ...current, brandMarkUrl: value }))
          }
          hint="Relative /v6/assets/... paths, SVG files and uploaded https URLs all work."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Brand name"
            value={nav.brandName}
            onChange={(value) =>
              setNav((current) => ({ ...current, brandName: value }))
            }
            hint="The first word stays plain, the rest renders in italic serif."
          />
          <V6Input
            label="Handle label"
            value={nav.handleLabel}
            onChange={(value) =>
              setNav((current) => ({ ...current, handleLabel: value }))
            }
          />
          <V6Input
            label="Handle link"
            value={nav.handleHref}
            onChange={(value) =>
              setNav((current) => ({ ...current, handleHref: value }))
            }
          />
          <V6Input
            label="Desktop CTA label"
            value={nav.desktopCtaLabel}
            onChange={(value) =>
              setNav((current) => ({ ...current, desktopCtaLabel: value }))
            }
            hint="Shown on desktop only. Hidden from the mobile top bar."
          />
          <V6Input
            label="Desktop CTA link"
            value={nav.desktopCtaHref}
            onChange={(value) =>
              setNav((current) => ({ ...current, desktopCtaHref: value }))
            }
          />
        </div>
      </V6Section>

      <V6Section
        title="Desktop navigation links"
        description="The five links in the header and mobile drawer menu."
      >
        <div className="space-y-3">
          {nav.links.map((link, index) => (
            <V6ItemCard
              key={index}
              title={link.label || `Link ${index + 1}`}
              index={index}
              count={nav.links.length}
              label="link"
              onMove={(direction) =>
                setNav((current) => ({
                  ...current,
                  links: moveItem(current.links, index, direction),
                }))
              }
              onRemove={() =>
                setNav((current) => ({
                  ...current,
                  links: removeItem(current.links, index),
                }))
              }
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <V6Input
                  label="Label"
                  value={link.label}
                  onChange={(value) =>
                    setNav((current) => ({
                      ...current,
                      links: replaceItem(current.links, index, {
                        ...current.links[index],
                        label: value,
                      }),
                    }))
                  }
                />
                <V6Input
                  label="Link"
                  value={link.href}
                  onChange={(value) =>
                    setNav((current) => ({
                      ...current,
                      links: replaceItem(current.links, index, {
                        ...current.links[index],
                        href: value,
                      }),
                    }))
                  }
                  hint="Use #, /, mailto:, tel:, http:// or https://."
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
            setNav((current) => ({
              ...current,
              links: [...current.links, { label: "", href: "#contact" }],
            }))
          }
        >
          <Plus className="h-4 w-4" />
          Add link
        </Button>
      </V6Section>

      <V6Section
        title="Mobile drawer"
        description="Drawer item 05, the two drawer buttons and the social row."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Drawer item 05 label"
            value={nav.mobileDrawerLabel}
            onChange={(value) =>
              setNav((current) => ({ ...current, mobileDrawerLabel: value }))
            }
          />
          <V6Input
            label="Drawer item 05 link"
            value={nav.mobileDrawerHref}
            onChange={(value) =>
              setNav((current) => ({ ...current, mobileDrawerHref: value }))
            }
          />
          <V6Input
            label="Primary CTA label"
            value={nav.mobilePrimaryCtaLabel}
            onChange={(value) =>
              setNav((current) => ({ ...current, mobilePrimaryCtaLabel: value }))
            }
          />
          <V6Input
            label="Primary CTA link"
            value={nav.mobilePrimaryCtaHref}
            onChange={(value) =>
              setNav((current) => ({ ...current, mobilePrimaryCtaHref: value }))
            }
          />
          <V6Input
            label="Secondary CTA label"
            value={nav.mobileSecondaryCtaLabel}
            onChange={(value) =>
              setNav((current) => ({
                ...current,
                mobileSecondaryCtaLabel: value,
              }))
            }
          />
          <V6Input
            label="Secondary CTA link"
            value={nav.mobileSecondaryCtaHref}
            onChange={(value) =>
              setNav((current) => ({
                ...current,
                mobileSecondaryCtaHref: value,
              }))
            }
          />
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium">Mobile drawer social links</p>
          {nav.socialLinks.map((link, index) => (
            <V6ItemCard
              key={index}
              title={link.label || `Social link ${index + 1}`}
              index={index}
              count={nav.socialLinks.length}
              label="social link"
              onMove={(direction) =>
                setNav((current) => ({
                  ...current,
                  socialLinks: moveItem(current.socialLinks, index, direction),
                }))
              }
              onRemove={() =>
                setNav((current) => ({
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
                    setNav((current) => ({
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
                    setNav((current) => ({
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
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            setNav((current) => ({
              ...current,
              socialLinks: [...current.socialLinks, { label: "", href: "" }],
            }))
          }
        >
          <Plus className="h-4 w-4" />
          Add social link
        </Button>
      </V6Section>

      <V6Section
        title="Hero portrait and badges"
        description="The hero image, signature, cert badge mark and laurel badges."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <ImageUploadField
            label="Hero portrait"
            name="heroPortraitUrl"
            idPrefix="v6-hero"
            value={hero.portraitUrl}
            onChange={(value) =>
              setHero((current) => ({ ...current, portraitUrl: value }))
            }
          />
          <ImageUploadField
            label="Cert badge mark"
            name="heroCertMarkUrl"
            idPrefix="v6-hero"
            value={hero.certMarkUrl}
            onChange={(value) =>
              setHero((current) => ({ ...current, certMarkUrl: value }))
            }
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Portrait alt text"
            value={hero.portraitAlt}
            onChange={(value) =>
              setHero((current) => ({ ...current, portraitAlt: value }))
            }
          />
          <V6Input
            label="Signature text"
            value={hero.signatureText}
            onChange={(value) =>
              setHero((current) => ({ ...current, signatureText: value }))
            }
          />
          <V6Input
            label="Cert badge title"
            value={hero.certBadgeTitle}
            onChange={(value) =>
              setHero((current) => ({ ...current, certBadgeTitle: value }))
            }
          />
          <V6Input
            label="Cert badge subtitle"
            value={hero.certBadgeSub}
            onChange={(value) =>
              setHero((current) => ({ ...current, certBadgeSub: value }))
            }
          />
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium">Laurel badges</p>
          {hero.laurels.map((laurel, index) => (
            <V6ItemCard
              key={index}
              title={laurel.titleLine1 || `Laurel ${index + 1}`}
              index={index}
              count={hero.laurels.length}
              label="laurel badge"
              onMove={(direction) =>
                setHero((current) => ({
                  ...current,
                  laurels: moveItem(current.laurels, index, direction),
                }))
              }
              onRemove={() =>
                setHero((current) => ({
                  ...current,
                  laurels: removeItem(current.laurels, index),
                }))
              }
            >
              <div className="grid gap-4 sm:grid-cols-3">
                <V6Input
                  label="Line 1"
                  value={laurel.titleLine1}
                  onChange={(value) =>
                    setHero((current) => ({
                      ...current,
                      laurels: replaceItem(current.laurels, index, {
                        ...current.laurels[index],
                        titleLine1: value,
                      }),
                    }))
                  }
                />
                <V6Input
                  label="Line 2"
                  value={laurel.titleLine2}
                  onChange={(value) =>
                    setHero((current) => ({
                      ...current,
                      laurels: replaceItem(current.laurels, index, {
                        ...current.laurels[index],
                        titleLine2: value,
                      }),
                    }))
                  }
                />
                <V6Input
                  label="Sub line"
                  value={laurel.sub}
                  onChange={(value) =>
                    setHero((current) => ({
                      ...current,
                      laurels: replaceItem(current.laurels, index, {
                        ...current.laurels[index],
                        sub: value,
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
            setHero((current) => ({
              ...current,
              laurels: [
                ...current.laurels,
                { titleLine1: "", titleLine2: "", sub: "" },
              ],
            }))
          }
        >
          <Plus className="h-4 w-4" />
          Add laurel badge
        </Button>
      </V6Section>

      <V6Section
        title="Hero copy"
        description="Kicker, three headline lines, rule row and trust pill."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Kicker"
            value={hero.kicker}
            onChange={(value) =>
              setHero((current) => ({ ...current, kicker: value }))
            }
          />
          <V6Input
            label="Headline line 1 (sans)"
            value={hero.headlineSansLine1}
            onChange={(value) =>
              setHero((current) => ({ ...current, headlineSansLine1: value }))
            }
          />
          <V6Input
            label="Headline line 2 (sans)"
            value={hero.headlineSansLine2}
            onChange={(value) =>
              setHero((current) => ({ ...current, headlineSansLine2: value }))
            }
          />
          <V6Input
            label="Headline line 3 (serif italic)"
            value={hero.headlineSerif}
            onChange={(value) =>
              setHero((current) => ({ ...current, headlineSerif: value }))
            }
          />
          <V6Input
            label="Rule row label"
            value={hero.ruleLabel}
            onChange={(value) =>
              setHero((current) => ({ ...current, ruleLabel: value }))
            }
          />
          <V6Input
            label="Rule row rest"
            value={hero.ruleRest}
            onChange={(value) =>
              setHero((current) => ({ ...current, ruleRest: value }))
            }
          />
          <V6Input
            label="Trust pill (mobile)"
            value={hero.trustPill}
            onChange={(value) =>
              setHero((current) => ({ ...current, trustPill: value }))
            }
          />
          <V6Input
            label="Booking URL"
            value={hero.bookingUrl}
            onChange={(value) =>
              setHero((current) => ({ ...current, bookingUrl: value }))
            }
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Marquee serif text"
            value={hero.marqueeSerifText}
            onChange={(value) =>
              setHero((current) => ({ ...current, marqueeSerifText: value }))
            }
          />
          <V6Input
            label="Tool strip aria label"
            value={hero.platformsAriaLabel}
            onChange={(value) =>
              setHero((current) => ({ ...current, platformsAriaLabel: value }))
            }
          />
        </div>
        <V6StringList
          label="Marquee stats"
          description="The scrolling stat row. Items repeat automatically."
          items={hero.marqueeStats}
          onChange={(items) =>
            setHero((current) => ({ ...current, marqueeStats: items }))
          }
          addLabel="Add stat"
        />
      </V6Section>

      <V6Section
        title="Tool strip"
        description="The platform marks along the bottom of the mobile hero."
      >
        <div className="space-y-3">
          {hero.tools.map((tool, index) => (
            <V6ItemCard
              key={index}
              title={tool.name || `Tool ${index + 1}`}
              index={index}
              count={hero.tools.length}
              label="tool"
              onMove={(direction) =>
                setHero((current) => ({
                  ...current,
                  tools: moveItem(current.tools, index, direction),
                }))
              }
              onRemove={() =>
                setHero((current) => ({
                  ...current,
                  tools: removeItem(current.tools, index),
                }))
              }
            >
              <div className="grid gap-4 sm:grid-cols-3">
                <V6Input
                  label="Visible name"
                  value={tool.name}
                  onChange={(value) =>
                    setHero((current) => ({
                      ...current,
                      tools: replaceItem(current.tools, index, {
                        ...current.tools[index],
                        name: value,
                      }),
                    }))
                  }
                />
                <V6Input
                  label="Aria label"
                  value={tool.ariaLabel}
                  onChange={(value) =>
                    setHero((current) => ({
                      ...current,
                      tools: replaceItem(current.tools, index, {
                        ...current.tools[index],
                        ariaLabel: value,
                      }),
                    }))
                  }
                />
                <V6Select
                  label="Icon"
                  value={tool.icon}
                  onChange={(value) =>
                    setHero((current) => ({
                      ...current,
                      tools: replaceItem(current.tools, index, {
                        ...current.tools[index],
                        icon: value as V6HeroToolIcon,
                      }),
                    }))
                  }
                  options={TOOL_ICONS}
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
            setHero((current) => ({
              ...current,
              tools: [
                ...current.tools,
                { name: "", ariaLabel: "", icon: "word" as const },
              ],
            }))
          }
        >
          <Plus className="h-4 w-4" />
          Add tool
        </Button>
      </V6Section>

      <V6Section
        title="Intro video"
        description="The Cap.so modal opened by Watch 5:00 Intro Video."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Modal title"
            value={hero.introVideoTitle}
            onChange={(value) =>
              setHero((current) => ({ ...current, introVideoTitle: value }))
            }
          />
          <V6Input
            label="Iframe title"
            value={hero.introVideoIframeTitle}
            onChange={(value) =>
              setHero((current) => ({
                ...current,
                introVideoIframeTitle: value,
              }))
            }
          />
        </div>
        <V6Input
          label="Embed URL"
          value={hero.introVideoEmbedUrl}
          onChange={(value) =>
            setHero((current) => ({ ...current, introVideoEmbedUrl: value }))
          }
          hint="Paste the Cap.so embed URL. It loads inside the modal iframe."
        />
      </V6Section>

      <div className="border-t border-border pt-6">
        <Button type="submit" loading={isPending}>
          Save Hero &amp; Nav
        </Button>
      </div>
    </form>
  );
}
