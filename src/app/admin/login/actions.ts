"use server";

/**
 * Sign in / sign out for the admin dashboard (Supabase email + password).
 */
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/types";
import { text } from "@/lib/utils";

/**
 * Signs in with the email and password from the login form.
 * On success goes to the dashboard; on failure returns an error for the form.
 */
export async function signIn(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const email = text(form, "email");
  const password = text(form, "password");
  if (!email || !password) {
    return { ok: false, message: "Enter your email and password." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  // Same message for "wrong email" and "wrong password" so nobody can
  // find out which emails have an account.
  if (error) return { ok: false, message: "Email or password is wrong." };

  redirect("/admin");
}

/** Signs out and goes back to the login page. */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
