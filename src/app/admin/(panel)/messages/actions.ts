"use server";

/**
 * Inbox actions for messages from the Contact form.
 * (Marking a message read happens in page.tsx when you open it.)
 */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";

/** Updates one message's flags, then refreshes the inbox and the unread badge. */
async function updateMessage(id: string, values: { is_read?: boolean; archived?: boolean }) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("messages").update(values).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin", "layout");
}

/**
 * Marks a message as unread again and closes it. Closing matters:
 * leaving it open would mark it read again straight away.
 */
export async function markUnread(id: string) {
  await updateMessage(id, { is_read: false });
  redirect("/admin/messages");
}

/** Moves a message to, or back out of, the Archived tab. */
export async function setArchived(id: string, archived: boolean) {
  await updateMessage(id, { archived });
}
