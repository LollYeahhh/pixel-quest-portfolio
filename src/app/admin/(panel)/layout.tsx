/**
 * Frame shared by every admin page except login: sidebar on the left,
 * page content on the right. The "(panel)" folder name groups these pages
 * without adding "/panel" to the URL.
 */
import { Sidebar } from "@/components/admin/Sidebar";
import { requireAdmin } from "@/lib/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const supabase = await requireAdmin();

  // Unread, not archived messages → badge next to "Messages".
  const { count } = await supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("is_read", false)
    .eq("archived", false);

  return (
    <div className="flex min-h-screen">
      <Sidebar unread={count ?? 0} />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
