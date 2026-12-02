import {
  getHomeSectionHeadsAdmin,
  getHomeProblemsAdmin,
  getHomeDemosAdmin,
  getHomeServicesAdmin,
  getHomeProcessStepsAdmin,
  getHomeFaqsAdmin,
  getHomeAbout,
  getHomeAboutFactsAdmin,
  getHomeContact,
  getHomeContactWaysAdmin,
  getHomeContactRatesAdmin,
  type HomeSectionHead,
} from "@/lib/supabase/site-content";
import { AdminErrorState } from "@/components/admin";
import {
  TableEditor,
  SingleRowEditor,
  type EditorRow,
} from "@/components/admin/table-editor";
import {
  ABOUT_FIELDS,
  CONTACT_FIELDS,
  DEMOS_TABLE,
  FACTS_TABLE,
  FAQ_TABLE,
  HEAD_KEYS,
  PROBLEMS_TABLE,
  PROCESS_TABLE,
  RATES_TABLE,
  SERVICES_TABLE,
  WAYS_TABLE,
  headFieldsForKey,
  type TableConfig,
} from "@/components/admin/table-editor/table-configs";

export const dynamic = "force-dynamic";

const NAV: { href: string; label: string }[] = [
  { href: "#headings", label: "Section headings" },
  { href: "#problems", label: "Problems" },
  { href: "#demos", label: "Video demos" },
  { href: "#services", label: "Services" },
  { href: "#process", label: "Process steps" },
  { href: "#faq", label: "FAQ" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

/** Row types are plain table records; the editor only needs `id` + columns. */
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

export default async function AdminHomeSectionsPage() {
  let heads: HomeSectionHead[] = [];
  let problems: EditorRow[] = [];
  let demos: EditorRow[] = [];
  let services: EditorRow[] = [];
  let processSteps: EditorRow[] = [];
  let faqs: EditorRow[] = [];
  let about: Record<string, unknown> | null = null;
  let aboutId: string | null = null;
  let facts: EditorRow[] = [];
  let contact: Record<string, unknown> | null = null;
  let contactId: string | null = null;
  let ways: EditorRow[] = [];
  let rates: EditorRow[] = [];
  let error: string | null = null;

  try {
    const [
      headRows,
      problemRows,
      demoRows,
      serviceRows,
      processRows,
      faqRows,
      aboutRow,
      factRows,
      contactRow,
      wayRows,
      rateRows,
    ] = await Promise.all([
      getHomeSectionHeadsAdmin(),
      getHomeProblemsAdmin(),
      getHomeDemosAdmin(),
      getHomeServicesAdmin(),
      getHomeProcessStepsAdmin(),
      getHomeFaqsAdmin(),
      getHomeAbout(),
      getHomeAboutFactsAdmin(),
      getHomeContact(),
      getHomeContactWaysAdmin(),
      getHomeContactRatesAdmin(),
    ]);

    heads = headRows;
    problems = toRows(problemRows);
    demos = toRows(demoRows);
    services = toRows(serviceRows);
    processSteps = toRows(processRows);
    faqs = toRows(faqRows);
    about = aboutRow as Record<string, unknown> | null;
    aboutId = aboutRow?.id ?? null;
    facts = toRows(factRows);
    contact = contactRow as Record<string, unknown> | null;
    contactId = contactRow?.id ?? null;
    ways = toRows(wayRows);
    rates = toRows(rateRows);
  } catch (e) {
    console.error("[Admin] Failed to load landing sections:", e);
    error = e instanceof Error ? e.message : "Failed to load landing sections.";
  }

  const headsByKey = new Map<string, HomeSectionHead>(
    heads.map((head) => [head.key, head]),
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Landing sections</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every block below the hero: headings, problems, demos, services,
          process, FAQ, about and contact.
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
        id="headings"
        title="Section headings"
        description="Intro copy for each block. Leave a field empty to hide that element."
      >
        <div className="space-y-6">
          {HEAD_KEYS.map(({ key, label, description }) => {
            const head = headsByKey.get(key);
            return (
              <div
                key={key}
                className="rounded-md border border-border p-3 sm:p-4"
              >
                <SingleRowEditor
                  table="home_section_heads"
                  fields={headFieldsForKey(key)}
                  values={(head ?? {}) as Record<string, unknown>}
                  id={head?.id ?? null}
                  scopeKey={key}
                  heading={label}
                  description={description}
                />
              </div>
            );
          })}
        </div>
      </SectionCard>

      <ListEditorCard
        id="problems"
        title="Problems"
        description="The “sound familiar?” pain points shown in the grid."
        config={PROBLEMS_TABLE}
        rows={problems}
      />

      <ListEditorCard
        id="demos"
        title="Video demos"
        description="Short screen recordings. Each link opens in a new tab."
        config={DEMOS_TABLE}
        rows={demos}
      />

      <ListEditorCard
        id="services"
        title="Services"
        description="Main service cards and the smaller “also offered” list."
        config={SERVICES_TABLE}
        rows={services}
      />

      <ListEditorCard
        id="process"
        title="Process steps"
        description="The numbered “how it works” steps."
        config={PROCESS_TABLE}
        rows={processSteps}
      />

      <ListEditorCard
        id="faq"
        title="FAQ"
        description="Questions and answers. Unpublished items are hidden."
        config={FAQ_TABLE}
        rows={faqs}
      />

      <SectionCard
        id="about"
        title="About"
        description="Portrait, intro paragraphs, tools list and the fact grid."
      >
        <div className="space-y-6">
          {about ? (
            <SingleRowEditor
              table="home_about"
              fields={ABOUT_FIELDS}
              values={about}
              id={aboutId}
              heading="About content"
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              No about row found. Run the seed migration to create it.
            </p>
          )}

          <div className="border-t border-border pt-6">
            <h3 className="mb-1 text-base font-semibold">Facts</h3>
            <p className="mb-3 text-xs text-muted-foreground">
              The label/value pairs shown beside the about portrait.
            </p>
            <TableEditor config={FACTS_TABLE} rows={facts} />
          </div>
        </div>
      </SectionCard>

      <SectionCard
        id="contact"
        title="Contact"
        description="Email row, form labels, the contact options and the rate strip."
      >
        <div className="space-y-6">
          {contact ? (
            <SingleRowEditor
              table="home_contact"
              fields={CONTACT_FIELDS}
              values={contact}
              id={contactId}
              heading="Contact content"
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              No contact row found. Run the seed migration to create it.
            </p>
          )}

          <div className="border-t border-border pt-6">
            <h3 className="mb-1 text-base font-semibold">Contact options</h3>
            <p className="mb-3 text-xs text-muted-foreground">
              The ways to get in touch, in order. Mark one as the primary
              action.
            </p>
            <TableEditor config={WAYS_TABLE} rows={ways} />
          </div>

          <div className="border-t border-border pt-6">
            <h3 className="mb-1 text-base font-semibold">Rates</h3>
            <p className="mb-3 text-xs text-muted-foreground">
              The rate strip shown near the contact options.
            </p>
            <TableEditor config={RATES_TABLE} rows={rates} />
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
