/**
 * Supabase client for code that runs on the server:
 * Server Components, Server Actions and Route Handlers.
 *
 * It reads and writes the login session through Next.js cookies, so every
 * query runs as the signed-in user and the database RLS rules apply.
 */
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Components cannot set cookies. That is fine here:
            // src/proxy.ts refreshes the session on every request instead.
          }
        },
      },
    },
  );
}
