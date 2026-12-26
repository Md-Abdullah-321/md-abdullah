"use client";

import { useActionState, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AudioUploadField } from "@/components/admin/audio-upload-field";
import {
  V6FormStatus,
  V6Input,
  V6ItemCard,
  V6NumberField,
  V6Section,
  V6StringList,
  V6Textarea,
  moveItem,
  removeItem,
  replaceItem,
} from "@/components/admin/v6/form-controls";
import { V6_INITIAL_ACTION_STATE } from "@/components/admin/v6/types";
import type {
  V6Capability,
  V6HomeContent,
  V6IndexItem,
  V6TranscriptTurn,
  V6VoiceTrack,
} from "@/lib/v6/content";
import { saveVoiceStudio } from "./actions";

export function VoiceAiForm({ content }: { content: V6HomeContent }) {
  const [voiceStudio, setVoiceStudio] = useState(content.voiceStudio);
  const [state, formAction, isPending] = useActionState(
    saveVoiceStudio,
    V6_INITIAL_ACTION_STATE,
  );

  function updateTrack(index: number, patch: Partial<V6VoiceTrack>) {
    setVoiceStudio((current) => ({
      ...current,
      tracks: replaceItem(current.tracks, index, {
        ...current.tracks[index],
        ...patch,
      }),
    }));
  }

  function updateTurn(
    trackIndex: number,
    turnIndex: number,
    patch: Partial<V6TranscriptTurn>,
  ) {
    setVoiceStudio((current) => {
      const track = current.tracks[trackIndex];
      if (!track) return current;
      return {
        ...current,
        tracks: replaceItem(current.tracks, trackIndex, {
          ...track,
          transcript: replaceItem(track.transcript, turnIndex, {
            ...track.transcript[turnIndex],
            ...patch,
          }),
        }),
      };
    });
  }

  function updateCapability(index: number, patch: Partial<V6Capability>) {
    setVoiceStudio((current) => ({
      ...current,
      capabilities: replaceItem(current.capabilities, index, {
        ...current.capabilities[index],
        ...patch,
      }),
    }));
  }

  function updateIndexItem(
    columnIndex: number,
    itemIndex: number,
    patch: Partial<V6IndexItem>,
  ) {
    setVoiceStudio((current) => {
      const column = current.editorialIndex.columns[columnIndex];
      if (!column) return current;
      const columns = replaceItem(current.editorialIndex.columns, columnIndex, replaceItem(column, itemIndex, {
        ...column[itemIndex],
        ...patch,
      }));
      return {
        ...current,
        editorialIndex: { ...current.editorialIndex, columns },
      };
    });
  }

  const setColumns = (columns: V6IndexItem[][]) =>
    setVoiceStudio((current) => ({
      ...current,
      editorialIndex: { ...current.editorialIndex, columns },
    }));

  return (
    <form action={formAction} className="space-y-8">
      <input
        type="hidden"
        name="patch"
        value={JSON.stringify({ voiceStudio })}
      />
      <V6FormStatus state={state} />

      <V6Section
        title="Studio heading"
        description="The section title, serif line and lead copy."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Eyebrow (sans)"
            value={voiceStudio.eyebrow}
            onChange={(value) =>
              setVoiceStudio((current) => ({ ...current, eyebrow: value }))
            }
          />
          <V6Input
            label="Heading (serif)"
            value={voiceStudio.heading}
            onChange={(value) =>
              setVoiceStudio((current) => ({ ...current, heading: value }))
            }
          />
        </div>
        <V6Textarea
          label="Subcopy"
          value={voiceStudio.subcopy}
          rows={2}
          onChange={(value) =>
            setVoiceStudio((current) => ({ ...current, subcopy: value }))
          }
        />
        <V6Input
          label="Transcript pill placeholder"
          value={voiceStudio.transcriptPillPlaceholder}
          onChange={(value) =>
            setVoiceStudio((current) => ({
              ...current,
              transcriptPillPlaceholder: value,
            }))
          }
          hint="Shown briefly before the first track loads, then replaced by the selected track tag."
        />
      </V6Section>

      <V6Section
        title="Voice tracks"
        description="Each track renders a tab, the player and its synced transcript."
      >
        <div className="space-y-4">
          {voiceStudio.tracks.map((track, trackIndex) => (
            <V6ItemCard
              key={trackIndex}
              title={track.title || `Track ${trackIndex + 1}`}
              index={trackIndex}
              count={voiceStudio.tracks.length}
              label="track"
              onMove={(direction) =>
                setVoiceStudio((current) => ({
                  ...current,
                  tracks: moveItem(current.tracks, trackIndex, direction),
                }))
              }
              onRemove={() =>
                setVoiceStudio((current) => ({
                  ...current,
                  tracks: removeItem(current.tracks, trackIndex),
                }))
              }
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <V6Input
                  label="Track ID"
                  value={track.id}
                  onChange={(value) => updateTrack(trackIndex, { id: value })}
                  hint="Lowercase slug used by the tab switch logic."
                />
                <V6Input
                  label="Title"
                  value={track.title}
                  onChange={(value) =>
                    updateTrack(trackIndex, { title: value })
                  }
                />
                <V6Input
                  label="Tab label"
                  value={track.tabLabel}
                  onChange={(value) =>
                    updateTrack(trackIndex, { tabLabel: value })
                  }
                />
                <V6Input
                  label="Transcript pill tag"
                  value={track.tag}
                  onChange={(value) => updateTrack(trackIndex, { tag: value })}
                />
                <V6Input
                  label="Duration label"
                  value={track.duration}
                  onChange={(value) =>
                    updateTrack(trackIndex, { duration: value })
                  }
                />
                <V6NumberField
                  label="Duration seconds"
                  value={track.durationSec}
                  onChange={(value) =>
                    updateTrack(trackIndex, { durationSec: value })
                  }
                />
              </div>
              <AudioUploadField
                label="Audio URL"
                name={`trackAudioUrl${trackIndex}`}
                idPrefix="v6-voice"
                value={track.audioUrl}
                onChange={(value) =>
                  updateTrack(trackIndex, { audioUrl: value })
                }
                hint="Upload an MP3 or paste a path such as /audio/voice-demo/..."
              />

              <div className="space-y-3 rounded-md border border-dashed border-border p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">Transcript turns</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      updateTrack(trackIndex, {
                        transcript: [
                          ...track.transcript,
                          { speaker: "AI Agent", start: 0, end: 0, text: "" },
                        ],
                      })
                    }
                  >
                    <Plus className="h-4 w-4" />
                    Add turn
                  </Button>
                </div>
                {track.transcript.map((turn, turnIndex) => (
                  <V6ItemCard
                    key={turnIndex}
                    title={`${turn.speaker || "Turn"} ${turnIndex + 1}`}
                    index={turnIndex}
                    count={track.transcript.length}
                    label="transcript turn"
                    onMove={(direction) =>
                      updateTrack(trackIndex, {
                        transcript: moveItem(
                          track.transcript,
                          turnIndex,
                          direction,
                        ),
                      })
                    }
                    onRemove={() =>
                      updateTrack(trackIndex, {
                        transcript: removeItem(track.transcript, turnIndex),
                      })
                    }
                  >
                    <div className="grid gap-4 sm:grid-cols-3">
                      <V6Input
                        label="Speaker"
                        value={turn.speaker}
                        onChange={(value) =>
                          updateTurn(trackIndex, turnIndex, {
                            speaker: value,
                          })
                        }
                        hint="AI Agent or Caller."
                      />
                      <V6NumberField
                        label="Start (seconds)"
                        value={turn.start}
                        onChange={(value) =>
                          updateTurn(trackIndex, turnIndex, { start: value })
                        }
                      />
                      <V6NumberField
                        label="End (seconds)"
                        value={turn.end}
                        onChange={(value) =>
                          updateTurn(trackIndex, turnIndex, { end: value })
                        }
                      />
                    </div>
                    <V6Textarea
                      label="Text"
                      value={turn.text}
                      rows={2}
                      onChange={(value) =>
                        updateTurn(trackIndex, turnIndex, { text: value })
                      }
                    />
                  </V6ItemCard>
                ))}
              </div>
            </V6ItemCard>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            setVoiceStudio((current) => ({
              ...current,
              tracks: [
                ...current.tracks,
                {
                  id: `track-${Date.now()}`,
                  tabLabel: "",
                  title: "",
                  tag: "",
                  duration: "00:00",
                  durationSec: 0,
                  audioUrl: "",
                  transcript: [],
                },
              ],
            }))
          }
        >
          <Plus className="h-4 w-4" />
          Add track
        </Button>
      </V6Section>

      <V6Section
        title="Core capabilities"
        description="The three numbered capability rows and their action buttons."
      >
        <div className="space-y-4">
          {voiceStudio.capabilities.map((capability, index) => (
            <V6ItemCard
              key={index}
              title={capability.title || `Capability ${index + 1}`}
              index={index}
              count={voiceStudio.capabilities.length}
              label="capability"
              onMove={(direction) =>
                setVoiceStudio((current) => ({
                  ...current,
                  capabilities: moveItem(
                    current.capabilities,
                    index,
                    direction,
                  ),
                }))
              }
              onRemove={() =>
                setVoiceStudio((current) => ({
                  ...current,
                  capabilities: removeItem(current.capabilities, index),
                }))
              }
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <V6Input
                  label="Number"
                  value={capability.num}
                  onChange={(value) =>
                    updateCapability(index, { num: value })
                  }
                />
                <V6Input
                  label="Micro label"
                  value={capability.label}
                  onChange={(value) =>
                    updateCapability(index, { label: value })
                  }
                />
              </div>
              <V6Input
                label="Title"
                value={capability.title}
                onChange={(value) =>
                  updateCapability(index, { title: value })
                }
              />
              <V6Textarea
                label="Description"
                value={capability.description}
                rows={3}
                onChange={(value) =>
                  updateCapability(index, { description: value })
                }
              />
              <V6StringList
                label="Tags"
                description="Appended to the micro label line."
                items={capability.tags}
                onChange={(tags) => updateCapability(index, { tags })}
                addLabel="Add tag"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <V6Input
                  label="CTA label"
                  value={capability.ctaLabel}
                  onChange={(value) =>
                    updateCapability(index, { ctaLabel: value })
                  }
                />
                <V6Input
                  label="CTA link"
                  value={capability.ctaHref}
                  onChange={(value) =>
                    updateCapability(index, { ctaHref: value })
                  }
                />
                <V6Input
                  label="Prefill need value"
                  value={capability.prefillNeed}
                  onChange={(value) =>
                    updateCapability(index, { prefillNeed: value })
                  }
                  hint="Must match one of the Step 1 option values."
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
            setVoiceStudio((current) => ({
              ...current,
              capabilities: [
                ...current.capabilities,
                {
                  num: String(current.capabilities.length + 1).padStart(2, "0"),
                  label: "CAPABILITY",
                  title: "",
                  description: "",
                  tags: [],
                  ctaLabel: "",
                  ctaHref: "#contact",
                  prefillNeed: "",
                },
              ],
            }))
          }
        >
          <Plus className="h-4 w-4" />
          Add capability
        </Button>
      </V6Section>

      <V6Section
        title="Editorial index"
        description="The four-column index of tools, stacks and industries."
      >
        <V6Input
          label="Index heading"
          value={voiceStudio.editorialIndex.heading}
          onChange={(value) =>
            setVoiceStudio((current) => ({
              ...current,
              editorialIndex: { ...current.editorialIndex, heading: value },
            }))
          }
        />
        <div className="grid gap-4 lg:grid-cols-2">
          {voiceStudio.editorialIndex.columns.map((column, columnIndex) => (
            <div
              key={columnIndex}
              className="space-y-3 rounded-md border border-border p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">
                  Column {columnIndex + 1}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setColumns(
                      replaceItem(
                        voiceStudio.editorialIndex.columns,
                        columnIndex,
                        [...column, { title: "", description: "" }],
                      ),
                    )
                  }
                >
                  <Plus className="h-4 w-4" />
                  Add item
                </Button>
              </div>
              {column.map((item, itemIndex) => (
                <V6ItemCard
                  key={itemIndex}
                  title={item.title || `Item ${itemIndex + 1}`}
                  index={itemIndex}
                  count={column.length}
                  label="index item"
                  onMove={(direction) =>
                    setColumns(
                      replaceItem(
                        voiceStudio.editorialIndex.columns,
                        columnIndex,
                        moveItem(column, itemIndex, direction),
                      ),
                    )
                  }
                  onRemove={() =>
                    setColumns(
                      replaceItem(
                        voiceStudio.editorialIndex.columns,
                        columnIndex,
                        removeItem(column, itemIndex),
                      ),
                    )
                  }
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <V6Input
                      label="Title"
                      value={item.title}
                      onChange={(value) =>
                        updateIndexItem(columnIndex, itemIndex, {
                          title: value,
                        })
                      }
                    />
                    <V6Input
                      label="Detail line"
                      value={item.description}
                      onChange={(value) =>
                        updateIndexItem(columnIndex, itemIndex, {
                          description: value,
                        })
                      }
                    />
                  </div>
                </V6ItemCard>
              ))}
            </div>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <V6Input
            label="Index CTA label"
            value={voiceStudio.editorialIndex.ctaLabel}
            onChange={(value) =>
              setVoiceStudio((current) => ({
                ...current,
                editorialIndex: { ...current.editorialIndex, ctaLabel: value },
              }))
            }
          />
          <V6Input
            label="Index CTA link"
            value={voiceStudio.editorialIndex.ctaHref}
            onChange={(value) =>
              setVoiceStudio((current) => ({
                ...current,
                editorialIndex: { ...current.editorialIndex, ctaHref: value },
              }))
            }
          />
        </div>
      </V6Section>

      <div className="border-t border-border pt-6">
        <Button type="submit" loading={isPending}>
          Save Voice AI &amp; Capabilities
        </Button>
      </div>
    </form>
  );
}
