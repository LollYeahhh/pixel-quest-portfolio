/**
 * Project cards (Figma: Quest Card, Default + Hover variants).
 *
 * Hover effect from the prototype (Smart Animate), softened: everything glides
 * with the site-wide smooth curve (globals.css --ease-smooth, 450 ms):
 * the hovered card widens from 400 to 640 px and the other cards in its row
 * shrink to make room. Its layout switches to two columns — screen on the
 * left, details + PLAY button on the right — with a yellow border and a
 * "★ LATEST QUEST" / "★ OPEN QUEST" badge. Leaving the card restores it.
 *
 * Pure CSS: each row is a flex container and the hovered card gets a bigger
 * flex-grow. Inside the card the screen and the text are absolutely placed
 * so their size and position can animate (a flex-direction switch would snap).
 * Parts that appear on hover fade/unfold instead of popping in.
 * Only on large screens (lg:); phones keep the plain stacked card.
 */
import Link from "next/link";
import { isPhoneShot, projectImages } from "@/lib/public-data";
import type { Project } from "@/lib/types";
import { cx } from "@/lib/utils";

/** Splits the list into rows of `size` (the expand effect works per row). */
function rows<T>(list: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size));
}

/**
 * Board of quest cards, three per row. `withOpenSlot` adds the dashed "???" card.
 * The first card (newest) gets the "★ LATEST QUEST" badge on hover.
 */
