"use client";

/**
 * Left menu of the admin dashboard. Highlights the page you are on and
 * shows the number of unread messages next to "Messages".
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/admin/login/actions";
import { cx } from "@/lib/utils";

/** Menu items, in the order shown. `href` is also used to find the active item. */
const MENU = [
  { href: "/admin", icon: "▣", label: "Dashboard" },
  { href: "/admin/projects", icon: "◆", label: "Projects" },
  { href: "/admin/skills", icon: "≡", label: "Skills" },
  { href: "/admin/homepage", icon: "▦", label: "Homepage" },
  { href: "/admin/media", icon: "◉", label: "Media" },
  { href: "/admin/profile", icon: "☺", label: "Profile & Journey" },
  { href: "/admin/messages", icon: "✉", label: "Messages" },
];

export function Sidebar({ unread }: { unread: number }) {
  const pathname = usePathname();

  // "/admin" is only active on the dashboard itself; the others also match sub-pages.
  const isActive = (href: string) =>
    href === "/admin" ? pathname === href : pathname.startsWith(href);

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r-2 border-line bg-section p-4">
      <Link href="/admin" className="mb-8 flex items-center gap-3 px-2 pt-4">
        <span className="text-3xl text-yellow" aria-hidden>☻</span>
        <span>
          <span className="block font-label text-sm">ERIK.W</span>
          <span className="block font-label text-[8px] text-yellow">ADMIN</span>
        </span>
      </Link>

      <p className="mb-2 px-2 font-label text-[8px] text-muted">MENU</p>
      <nav aria-label="Admin menu">
        <ul className="space-y-1">
          {MENU.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cx(
                  "flex items-center gap-4 border-2 px-3 py-3 font-semibold transition-colors",
                  isActive(item.href)
                    ? "border-yellow bg-raised text-yellow"
                    : "border-transparent text-cream hover:border-line hover:text-yellow",
                )}
              >
                <span className="w-4 text-center text-xs" aria-hidden>{item.icon}</span>
                <span className="flex-1">{item.label}</span>
                {item.label === "Messages" && unread > 0 && (
                  <span className="bg-yellow px-2 font-label text-[9px] text-inset">{unread}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto space-y-4">
        <Link href="/" target="_blank" className="btn btn-ghost w-full border-line text-yellow">
          ↗ View site
        </Link>
        <form action={signOut}>
          <button className="px-2 text-muted hover:text-yellow">⏻ Log out</button>
        </form>
      </div>
    </aside>
  );
}
