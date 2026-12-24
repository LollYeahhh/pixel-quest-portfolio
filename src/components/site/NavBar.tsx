"use client";

/**
 * Top navigation of the public site (Figma: NavBar).
 *
 * - The link of the page you are on is yellow; the others stay white.
 * - "Skills ▼" opens the "Browse by skill" dropdown on hover, keyboard focus or click.
 * - Client Component only because it needs the current URL (usePathname).
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cx } from "@/lib/utils";

export type NavSkill = { slug: string; name: string; icon: string; color: string; note: string };

const LINKS = [
  { href: "/player", label: "Player" },
  { href: "/journey", label: "Journey" },
  { href: "/contact", label: "Contact" },
];

export function NavBar({ skills }: { skills: NavSkill[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const onSkills = pathname.startsWith("/skills") || pathname.startsWith("/projects");

  return (
    <header className="sticky top-0 z-40 border-b-4 border-line bg-page">
      <nav aria-label="Main" className="mx-auto flex h-[84px] max-w-[1440px] items-center justify-between px-6 lg:px-20">
        <Link href="/" className="-mx-2 flex items-center gap-3 border-2 border-transparent px-2 py-1 font-label text-base text-cream transition-[border-color,box-shadow] hover:border-yellow hover:shadow-px4">
          {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG */}
          <img src="/art/logo.svg" alt="" width={32} height={28} />
          ERIK.W
        </Link>

        <ul className="hidden items-center gap-10 md:flex lg:-ml-24">
          {/* Skills dropdown: closes when the mouse or focus leaves it. */}
          <li
            className="relative"
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
            onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
          >
            <button
              type="button"
              aria-expanded={open}
              aria-haspopup="true"
              onClick={() => setOpen((v) => !v)}
              className={cx(
                "flex items-center gap-2 border-2 px-3 py-2 text-xl leading-6 font-semibold transition-colors",
                open ? "border-yellow bg-raised text-yellow" : onSkills ? "border-yellow text-yellow" : "border-line text-cream hover:border-yellow hover:bg-raised",
              )}
            >
              Skills <i aria-hidden className="inline-block h-1.5 w-2.5 bg-current [clip-path:polygon(0_0,100%_0,50%_100%)]" />
            </button>

            {/* Always rendered so it can fade and slide in instead of popping up. */}
              <div
                inert={!open}
                className={cx(
                  "absolute top-full left-0 w-[420px] pt-3 transition-[opacity,translate,visibility]",
                  open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0",
                )}
              >
                <div className="border-4 border-cream bg-section p-6 shadow-px8">
                  <p className="font-label text-[10px] text-muted uppercase">Browse by skill</p>
                  <ul className="mt-5 -mx-3 space-y-2">
                    {skills.map((skill) => (
                      <li key={skill.slug}>
                        <Link
                          href={`/skills/${skill.slug}`}
                          onClick={() => setOpen(false)}
                          className={cx(
                            "group flex h-[72px] items-center gap-4 border-2 px-3",
                            pathname === `/skills/${skill.slug}` ? "border-yellow bg-raised" : "border-transparent hover:border-yellow hover:bg-raised",
                          )}
                        >
                          <span
                            className="grid size-12 shrink-0 place-items-center border-[3px] bg-page font-label text-xs"
                            style={{ borderColor: skill.color, color: skill.color }}
                          >
                            {skill.icon}
                          </span>
                          <span className="flex-1">
                            <span className="block font-display text-[30px] leading-7 uppercase">{skill.name}</span>
                            <span className="text-[15px] text-muted">{skill.note}</span>
                          </span>
                          <span className="font-label text-[10px] text-line group-hover:text-yellow">▶</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link href="/skills" onClick={() => setOpen(false)} className="mt-5 block border-t-[3px] border-line pt-5 font-label text-[10px] text-yellow uppercase hover:underline">
                    View all projects →
                  </Link>
                </div>
              </div>
          </li>

          {LINKS.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "block border-b-[3px] pb-1.5 text-xl leading-6 transition-colors",
                    active ? "border-yellow text-yellow" : "border-transparent text-cream hover:border-yellow hover:text-yellow",
                  )}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <Link href="/contact" className="qbtn qbtn-primary py-4 text-[13px] leading-[13px]">
          Hire me
        </Link>
      </nav>
    </header>
  );
}
