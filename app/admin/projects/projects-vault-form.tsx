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
  V6StringList,
  V6Textarea,
  moveItem,
  removeItem,
  replaceItem,
} from "@/components/admin/v6/form-controls";
import { V6_INITIAL_ACTION_STATE } from "@/components/admin/v6/types";
import type { V6HomeContent, V6VaultProject } from "@/lib/v6/content";
import { saveVault } from "./actions";

export function ProjectsVaultForm({ content }: { content: V6HomeContent }) {
  const [vault, setVault] = useState(content.vault);
  const [state, formAction, isPending] = useActionState(
    saveVault,
    V6_INITIAL_ACTION_STATE,
  );

  function updateProject(index: number, patch: Partial<V6VaultProject>) {
    setVault((current) => ({
      ...current,
      projects: replaceItem(current.projects, index, {
        ...current.projects[index],
        ...patch,
      }),
    }));
  }

  return (
    <form action={formAction} className="space-y-8">
      <input type="hidden" name="patch" value={JSON.stringify({ vault })} />
      <V6FormStatus state={state} />

      <V6Section
        title="Vault intro"
        description="The section heading, optional eyebrow and subcopy, plus the two top buttons."
      >
        <V6Input
          label="Eyebrow (optional)"
          value={vault.eyebrow}
          onChange={(value) =>
            setVault((current) => ({ ...current, eyebrow: value }))
          }
        />
        <V6Textarea
          label="Heading"
          value={vault.heading}
          rows={2}
          onChange={(value) =>
            setVault((current) => ({ ...current, heading: value }))
          }
          hint="Line 1 renders in heavy sans, line 2 in italic serif."
        />
        <V6Textarea
          label="Subcopy (optional)"
          value={vault.subcopy}
          rows={2}
          onChange={(value) =>
            setVault((current) => ({ ...current, subcopy: value }))
          }
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Primary CTA label"
            value={vault.primaryCtaLabel}
            onChange={(value) =>
              setVault((current) => ({ ...current, primaryCtaLabel: value }))
            }
          />
          <V6Input
            label="Primary CTA link"
            value={vault.primaryCtaHref}
            onChange={(value) =>
              setVault((current) => ({ ...current, primaryCtaHref: value }))
            }
          />
          <V6Input
            label="Secondary CTA label"
            value={vault.secondaryCtaLabel}
            onChange={(value) =>
              setVault((current) => ({ ...current, secondaryCtaLabel: value }))
            }
          />
          <V6Input
            label="Secondary CTA link"
            value={vault.secondaryCtaHref}
            onChange={(value) =>
              setVault((current) => ({ ...current, secondaryCtaHref: value }))
            }
          />
        </div>
      </V6Section>

      <V6Section
        title="Marquee ribbon"
        description="The scrolling strip between the headline and the project cards."
      >
        <V6StringList
          label="Ribbon items"
          items={vault.marqueeItems}
          onChange={(items) =>
            setVault((current) => ({ ...current, marqueeItems: items }))
          }
          addLabel="Add ribbon item"
        />
      </V6Section>

      <V6Section
        title="Flagship projects"
        description="The seven horizontal showcase cards. Each image uses the existing upload field."
      >
        <div className="space-y-4">
          {vault.projects.map((project, index) => (
            <V6ItemCard
              key={index}
              title={project.title || `Project ${index + 1}`}
              index={index}
              count={vault.projects.length}
              label="project"
              onMove={(direction) =>
                setVault((current) => ({
                  ...current,
                  projects: moveItem(current.projects, index, direction),
                }))
              }
              onRemove={() =>
                setVault((current) => ({
                  ...current,
                  projects: removeItem(current.projects, index),
                }))
              }
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <ImageUploadField
                  label="Project image"
                  name={`projectImageUrl${index}`}
                  idPrefix="v6-vault"
                  value={project.imageUrl}
                  onChange={(value) =>
                    updateProject(index, { imageUrl: value })
                  }
                />
                <V6Input
                  label="Image alt text"
                  value={project.imageAlt}
                  onChange={(value) =>
                    updateProject(index, { imageAlt: value })
                  }
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <V6Input
                  label="Title"
                  value={project.title}
                  onChange={(value) => updateProject(index, { title: value })}
                />
                <V6Input
                  label="HUD short title"
                  value={project.hudTitle}
                  onChange={(value) =>
                    updateProject(index, { hudTitle: value })
                  }
                  hint="Shown beside the counter while the reel scrolls."
                />
                <V6Input
                  label="Tag line"
                  value={project.tag}
                  onChange={(value) => updateProject(index, { tag: value })}
                />
                <V6Input
                  label="Link label"
                  value={project.linkLabel}
                  onChange={(value) =>
                    updateProject(index, { linkLabel: value })
                  }
                />
                <V6Input
                  label="Link"
                  value={project.linkHref}
                  onChange={(value) =>
                    updateProject(index, { linkHref: value })
                  }
                />
                <V6Checkbox
                  label="Open link in a new tab"
                  checked={project.openInNewTab}
                  onChange={(checked) =>
                    updateProject(index, { openInNewTab: checked })
                  }
                />
              </div>
              <V6Textarea
                label="Summary"
                value={project.summary}
                rows={2}
                onChange={(value) => updateProject(index, { summary: value })}
              />
              <V6StringList
                label="Metrics"
                description="Optional metric chips appended to the tag line."
                items={project.metrics}
                onChange={(metrics) => updateProject(index, { metrics })}
                addLabel="Add metric"
              />
            </V6ItemCard>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            setVault((current) => ({
              ...current,
              projects: [
                ...current.projects,
                {
                  title: "",
                  hudTitle: "",
                  tag: "",
                  summary: "",
                  imageUrl: "/v6/assets/",
                  imageAlt: "",
                  metrics: [],
                  linkLabel: "Request similar build →",
                  linkHref: "#contact",
                  openInNewTab: false,
                },
              ],
            }))
          }
        >
          <Plus className="h-4 w-4" />
          Add project
        </Button>
      </V6Section>

      <V6Section
        title="Walkthrough strip"
        description="The three Cap.so preview pills under the reel."
      >
        <div className="space-y-4">
          {vault.walkPills.map((pill, index) => (
            <V6ItemCard
              key={index}
              title={pill.title || `Walkthrough ${index + 1}`}
              index={index}
              count={vault.walkPills.length}
              label="walkthrough"
              onMove={(direction) =>
                setVault((current) => ({
                  ...current,
                  walkPills: moveItem(current.walkPills, index, direction),
                }))
              }
              onRemove={() =>
                setVault((current) => ({
                  ...current,
                  walkPills: removeItem(current.walkPills, index),
                }))
              }
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <V6Input
                  label="Title"
                  value={pill.title}
                  onChange={(value) =>
                    setVault((current) => ({
                      ...current,
                      walkPills: replaceItem(current.walkPills, index, {
                        ...current.walkPills[index],
                        title: value,
                      }),
                    }))
                  }
                />
                <V6Input
                  label="Link"
                  value={pill.href}
                  onChange={(value) =>
                    setVault((current) => ({
                      ...current,
                      walkPills: replaceItem(current.walkPills, index, {
                        ...current.walkPills[index],
                        href: value,
                      }),
                    }))
                  }
                />
              </div>
              <V6Input
                label="Description"
                value={pill.description}
                onChange={(value) =>
                  setVault((current) => ({
                    ...current,
                    walkPills: replaceItem(current.walkPills, index, {
                      ...current.walkPills[index],
                      description: value,
                    }),
                  }))
                }
              />
            </V6ItemCard>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            setVault((current) => ({
              ...current,
              walkPills: [
                ...current.walkPills,
                { title: "", description: "", href: "" },
              ],
            }))
          }
        >
          <Plus className="h-4 w-4" />
          Add walkthrough
        </Button>
      </V6Section>

      <div className="border-t border-border pt-6">
        <Button type="submit" loading={isPending}>
          Save Projects Vault
        </Button>
      </div>
    </form>
  );
}
