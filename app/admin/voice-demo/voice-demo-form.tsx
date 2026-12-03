"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  TextField,
  TextAreaField,
  CheckboxField,
} from "@/components/admin/form-fields";
import { AudioUploadField } from "@/components/admin/audio-upload-field";
import type {
  VoiceDemo,
  VoiceDemoSample,
} from "@/lib/supabase/voice-demo-content";
import { saveVoiceDemo, type ActionResult } from "./actions";

const initialResult: ActionResult = { success: false };

interface DraftSample {
  key: string;
  id?: string;
  slug: string;
  published: boolean;
  title: string;
  description: string;
  transcript: string;
  audio_url: string;
  duration_secs: string;
}

function toDraft(sample: VoiceDemoSample, index: number): DraftSample {
  return {
    key: sample.id || `new-${index}`,
    id: sample.id,
    slug: sample.slug,
    published: sample.published,
    title: sample.title,
    description: sample.description ?? "",
    transcript: sample.transcript ?? "",
    audio_url: sample.audio_url,
    duration_secs: sample.duration_secs ? String(sample.duration_secs) : "",
  };
}

export function VoiceDemoForm({ demo }: { demo: VoiceDemo }) {
  const boundAction = saveVoiceDemo.bind(null, demo.id);
  const [state, formAction, isPending] = useActionState(
    boundAction,
    initialResult,
  );
  const [samples, setSamples] = useState<DraftSample[]>(
    demo.samples.map(toDraft),
  );

  function addSample() {
    setSamples((current) => [
      ...current,
      {
        key: `new-${Date.now()}`,
        slug: "",
        published: true,
        title: "",
        description: "",
        transcript: "",
        audio_url: "",
        duration_secs: "",
      },
    ]);
  }

  return (
    <form action={formAction} className="space-y-8">
      {state.error && (
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error}
        </div>
      )}
      {state.success && (
        <div className="rounded-md bg-success/10 px-4 py-3 text-sm text-success">
          Voice demo saved.
        </div>
      )}

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Visibility</legend>
        <CheckboxField
          label="Enable the voice demo"
          name="enabled"
          defaultChecked={demo.enabled}
        />
        <CheckboxField
          label="Show on the homepage"
          name="show_on_home"
          defaultChecked={demo.show_on_home}
        />
        <CheckboxField
          label="Show on service pages"
          name="show_on_services"
          defaultChecked={demo.show_on_services}
        />
        <p className="text-xs text-muted-foreground">
          The section renders when it is enabled and at least one published
          audio sample (or a live agent ID) is set. The live agent stays off
          until you add an ID.
        </p>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Recorded samples</legend>
        <p className="text-xs text-muted-foreground">
          Each sample needs a title and an audio URL. Audio should be MP3 or
          AAC, about 2 MB or smaller, and only loads when a visitor presses
          play. Leave a transcript empty to hide it.
        </p>
        {samples.map((sample, index) => (
          <div
            key={sample.key}
            className="space-y-4 rounded-md border border-border p-4"
          >
            {sample.id && (
              <input type="hidden" name={`samples[${index}].id`} value={sample.id} />
            )}
            <input type="hidden" name={`samples[${index}].slug`} value={sample.slug} />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CheckboxField
                label="Published"
                name={`samples[${index}].published`}
                defaultChecked={sample.published}
              />
              <button
                type="button"
                className="text-sm text-destructive hover:underline"
                onClick={() =>
                  setSamples((current) => current.filter((_, i) => i !== index))
                }
              >
                Remove sample
              </button>
            </div>
            <TextField
              label="Title"
              name={`samples[${index}].title`}
              defaultValue={sample.title}
              placeholder="AI receptionist – dental clinic"
            />
            <TextAreaField
              label="Short description"
              name={`samples[${index}].description`}
              rows={2}
              defaultValue={sample.description}
            />
            <AudioUploadField
              label="Audio file"
              name={`samples[${index}].audio_url`}
              defaultValue={sample.audio_url}
              idPrefix={`sample-${index}`}
              hint="https:// link or /path ending in .mp3, .m4a, .ogg, .wav or .aac."
            />
            <TextField
              label="Duration (seconds)"
              name={`samples[${index}].duration_secs`}
              defaultValue={sample.duration_secs}
              hint="Optional. Used as the time label before the file is played."
            />
            <TextAreaField
              label="Transcript"
              name={`samples[${index}].transcript`}
              rows={8}
              defaultValue={sample.transcript}
              hint="Plain text, one turn per line as 'Agent: …' or 'Caller: …'. The public site shows this as a conversation."
            />
          </div>
        ))}
        <Button type="button" variant="outline" onClick={addSample}>
          Add a sample
        </Button>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Live agent (optional, off)</legend>
        <div className="rounded-md border border-border bg-surface-muted px-4 py-3 text-xs text-muted-foreground">
          Use an agent from your own ElevenLabs workspace, with its allowlist
          set to mdabdullah.info and a daily call limit. Leave this empty to
          keep the live widget off.
        </div>
        <TextField
          label="ElevenLabs agent ID"
          name="agent_id"
          defaultValue={demo.agent_id}
          placeholder="agent_xxxxxxxxxxxxxxxxxxxx"
          hint="Format: agent_ followed by 20–40 lowercase letters or digits."
        />
        <TextField
          label="Fallback audio URL (single file)"
          name="audio_url"
          defaultValue={demo.audio_url}
          placeholder="/audio/demo.mp3"
          hint="Only shown if there are no samples above. Prefer the sample list."
        />
        <TextAreaField
          label="Fallback audio caption"
          name="audio_caption"
          rows={2}
          defaultValue={demo.audio_caption}
        />
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Copy</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Eyebrow" name="eyebrow" defaultValue={demo.eyebrow} />
          <TextField
            label="Start button label"
            name="start_label"
            defaultValue={demo.start_label}
          />
        </div>
        <TextAreaField
          label="Heading"
          name="heading"
          rows={2}
          defaultValue={demo.heading}
          hint="Supports *emphasis* and **bold**."
        />
        <TextAreaField
          label="Intro"
          name="intro"
          rows={3}
          defaultValue={demo.intro}
        />
        <TextAreaField
          label="Note"
          name="note"
          rows={3}
          defaultValue={demo.note}
        />
      </fieldset>

      <div className="border-t border-border pt-6">
        <Button type="submit" loading={isPending}>
          Save voice demo
        </Button>
      </div>
    </form>
  );
}
