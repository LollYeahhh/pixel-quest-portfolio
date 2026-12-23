/**
 * Next.js proxy (formerly "middleware"): runs before each matching request.
 * All the logic lives in src/lib/supabase/session.ts.
 */
import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/session";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Only the admin area needs a session check; the public site stays fast.
  matcher: ["/admin/:path*"],
};
