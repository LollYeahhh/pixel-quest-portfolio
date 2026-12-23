/**
 * Admin access check, used at the top of every admin page and Server Action.
 *
 * Server Actions are public HTTP endpoints, so each one must check access
 * itself; hiding a button is not enough.
 */
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Returns a Supabase client for a signed-in admin.
 * Not signed in → goes to the login page.
 * Signed in but not in the `admins` table → signed out and sent to login.
 */
export async function requireAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: admin } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!admin) {
    await supabase.auth.signOut();
    redirect("/admin/login?error=not-admin");
  }

  return supabase;
}
