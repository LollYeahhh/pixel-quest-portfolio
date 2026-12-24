/**
 * Error page layout (Figma: "WEB · Error 404 · v2" and "WEB · Error 500 · v2"):
 * big code, short message, the dino game, then two buttons.
 * No server-only imports: app/error.tsx (a client component) uses it too.
 */
import Link from "next/link";
import { DinoRun } from "./DinoRun";

type ErrorScreenProps = {
  code: number;
  eyebrow: string;
  message: string;
  /** Second button, next to "Back to home". */
  children: React.ReactNode;
};

export function ErrorScreen({ code, eyebrow, message, children }: ErrorScreenProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-page pb-16">
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative static SVG */}
      <img src="/art/hero-stars.svg" alt="" aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[300px] w-full object-cover object-top opacity-70" />
      <header className="relative px-6 pt-10 lg:px-[120px]">
        <Link href="/" className="font-display text-4xl leading-none text-cream">ERIK.W</Link>
      </header>
      <main className="relative px-6 text-center">
        <h1 className="mt-2 font-display text-[140px] leading-[120px] text-cream lg:text-[200px] lg:leading-[170px]">{code}</h1>
        <p className="mt-3 font-label text-xs text-yellow uppercase">◆ {eyebrow}</p>
        <p className="mt-4 text-[22px] leading-8 text-muted">{message}</p>
        <div className="mt-10">
          <DinoRun hiScore={code} />
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-6">
          <Link href="/" className="qbtn qbtn-primary py-4 text-[13px]">◀ Back to home</Link>
          {children}
        </div>
      </main>
    </div>
  );
}
