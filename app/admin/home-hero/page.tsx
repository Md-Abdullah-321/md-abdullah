import {
  getHomeHero,
  getHomeStatsAdmin,
  getTestimonialOptions,
  type HomeHeroWithTrust,
  type HomeStat,
  type TestimonialOption,
} from "@/lib/supabase/site-content";
import { HomeHeroForm } from "./home-hero-form";
import { HomeStatsManager } from "./home-stats-manager";

export const dynamic = "force-dynamic";

export default async function AdminHomeHeroPage() {
  let hero: HomeHeroWithTrust | null = null;
  let stats: HomeStat[] = [];
  let testimonials: TestimonialOption[] = [];
  let error: string | null = null;

  try {
    [hero, stats, testimonials] = await Promise.all([
      getHomeHero(),
      getHomeStatsAdmin(),
      getTestimonialOptions(),
    ]);
  } catch (e) {
    console.error("[Admin] Failed to load home hero:", e);
    error = e instanceof Error ? e.message : "Failed to load home hero.";
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold">Home hero</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Hero copy, calls to action, the video facade, trust quote and the
          stat strip.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <section>
        <h2 className="mb-4 text-lg font-semibold">Hero content</h2>
        {hero ? (
          <HomeHeroForm hero={hero} testimonials={testimonials} />
        ) : (
          <p className="text-sm text-muted-foreground">
            No home hero row found. Run the seed migration to create it.
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-1 text-lg font-semibold">Stat strip</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Add, edit, reorder, publish or remove the trust stats.
        </p>
        <HomeStatsManager stats={stats} />
      </section>
    </div>
  );
}
