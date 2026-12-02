import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, Plus } from "lucide-react";
import { getProjectById } from "@/lib/supabase/admin";
import { getCaseStudyIdByProject } from "@/lib/supabase/case-study-admin";
import { createClient } from "@/lib/supabase/server";
import { ProjectFormRelations } from "../project-form-relations";

export default async function EditProjectPage(
  props: PageProps<"/admin/projects/[id]">,
) {
  const { id } = await props.params;
  let project;
  try {
    project = await getProjectById(id);
  } catch {
    notFound();
  }
  if (!project) notFound();

  const supabase = await createClient();
  const [{ data: videos }, { data: testimonials }, caseStudyId] =
    await Promise.all([
      supabase
        .from("videos")
        .select("id, title, provider")
        .order("created_at", { ascending: false }),
      supabase
        .from("testimonials")
        .select("id, client_name, company")
        .order("sort_order", { ascending: true }),
      getCaseStudyIdByProject(id),
    ]);

  return (
    <div className="space-y-12">
      <div>
        <h1 className="text-2xl font-bold">Edit: {project.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {project.published ? "Published" : "Draft"} · /work/{project.slug}
        </p>
      </div>

      <section className="rounded-lg border border-border p-4 sm:p-6">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-lg font-semibold">Case study page</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          The full <code>/work/{project.slug}</code> study: hero, video, KPIs,
          sections and blocks.
        </p>
        <div className="mt-3">
          {caseStudyId ? (
            <Link
              href={`/admin/case-studies/${caseStudyId}`}
              className="text-sm font-medium text-primary hover:underline"
            >
              Edit case study →
            </Link>
          ) : (
            <Link
              href="/admin/case-studies"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              <Plus className="h-4 w-4" />
              Create case study
            </Link>
          )}
        </div>
      </section>

      <ProjectFormRelations
        project={project}
        videos={(videos ?? []).map((video) => ({
          id: video.id,
          label: `${video.title} (${video.provider})`,
        }))}
        testimonials={(testimonials ?? []).map((testimonial) => ({
          id: testimonial.id,
          label: `${testimonial.client_name}${testimonial.company ? ` · ${testimonial.company}` : ""}`,
        }))}
      />
    </div>
  );
}
