import Image from "next/image";
import Link from "next/link";
import type {
  HomeDemo,
  ShellLabels,
  WorkFinder,
  WorkMoreItem,
  WorkPage,
  WorkProject,
  WorkProjects,
  WorkStat,
} from "@/lib/supabase/site-content";
import { renderInline } from "@/lib/content/inline";
import { PageCrumb } from "./page-crumb";
import { SectionHead } from "./section-head";
import { DemoStrip } from "./demo-strip";
import { CtaBand } from "./cta-band";

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 4l14 8-14 8z" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    >
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

interface WorkIndexProps {
  page: WorkPage;
  stats: WorkStat[];
  more: WorkMoreItem[];
  finders: WorkFinder[];
  projects: WorkProjects;
  demos: HomeDemo[];
  demoLinkNote: string | null;
  demoLinkLabel: string | null;
  demoLinkHref: string | null;
  labels: ShellLabels;
}

function MetricTiles({
  metrics,
  id,
}: {
  metrics: WorkProject["metrics"];
  id: string;
}) {
  if (metrics.length === 0) return null;

  return (
    <div className="rd-mtiles">
      {metrics.slice(0, 3).map((metric, index) => (
        <div className="rd-mt" key={`${id}-${index}`}>
          <b>{renderInline(metric.value)}</b>
          <span>{renderInline(metric.label)}</span>
        </div>
      ))}
    </div>
  );
}

function ProjectDl({
  project,
  labels,
}: {
  project: WorkProject;
  labels: ShellLabels;
}) {
  if (!project.goal && !project.built && !project.result) return null;

  return (
    <dl>
      {project.goal && (
        <div>
          <dt>{labels.goal}</dt>
          <dd>{renderInline(project.goal)}</dd>
        </div>
      )}
      {project.built && (
        <div>
          <dt>{labels.built}</dt>
          <dd>{renderInline(project.built)}</dd>
        </div>
      )}
      {project.result && (
        <div>
          <dt>{labels.result}</dt>
          <dd>{renderInline(project.result)}</dd>
        </div>
      )}
    </dl>
  );
}

