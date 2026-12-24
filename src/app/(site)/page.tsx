/**
 * Public home page (Figma: WEB · Portfolio Home (Pixel), 1440 wide).
 *
 * Sections are shown in the order, and only if switched on, in Admin › Homepage.
 * The Quest Board filter (All / Website / Mobile) is the ?platform= URL value,
 * so it works without JavaScript and the filtered view can be shared.
 * Sizes and positions follow the Figma frame; below lg the layout stacks.
 */
import Link from "next/link";
import { QuestGrid } from "@/components/site/QuestCard";
import { PlayerPhoto, QuestLogList, WorldMap, firstName } from "@/components/site/Player";
import { ShootingStar } from "@/components/site/ShootingStar";
import { SOCIALS } from "@/lib/constants";
import {
  PHOTO_SKILL,
  getHomepageSections,
  getJourney,
  getPhotos,
  getProfile,
  getProjects,
  getSkills,
  getWorkLog,
  playerPhoto,
  projectsOfSkill,
  skillNote,
} from "@/lib/public-data";
import type { JourneyLevel, Photo, Profile, Project, Skill, WorkLog } from "@/lib/types";
import { cx } from "@/lib/utils";

const FILTERS = [
  { value: "", label: "All" },
  { value: "website", label: "Website" },
  { value: "mobile", label: "Mobile" },
] as const;

const WRAP = "mx-auto max-w-[1440px] px-6 lg:px-20";

/**
 * Hero clouds: three pixel shapes at different sizes, some mirrored, the far ones dimmer.
 * All drift right to left in 60s (globals.css); negative delays spread them across the sky.
 * `left` is where each one rests when the visitor has turned animations off.
 */
const CLOUDS = [
  { src: "/art/cloud-big.svg", width: 112, top: 70, left: "29%", delay: -42, opacity: 1, flip: false },
  { src: "/art/cloud-small.svg", width: 84, top: 190, left: "60%", delay: -24, opacity: 0.9, flip: false },
  { src: "/art/cloud-puff.svg", width: 96, top: 120, left: "85%", delay: -9, opacity: 1, flip: false },
  { src: "/art/cloud-big.svg", width: 168, top: 280, left: "8%", delay: -55, opacity: 0.55, flip: true },
  { src: "/art/cloud-small.svg", width: 42, top: 40, left: "48%", delay: -31, opacity: 0.7, flip: true },
  { src: "/art/cloud-puff.svg", width: 64, top: 330, left: "70%", delay: -17, opacity: 0.6, flip: true },
  { src: "/art/cloud-big.svg", width: 56, top: 230, left: "40%", delay: -2, opacity: 0.5, flip: false },
] as const;

export default async function HomePage({ searchParams }: { searchParams: Promise<{ platform?: string }> }) {
  const { platform = "" } = await searchParams;
  const [sections, profile, projects, skills, journey, photos, work] = await Promise.all([
    getHomepageSections(),
    getProfile(),
    getProjects(),
    getSkills(),
    getJourney(),
    getPhotos(),
    getWorkLog(),
  ]);

  // Each key from Admin › Homepage maps to one section component.
  const render: Record<string, () => React.ReactNode> = {
    hero: () => <Hero profile={profile} projects={projects} journey={journey} work={work} />,
    quest_board: () => <QuestBoard projects={projects} platform={platform} />,
    skills_strip: () => <SkillsStrip skills={skills} projects={projects} />,
    player: () => <PlayerSection profile={profile} skills={skills} work={work} />,
    world_map: () => <WorldMapSection journey={journey} markLast={profile?.mark_last_level ?? true} />,
    photo_reel: () => <PhotoReel photos={photos} />,
    contact: () => <ContactCta />,
  };

  return sections.map((key) => <div key={key}>{render[key]?.()}</div>);
}

/** Guild for the player card: the admin value, else the first Journey place. */
function guildOf(profile: Profile | null, journey: JourneyLevel[]) {
  return profile?.guild || journey[0]?.place || "";
}

/** Main skill tree chips (◆); falls back to the class line until migration 002 is run. */
function mainSkills(profile: Profile | null, skills: Skill[]) {
  return profile?.skills_main?.length ? profile.skills_main : skills.filter((s) => s.in_dropdown).map((s) => s.name);
}

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
/** 7 → "Seven" (the design spells the count out). */
const countWord = (n: number) => WORDS[n] ?? String(n);

/* ---------------------------------------------------------------- sections */

