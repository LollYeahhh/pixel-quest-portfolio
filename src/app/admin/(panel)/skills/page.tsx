/**
 * Skills manager (Figma: "ADMIN · Skills").
 * Loads skills and counts; the editing happens in SkillsEditor.
 */
import { PageHeader } from "@/components/admin/PageHeader";
import { requireAdmin } from "@/lib/auth";
import type { Skill } from "@/lib/types";
import { SkillsEditor } from "./SkillsEditor";

export default async function SkillsPage() {
  const supabase = await requireAdmin();

  const [{ data: skills }, { data: projects }, { count: photoCount }] = await Promise.all([
    supabase.from("skills").select("*").order("sort_order"),
    supabase.from("projects").select("skill_slugs"),
    supabase.from("photos").select("id", { count: "exact", head: true }),
  ]);

  // How many projects each skill page shows. Photography counts photos instead.
  const counts: Record<string, string> = {};
  for (const skill of (skills ?? []) as Skill[]) {
    const total = (projects ?? []).filter((p) => p.skill_slugs.includes(skill.slug)).length;
    counts[skill.id] = skill.slug === "photo" ? `${photoCount ?? 0} photos` : `${total} projects`;
  }

  return (
    <>
      <PageHeader
        title="Skills"
        description="These are the items in the Skills ▾ dropdown. Use ▲▼ to reorder."
      />
      <div className="p-12">
        <SkillsEditor skills={(skills ?? []) as Skill[]} counts={counts} />
      </div>
    </>
  );
}
