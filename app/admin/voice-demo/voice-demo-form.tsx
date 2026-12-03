"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import {
  TextField,
  TextAreaField,
  CheckboxField,
} from "@/components/admin/form-fields";
import type { VoiceDemo } from "@/lib/supabase/voice-demo-content";
import { saveVoiceDemo, type ActionResult } from "./actions";

const initialResult: ActionResult = { success: false };

export function VoiceDemoForm({ demo }: { demo: VoiceDemo }) {
  const boundAction = saveVoiceDemo.bind(null, demo.id);
  const [state, formAction, isPending] = useActionState(
    boundAction,
    initialResult,
  );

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

      <div className="rounded-md border border-border bg-surface-muted px-4 py-3 text-xs text-muted-foreground">
        Use an agent from your own ElevenLabs workspace, with its allowlist set
        to mdabdullah.info and a daily call limit.
      </div>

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
          The section renders only when enabled and either an agent ID or an
          audio sample is set.
        </p>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Demo source</legend>
        <TextField
          label="ElevenLabs agent ID"
          name="agent_id"
          defaultValue={demo.agent_id}
          placeholder="agent_xxxxxxxxxxxxxxxxxxxx"
          hint="Format: agent_ followed by 20–40 lowercase letters or digits. Leave empty for no live agent."
        />
        <TextField
          label="Audio sample URL"
          name="audio_url"
          defaultValue={demo.audio_url}
          placeholder="/audio/demo.mp3"
          hint="https:// link or /path ending in .mp3, .m4a or .ogg. Shown as a fallback under the live demo."
        />
        <TextAreaField
          label="Audio caption"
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
          hint="Shown under the live demo and as the standalone note for an audio-only demo."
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
