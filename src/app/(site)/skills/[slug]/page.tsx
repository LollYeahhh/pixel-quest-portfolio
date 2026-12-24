/**
 * /skills/[slug] — one skill (Figma: WEB · Skill · UI/UX DESIGN and · PHOTOGRAPHY).
 *
 * Tabs switch skill. Search (?q=) and sort (?sort=) are a plain GET form, so the
 * state lives in the URL. The photography skill shows the photo gallery instead.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { PhotoGallery } from "@/components/site/PhotoGallery";
import { QuestGrid } from "@/components/site/QuestCard";
import { Breadcrumb } from "@/components/site/SectionTitle";
import { PHOTO_SKILL, getPhotos, getProjects, getSkills, projectsOfSkill } from "@/lib/public-data";
import { cx } from "@/lib/utils";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string; sort?: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const skill = (await getSkills()).find((s) => s.slug === slug);
  return { title: `${skill?.name ?? "Skill"} · Erik Widianto` };
}

export default async function SkillPage({ params, searchParams }: Props) {
  const [{ slug }, { q = "", sort = "newest" }] = await Promise.all([params, searchParams]);
  const [skills, projects] = await Promise.all([getSkills(), getProjects()]);

  const skill = skills.find((s) => s.slug === slug);
  if (!skill) notFound();

  const isPhoto = slug === PHOTO_SKILL;
  const photos = isPhoto ? await getPhotos() : [];
  const all = projectsOfSkill(projects, slug);

  // Filter by title / description, then sort ("newest" keeps the admin order).
  const needle = q.toLowerCase();
  const list = all.filter((p) => `${p.title} ${p.description}`.toLowerCase().includes(needle));
  if (sort === "az") list.sort((a, b) => a.title.localeCompare(b.title));

  const toolCount = new Set(all.flatMap((p) => p.tools)).size;
  const stats = isPhoto
    ? [{ value: photos.length, label: "Photos" }]
    : [{ value: all.length, label: "Quests" }, { value: toolCount, label: "Tools" }];

  const nextSort = sort === "az" ? "newest" : "az";
  const sortHref = `?${new URLSearchParams({ ...(q && { q }), sort: nextSort })}`;

  return (
    <div className="mx-auto max-w-[1440px] px-6 pt-8 pb-[120px] lg:px-20">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { href: "/skills", label: "Skills" }, { label: skill.name }]} />

      <header className="mt-8 flex flex-wrap items-end justify-between gap-8">
        <div className="flex flex-wrap items-center gap-7">
          <span className="grid size-28 shrink-0 place-items-center border-4 bg-section font-label text-[22px] shadow-[6px_6px_0_0_#000]" style={{ borderColor: skill.color, color: skill.color }}>
            {skill.icon}
          </span>
          <div>
            <h1 className="font-display text-7xl leading-none uppercase lg:text-[104px] lg:leading-[96px]">{skill.name}</h1>
            <p className="mt-1 ml-1 max-w-[760px] text-xl text-muted">{skill.description}</p>
          </div>
        </div>
        <dl className="flex gap-3">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse gap-1.5 border-[3px] border-line bg-section px-5 py-3.5">
              <dt className="font-label text-[8px] text-muted uppercase">{s.label}</dt>
              <dd className="font-display text-[44px] leading-[47px]">{s.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      {/* Skill tabs */}
      <nav aria-label="Skills" className="mt-11 flex flex-wrap gap-2">
        {skills.map((s) => (
          <Link
            key={s.slug}
            href={`/skills/${s.slug}`}
            aria-current={s.slug === slug ? "page" : undefined}
            className={cx(
              "flex items-center gap-2.5 border-2 px-5 py-3 font-label text-[10px] leading-[10px] uppercase transition-[border-color,box-shadow,color]",
              s.slug === slug ? "border-cream bg-cream text-page" : "border-transparent text-cream hover:border-yellow hover:text-yellow hover:shadow-px4",
            )}
          >
            <span style={s.slug === slug ? undefined : { color: s.color }}>{s.icon}</span> {s.name}
          </Link>
        ))}
      </nav>

      {isPhoto ? (
        <div className="mt-[50px]">
          <PhotoGallery photos={photos} />
        </div>
      ) : (
        <>
          <div className="mt-[50px] flex flex-wrap items-center justify-between gap-4">
            <form role="search" className="w-full max-w-[480px]">
              {sort !== "newest" && <input type="hidden" name="sort" value={sort} />}
              <input
                name="q"
                defaultValue={q}
                placeholder="⌕ Search quests…"
                aria-label="Search quests"
                className="h-[52px] w-full border-[3px] border-line bg-section px-5 text-lg text-cream placeholder:text-muted focus:border-yellow focus:outline-none"
              />
            </form>
            <Link
              href={sortHref}
              scroll={false}
              className="flex h-[52px] w-[210px] items-center border-[3px] border-line bg-section px-5 font-label text-[9px] uppercase hover:border-yellow"
            >
              Sort: {sort === "az" ? "A–Z" : "Newest"}
              <i aria-hidden className="ml-3 h-1.5 w-2.5 bg-current [clip-path:polygon(0_0,100%_0,50%_100%)]" />
            </Link>
          </div>

          {list.length > 0 ? (
            <div className="mt-10">
              <QuestGrid projects={list} />
            </div>
          ) : (
            <p className="mt-10 border-4 border-dashed border-line p-10 text-center text-muted">
              {q ? `No quests match “${q}”.` : "No quests here yet. Coming soon."}
            </p>
          )}
        </>
      )}
    </div>
  );
}
