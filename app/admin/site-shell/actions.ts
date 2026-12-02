"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/supabase/auth";
import {
  updateSiteShell,
  createNavLink as createNavLinkRecord,
  updateNavLink as updateNavLinkRecord,
  deleteNavLink as deleteNavLinkRecord,
  NAV_AREAS,
  type NavArea,
} from "@/lib/supabase/site-content";
import {
  isValidOptionalHref,
  isValidOptionalImage,
} from "@/lib/content/validation";
import {
  DEFAULT_BREADCRUMB_ARIA_LABEL,
  DEFAULT_SHELL_LABELS,
} from "@/lib/content/defaults";

export interface ActionResult {
  success: boolean;
  error?: string;
}

function field(fd: FormData, key: string) {
  return (fd.get(key) as string | null)?.trim() ?? "";
}

function optional(value: string) {
  return value === "" ? null : value;
}

function revalidate() {
  revalidatePath("/");
  revalidatePath("/", "layout");
}

function isNavArea(value: string): value is NavArea {
  return (NAV_AREAS as string[]).includes(value);
}

/* ─── Site shell ──────────────────────────────────────── */

export async function saveSiteShell(
  id: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const brand_mark = field(formData, "brand_mark");
  const brand_name = field(formData, "brand_name");
  const header_cta_href = field(formData, "header_cta_href");
  const sticky_primary_href = field(formData, "sticky_primary_href");
  const sticky_secondary_href = field(formData, "sticky_secondary_href");
  const brand_href = field(formData, "brand_href");
  const nav_aria_label = field(formData, "nav_aria_label");
  const close_menu_label = field(formData, "close_menu_label");
  const og_image_url = field(formData, "og_image_url");
  const brand_logo_url = field(formData, "brand_logo_url");
  const sticky_show_after_px = parseInt(
    field(formData, "sticky_show_after_px"),
    10,
  );

  if (!brand_mark) return { success: false, error: "Brand mark is required." };
  if (!brand_name) return { success: false, error: "Brand name is required." };
  if (!nav_aria_label) {
    return { success: false, error: "Nav aria-label is required." };
  }
  if (!close_menu_label) {
    return { success: false, error: "Close menu label is required." };
  }
  if (!brand_href) {
    return { success: false, error: "Brand link is required." };
  }
  if (
    !Number.isInteger(sticky_show_after_px) ||
    sticky_show_after_px < 0 ||
    sticky_show_after_px > 5000
  ) {
    return {
      success: false,
      error: "Sticky show-after must be a number between 0 and 5000.",
    };
  }

  for (const href of [
    header_cta_href,
    sticky_primary_href,
    sticky_secondary_href,
    brand_href,
  ]) {
    if (!isValidOptionalHref(href)) {
      return {
        success: false,
        error: `Invalid link: ${href}. Use /, #, mailto:, tel:, http:// or https://.`,
      };
    }
  }

  if (!isValidOptionalImage(og_image_url)) {
    return {
      success: false,
      error: `Invalid OG image: ${og_image_url}. Use an /images/... path or an https URL.`,
    };
  }

  if (!isValidOptionalImage(brand_logo_url)) {
    return {
      success: false,
      error: `Invalid logo: ${brand_logo_url}. Use an /images/... path or an https URL.`,
    };
  }

  try {
    await updateSiteShell(id, {
      brand_mark,
      brand_name,
      brand_href,
      brand_logo_url: optional(brand_logo_url),
      brand_logo_alt: optional(field(formData, "brand_logo_alt")),
      nav_aria_label,
      close_menu_label,
      skip_link_label: field(formData, "skip_link_label"),
      header_cta_label: field(formData, "header_cta_label"),
      header_cta_href,
      menu_button_label: field(formData, "menu_button_label"),
      mobile_cta_label: optional(field(formData, "mobile_cta_label")),
      sticky_show_after_px,
      seo_title: optional(field(formData, "seo_title")),
      seo_title_template: optional(field(formData, "seo_title_template")),
      seo_description: optional(field(formData, "seo_description")),
      og_title: optional(field(formData, "og_title")),
      og_description: optional(field(formData, "og_description")),
      og_image_url: optional(og_image_url),
      og_image_alt: optional(field(formData, "og_image_alt")),
      footer_tagline: optional(field(formData, "footer_tagline")),
      footer_pages_heading: field(formData, "footer_pages_heading"),
      footer_elsewhere_heading: field(formData, "footer_elsewhere_heading"),
      footer_contact_heading: field(formData, "footer_contact_heading"),
      footer_location: optional(field(formData, "footer_location")),
      footer_copyright: optional(field(formData, "footer_copyright")),
      sticky_primary_label: optional(field(formData, "sticky_primary_label")),
      sticky_primary_href: optional(sticky_primary_href),
      sticky_secondary_label: optional(field(formData, "sticky_secondary_label")),
      sticky_secondary_href: optional(sticky_secondary_href),
      label_goal: field(formData, "label_goal") || DEFAULT_SHELL_LABELS.goal,
      label_built: field(formData, "label_built") || DEFAULT_SHELL_LABELS.built,
      label_result:
        field(formData, "label_result") || DEFAULT_SHELL_LABELS.result,
      label_read_case:
        field(formData, "label_read_case") || DEFAULT_SHELL_LABELS.readCase,
      label_for: field(formData, "label_for") || DEFAULT_SHELL_LABELS.for,
      label_built_with:
        field(formData, "label_built_with") || DEFAULT_SHELL_LABELS.builtWith,
      label_new_tab:
        field(formData, "label_new_tab") || DEFAULT_SHELL_LABELS.newTab,
      label_stars: field(formData, "label_stars") || DEFAULT_SHELL_LABELS.stars,
      label_breadcrumb:
        field(formData, "label_breadcrumb") ||
        DEFAULT_BREADCRUMB_ARIA_LABEL,
    });
  } catch (e) {
    console.error("[Admin] Save site shell error:", e);
    return { success: false, error: "Failed to save site shell." };
  }

  revalidate();
  return { success: true };
}

