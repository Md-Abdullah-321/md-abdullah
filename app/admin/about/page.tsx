import { AdminErrorState } from "@/components/admin";
import {
  getAboutItemsAdmin,
  getAboutPageAdmin,
} from "@/lib/supabase/about-admin";
import {
  groupAboutItems,
  type AboutItem,
  type AboutPage,
} from "@/lib/supabase/about-content";
import {
  ABOUT_ITEM_CONFIGS,
  ABOUT_PAGE_GROUPS,
} from "@/components/admin/table-editor/table-configs";
import { AboutPageCard } from "./about-page-card";
import {
  AboutItemsEditor,
  type AboutEditorRow,
} from "./about-items-editor";

export const dynamic = "force-dynamic";

const NAV: { href: string; label: string }[] = [
  { href: "#hero", label: "Hero" },
  { href: "#stats", label: "Stats & meta" },
  { href: "#timeline", label: "Timeline" },
  { href: "#think", label: "How I think" },
  { href: "#process", label: "How it works" },
  { href: "#video", label: "Intro video" },
  { href: "#background", label: "Background" },
  { href: "#cta", label: "CTA band" },
  { href: "#seo", label: "SEO" },
];

function group(id: string) {
  return ABOUT_PAGE_GROUPS.find((entry) => entry.id === id);
}

function toRows(rows: AboutItem[]): AboutEditorRow[] {
  return rows as unknown as AboutEditorRow[];
}

function SectionCard({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-6 rounded-lg border border-border p-4 sm:p-6"
    >
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default async function AdminAboutPage() {
  let page: AboutPage | null = null;
  let items = groupAboutItems([]);
  let error: string | null = null;

  try {
    const [pageRow, itemRows] = await Promise.all([
      getAboutPageAdmin(),
      getAboutItemsAdmin(),
    ]);
    page = pageRow;
    items = groupAboutItems(itemRows);
  } catch (e) {
    console.error("[Admin] Failed to load about page:", e);
    error = e instanceof Error ? e.message : "Failed to load the about page.";
  }

  const values = (page ?? {}) as unknown as Record<string, unknown>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">About page</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The /about page: hero, timeline, how I think, process, intro video,
          background and the CTA band. Each card saves on its own.
        </p>
      </div>

      {error && <AdminErrorState message={error} />}

      <nav className="flex flex-wrap gap-2">
        {NAV.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            {item.label}
          </a>
        ))}
      </nav>

      {page ? (
        <>
          {group("hero") && (
            <SectionCard
              id="hero"
              title="Hero"
              description="Breadcrumb, headline, sub, buttons, portrait image and the name/role tag. Empty fields are hidden."
            >
              <AboutPageCard
                id={page.id}
                group={group("hero")!}
                values={values}
              />
            </SectionCard>
          )}

          <SectionCard
            id="stats"
            title="Stats & hero meta"
            description="The five-up track-record strip and the small meta lines under the hero buttons."
          >
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold">Stats strip</h3>
                <p className="mb-3 text-xs text-muted-foreground">
                  Value supports *italic green*; label is the line beneath it.
                </p>
                <AboutItemsEditor
                  config={ABOUT_ITEM_CONFIGS.stat}
                  rows={toRows(items.stat)}
                />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Hero meta lines</h3>
                <p className="mb-3 text-xs text-muted-foreground">
                  Use **double asterisks** to bold part of a line.
                </p>
                <AboutItemsEditor
                  config={ABOUT_ITEM_CONFIGS.meta}
                  rows={toRows(items.meta)}
                />
              </div>
            </div>
          </SectionCard>

          {group("timeline") && (
            <SectionCard
              id="timeline"
              title="Timeline"
              description="The “How I got here” heading and its numbered entries."
            >
              <div className="space-y-6">
                <AboutPageCard
                  id={page.id}
                  group={group("timeline")!}
                  values={values}
                />
                <AboutItemsEditor
                  config={ABOUT_ITEM_CONFIGS.timeline}
                  rows={toRows(items.timeline)}
                />
              </div>
            </SectionCard>
          )}

          {group("think") && (
            <SectionCard
              id="think"
              title="How I think"
              description="Section copy and the two list cards: “I automate” and “I leave with your team”."
            >
              <div className="space-y-6">
                <AboutPageCard
                  id={page.id}
                  group={group("think")!}
                  values={values}
                />
                <div>
                  <h3 className="text-sm font-semibold">I automate</h3>
                  <p className="mb-3 text-xs text-muted-foreground">
                    Bullets in the dark card.
                  </p>
                  <AboutItemsEditor
                    config={ABOUT_ITEM_CONFIGS.automate}
                    rows={toRows(items.automate)}
                  />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">
                    I leave with your team
                  </h3>
                  <p className="mb-3 text-xs text-muted-foreground">
                    Bullets in the white card.
                  </p>
                  <AboutItemsEditor
                    config={ABOUT_ITEM_CONFIGS.leave}
                    rows={toRows(items.leave)}
                  />
                </div>
              </div>
            </SectionCard>
          )}

          {group("process") && (
            <SectionCard
              id="process"
              title="How it works"
              description="The four-step process heading and its numbered steps."
            >
              <div className="space-y-6">
                <AboutPageCard
                  id={page.id}
                  group={group("process")!}
                  values={values}
                />
                <AboutItemsEditor
                  config={ABOUT_ITEM_CONFIGS.step}
                  rows={toRows(items.step)}
                />
              </div>
            </SectionCard>
          )}

          {group("video") && (
            <SectionCard
              id="video"
              title="Intro video"
              description="The “Meet me first” heading and the click-to-play player. The embed URL must be https."
            >
              <AboutPageCard
                id={page.id}
                group={group("video")!}
                values={values}
              />
            </SectionCard>
          )}

          {group("background") && (
            <SectionCard
              id="background"
              title="Background"
              description="The study & languages heading, the optional note and the “Tools I use” disclosure."
            >
              <div className="space-y-6">
                <AboutPageCard
                  id={page.id}
                  group={group("background")!}
                  values={values}
                />
                <div>
                  <h3 className="text-sm font-semibold">Background cards</h3>
                  <p className="mb-3 text-xs text-muted-foreground">
                    The small label, bold title and detail line for each card.
                  </p>
                  <AboutItemsEditor
                    config={ABOUT_ITEM_CONFIGS.background}
                    rows={toRows(items.background)}
                  />
                </div>
              </div>
            </SectionCard>
          )}

          {group("cta") && (
            <SectionCard
              id="cta"
              title="CTA band"
              description="The dark “Let’s talk” band at the bottom of the page."
            >
              <AboutPageCard
                id={page.id}
                group={group("cta")!}
                values={values}
              />
            </SectionCard>
          )}

          {group("seo") && (
            <SectionCard
              id="seo"
              title="SEO"
              description="Search title and description, plus the social sharing image."
            >
              <AboutPageCard
                id={page.id}
                group={group("seo")!}
                values={values}
              />
            </SectionCard>
          )}
        </>
      ) : (
        <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No about page row found. Run the seed migration to create it.
        </p>
      )}
    </div>
  );
}
