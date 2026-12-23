/**
 * Inbox (Figma: "ADMIN · Messages").
 *
 * Tab (?tab=unread) and open message (?id=<id>) live in the URL.
 * Opening an unread message marks it as read.
 * Replies open your email app (mailto:), so no email service is needed.
 */
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { requireAdmin } from "@/lib/auth";
import type { Message } from "@/lib/types";
import { cx, timeAgo } from "@/lib/utils";
import { markUnread, setArchived } from "./actions";

type Tab = "all" | "unread" | "archived";
type Props = { searchParams: Promise<{ tab?: Tab; id?: string }> };

export default async function MessagesPage({ searchParams }: Props) {
  const { tab = "all", id } = await searchParams;
  const supabase = await requireAdmin();

  const { data } = await supabase.from("messages").select("*").order("created_at", { ascending: false });
  const all = (data ?? []) as Message[];

  // Which messages each tab shows. "All" means everything not archived.
  const tabs: Record<Tab, Message[]> = {
    all: all.filter((m) => !m.archived),
    unread: all.filter((m) => !m.archived && !m.is_read),
    archived: all.filter((m) => m.archived),
  };
  const list = tabs[tab] ?? tabs.all;

  // Opening an unread message marks it read. This writes directly instead of
  // calling an action, because pages may not revalidate while rendering;
  // the sidebar badge catches up on the next click.
  const open = all.find((m) => m.id === id);
  if (open && !open.is_read) {
    await supabase.from("messages").update({ is_read: true }).eq("id", open.id);
    open.is_read = true;
  }

  const href = (next: { tab?: Tab; id?: string }) => {
    const params = new URLSearchParams();
    const t = next.tab ?? tab;
    if (t !== "all") params.set("tab", t);
    if (next.id) params.set("id", next.id);
    return `/admin/messages${params.size ? `?${params}` : ""}`;
  };

  return (
    <>
      <PageHeader title="Messages" description="Messages sent from the Contact form." />

      <div className="grid gap-6 p-12 xl:grid-cols-[1fr_1.4fr]">
        {/* Inbox list */}
        <section className="space-y-4">
          <nav className="flex gap-3" aria-label="Inbox tabs">
            {(Object.keys(tabs) as Tab[]).map((name) => (
              <Link key={name} href={href({ tab: name })} className={cx("chip", tab === name && "chip-active")}>
                {name} {tabs[name].length}
              </Link>
            ))}
          </nav>

          <ul className="panel p-0">
            {list.map((message) => (
              <li key={message.id} className="border-b-2 border-line last:border-0">
                <Link
                  href={href({ id: message.id })}
                  aria-current={message.id === id ? "true" : undefined}
                  className={cx("block p-4 hover:bg-raised", message.id === id && "bg-raised")}
                >
                  <div className="flex items-center gap-2">
                    {!message.is_read && <span className="size-2 bg-yellow" aria-label="Unread" />}
                    <span className={cx("flex-1", !message.is_read && "font-semibold")}>{message.name}</span>
                    <span className="text-sm text-subtle">{timeAgo(message.created_at)}</span>
                  </div>
                  <p className="font-label text-[8px] uppercase text-yellow">{message.category}</p>
                  <p className="truncate text-sm text-muted">{message.body}</p>
                </Link>
              </li>
            ))}
            {list.length === 0 && <li className="p-6 text-muted">Nothing here.</li>}
          </ul>
        </section>

        {/* Open message */}
        <section className="panel h-fit">
          {open ? (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-4xl leading-none">{open.name}</h2>
                <p className="text-sm text-muted">{open.email} · {open.category} · {new Date(open.created_at).toLocaleString("en-GB")}</p>
              </div>
              <p className="whitespace-pre-line border-2 border-line bg-inset p-4">{open.body}</p>

              <div className="flex flex-wrap gap-3">
                <a
                  className="btn btn-primary"
                  href={`mailto:${open.email}?subject=${encodeURIComponent(`Re: ${open.category}`)}`}
                >
                  Reply by email ▶
                </a>
                <form action={setArchived.bind(null, open.id, !open.archived)}>
                  <SubmitButton variant="ghost">{open.archived ? "Move to inbox" : "Archive"}</SubmitButton>
                </form>
                <form action={markUnread.bind(null, open.id)}>
                  <SubmitButton variant="ghost">Mark unread</SubmitButton>
                </form>
              </div>
            </div>
          ) : (
            <p className="text-muted">Pick a message to read it.</p>
          )}
        </section>
      </div>
    </>
  );
}
