/**
 * Projects table (Figma: "ADMIN · Projects").
 *
 * Filtering and search live in the URL (?skill=uiux&q=farm), so they work
 * without client JavaScript and a filtered view can be bookmarked.
 */
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { requireAdmin } from "@/lib/auth";
import type { Project, Skill } from "@/lib/types";
import { cx } from "@/lib/utils";
import { setFeatured } from "./actions";
import { DeleteProjectButton } from "./DeleteProjectButton";

type Props = { searchParams: Promise<{ skill?: string; q?: string }> };

export default async function ProjectsPage({ searchParams }: Props) {
  const { skill = "", q = "" } = await searchParams;
  const supabase = await requireAdmin();

  const [{ data: projectData }, { data: skillData }] = await Promise.all([
    supabase.from("projects").select("*").order("sort_order").order("updated_at", { ascending: false }),
    supabase.from("skills").select("*").order("sort_order"),
  ]);
  const allProjects = (projectData ?? []) as Project[];
  const skills = (skillData ?? []) as Skill[];
  const skillName = (slug: string) => skills.find((s) => s.slug === slug)?.name ?? slug;

  // Filter in JavaScript: a portfolio has a few dozen rows at most.
  const projects = allProjects.filter(
    (p) =>
      (!skill || p.skill_slugs.includes(skill)) &&
      (!q || p.title.toLowerCase().includes(q.toLowerCase())),
  );

  /** Builds a filter link that keeps the current search text. */
  const filterHref = (slug: string) => {
    const params = new URLSearchParams();
    if (slug) params.set("skill", slug);
    if (q) params.set("q", q);
    return `/admin/projects${params.size ? `?${params}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title="Projects"
        description="Add, edit, hide or delete the quests shown on the site."
        actions={<Link href="/admin/projects/new" className="btn btn-primary">+ Add project</Link>}
      />

      <div className="space-y-6 p-12">
        <div className="flex flex-wrap items-center gap-3">
          {/* Skill filter chips */}
          <Link href={filterHref("")} className={cx("chip", !skill && "chip-active")}>All {allProjects.length}</Link>
          {skills.map((s) => (
            <Link key={s.slug} href={filterHref(s.slug)} className={cx("chip", skill === s.slug && "chip-active")}>
              {s.name} {allProjects.filter((p) => p.skill_slugs.includes(s.slug)).length}
            </Link>
          ))}

          {/* Search: a plain GET form updates ?q= in the URL. */}
          <form className="ml-auto" role="search">
            {skill && <input type="hidden" name="skill" value={skill} />}
            <input name="q" defaultValue={q} placeholder="⌕ Search title…" aria-label="Search projects" className="input w-64 py-2" />
          </form>
        </div>

        <div className="panel overflow-x-auto p-0">
          <table className="w-full text-left">
            <thead className="border-b-2 border-line font-label text-[9px] uppercase text-muted">
              <tr>
                <th className="p-4">Project</th>
                <th className="p-4">Skills</th>
                <th className="p-4">Status</th>
                <th className="p-4">Featured</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id} className="border-b-2 border-line last:border-0 hover:bg-raised">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="size-10 shrink-0 border-2 border-line bg-inset bg-cover bg-center"
                        style={project.images[0] ? { backgroundImage: `url(${project.images[0]})` } : undefined}
                      />
                      <div>
                        <p className="font-semibold">{project.title}</p>
                        <p className="text-sm text-muted">{project.type}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-muted">{project.skill_slugs.map(skillName).join(" · ")}</td>
                  <td className="p-4"><StatusBadge status={project.status} /></td>
                  <td className="p-4">
                    <form action={setFeatured.bind(null, project.id, !project.featured)}>
                      <button
                        aria-pressed={project.featured}
                        aria-label={`Feature ${project.title} on home`}
                        className={cx("text-xl", project.featured ? "text-yellow" : "text-line hover:text-muted")}
                      >
                        ★
                      </button>
                    </form>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/projects/${project.id}`} className="icon-btn" aria-label={`Edit ${project.title}`}>✎</Link>
                      <DeleteProjectButton id={project.id} title={project.title} />
                    </div>
                  </td>
                </tr>
              ))}
              {projects.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-muted">No projects match this filter.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
