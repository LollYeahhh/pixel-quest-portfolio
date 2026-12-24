/**
 * /projects/[slug] — one project (Figma: WEB · Project Detail · DikaFarm).
 * Title, description, facts box, first screen big, the rest as a gallery,
 * and a yellow "Next quest" banner that loops back to the first project.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/site/SectionTitle";
import { getProjects, getSkills, isPhoneShot, parseFeature, projectImages } from "@/lib/public-data";
import { cx } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = (await getProjects()).find((p) => p.slug === slug);
  return { title: `${project?.title ?? "Project"} · Erik Widianto`, description: project?.description };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const [projects, skills] = await Promise.all([getProjects(), getSkills()]);

  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;

  const mainSkill = skills.find((s) => s.slug === project.skill_slugs[0]);
  const skillNames = project.skill_slugs.map((s) => skills.find((k) => k.slug === s)?.name ?? s);
  const images = projectImages(project);
  const [hero, ...gallery] = images;
  const phone = isPhoneShot(project);
  const features = (project.features ?? []).map(parseFeature);

  const facts = [
    { label: "Client", value: project.client },
    { label: "Role", value: project.role },
    { label: "Tools", value: project.tools.join(", ") },
    { label: "Type", value: project.type },
    { label: "Period", value: project.period },
  ].filter((f) => f.value);

  return (
    <article className="mx-auto max-w-[1440px] px-6 pt-8 pb-[120px] lg:px-20">
      <Breadcrumb
        items={[
          { href: "/", label: "Home" },
          { href: "/skills", label: "Skills" },
          ...(mainSkill ? [{ href: `/skills/${mainSkill.slug}`, label: mainSkill.name }] : []),
          { label: project.title },
        ]}
      />
      <Link
        href={mainSkill ? `/skills/${mainSkill.slug}` : "/#quests"}
        className="mt-6 -ml-1 inline-block border-2 border-transparent px-1 py-0.5 font-label text-[10px] text-yellow uppercase transition-[border-color,box-shadow] hover:border-yellow hover:shadow-px4"
      >
        ◀ Back to quests
      </Link>

      <header className="mt-10 grid gap-10 lg:grid-cols-[1fr_440px]">
        <div>
          <span className="inline-block border-2 border-yellow px-2.5 py-[7px] font-label text-[9px] leading-[9px] text-yellow uppercase">
            {[project.type, ...skillNames, project.platform].filter(Boolean).join(" · ")}
          </span>
          <h1 className="mt-1 -ml-1 font-display text-8xl leading-none uppercase lg:text-[150px] lg:leading-[136px]">{project.title}</h1>
          <p className="mt-2 max-w-[760px] text-xl leading-8 text-muted lg:text-[22px] lg:leading-[34px]">{project.description}</p>
        </div>
        {facts.length > 0 && (
          <dl className="space-y-10 self-start lg:mt-11">
            {facts.map((f) => (
              <div key={f.label} className="grid grid-cols-[180px_1fr] items-center">
                <dt className="font-label text-[9px] text-muted uppercase">{f.label}</dt>
                <dd className="text-xl leading-6 font-semibold">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </header>

      {hero ? (
        <figure className="mt-14 border-4 border-cream bg-section shadow-[10px_10px_0_0_#000]">
          <figcaption className="flex h-10 items-center gap-2 bg-cream px-4 font-label text-[10px] text-page uppercase">
            <i aria-hidden className="size-3 border-2 border-page bg-yellow" />
            <i aria-hidden className="size-3 border-2 border-page bg-green" />
            <i aria-hidden className="size-3 border-2 border-page bg-red" />
            <span className="ml-5">{project.title} · {images.length} screen{images.length === 1 ? "" : "s"}</span>
          </figcaption>
          {/* eslint-disable-next-line @next/next/no-img-element -- Supabase Storage / static file */}
          <img src={hero} alt={`${project.title} main screen`} className={cx("aspect-[1272/676] w-full", phone ? "bg-line object-contain" : "object-cover object-top")} />
        </figure>
      ) : (
        <p className="mt-14 border-4 border-dashed border-line p-16 text-center text-muted">Screens coming soon.</p>
      )}

      {features.length > 0 && (
        <section className="mt-20">
          <p className="font-label text-xs text-yellow uppercase">Quest features</p>
          <h2 className="mt-3.5 -ml-1 font-display text-6xl leading-none uppercase lg:text-[72px]">What it does</h2>
          <ol className="mt-14 grid gap-10 px-7 md:grid-cols-3 md:gap-24">
            {features.map((f, i) => (
              <li key={f.title}>
                <p className="font-label text-xs text-yellow">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-5 font-display text-[40px] leading-[38px] uppercase">{f.title}</h3>
                {f.body && <p className="mt-4 text-lg leading-[26px] text-muted">{f.body}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="mt-20">
          <p className="font-label text-xs text-yellow uppercase">Screen gallery</p>
          <h2 className="mt-3.5 -ml-1 font-display text-6xl leading-none uppercase lg:text-[72px]">Inside the quest</h2>
          <ul className="mt-7 grid gap-10 md:grid-cols-2">
            {gallery.map((src, i) => (
              <li key={src} className="border-4 border-line">
                {/* eslint-disable-next-line @next/next/no-img-element -- Supabase Storage URL */}
                <img src={src} alt={`${project.title} screen ${i + 2}`} loading="lazy" className={cx("aspect-[620/420] w-full", phone ? "bg-line object-contain" : "object-cover object-top")} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {next && (
        <Link
          href={`/projects/${next.slug}`}
          className="mt-20 flex min-h-[200px] flex-wrap items-center justify-between gap-6 border-4 border-inset bg-yellow px-12 py-10 text-page shadow-px8 transition-[background-color,box-shadow] hover:bg-highlight hover:shadow-px2"
        >
          <span>
            <span className="block font-label text-xs uppercase">Next quest</span>
            <span className="mt-4 block font-display text-7xl leading-none uppercase lg:text-[96px] lg:leading-[88px]">{next.title} →</span>
          </span>
          <span className="text-[22px]">{[next.platform === "mobile" ? "Mobile" : "Website", next.type].filter(Boolean).join(" · ")}</span>
        </Link>
      )}
    </article>
  );
}
