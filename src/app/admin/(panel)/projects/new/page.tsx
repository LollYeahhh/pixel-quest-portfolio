/**
 * "Add project" page: an empty ProjectForm.
 */
import { PageHeader } from "@/components/admin/PageHeader";
import { requireAdmin } from "@/lib/auth";
import type { Skill } from "@/lib/types";
import { ProjectForm } from "../ProjectForm";

export default async function NewProjectPage() {
  const supabase = await requireAdmin();
  const { data } = await supabase.from("skills").select("*").order("sort_order");

  return (
    <>
      <PageHeader title="Add project" description="Fill in the quest. It appears on every skill page you tick." />
      <div className="p-12">
        <ProjectForm project={null} skills={(data ?? []) as Skill[]} />
      </div>
    </>
  );
}