function Hero({ profile, projects, journey, work }: { profile: Profile | null; projects: Project[]; journey: JourneyLevel[]; work: WorkLog[] }) {
  const years = journey.map((l) => l.year_label.match(/\d{4}/)?.[0]).filter(Boolean);
  // "Telkom University Purwokerto" → "Telkom Univ." to fit one line like the design.
  const school = guildOf(profile, journey).replace(/University.*/i, "Univ.");
  const stats = [
    { value: projects.length, label: "Quests cleared", width: "lg:w-[200px]" },
    years.length > 1 && { value: `${years[0]}–${years[years.length - 1]}`, label: [profile?.major, school].filter(Boolean).join(", "), width: "lg:w-[260px]" },
    { value: work.length || journey.length, label: work.length ? "Roles so far" : "Levels so far", width: "" },
  ].filter(Boolean) as { value: string | number; label: string; width: string }[];

  return (
    <section className="hero-sky relative overflow-hidden lg:h-[760px]">
      {/* Pixel art layers from the Figma hero (decorative). */}
      {/* eslint-disable @next/next/no-img-element -- static decorative SVGs */}
      <img src="/art/hero-stars.svg" alt="" aria-hidden className="pointer-events-none absolute top-0 left-1/2 w-[1440px] max-w-none -translate-x-1/2" />
      {/* Shooting star: once a minute, from a random spot. */}
      <ShootingStar />
      {/* Moon: drifts across the sky while its phase cycles crescent → full → new (see globals.css). */}
      <span aria-hidden className="moon-drift pointer-events-none absolute top-12 hidden size-20 lg:block">
        <span className="moon-disc relative block size-20 overflow-hidden">
          <img src="/art/moon.svg" alt="" width={80} height={80} />
          <span className="moon-shadow absolute inset-0" />
        </span>
      </span>
      {CLOUDS.map((c, i) => (
        <img
          key={i}
          src={c.src}
          alt=""
          aria-hidden
          width={c.width}
          className={cx("cloud-drift pointer-events-none absolute hidden lg:block", c.flip && "-scale-x-100")}
          style={{ top: c.top, left: c.left, opacity: c.opacity, animationDelay: `${c.delay}s` }}
        />
      ))}
      <img src="/art/hills.svg" alt="" aria-hidden className="pointer-events-none absolute bottom-0 left-1/2 h-[760px] w-[1440px] max-w-none -translate-x-1/2" />
      {/* eslint-enable @next/next/no-img-element */}

      <div className={cx(WRAP, "relative grid gap-12 pt-16 pb-48 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-10 lg:pt-28 lg:pb-0 xl:pr-[60px]")}>
        <div>
          {profile?.open_to_work && (
            <span className="inline-flex items-center gap-2.5 border-2 border-green bg-raised px-3.5 py-2.5 font-label text-[11px] leading-[11px] text-green uppercase">
              <i aria-hidden className="size-2.5 bg-green" /> Open to work
            </span>
          )}
          <h1 className="mt-3 -ml-1 font-display text-8xl leading-none text-yellow lg:text-[120px] xl:text-[156px] xl:leading-[140px]">
            HI, I&apos;M {firstName(profile)}.
          </h1>
          <p className="mt-4 max-w-[600px] text-xl leading-8 lg:text-2xl lg:leading-9">{profile?.bio}</p>

          <div className="mt-9 flex flex-wrap gap-5">
            <Link href="#quests" className="qbtn qbtn-primary py-4 text-[13px] leading-[13px]">▶ Start quest</Link>
            {profile?.show_cv_button && profile.cv_url && (
              <a href={profile.cv_url} target="_blank" rel="noreferrer" className="qbtn qbtn-ghost py-4 text-[13px] leading-[13px]">Download CV</a>
            )}
          </div>

          <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-6 lg:mt-[53px] lg:gap-0">
            {stats.map((s) => (
              <div key={s.label} className={cx("flex flex-col-reverse", s.width)}>
                <dt className="mt-1 font-label text-[9px] tracking-[0.5px] text-muted uppercase">{s.label}</dt>
                <dd className="font-display text-5xl leading-[48px]">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <PlayerCard profile={profile} guild={guildOf(profile, journey)} />
      </div>
    </section>
  );
}

/** Figma: Player card (440×440, cream border, 8,8 shadow). */
function PlayerCard({ profile, guild }: { profile: Profile | null; guild: string }) {
  return (
    <aside aria-label="Player card" className="h-fit w-full max-w-[440px] border-4 border-cream bg-section shadow-px8 lg:mt-[38px]">
      <div className="flex h-11 items-center justify-between bg-cream px-4 font-label text-xs text-inset uppercase">
        Player 1
        <span aria-hidden className="flex gap-1">
          <i className="size-3 border-2 border-inset bg-yellow" />
          <i className="size-3 border-2 border-inset bg-green" />
          <i className="size-3 border-2 border-inset bg-red" />
        </span>
      </div>
      <div className="px-5 pt-5 pb-6">
        <div className="flex gap-5">
          {/* eslint-disable-next-line @next/next/no-img-element -- Supabase Storage / static file */}
          <img src={playerPhoto(profile)} alt="" className="size-[120px] shrink-0 border-4 border-yellow object-cover object-top" />
          <div className="min-w-0">
            <p className="font-display text-[40px] leading-9 uppercase">{profile?.name}</p>
            <p className="mt-2 font-label text-[9px] text-muted uppercase">Class</p>
            <p className="text-lg leading-6 font-semibold text-yellow">{profile?.headline}</p>
            {guild && (
              <>
                <p className="mt-1.5 font-label text-[9px] text-muted uppercase">Guild</p>
                <p className="text-base leading-5">{guild}</p>
              </>
            )}
          </div>
        </div>
        <div className="mt-5 border-t-4 border-line pt-4">
          <p className="font-label text-[11px] uppercase">Inventory</p>
          <ul className="mt-3 grid grid-cols-3 gap-2.5">
            {profile?.inventory.map((item, i) => (
              <li key={item} className="h-16 border-[3px] border-line bg-raised px-2.5 py-2">
                <span className="block font-label text-[8px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                <span className="mt-1 block truncate text-lg leading-6 font-semibold">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}

function QuestBoard({ projects, platform }: { projects: Project[]; platform: string }) {
  const shown = platform ? projects.filter((p) => p.platform === platform) : projects;
  const count = (value: string) => (value ? projects.filter((p) => p.platform === value).length : projects.length);

  return (
    <section id="quests" className="dot-grid scroll-mt-24">
      <div className={cx(WRAP, "py-24 lg:pb-20")}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-label text-xs text-yellow uppercase">02 · Quest board</p>
            <h2 className="mt-5 font-display text-6xl leading-none uppercase lg:text-[88px] lg:leading-[84px]">Choose your quest</h2>
            <p className="mt-4 text-xl text-muted">
              {countWord(projects.length)} projects, newest first. Pick one to see the screens.
            </p>
          </div>
          <nav aria-label="Filter projects" className="flex gap-3">
            {FILTERS.map((f) => {
              const active = platform === f.value;
              return (
                <Link
                  key={f.label}
                  href={f.value ? `/?platform=${f.value}#quests` : "/#quests"}
                  scroll={false}
                  aria-current={active ? "true" : undefined}
                  className={cx(
                    "border-[3px] px-4 py-3 font-label text-[11px] leading-[11px] uppercase transition-colors",
                    active ? "border-cream bg-cream text-inset" : "border-line bg-raised text-cream hover:border-yellow hover:text-yellow",
                  )}
                >
                  {f.label} {count(f.value)}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-14">
          <QuestGrid projects={shown} withOpenSlot />
        </div>
      </div>
    </section>
  );
}

function SkillsStrip({ skills, projects }: { skills: Skill[]; projects: Project[] }) {
  return (
    <section className={cx(WRAP, "pb-24")}>
      <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {skills.filter((s) => s.in_dropdown).map((s) => (
          <li key={s.slug}>
            <Link href={`/skills/${s.slug}`} className="block border-[3px] bg-surface p-4 shadow-px4 hover:border-yellow" style={{ borderColor: s.color }}>
              <span style={{ color: s.color }}>{s.icon}</span>
              <span className="mt-2 block font-display text-3xl uppercase">{s.name}</span>
              <span className="text-[15px] text-muted">{skillNote(s.slug, projectsOfSkill(projects, s.slug).length)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PlayerSection({ profile, skills, work }: { profile: Profile | null; skills: Skill[]; work: WorkLog[] }) {
  const extra = profile?.skills_extra ?? [];
  return (
    <section className="bg-section">
      <div className={cx(WRAP, "pt-24 pb-16")}>
        <p className="font-label text-xs text-yellow uppercase">03 · Player profile</p>
        <h2 className="mt-5 font-display text-6xl leading-none uppercase lg:text-[88px] lg:leading-[84px]">About the player</h2>

        <div className="mt-14 grid gap-12 lg:grid-cols-[360px_1fr] lg:gap-20">
          <PlayerPhoto profile={profile} />
          <div>
            <p className="text-xl leading-8 lg:text-[26px] lg:leading-[38px]">{profile?.bio}</p>

            <p className="mt-8 font-label text-[9px] text-muted uppercase">Skill tree</p>
            <ul className="mt-3 flex flex-wrap gap-3">
              {[...mainSkills(profile, skills), ...extra].map((name) => (
                <li key={name} className="border-[3px] border-line bg-raised px-4 py-3 text-lg leading-6 font-semibold">{name}</li>
              ))}
            </ul>

            {work.length > 0 && (
              <>
                <p className="mt-8 mb-4 font-label text-[9px] text-muted uppercase">Quest log</p>
                <QuestLogList rows={work} />
              </>
            )}
            <Link href="/player" className="mt-8 inline-block font-label text-[10px] text-yellow uppercase hover:underline">Full player profile →</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function WorldMapSection({ journey, markLast }: { journey: JourneyLevel[]; markLast: boolean }) {
  return (
    <section className="bg-section">
      <div className={cx(WRAP, "pb-24")}>
        <div className="border-t-4 border-line pt-12">
          <p className="font-label text-xs text-yellow uppercase">04 · Journey</p>
          <h2 className="mt-5 font-display text-6xl leading-none uppercase lg:text-[88px] lg:leading-[84px]">World map</h2>
          <div className="mt-10">
            <WorldMap levels={journey} markLast={markLast} />
          </div>
        </div>
      </div>
    </section>
  );
}

function PhotoReel({ photos }: { photos: Photo[] }) {
  if (photos.length === 0) return null;
  return (
    <section className={cx(WRAP, "py-24")}>
      <p className="font-label text-xs text-yellow uppercase">Photography</p>
      <h2 className="mt-5 font-display text-6xl leading-none uppercase">Photo reel</h2>
      <ul className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {photos.slice(0, 6).map((p) => (
          <li key={p.id}>
            <Link href={`/skills/${PHOTO_SKILL}`} className="block aspect-square border-[3px] border-line bg-cover bg-center hover:border-yellow hover:shadow-px4" style={{ backgroundImage: `url(${p.url})` }} aria-label={p.caption || "Open gallery"} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Figma: Contact (640 high) with stars, ground and the footer text on the grass. */
function ContactCta() {
  const email = SOCIALS.find((s) => s.key === "email");
  return (
    <section id="home-contact" className="contact-sky relative overflow-hidden">
      {/* eslint-disable @next/next/no-img-element -- static decorative SVGs */}
      <img src="/art/contact-stars.svg" alt="" aria-hidden className="pointer-events-none absolute top-0 left-1/2 w-[1440px] max-w-none -translate-x-1/2" />
      <img src="/art/ground.svg" alt="" aria-hidden className="pointer-events-none absolute bottom-0 left-1/2 h-[120px] w-[1440px] max-w-none -translate-x-1/2" />
      {/* eslint-enable @next/next/no-img-element */}

      <div className="relative mx-auto max-w-[1000px] px-6 pt-24 pb-44 text-center">
        <p className="font-label text-xs text-yellow uppercase">05 · Next quest</p>
        <h2 className="mt-6 font-display text-7xl leading-none uppercase lg:text-[112px] lg:leading-[104px]">Let&apos;s build something.</h2>
        <p className="mx-auto mt-6 max-w-[640px] text-xl leading-8 text-muted lg:text-2xl lg:leading-[34px]">
          Open to Frontend Developer and UI/UX Designer roles, as well as freelance projects.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-5">
          {email && <a href={email.href} className="qbtn qbtn-primary py-4 text-[13px] leading-[13px]">✉ Email me</a>}
          {SOCIALS.filter((s) => s.key === "linkedin" || s.key === "github").map((s) => (
            <a key={s.key} href={s.href} target="_blank" rel="noreferrer" className="qbtn qbtn-ghost py-4 text-[13px] leading-[13px]">{s.label}</a>
          ))}
        </div>
        <p className="mt-8 text-base text-muted">{SOCIALS.slice(0, 3).map((s) => s.text).join(" · ")}</p>
      </div>

      <div className={cx(WRAP, "absolute inset-x-0 bottom-0 flex h-10 items-center justify-between font-label text-[9px] text-inset uppercase")}>
        <span>© {new Date().getFullYear()} Erik Widianto</span>
        <span>Built in Figma</span>
      </div>
    </section>
  );
}
