import {
  getWorkFindersAdmin,
  getWorkMoreItemsAdmin,
  getWorkPageAdmin,
  getWorkStatsAdmin,
  type WorkFinder,
  type WorkMoreItem,
  type WorkPage,
  type WorkStat,
} from "@/lib/supabase/site-content";
import { AdminErrorState } from "@/components/admin";
import {
  TableEditor,
  type EditorRow,
  type TableConfig,
} from "@/components/admin/table-editor";
import {
  WORK_FINDERS_TABLE,
  WORK_MORE_TABLE,
  WORK_PAGE_GROUPS,
  WORK_STATS_TABLE,
} from "@/components/admin/table-editor/table-configs";
import { WorkPageForm } from "./work-page-form";

export const dynamic = "force-dynamic";

const NAV: { href: string; label: string }[] = [
  { href: "#page", label: "Page copy" },
  { href: "#stats", label: "Hero stats" },
  { href: "#more", label: "More projects" },
  { href: "#finder", label: "Problem cards" },
];

function toRows<T extends { id: string }>(rows: T[]): EditorRow[] {
  return rows as unknown as EditorRow[];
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

function ListEditorCard({
  id,
  title,
  description,
  config,
  rows,
}: {
  id: string;
  title: string;
  description: string;
  config: TableConfig;
  rows: EditorRow[];
}) {
  return (
    <SectionCard id={id} title={title} description={description}>
      <TableEditor config={config} rows={rows} />
    </SectionCard>
  );
}

export default async function AdminWorkPagePage() {
  let page: WorkPage | null = null;
  let stats: EditorRow[] = [];
  let more: EditorRow[] = [];
  let finders: EditorRow[] = [];
  let error: string | null = null;

  try {
    const [pageRow, statRows, moreRows, finderRows] = await Promise.all([
      getWorkPageAdmin(),
      getWorkStatsAdmin(),
      getWorkMoreItemsAdmin(),
      getWorkFindersAdmin(),
    ]);

    page = pageRow;
    stats = toRows(statRows as WorkStat[]);
    more = toRows(moreRows as WorkMoreItem[]);
    finders = toRows(finderRows as WorkFinder[]);
  } catch (e) {
    console.error("[Admin] Failed to load work page:", e);
    error = e instanceof Error ? e.message : "Failed to load the work page.";
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Work page</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The /work index: hero copy, stats, “More projects”, “Start from your
          problem” and the CTA band. Project cards are edited on each project.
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

      <SectionCard
        id="page"
        title="Page copy"
        description="Hero, labels, section headings and the CTA band. Leave a field empty to hide that element."
      >
        {page ? (
          <WorkPageForm
            id={page.id}
            values={page as unknown as Record<string, unknown>}
            groups={WORK_PAGE_GROUPS}
          />
        ) : (
          <p className="text-sm text-muted-foreground">
            No work page row found. Run the seed migration to create it.
          </p>
        )}
      </SectionCard>

      <ListEditorCard
        id="stats"
        title="Hero stats"
        description="The five figures in the hero stat strip. Supports *italic green* in the value."
        config={WORK_STATS_TABLE}
        rows={stats}
      />

      <ListEditorCard
        id="more"
        title="More projects"
        description="The “More from the 54” grid, shown without client names."
        config={WORK_MORE_TABLE}
        rows={more}
      />

      <ListEditorCard
        id="finder"
        title="Problem cards"
        description="The “Start from your problem” cards. The whole card links to the case study."
        config={WORK_FINDERS_TABLE}
        rows={finders}
      />
    </div>
  );
}
