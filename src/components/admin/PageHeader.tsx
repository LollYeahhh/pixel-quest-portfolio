/**
 * Top bar of every admin page (Figma: header of the ADMIN screens):
 * big title + one-line description on the left; on the right, an optional
 * action slot, the search box and your profile photo.
 *
 * Server Component: it reads the profile photo itself, so pages only pass text.
 */
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type PageHeaderProps = {
  title: string;
  description: string;
  /** Optional button(s), e.g. "+ ADD PROJECT". */
  actions?: React.ReactNode;
  /** Current search text, so the box keeps showing it on the results page. */
  query?: string;
};

export async function PageHeader({ title, description, actions, query }: PageHeaderProps) {
  // The admin layout has already checked access, so a plain client is enough here.
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profile").select("name, photo_url").eq("id", 1).maybeSingle();

  return (
    <header className="flex flex-wrap items-center justify-between gap-6 border-b-2 border-line px-12 pt-10 pb-6">
      <div>
        <h1 className="font-display text-5xl leading-none uppercase">{title}</h1>
        <p className="mt-1 text-muted">{description}</p>
      </div>

      <div className="flex items-center gap-4">
        {actions}

        {/* Search: a plain GET form that opens the Projects page with ?q=…
            (projects are the main thing you look for in this dashboard). */}
        <form action="/admin/projects" role="search">
          <input
            name="q"
            defaultValue={query}
            placeholder="⌕ Search projects…"
            aria-label="Search projects"
            className="input w-72 py-3"
          />
        </form>

        {/* Profile photo → Profile & Journey page. Initial letter until a photo is uploaded. */}
        <Link
          href="/admin/profile"
          aria-label="Edit your profile"
          title={profile?.name ?? "Profile"}
          className="grid size-14 shrink-0 place-items-center border-4 border-yellow bg-inset bg-cover bg-center
            font-display text-3xl text-yellow transition-shadow hover:shadow-px4"
          style={profile?.photo_url ? { backgroundImage: `url(${profile.photo_url})` } : undefined}
        >
          {!profile?.photo_url && (profile?.name?.[0] ?? "?")}
        </Link>
      </div>
    </header>
  );
}
