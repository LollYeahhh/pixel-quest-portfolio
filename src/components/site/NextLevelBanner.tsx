import Link from "next/link";

/** Figma: Next level — yellow-bordered call-to-action box at the end of Player and Journey. */
export function NextLevelBanner(props: {
  eyebrow: string;
  title: string;
  primary: { href: string; label: string };
  secondary: { href: string; label: string };
}) {
  return (
    <div className="mt-[120px] flex flex-wrap items-center justify-between gap-6 border-[3px] border-yellow bg-section px-6 py-8 shadow-px4 lg:px-12 lg:py-10">
      <div>
        <p className="eyebrow">{props.eyebrow}</p>
        <p className="mt-2.5 font-display text-[30px] leading-8 uppercase">{props.title}</p>
      </div>
      <div className="flex flex-wrap gap-5">
        <Link href={props.primary.href} className="qbtn qbtn-primary">{props.primary.label}</Link>
        <Link href={props.secondary.href} className="qbtn qbtn-ghost">{props.secondary.label}</Link>
      </div>
    </div>
  );
}
