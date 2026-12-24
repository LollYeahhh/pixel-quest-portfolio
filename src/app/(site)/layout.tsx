/**
 * Frame of every public page: NavBar on top, page content, green footer.
 * The "(site)" folder groups these routes without adding "/site" to the URL.
 */
import { Footer } from "@/components/site/Footer";
import { Maintenance } from "@/components/site/Maintenance";
import { NavBar } from "@/components/site/NavBar";
import { getProfile, getProjects, getSkills, projectsOfSkill, skillNote } from "@/lib/public-data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [profile, skills, projects] = await Promise.all([getProfile(), getSkills(), getProjects()]);

  // shortcut: answers 200, not 503; search engines may index the maintenance screen if it stays on for days.
  if (profile?.maintenance) return <Maintenance />;

  const navSkills = skills
    .filter((s) => s.in_dropdown)
    .map((s) => ({
      slug: s.slug,
      name: s.name,
      icon: s.icon,
      color: s.color,
      note: skillNote(s.slug, projectsOfSkill(projects, s.slug).length),
    }));

  return (
    <div id="top" className="flex min-h-screen flex-col">
      <NavBar skills={navSkills} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