/* ─── Nav links ───────────────────────────────────────── */

interface NavLinkValues {
  label: string;
  href: string;
  open_in_new_tab: boolean;
  sort_order: number;
  published: boolean;
}

function parseNavLink(formData: FormData): NavLinkValues {
  return {
    label: field(formData, "label"),
    href: field(formData, "href"),
    open_in_new_tab: formData.get("open_in_new_tab") === "on",
    sort_order: parseInt(field(formData, "sort_order"), 10) || 0,
    published: formData.get("published") === "on",
  };
}

function validateNavLink(values: NavLinkValues): string | null {
  if (!values.label) return "Label is required.";
  if (!values.href) return "Link is required.";
  if (!isValidOptionalHref(values.href) || values.href === "") {
    return "Invalid link. Use /, #, mailto:, tel:, http:// or https://.";
  }
  return null;
}

export async function createNavLink(
  area: NavArea,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const values = parseNavLink(formData);
  const error = validateNavLink(values);
  if (error) return { success: false, error };
  if (!isNavArea(area)) return { success: false, error: "Invalid area." };

  try {
    await createNavLinkRecord({ area, ...values });
  } catch (e) {
    console.error("[Admin] Create nav link error:", e);
    return { success: false, error: "Failed to create link." };
  }

  revalidate();
  return { success: true };
}

export async function updateNavLink(
  id: string,
  area: NavArea,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAuth();
  } catch {
    return { success: false, error: "Authentication required." };
  }

  const values = parseNavLink(formData);
  const error = validateNavLink(values);
  if (error) return { success: false, error };
  if (!isNavArea(area)) return { success: false, error: "Invalid area." };

  try {
    await updateNavLinkRecord(id, { area, ...values });
  } catch (e) {
    console.error("[Admin] Update nav link error:", e);
    return { success: false, error: "Failed to update link." };
  }

  revalidate();
  return { success: true };
}

export async function deleteNavLink(id: string): Promise<void> {
  await requireAuth();
  await deleteNavLinkRecord(id);
  revalidate();
}