export function QuestGrid({ projects, withOpenSlot = false }: { projects: Project[]; withOpenSlot?: boolean }) {
  const items: (Project | null)[] = withOpenSlot ? [...projects, null] : projects;

  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:flex lg:flex-col lg:gap-10">
      {rows(items, 3).map((row, r) => (
        // `contents` lets the cards join the parent grid on small screens.
        <div key={r} className="contents lg:flex lg:gap-10">
          {row.map((project, i) =>
            project ? <QuestCard key={project.id} project={project} index={r * 3 + i} /> : <OpenSlotCard key="open" />,
          )}
          {/* Keep short last rows at normal card width. */}
          {Array.from({ length: 3 - row.length }, (_, k) => (
            <div key={`gap-${k}`} aria-hidden className={`hidden lg:block ${flexCell}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** A card slot in a row; the hovered card grows to about 640 px (others ~280 px). */
const flexBase = "lg:min-w-0 lg:flex-[1_1_0]";
const flexCell = `${flexBase} lg:transition-[flex-grow]`;
// The card lists flex-grow in its own transition, so it is not repeated here.
const growOnHover = `${flexBase} lg:hover:grow-[2.3] lg:focus-visible:grow-[2.3]`;

function QuestCard({ project, index }: { project: Project; index: number }) {
  const cover = projectImages(project)[0];
  const phone = isPhoneShot(project);

  return (
    <Link
      href={`/projects/${project.slug}`}
      className={`group flex flex-col overflow-hidden border-4 border-line bg-section shadow-[6px_6px_0_0_#000] transition-[border-color,box-shadow,flex-grow]
        hover:border-yellow hover:shadow-px8 focus-visible:border-yellow lg:h-[520px] ${growOnHover}`}
    >
      {/* Window title bar: pixel "traffic lights", number + screen name, hover badge. */}
      <div className="flex h-8 shrink-0 items-center gap-1.5 bg-raised px-3 font-label text-[9px] whitespace-nowrap text-muted uppercase">
        <i aria-hidden className="size-2.5 bg-yellow" />
        <i aria-hidden className="size-2.5 bg-green" />
        <i aria-hidden className="size-2.5 bg-red" />
        <span className="ml-4">{String(index + 1).padStart(2, "0")} {project.screen_label || project.platform}</span>
        <span className="ml-auto hidden translate-x-2 text-yellow opacity-0 transition-[opacity,translate] lg:inline lg:group-hover:translate-x-0 lg:group-hover:opacity-100">
          ★ {index === 0 ? "Latest quest" : "Open quest"}
        </span>
      </div>

      {/* Default: screen on top, details below. Hover (lg): screen shrinks to the left, text slides right. */}
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div
          className="relative h-[232px] shrink-0 overflow-hidden border-b-4 border-line bg-line
            lg:absolute lg:top-0 lg:left-0 lg:w-full lg:transition-[width,height,border-width]
            lg:group-hover:h-full lg:group-hover:w-[47%] lg:group-hover:border-r-4 lg:group-hover:border-b-0"
        >
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element -- Supabase Storage / static export, no optimizer configured
            <img
              src={cover}
              alt={`${project.title} preview`}
              loading="lazy"
              className={cx("size-full", phone ? "object-contain" : "object-cover object-top")}
            />
          ) : (
            <span className="grid h-full place-items-center p-4 text-center font-display text-4xl text-page uppercase">{project.title}</span>
          )}
        </div>

        <div
          className="flex min-w-0 flex-1 flex-col px-6 pt-5 pb-6
            lg:absolute lg:inset-x-0 lg:top-[232px] lg:bottom-0 lg:transition-[top,left,padding]
            lg:group-hover:top-0 lg:group-hover:left-[47%] lg:group-hover:px-8 lg:group-hover:pt-12"
        >
          {project.type && (
            <span className="self-start border-2 border-yellow px-2.5 py-[7px] font-label text-[9px] leading-[9px] whitespace-nowrap text-yellow uppercase">
              {project.type}
            </span>
          )}
          <h3 className="mt-2 font-display text-[44px] leading-10 uppercase lg:transition-[font-size,line-height] lg:group-hover:text-[56px] lg:group-hover:leading-[52px]">
            {project.title}
          </h3>
          <p className="mt-1.5 line-clamp-3 text-[17px] leading-6 text-muted lg:transition-[font-size] lg:group-hover:line-clamp-5 lg:group-hover:text-lg">
            {project.description}
          </p>

          {/* Hover details: unfold (grid rows 0fr → 1fr) and fade in. */}
          <div className="hidden lg:grid lg:grid-rows-[0fr] lg:opacity-0 lg:transition-[grid-template-rows,opacity] lg:group-hover:grid-rows-[1fr] lg:group-hover:opacity-100">
            <div className="min-h-0 overflow-hidden">
              <dl className="mt-5 flex gap-8">
                {project.type && (
                  <div>
                    <dt className="font-label text-[9px] text-muted uppercase">Type</dt>
                    <dd className="mt-1 text-lg text-yellow">{project.type}</dd>
                  </div>
                )}
                <div>
                  <dt className="font-label text-[9px] text-muted uppercase">Tools</dt>
                  <dd className="mt-1 text-lg text-yellow">{project.tools.join(" · ")}</dd>
                </div>
              </dl>
              <span className="qbtn qbtn-primary mt-6 mb-1">Play ▶</span>
            </div>
          </div>

          {/* Default footer: stays in the flow (so long text pushes it down, never under it) and fades out on hover. */}
          <div className="mt-auto flex items-center justify-between gap-3 border-t-[3px] border-line pt-[18px] text-[15px] text-muted lg:transition-opacity lg:group-hover:pointer-events-none lg:group-hover:opacity-0">
            <span className="truncate">{project.tools.join(" · ")}</span>
            <span className="font-label text-[11px] whitespace-nowrap text-yellow uppercase">Play ▶</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

/** Locked "???" card at the end of the board that invites a new project. */
function OpenSlotCard() {
  return (
    <div className={`flex flex-col items-center justify-center border-4 border-dashed border-line bg-page p-8 text-center lg:h-[520px] ${flexCell}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static pixel art */}
      <img src="/art/padlock.svg" alt="" width={80} height={80} />
      <span aria-hidden className="mt-6 font-display text-[56px] leading-none text-line">???</span>
      <p className="mt-4 max-w-72 text-[15px] leading-[22px] text-muted">
        Your project could be the next quest. Open to UI/UX and Frontend roles, and freelance work.
      </p>
      <Link href="/contact" className="qbtn qbtn-ghost mt-6 px-5 py-3 text-[11px] leading-[11px]">
        Let&apos;s talk
      </Link>
    </div>
  );
}
