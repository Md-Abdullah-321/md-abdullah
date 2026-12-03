import {
  getProofBarAdmin,
  getProofBarTestimonialOptions,
  type ProofBar,
  type ProofBarTestimonialOption,
} from "@/lib/supabase/proof-bar-content";
import { AdminErrorState } from "@/components/admin";
import { ProofBarForm } from "./proof-bar-form";

export const dynamic = "force-dynamic";

export default async function AdminProofBarPage() {
  let bar: ProofBar | null = null;
  let testimonials: ProofBarTestimonialOption[] = [];
  let error: string | null = null;

  try {
    [bar, testimonials] = await Promise.all([
      getProofBarAdmin(),
      getProofBarTestimonialOptions(),
    ]);
  } catch (e) {
    console.error("[Admin] Failed to load proof bar:", e);
    error = e instanceof Error ? e.message : "Failed to load the proof bar.";
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Proof bar</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The compact credibility band just under the hero: Upwork standing,
          projects, experience and optional short quotes. Empty fields render
          nothing.
        </p>
      </div>

      {error && <AdminErrorState message={error} />}

      {bar ? (
        <ProofBarForm bar={bar} testimonials={testimonials} />
      ) : (
        !error && (
          <p className="text-sm text-muted-foreground">
            No proof bar row found. Run migration 044 to create it.
          </p>
        )
      )}
    </div>
  );
}