function FeaturedBlock({
  project,
  page,
  labels,
}: {
  project: WorkProject;
  page: WorkPage;
  labels: ShellLabels;
}) {
  return (
    <div className="rd-wk-feat">
      <Link
        className="rd-hvideo"
        href={project.href}
        aria-label={`${page.read_label ?? labels.readCase} ${labels.for} ${project.title}`}
      >
        {project.image_url ? (
          <div className="rd-pimg" aria-hidden="true">
            <Image
              src={project.image_url}
              alt=""
              fill
              priority
              sizes="(max-width: 1020px) 100vw, 620px"
            />
          </div>
        ) : null}
        <div className="rd-ptxt">
          {project.kicker && <small>{project.kicker}</small>}
          {project.visual_title && (
            <b className="rd-video-title">{renderInline(project.visual_title)}</b>
          )}
          {project.visual_text && (
            <span className="rd-sm">{project.visual_text}</span>
          )}
        </div>
        <span className="rd-pplay" aria-hidden="true">
          <PlayIcon />
        </span>
      </Link>

      <div className="rd-wk-body">
        {(page.featured_badge_label || project.badges.length > 0) && (
          <div className="rd-wk-tagrow">
            {page.featured_badge_label && (
              <span className="rd-wk-badge rd-wk-g">
                {page.featured_badge_label}
              </span>
            )}
            {project.badges.map((badge) => (
              <span className="rd-wk-badge" key={badge}>
                {badge}
              </span>
            ))}
          </div>
        )}

        <h2>{renderInline(project.title)}</h2>

        <ProjectDl project={project} labels={labels} />
        <MetricTiles metrics={project.metrics} id={project.id} />

        <div className="rd-wk-foot">
          {page.read_label && (
            <Link className="rd-wk-go" href={project.href}>
              {page.read_label}
            </Link>
          )}
          {page.walkthrough_label && project.walkthrough_url && (
            <a
              className="rd-wk-go"
              href={project.walkthrough_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {page.walkthrough_label} <ExternalIcon />
              <span className="rd-sr">{labels.newTab}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function CaseCard({
  project,
  page,
  labels,
}: {
  project: WorkProject;
  page: WorkPage;
  labels: ShellLabels;
}) {
  const isTile = project.chips.length > 0;

  return (
    <article className={`rd-wk-case${isTile ? " rd-wk-wide" : ""}`}>
      {isTile ? (
        <div className="rd-wk-shot">
          <div className="rd-wk-tile">
            {project.kicker && <span className="rd-wk-cat">{project.kicker}</span>}
            <div className="rd-wk-tchips">
              {project.chips.map((chip) => (
                <i key={chip}>{chip}</i>
              ))}
            </div>
          </div>
        </div>
      ) : project.visual_title ? (
        <div className="rd-wk-shot">
          <div className="rd-wk-vpost">
            {project.kicker && <small>{project.kicker}</small>}
            <b>{renderInline(project.visual_title)}</b>
            {project.walkthrough_url && (
              <span className="rd-wk-dplay rd-dplay" aria-hidden="true">
                <PlayIcon />
              </span>
            )}
          </div>
        </div>
      ) : null}

      <div className="rd-wk-body">
        {(project.client || project.meta) && (
          <div className="rd-wk-client">
            {project.client && <span>{project.client}</span>}
            {project.meta && <span className="rd-wk-mk">{project.meta}</span>}
          </div>
        )}

        <h3>{renderInline(project.title)}</h3>

        <ProjectDl project={project} labels={labels} />
        <MetricTiles metrics={project.metrics} id={project.id} />

        <div className="rd-wk-foot">
          <div className="rd-wk-links">
            {page.read_label && (
              <Link href={project.href}>
                {page.read_label}
                <span className="rd-sr">
                  {` ${labels.for} ${project.title}`}
                </span>
              </Link>
            )}
            {page.walkthrough_label && project.walkthrough_url && (
              <a
                className="rd-wk-ghost"
                href={project.walkthrough_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {page.walkthrough_label}
                <ExternalIcon />
                <span className="rd-sr">
                  {` ${labels.for} ${project.title} ${labels.newTab}`}
                </span>
              </a>
            )}
            {page.website_label && project.website_url && (
              <a
                className="rd-wk-ghost"
                href={project.website_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {page.website_label}
                <ExternalIcon />
                <span className="rd-sr">
                  {` ${labels.for} ${project.title} ${labels.newTab}`}
                </span>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

function Hero({
  page,
  stats,
  breadcrumbLabel,
}: {
  page: WorkPage;
  stats: WorkStat[];
  breadcrumbLabel: { home: string; aria: string };
}) {
  return (
    <section className="rd-wk-phero rd-dark">
      <div className="rd-wrap">
        <PageCrumb
          homeLabel={page.breadcrumb_home_label || breadcrumbLabel.home}
          currentLabel={page.breadcrumb_label ?? ""}
          ariaLabel={breadcrumbLabel.aria}
        />
        {page.eyebrow && <span className="rd-eyebrow">{page.eyebrow}</span>}
        {page.heading && <h1>{renderInline(page.heading)}</h1>}
        {page.sub && <p className="rd-sub">{renderInline(page.sub)}</p>}

        {stats.length > 0 && (
          <div className="rd-stats">
            {stats.map((stat) => (
              <div className="rd-stat" key={stat.id}>
                <b>{renderInline(stat.value)}</b>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function MoreSection({ page, items }: { page: WorkPage; items: WorkMoreItem[] }) {
  if (items.length === 0) return null;

  return (
    <section id="more" className="rd-section rd-light rd-wk-more-sec">
      <div className="rd-wrap">
        <SectionHead
          eyebrow={page.more_eyebrow}
          heading={page.more_heading}
          lead={page.more_lead}
        />

        <div className="rd-wk-moregrid">
          {items.map((item) => (
            <div className="rd-wk-morei" key={item.id}>
              {item.tag && <small>{item.tag}</small>}
              <b>{item.title}</b>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinderSection({
  page,
  finders,
}: {
  page: WorkPage;
  finders: WorkFinder[];
}) {
  if (finders.length === 0) return null;

  return (
    <section id="finder" className="rd-section rd-light">
      <div className="rd-wrap">
        <SectionHead
          eyebrow={page.finder_eyebrow}
          heading={page.finder_heading}
          lead={page.finder_lead}
        />

        <div className="rd-wk-finder">
          {finders.map((finder) => (
            <Link className="rd-wk-fnd" href={finder.href} key={finder.id}>
              {finder.kicker && <small>{finder.kicker}</small>}
              <h3>{finder.title}</h3>
              {finder.text && <p>{finder.text}</p>}
              {finder.link_label && (
                <span className="rd-wk-to">{finder.link_label}</span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WorkIndexView({
  page,
  stats,
  more,
  finders,
  projects,
  demos,
  demoLinkNote,
  demoLinkLabel,
  demoLinkHref,
  labels,
}: WorkIndexProps) {
  const hasCases = projects.featured || projects.cases.length > 0;

  return (
    <>
      <Hero
        page={page}
        stats={stats}
        breadcrumbLabel={{
          home: labels.breadcrumbHome,
          aria: labels.breadcrumb,
        }}
      />

      {hasCases && (
        <section className="rd-wk-work rd-dark">
          <div className="rd-wrap">
            {projects.featured && (
              <FeaturedBlock
                project={projects.featured}
                page={page}
                labels={labels}
              />
            )}

            {projects.cases.length > 0 && (
              <div className="rd-wk-cases">
                {projects.cases.map((project) => (
                  <CaseCard
                    project={project}
                    page={page}
                    labels={labels}
                    key={project.id}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      <MoreSection page={page} items={more} />

      <FinderSection page={page} finders={finders} />

      <DemoStrip
        demos={demos}
        eyebrow={page.demos_eyebrow}
        heading={page.demos_heading}
        lead={page.demos_lead}
        linkNote={demoLinkNote}
        linkLabel={demoLinkLabel}
        linkHref={demoLinkHref}
        newTabLabel={labels.newTab}
      />

      <CtaBand
        eyebrow={page.cta_eyebrow}
        heading={page.cta_heading}
        lead={page.cta_lead}
        primaryLabel={page.cta_primary_label}
        primaryHref={page.cta_primary_href}
        secondaryLabel={page.cta_secondary_label}
        secondaryHref={page.cta_secondary_href}
        secondaryNewTab={page.cta_secondary_new_tab}
      />
    </>
  );
}
