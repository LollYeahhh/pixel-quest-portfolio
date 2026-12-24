/**
 * /journey — the big world map and every level as a row (Figma: WEB · Journey).
 */
import Link from "next/link";
import { NextLevelBanner } from "@/components/site/NextLevelBanner";
import { PageHeader, SubHeading } from "@/components/site/SectionTitle";
import { getJourney, getProfile } from "@/lib/public-data";
import type { JourneyLevel } from "@/lib/types";
import { cx } from "@/lib/utils";

export const metadata = { title: "Journey · Erik Widianto" };

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/** Stars in the map sky, [x, y, size, cream?] from the Figma frame (map is 1280×480). */
const STARS: [number, number, number, boolean][] = [
  [60, 40, 8, false], [190, 90, 4, true], [310, 30, 4, false], [470, 70, 8, true], [640, 44, 4, false], [760, 110, 4, true],
  [900, 36, 8, false], [1040, 80, 4, true], [1200, 50, 4, false], [130, 170, 8, true], [1100, 160, 4, false], [560, 150, 4, true],
];

/** Map geometry (Figma): 72px tiles spread over 960px, alternating low / high. */
const tileX = (i: number, n: number) => 100 + (n > 1 ? (i * 960) / (n - 1) : 480);
const tileY = (i: number) => (i % 2 === 0 ? 252 : 152);
const pct = (x: number) => `${(x / 1280) * 100}%`;

export default async function JourneyPage() {
  const [journey, profile] = await Promise.all([getJourney(), getProfile()]);
  const markLast = profile?.mark_last_level ?? true;
  const n = journey.length;
  const isHere = (i: number) => markLast && i === n - 1;
  const inProgress = (level: JourneyLevel, i: number) => level.status === "in_progress" || isHere(i);

  return (
    <div className="mx-auto max-w-[1440px] px-6 pt-8 pb-[120px] lg:px-20">
      <PageHeader
        crumb="Journey"
        eyebrow="04 · Journey"
        title="World map"
        description={`${WORDS[n] ?? n} levels so far, from campus to my current role.`}
      />

      {/* Map box (scrolls sideways on small screens) */}
      <div className="mt-10 overflow-x-auto border-[3px] border-inset bg-section shadow-px4">
        <div className="relative h-[480px] min-w-[1000px] overflow-hidden">
          {STARS.map(([x, y, size, cream]) => (
            <i key={`${x}-${y}`} aria-hidden className={cx("absolute", cream ? "bg-cream" : "bg-muted")} style={{ left: pct(x), top: y, width: size, height: size }} />
          ))}
          {/* Pixel crescent moon */}
          <span aria-hidden className="absolute top-9 right-[98px] h-12 w-8">
            <i className="absolute top-0 left-0 size-4 bg-highlight" />
            <i className="absolute top-8 left-0 size-4 bg-highlight" />
            <i className="absolute top-0 left-4 h-12 w-4 bg-highlight" />
          </span>

          {/* Legend */}
          <div className="absolute top-6 left-6 flex gap-6 bg-inset px-4 py-2.5 font-label text-[8px] text-muted uppercase">
            <span className="flex items-center gap-2"><i aria-hidden className="size-3.5 border-2 border-inset bg-yellow" /> Cleared</span>
            <span className="flex items-center gap-2"><i aria-hidden className="size-3.5 border-2 border-yellow bg-inset" /> In progress</span>
          </div>

          {/* Dotted path between tile centres */}
          <svg aria-hidden className="absolute inset-0 size-full" viewBox="0 0 1280 480" preserveAspectRatio="none">
            {journey.slice(1).map((level, k) => (
              <line
                key={level.id}
                x1={tileX(k, n) + 36} y1={tileY(k) + 36} x2={tileX(k + 1, n) + 36} y2={tileY(k + 1) + 36}
                stroke="var(--color-yellow)" strokeWidth={8} strokeDasharray="8 12" vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>

          {/* Level tiles */}
          <ol>
            {journey.map((level, i) => (
              <li key={level.id} className="absolute flex w-[180px] -translate-x-[54px] flex-col items-center text-center" style={{ left: pct(tileX(i, n)), top: tileY(i) }}>
                <span className={cx("grid size-[72px] place-items-center border-[3px] font-label text-xs shadow-px4", inProgress(level, i) ? "border-yellow bg-inset text-yellow" : "border-inset bg-yellow text-inset")}>
                  {i + 1}
                </span>
                <span className="mt-5 font-label text-[8px] leading-3 text-cream uppercase">{level.year_label}</span>
                <span className="mt-2 font-label text-[8px] leading-3 text-muted uppercase">{level.title}</span>
                {isHere(i) && (
                  <span aria-hidden className="absolute -top-[84px] left-[84px] flex items-start">{/* chip goes above the flag when the map is narrower than the design */}
                    <i className="h-[84px] w-1.5 bg-cream" />
                    <i className="h-7 w-10 bg-red" />
                    <span className="absolute bottom-full left-0 mb-2 bg-yellow px-2.5 xl:static xl:mb-0 xl:ml-2.5 py-2 font-label text-[8px] leading-3 whitespace-nowrap text-inset uppercase">You are here</span>
                  </span>
                )}
              </li>
            ))}
          </ol>

          {/* Ground: grass line, soil, soil dots every 64px */}
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-20 border-t-[16px] border-green bg-[#2b6b45]">
            <div className="mt-5 h-2 bg-[repeating-linear-gradient(to_right,transparent_0_20px,#3e8e5b_20px_36px,transparent_36px_64px)]" />
          </div>
        </div>
      </div>

      <section className="mt-24">
        <SubHeading eyebrow="Level log" title="Every stop so far" />
        <ol className="mt-7 space-y-4">
          {journey.map((level, i) => {
            const here = isHere(i);
            const progress = inProgress(level, i);
            return (
              <li key={level.id} className={cx("flex flex-wrap items-center gap-8 bg-surface px-7 py-6", here ? "border-[3px] border-yellow shadow-px4" : "border-2 border-line")}>
                <span className={cx("grid size-14 shrink-0 place-items-center border-[3px] font-label text-[10px]", progress ? "border-yellow bg-inset text-yellow" : "border-inset bg-yellow text-inset")}>
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-label text-[8px] leading-3 text-muted uppercase">{[level.year_label, level.kind].filter(Boolean).join(" · ")}</p>
                  <h3 className="mt-2 font-display text-[30px] leading-8 uppercase">{level.title}</h3>
                  {level.place && <p className="mt-2 text-[15px] leading-[22px] text-muted">{level.place}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-5">
                  <span className={cx("qchip", here ? "border-yellow text-yellow" : progress ? "border-green text-green" : "border-subtle text-subtle")}>
                    <i aria-hidden className={cx("size-2", here ? "bg-yellow" : progress ? "bg-green" : "bg-subtle")} />
                    {here ? "You are here" : progress ? "In progress" : "Cleared"}
                  </span>
                  {level.link_url && level.link_label && (
                    <Link href={level.link_url} className="qbtn qbtn-ghost">{level.link_label} ▶</Link>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <NextLevelBanner
        eyebrow={`Level ${n + 1} · Open slot`}
        title="Your team could be next"
        primary={{ href: "/contact", label: "Hire me" }}
        secondary={{ href: "/player", label: "View player" }}
      />
    </div>
  );
}
