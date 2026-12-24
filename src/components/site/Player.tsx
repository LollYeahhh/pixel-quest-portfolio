/**
 * Pieces about "the player" (you) that appear on more than one page.
 */
import { playerPhoto } from "@/lib/public-data";
import type { JourneyLevel, Profile, WorkLog } from "@/lib/types";
import { cx } from "@/lib/utils";

/** "HI, I'M ERIK." → "ERIK" — the first name in capitals. */
export function firstName(profile: Profile | null) {
  return (profile?.name.split(" ")[0] ?? "Player").toUpperCase();
}

/** The uploaded photo, or the first letter of the name until one is uploaded in Admin › Profile. */
export function PlayerFace({ profile, className }: { profile: Profile | null; className: string }) {
  const src = playerPhoto(profile);
  if (!src) {
    return <span aria-hidden className={cx("grid place-items-center bg-inset font-display text-line", className)}>{firstName(profile)[0]}</span>;
  }
  // eslint-disable-next-line @next/next/no-img-element -- Supabase Storage URL, no optimizer configured
  return <img src={src} alt={`Photo of ${profile?.name ?? "the player"}`} className={className} />;
}

/** Home portrait (Figma: Player › Portrait 360×480, 6px cream border, 10,10 shadow, "P1 · ERIK" tag). */
export function PlayerPhoto({ profile }: { profile: Profile | null }) {
  return (
    <figure className="relative w-full max-w-[360px] border-[6px] border-cream bg-inset shadow-[10px_10px_0_0_#000]">
      <PlayerFace profile={profile} className="aspect-[3/4] w-full object-cover text-9xl" />
      <figcaption className="absolute bottom-3 left-3 border-2 border-inset bg-yellow px-2 py-1 font-label text-[9px] text-inset uppercase">
        P1 · {firstName(profile)}
      </figcaption>
    </figure>
  );
}

/** "Where I've worked" rows as on the home page: ■ company · role · period. */
export function QuestLogList({ rows }: { rows: WorkLog[] }) {
  return (
    <ul className="space-y-4">
      {rows.map((row) => (
        <li key={row.id} className="grid grid-cols-[12px_1fr_1fr_auto] items-center gap-x-4">
          <i aria-hidden className={cx("size-3", row.active ? "bg-green" : "bg-subtle")} />
          <span className="text-xl font-semibold">{row.company}</span>
          <span className="text-lg text-muted">{row.role}</span>
          <span className={cx("font-label text-[10px] uppercase", row.active ? "text-green" : "text-muted")}>{row.period}</span>
        </li>
      ))}
    </ul>
  );
}

/** Dotted yellow path between two level tiles; it steps up or down 40px halfway. */
function MapPath({ up }: { up: boolean }) {
  const dots = "bg-[repeating-linear-gradient(to_right,var(--color-yellow)_0_8px,transparent_8px_16px)]";
  return (
    <span aria-hidden className="absolute top-7 left-[72px] hidden h-2 w-[calc(100%-88px)] lg:block">
      <span className={cx("absolute top-0 left-0 h-2 w-[57%]", dots)} />
      <span className={cx("absolute left-[57%] w-2 bg-yellow/50", up ? "-top-10 h-12" : "top-0 h-12")} />
      <span className={cx("absolute right-0 left-[calc(57%+8px)] h-2", dots, up ? "-top-10" : "top-10")} />
    </span>
  );
}

/**
 * Home "world map" (Figma: World map): 64px level tiles zig-zag 40px up and down,
 * 272px apart, joined by a stepped dotted path. The last level is yellow and gets
 * the green "YOU ARE HERE" flag when "mark last level" is on in Admin › Profile.
 */
export function WorldMap({ levels, markLast }: { levels: JourneyLevel[]; markLast: boolean }) {
  return (
    <ol className="grid gap-10 sm:grid-cols-2 lg:flex lg:gap-0 lg:pt-16">
      {levels.map((level, i) => {
        const isLast = i === levels.length - 1;
        const here = markLast && isLast;
        const low = i % 2 === 0;
        return (
          <li key={level.id} className={cx("relative lg:max-w-[272px] lg:flex-1 lg:last:max-w-none lg:last:flex-none", low && "lg:mt-10")}>
            {here && (
              <span className="absolute -top-14 left-0 flex items-start gap-2 font-label text-[9px] text-green uppercase">
                {/* eslint-disable-next-line @next/next/no-img-element -- static pixel art */}
                <img src="/art/flag.svg" alt="" width={36} height={42} />
                You are here
              </span>
            )}
            <span
              className={cx(
                "relative z-10 grid size-16 place-items-center border-4 font-label text-sm shadow-px4",
                isLast ? "border-inset bg-yellow text-inset" : "border-cream bg-raised text-cream",
              )}
            >
              {i + 1}
            </span>
            {!isLast && <MapPath up={low} />}
            <p className="mt-5 font-label text-[10px] text-muted uppercase">{level.year_label}</p>
            <p className="mt-2 max-w-[220px] font-display text-[34px] leading-8">{level.title}</p>
            {level.place && <p className="mt-1 max-w-[220px] text-base leading-[22px] text-muted">{level.place}</p>}
          </li>
        );
      })}
    </ol>
  );
}
