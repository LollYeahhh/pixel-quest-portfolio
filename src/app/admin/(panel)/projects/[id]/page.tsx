/**
 * "Edit project" page: the ProjectForm filled with one project.
 */
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/PageHeader";
import { requireAdmin } from "@/lib/auth";
import type { Project, Skill } from "@/lib/types";
import { DeleteProjectButton } from "../DeleteProjectButton";
import { ProjectForm } from "../ProjectForm";

type Props = {
  params: Promise<{ id: string }>;
  /** ?saved=published|draft is added by saveProject after a successful save. */
  searchParams: Promise<{ saved?: string }>;
};

export default async function EditProjectPage({ params, searchParams }: Props) {
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  const supabase = await requireAdmin();

  const [{ data: project }, { data: skills }] = await Promise.all([
    supabase.from("projects").select("*").eq("id", id).maybeSingle(),
    supabase.from("skills").select("*").order("sort_order"),
  ]);
  if (!project) notFound();

  return (
    <>
      <PageHeader
        title="Edit project"
        description={`Editing “${project.title}”. Changes go live when you press Save.`}
        actions={<DeleteProjectButton id={project.id} title={project.title} />}
      />
      <div className="p-12">
        {/* The key changes after every save, so the form restarts with the saved data
            (including newly uploaded images) instead of keeping stale state. */}
        <ProjectForm
          key={project.updated_at}
          project={project as Project}
          skills={(skills ?? []) as Skill[]}
          notice={saved === "published" ? "Saved and live." : saved === "draft" ? "Saved as draft." : undefined}
        />
      </div>
    </>
  );
}
