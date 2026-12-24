/**
 * Supabase client for code that runs in the browser (admin forms).
 * Uses the login session cookie, so uploads run as the signed-in admin
 * and the Storage RLS rules in supabase/schema.sql apply.
 */
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
}
