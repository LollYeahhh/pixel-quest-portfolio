/**
 * /skills — "Choose a skill" (Figma: WEB · Skills (All)).
 * One card per skill with its project names and an ENTER button.
 */
import Link from "next/link";
import { PageHeader } from "@/components/site/SectionTitle";
import { PHOTO_SKILL, getPhotos, getProjects, getSkills, projectsOfSkill, skillNote } from "@/lib/public-data";
import { cx } from "@/lib/utils";

export const metadata = { title: "Skills · Erik Widianto" };

export default async function SkillsPage() {
  const [skills, projects, photos] = await Promise.all([getSkills(), getProjects(), getPhotos()]);
  const count = skills.length;

  return (
    <div className="mx-auto max-w-[1440px] px-6 pt-8 pb-[120px] lg:px-20">
      <PageHeader
        crumb="Skills"
        eyebrow="02 · Skill select"
        title="Choose a skill"
        description={`${["No", "One", "Two", "Three", "Four", "Five", "Six"][count] ?? count} categories. Pick one to see its quests.`}
      />

      {/* Two wide cards, then the rest. Hover (Figma Smart Animate, 250 ms):
          the card widens, the others in its row shrink, its border turns yellow. */}
      <div className="mt-12 grid gap-10 md:grid-cols-2 lg:flex lg:flex-col">
        {[skills.slice(0, 2), skills.slice(2)].filter((row) => row.length).map((row, r) => (
          <ul key={r} className="contents lg:flex lg:gap-10">
            {row.map((skill) => {
              const main = r === 0;
              const list = projectsOfSkill(projects, skill.slug);
              const empty = skill.slug === PHOTO_SKILL ? `${photos.length} photos` : "No quests yet";
              return (
                <li
                  key={skill.slug}
                  className={cx("group lg:min-w-0 lg:flex-[1_1_0] lg:transition-[flex-grow]", main ? "lg:h-[444px] lg:hover:grow-[1.6]" : "lg:h-[420px] lg:hover:grow-[1.8]")}
                >
                  <article
                    className="flex h-full flex-col gap-5 border-[3px] bg-surface p-8 shadow-px4 transition-[border-color] group-hover:!border-yellow"
                    style={{ borderColor: skill.color }}
                  >
                    <div className="flex items-start justify-between">
                      <span className="grid size-12 place-items-center border-2 bg-page font-label text-xs" style={{ borderColor: skill.color, color: skill.color }}>
                        {skill.icon}
                      </span>
                      <span className="mt-3 bg-inset px-2.5 py-1.5 font-label text-[8px] leading-3 uppercase" style={{ color: skill.color }}>
                        {skillNote(skill.slug, list.length)}
                      </span>
                    </div>
                    <h2 className={cx("font-display uppercase", main ? "text-[44px] leading-[44px]" : "text-[30px] leading-8")}>{skill.name}</h2>
                    <p className="text-[15px] leading-[22px] text-muted">{skill.description}</p>
                    <hr className="border-t-2 border-line" />
                    <ul className="flex flex-wrap gap-2.5">
                      {list.length > 0 ? (
                        list.map((p) => (
                          <li key={p.id} className="border-2 border-line bg-inset px-2.5 py-[7px] font-label text-[8px] leading-3 uppercase">{p.title}</li>
                        ))
                      ) : (
                        <li className="border-2 border-line bg-inset px-2.5 py-[7px] text-[13px] leading-[18px] text-muted">{empty}</li>
                      )}
                    </ul>
                    <Link href={`/skills/${skill.slug}`} className={cx("qbtn mt-auto self-start", main ? "qbtn-primary" : "qbtn-ghost")}>
                      Enter ▶
                    </Link>
                  </article>
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </div>
  );
}
