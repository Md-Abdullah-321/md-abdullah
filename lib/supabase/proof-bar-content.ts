/**
 * Proof bar (home band under the hero) content access.
 *
 * Public getters use the cookie-free client and never throw (null / [] on
 * error); every result is memoized per request with React `cache()`. Admin
 * reads and mutations use the cookie-based client and throw so the calling
 * server action can surface a message.
 */

import { cache } from "react";
import { createClient } from "./server";
import { createPublicClient } from "./public";

export interface ProofBar {
  id: string;
  enabled: boolean;
  aria_label: string;
  upwork_badge: string | null;
  upwork_job_success: string | null;
  upwork_rating: string | null;
  upwork_reviews: string | null;
  upwork_url: string | null;
  upwork_link_label: string;
  projects_completed: string | null;
  projects_label: string;
  years_experience: string | null;
  years_label: string;
  hours_worked: string | null;
  hours_label: string;
  job_success_label: string;
  reviews_label: string;
  reviews_heading: string;
  show_testimonials: boolean;
  testimonials_limit: number;
  updated_at: string;
}

export interface ProofBarReview {
  id: string;
  client_name: string;
  text: string;
  source_label: string | null;
}

export interface ProofBarTestimonialOption {
  id: string;
  client_name: string;
  show_in_proof_bar: boolean;
}

interface ProofBarReviewRow {
  id: string;
  client_name: string | null;
  quote: string | null;
  home_excerpt: string | null;
  highlight_text: string | null;
  source_label: string | null;
}

function textOrNull(value: string | null | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed === "" ? null : trimmed;
}

/** Cut a quote at a sentence end (or a word) so the card does not trail off mid-word. */
export function trimProofQuote(text: string, max = 220): string {
  const clean = text.replace(/\s+/g, " ").replace(/[.…]+$/g, "").trim();
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max + 1);
  const sentence = slice.match(/^(.*[.!?])(?:\s|$)/);
  if (sentence && sentence[1].length >= Math.floor(max * 0.45)) {
    return sentence[1].trim();
  }
  const word = slice.replace(/\s+\S*$/, "").trim();
  return `${word || slice.trim()}…`;
}

/** The single `proof_bar` row, cached per request. Null on error or missing. */
export const getProofBar = cache(async (): Promise<ProofBar | null> => {
  try {
    const { data, error } = await createPublicClient()
      .from("proof_bar")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    return data as ProofBar;
  } catch {
    return null;
  }
});

/** Published testimonials flagged for the proof bar, ordered, capped at `limit`. */
export const getProofBarReviews = cache(
  async (limit: number): Promise<ProofBarReview[]> => {
    if (!Number.isFinite(limit) || limit <= 0) return [];
    try {
      const { data, error } = await createPublicClient()
        .from("testimonials")
        .select(
          "id, client_name, quote, home_excerpt, highlight_text, source_label",
        )
        .eq("published", true)
        .eq("show_in_proof_bar", true)
        .order("sort_order", { ascending: true })
        .limit(limit);

      if (error || !data) return [];

      const reviews: ProofBarReview[] = [];
      for (const row of data as ProofBarReviewRow[]) {
        const text =
          textOrNull(row.home_excerpt) ??
          textOrNull(row.highlight_text) ??
          (row.quote ?? "").trim();
        if (!text) continue;
        reviews.push({
          id: row.id,
          client_name: (row.client_name ?? "").trim(),
          text: trimProofQuote(text),
          source_label: textOrNull(row.source_label),
        });
      }
      return reviews;
    } catch {
      return [];
    }
  },
);

/* ─── Admin reads / mutations (throw) ─────────────────── */

/** The proof bar row for the admin editor. Throws on error. */
export async function getProofBarAdmin(): Promise<ProofBar | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("proof_bar")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return (data as ProofBar | null) ?? null;
}

/** Published testimonials offered in the proof bar checklist. */
export async function getProofBarTestimonialOptions(): Promise<
  ProofBarTestimonialOption[]
> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("testimonials")
    .select("id, client_name, show_in_proof_bar")
    .eq("published", true)
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return (data ?? []) as ProofBarTestimonialOption[];
}

export async function updateProofBar(
  id: string,
  values: Record<string, unknown>,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("proof_bar")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

/** Set `show_in_proof_bar` on every published testimonial in one pass. */
export async function setProofBarTestimonials(
  optionIds: string[],
  selectedIds: string[],
): Promise<void> {
  const selected = new Set(selectedIds);
  const supabase = await createClient();
  const results = await Promise.all(
    optionIds.map((id) =>
      supabase
        .from("testimonials")
        .update({ show_in_proof_bar: selected.has(id) })
        .eq("id", id),
    ),
  );
  const failed = results.find((result) => result.error);
  if (failed?.error) throw failed.error;
}
