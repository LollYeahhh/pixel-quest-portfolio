/**
 * Admin dashboard (Figma: "ADMIN · Dashboard").
 * Numbers at a glance, quick actions, latest projects and homepage switches.
 */
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { requireAdmin } from "@/lib/auth";
import type { HomepageSection, Project, Skill } from "@/lib/types";
import { toggleSection } from "./homepage/actions";

export default async function DashboardPage() {
  const supabase = await requireAdmin();

  // All queries are independent, so run them at the same time.
  const [projects, skills, photos, unread, sections] = await Promise.all([
    supabase.from("projects").select("id, title, skill_slugs, status, images").order("updated_at", { ascending: false }),
    supabase.from("skills").select("slug, name, in_dropdown"),
    supabase.from("photos").select("id", { count: "exact", head: true }),
    supabase.from("messages").select("id", { count: "exact", head: true }).eq("is_read", false).eq("archived", false),
    supabase.from("homepage_sections").select("*").order("sort_order"),
  ]);

  const projectRows = (projects.data ?? []) as Pick<Project, "id" | "title" | "skill_slugs" | "status" | "images">[];
  const published = projectRows.filter((p) => p.status === "published").length;

  // Show skill names ("UI/UX Design") instead of their slugs ("uiux").
  const skillRows = (skills.data ?? []) as Pick<Skill, "slug" | "name" | "in_dropdown">[];
  const skillName = (slug: string) => skillRows.find((s) => s.slug === slug)?.name ?? slug;

  const stats = [
    { label: "Projects", value: projectRows.length, note: `${published} live · ${projectRows.length - published} not live`, color: "border-t-yellow" },
    { label: "Skills", value: skillRows.filter((s) => s.in_dropdown).length, note: "in the dropdown", color: "border-t-blue" },
    { label: "Photos", value: photos.count ?? 0, note: "on the Photography page", color: "border-t-pink" },
    { label: "Messages", value: unread.count ?? 0, note: "unread", color: "border-t-green" },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="Good to see you, Erik. Here is what is live on the site." />

      <div className="space-y-8 p-12">
        {/* Stat cards */}
        <section className="grid grid-cols-2 gap-6 xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className={`panel border-t-8 ${stat.color}`}>
              <p className="font-label text-[10px] uppercase text-muted">{stat.label}</p>
              <p className="font-display text-6xl leading-none">{stat.value}</p>
              <p className="text-sm text-muted">{stat.note}</p>
            </div>
          ))}
        </section>

        {/* Quick actions */}
        <section className="flex flex-wrap gap-4">
          <Link href="/admin/projects/new" className="btn btn-primary">+ New project</Link>
          <Link href="/admin/media" className="btn btn-ghost">⇪ Upload photos</Link>
          <Link href="/admin/skills" className="btn btn-ghost">+ Add skill</Link>
        </section>

        <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
          {/* Recent projects */}
          <section className="panel">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="panel-title mb-0">Recent projects</h2>
              <Link href="/admin/projects" className="link">View all →</Link>
            </div>
            <ul>
              {projectRows.slice(0, 6).map((project) => (
                <li key={project.id} className="flex items-center gap-4 border-t-2 border-line py-3">
                  <div
                    className="size-10 shrink-0 border-2 border-line bg-inset bg-cover bg-center"
                    style={project.images[0] ? { backgroundImage: `url(${project.images[0]})` } : undefined}
                  />
                  <Link href={`/admin/projects/${project.id}`} className="flex-1 hover:text-yellow">
                    <span className="block font-semibold">{project.title}</span>
                    <span className="block text-sm text-muted">{project.skill_slugs.map(skillName).join(" · ")}</span>
                  </Link>
                  <StatusBadge status={project.status} />
                </li>
              ))}
              {projectRows.length === 0 && <li className="text-muted">No projects yet.</li>}
            </ul>
          </section>

          {/* Homepage section switches: each one is a tiny form, so no JavaScript is needed. */}
          <section className="panel">
            <h2 className="panel-title">Homepage sections</h2>
            <ul>
              {((sections.data ?? []) as HomepageSection[]).map((section) => (
                <li key={section.key}>
                  <form action={toggleSection.bind(null, section.key, !section.enabled)}>
                    <button
                      role="switch"
                      aria-checked={section.enabled}
                      className="flex w-full cursor-pointer items-center justify-between py-2 hover:text-yellow"
                    >
                      {section.label}
                      <span className={`h-6 w-12 border-2 border-inset p-0.5 ${section.enabled ? "bg-green" : "bg-line"}`}>
                        <span className={`block size-4 bg-cream transition-transform ${section.enabled ? "translate-x-6" : ""}`} />
                      </span>
                    </button>
                  </form>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted">Turn a section off to hide it from the homepage.</p>
            <Link href="/admin/homepage" className="link">Manage →</Link>
          </section>
        </div>
      </div>
    </>
  );
}
