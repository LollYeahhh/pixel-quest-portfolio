/**
 * Runs on every request (called from src/proxy.ts).
 *
 * 1. Refreshes the Supabase login session so it does not expire mid-visit.
 * 2. Sends anyone who is not signed in away from /admin to /admin/login.
 * 3. Sends a signed-in user away from the login page to the dashboard.
 *
 * Whether the user is really an admin is checked again on the server
 * (see src/lib/auth.ts) and by the database RLS rules.
 */
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          // Copy refreshed cookies onto both the request and the response.
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // getUser() asks Supabase to verify the token; do not skip it.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isLoginPage = path === "/admin/login";
  const isAdminArea = path.startsWith("/admin");

  if (isAdminArea && !isLoginPage && !user) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  // A signed-in user on the login page normally goes to the dashboard, except
  // when the page is showing an error (e.g. "not an admin"); otherwise
  // /admin would send them back here and the two pages would loop.
  if (isLoginPage && user && !request.nextUrl.searchParams.has("error")) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return response;
}
