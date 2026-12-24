/**
 * /player — about you (Figma: WEB · Player).
 * Portrait window, name, chips, bio, stats, skill tree, inventory (tools)
 * and the "Where I've worked" table.
 */
import Link from "next/link";
import { NextLevelBanner } from "@/components/site/NextLevelBanner";
import { firstName } from "@/components/site/Player";
import { PageHeader, SubHeading } from "@/components/site/SectionTitle";
import { getJourney, getProfile, getProjects, getSkills, getWorkLog, playerPhoto } from "@/lib/public-data";
import type { WorkLog } from "@/lib/types";
import { cx } from "@/lib/utils";

export const metadata = { title: "Player · Erik Widianto" };

export default async function PlayerPage() {
  const [profile, projects, skills, journey, work] = await Promise.all([getProfile(), getProjects(), getSkills(), getJourney(), getWorkLog()]);

  // Until migration 002 adds the work_log table, build the table from the Journey levels.
  const rows: WorkLog[] = work.length
    ? work
    : [...journey].reverse().map((l, i) => ({ id: l.id, company: l.place, role: l.title, period: l.year_label, active: i === 0, sort_order: i }));

  const stats = [
    { label: "Guild", value: profile?.guild || journey[0]?.place },
    { label: "Major", value: profile?.major },
    { label: "Quests", value: `${projects.length} projects` },
    { label: "Roles", value: `${rows.length} so far` },
  ].filter((s) => s.value);

  const mainSkills = profile?.skills_main?.length ? profile.skills_main : skills.filter((s) => s.in_dropdown).map((s) => s.name);
  const extraSkills = profile?.skills_extra ?? [];

  return (
    <div className="mx-auto max-w-[1440px] px-6 pt-8 pb-[120px] lg:px-20">
      <PageHeader crumb="Player" eyebrow="03 · Player profile" />

      <section className="mt-8 grid gap-16 lg:grid-cols-[406px_1fr]">
        {/* Portrait window */}
        <figure className="h-fit w-full max-w-[406px] border-[3px] border-inset bg-surface shadow-px8">
          <figcaption className="flex h-8 items-center gap-2 bg-inset px-3 font-label text-[8px] text-muted uppercase">
            <i aria-hidden className="size-2.5 bg-red" />
            <i aria-hidden className="size-2.5 bg-yellow" />
            <i aria-hidden className="size-2.5 bg-green" />
            <span className="ml-1">P1 · {firstName(profile)}</span>
          </figcaption>
          {/* eslint-disable-next-line @next/next/no-img-element -- Supabase Storage / static file */}
          <img src={playerPhoto(profile)} alt={`Photo of ${profile?.name ?? "the player"}`} className="aspect-[4/5] w-full object-cover" />
        </figure>

        <div>
          <h1 className="font-display text-6xl leading-[60px] uppercase lg:text-[64px]">{profile?.name}</h1>
          <div className="mt-5 flex flex-wrap gap-3">
            {profile?.headline && <span className="qchip border-yellow text-yellow">Class · {profile.headline}</span>}
            {profile?.open_to_work && (
              <span className="qchip border-green text-green"><i aria-hidden className="size-2 bg-green" /> Open to work</span>
            )}
          </div>
          <p className="mt-5 text-[17px] leading-[26px]">{profile?.bio}</p>

          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            {stats.map((s) => (
              <div key={s.label} className="border-2 border-line bg-surface px-5 py-[18px]">
                <dt className="font-label text-[8px] leading-3 text-muted uppercase">{s.label}</dt>
                <dd className="mt-2.5 text-xl leading-[26px] font-semibold">{s.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-12 flex flex-wrap gap-5">
            {profile?.show_cv_button && profile.cv_url && (
              <a href={profile.cv_url} target="_blank" rel="noreferrer" className="qbtn qbtn-primary">Download CV</a>
            )}
            <Link href="/journey" className="qbtn qbtn-ghost">See journey ▶</Link>
          </div>
        </div>
      </section>

      <section className="mt-[120px] grid gap-16 lg:grid-cols-2">
        <div>
          <SubHeading eyebrow="Skill tree" title="What I can do" />
          <ul className="mt-7 flex flex-wrap gap-3">
            {mainSkills.map((name) => (
              <li key={name} className="flex items-center gap-2.5 border-2 border-yellow bg-surface px-4 py-3.5 text-lg leading-6 font-semibold">
                <span aria-hidden className="font-label text-[8px] text-yellow">◆</span> {name}
              </li>
            ))}
            {extraSkills.map((name) => (
              <li key={name} className="flex items-center gap-2.5 border-2 border-line bg-inset px-4 py-3.5 text-lg leading-6 font-semibold">
                <span aria-hidden className="font-label text-[8px] text-muted">◇</span> {name}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <SubHeading eyebrow="Inventory" title="Tools I use" />
          <ul className="mt-7 grid grid-cols-3 gap-3">
            {profile?.inventory.map((tool) => (
              <li key={tool} className="grid h-[88px] place-items-center border-2 border-line bg-inset font-label text-[10px] uppercase">{tool}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-[120px]">
        <SubHeading eyebrow="Quest log" title="Where I've worked" />
        <div className="mt-7 overflow-x-auto border-2 border-line bg-surface">
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-inset font-label text-[8px] text-muted uppercase">
              <tr>
                <th className="w-[33%] py-4 pl-7">Guild</th>
                <th className="w-[30%] py-4 pl-6">Role</th>
                <th className="py-4 pl-6">Period</th>
                <th className="py-4 pr-7 pl-6">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t-2 border-line">
                  <td className="py-[22px] pl-7 text-xl leading-[26px] font-semibold">{row.company}</td>
                  <td className="py-[22px] pl-6 text-[17px]">{row.role}</td>
                  <td className="py-[22px] pl-6 font-label text-[8px] text-muted uppercase">{row.period}</td>
                  <td className="py-[22px] pr-7 pl-6">
                    <span className={cx("qchip", row.active ? "border-green text-green" : "border-subtle text-subtle")}>
                      <i aria-hidden className={cx("size-2", row.active ? "bg-green" : "bg-subtle")} />
                      {row.active ? "Active" : "Cleared"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <NextLevelBanner eyebrow="Next level" title="See how I got here" primary={{ href: "/journey", label: "Open world map ▶" }} secondary={{ href: "/contact", label: "Send a message" }} />
    </div>
  );
}
