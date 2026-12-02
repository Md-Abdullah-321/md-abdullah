"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { TextField, TextAreaField } from "@/components/admin/form-fields";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import type { SiteShell } from "@/lib/supabase/site-content";
import { saveSiteShell, type ActionResult } from "./actions";

const initialResult: ActionResult = { success: false };

const EMPHASIS_HINT = (
  <>
    Inline markup: <code>*text*</code> = serif italic green emphasis,{" "}
    <code>**text**</code> = bold.
  </>
);

export function SiteShellForm({ shell }: { shell: SiteShell }) {
  const boundAction = saveSiteShell.bind(null, shell.id);
  const [state, formAction, isPending] = useActionState(boundAction, initialResult);

  return (
    <form action={formAction} className="space-y-8">
      {state.error && (
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error}
        </div>
      )}
      {state.success && (
        <div className="rounded-md bg-success/10 px-4 py-3 text-sm text-success">
          Site shell saved.
        </div>
      )}

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Brand &amp; header</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Brand mark" name="brand_mark" required defaultValue={shell.brand_mark} hint="Text fallback shown in the logo tile when no logo image is set." />
          <TextField label="Brand name" name="brand_name" required defaultValue={shell.brand_name} hint="The wordmark text shown beside the logo." />
          <TextField label="Brand link" name="brand_href" required defaultValue={shell.brand_href} hint="Where the logo points. Use /, #, mailto:, tel:, http:// or https://." />
          <TextField label="Nav aria-label" name="nav_aria_label" required defaultValue={shell.nav_aria_label} hint="Screen-reader label for the main navigation." />
          <TextField label="Skip link label" name="skip_link_label" defaultValue={shell.skip_link_label} />
          <TextField label="Menu button label" name="menu_button_label" defaultValue={shell.menu_button_label} hint="Accessible label for the closed mobile menu button." />
          <TextField label="Close menu label" name="close_menu_label" required defaultValue={shell.close_menu_label} hint="Accessible label for the open mobile menu button." />
        </div>
        <ImageUploadField
          label="Logo mark"
          name="brand_logo_url"
          defaultValue={shell.brand_logo_url}
          altName="brand_logo_alt"
          altLabel="Logo alt text"
          defaultAlt={shell.brand_logo_alt}
          hint="Upload an image or paste /images/brand/ma-mark.svg. Leave empty to fall back to the MA text tile. The wordmark stays live text."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Header CTA label" name="header_cta_label" defaultValue={shell.header_cta_label} />
          <TextField label="Header CTA link" name="header_cta_href" defaultValue={shell.header_cta_href} hint="Use /, #, mailto:, tel:, http:// or https://." />
          <TextField label="Mobile menu CTA label" name="mobile_cta_label" defaultValue={shell.mobile_cta_label} hint="Falls back to the header CTA label when empty." />
        </div>
        <p className="text-xs text-muted-foreground">{EMPHASIS_HINT}</p>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Footer</legend>
        <TextAreaField label="Footer tagline" name="footer_tagline" defaultValue={shell.footer_tagline} />
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label="Pages heading" name="footer_pages_heading" defaultValue={shell.footer_pages_heading} />
          <TextField label="Elsewhere heading" name="footer_elsewhere_heading" defaultValue={shell.footer_elsewhere_heading} />
          <TextField label="Contact heading" name="footer_contact_heading" defaultValue={shell.footer_contact_heading} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Location line" name="footer_location" defaultValue={shell.footer_location} />
          <TextField label="Copyright" name="footer_copyright" defaultValue={shell.footer_copyright} />
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Sticky mobile CTA</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Primary label" name="sticky_primary_label" defaultValue={shell.sticky_primary_label} />
          <TextField label="Primary link" name="sticky_primary_href" defaultValue={shell.sticky_primary_href} hint="Use /, #, mailto:, tel:, http:// or https://." />
          <TextField label="Secondary label" name="sticky_secondary_label" defaultValue={shell.sticky_secondary_label} />
          <TextField label="Secondary link" name="sticky_secondary_href" defaultValue={shell.sticky_secondary_href} hint="Use /, #, mailto:, tel:, http:// or https://." />
        </div>
        <TextField label="Show after (px)" name="sticky_show_after_px" type="number" defaultValue={String(shell.sticky_show_after_px)} hint="Page scroll distance before the bar appears (0–5000)." />
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Shared labels</legend>
        <div className="rounded-md border border-border bg-surface-muted px-4 py-3 text-xs text-muted-foreground">
          Labels reused across the landing page. Empty fields fall back to the
          built-in defaults. Use <code>{"{n}"}</code> in the stars label for the
          rating.
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Case study: goal label" name="label_goal" defaultValue={shell.label_goal} />
          <TextField label="Case study: built label" name="label_built" defaultValue={shell.label_built} />
          <TextField label="Case study: result label" name="label_result" defaultValue={shell.label_result} />
          <TextField label="Case study: link label" name="label_read_case" defaultValue={shell.label_read_case} />
          <TextField label="Case study: “for {title}” word" name="label_for" defaultValue={shell.label_for} hint="Read before the project title in the link's hidden text." />
          <TextField label="Services: “built with” label" name="label_built_with" defaultValue={shell.label_built_with} />
          <TextField label="New-tab announcement" name="label_new_tab" defaultValue={shell.label_new_tab} hint="Visually hidden text on external links." />
          <TextField label="Stars announcement" name="label_stars" defaultValue={shell.label_stars} hint="Use {n} for the rating, e.g. “{n} out of 5 stars”." />
          <TextField label="Breadcrumb aria-label" name="label_breadcrumb" defaultValue={shell.label_breadcrumb} hint="Screen-reader name for the page breadcrumb (e.g. “Breadcrumb”)." />
          <TextField label="Breadcrumb “Home” label" name="label_breadcrumb_home" defaultValue={shell.label_breadcrumb_home} hint="The first crumb link. Pages with their own breadcrumb home label override this. Defaults to “Home”." />
          <TextField label="Legal: “Last updated” label" name="label_last_updated" defaultValue={shell.label_last_updated} hint="Shown before the date on /privacy and /terms. Defaults to “Last updated:”." />
        </div>
      </fieldset>

      <div className="border-t border-border pt-6">
        <Button type="submit" loading={isPending}>
          Save site shell
        </Button>
      </div>
    </form>
  );
}
