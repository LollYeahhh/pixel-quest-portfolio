"use server";

/**
 * Contact form → a new row in the `messages` table (Admin › Messages).
 * Visitors are anonymous; the RLS policy "anyone can send a message" allows the insert.
 */
import { MESSAGE_TOPICS } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/types";
import { text } from "@/lib/utils";

export async function sendMessage(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  // Hidden "website" field: people never fill it, spam bots usually do.
  if (text(form, "website")) return { ok: true, message: "Message sent. Thanks!", sentAt: Date.now() };

  const name = text(form, "name");
  const email = text(form, "email");
  const body = text(form, "body");
  const topic = text(form, "topic");

  // Same limits as the CHECK constraints in supabase/schema.sql.
  if (!name || name.length > 120) return { ok: false, message: "Please enter your name (max 120 characters)." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return { ok: false, message: "Please enter a valid email." };
  if (!body || body.length > 5000) return { ok: false, message: "Please write a message (max 5000 characters)." };

  const supabase = await createClient();
  const { error } = await supabase.from("messages").insert({
    name,
    email,
    body,
    category: MESSAGE_TOPICS.includes(topic) ? topic : MESSAGE_TOPICS[MESSAGE_TOPICS.length - 1],
  });

  if (error) return { ok: false, message: "Could not send right now. Please email me instead." };
  return { ok: true, message: "Message sent. I'll reply to your email soon.", sentAt: Date.now() };
}
