"use server";

/**
 * Player card (profile) and Journey world-map levels.
 */
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { ACCEPT, deleteByUrl, filesFrom, uploadFile } from "@/lib/storage";
import type { ActionResult } from "@/lib/types";
import { checked, text } from "@/lib/utils";

function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

/**
 * Saves the Player card form. A new photo or CV replaces the old file,
 * and the old file is deleted after the save succeeds.
 */
export async function saveProfile(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const supabase = await requireAdmin();

  const { data: current } = await supabase.from("profile").select("photo_url, cv_url").eq("id", 1).maybeSingle();

  const name = text(form, "name");
  if (!name) return { ok: false, message: "Your name cannot be empty." };

  const values: Record<string, unknown> = {
    id: 1,
    name,
    headline: text(form, "headline"),
    bio: text(form, "bio"),
    inventory: form.getAll("inventory").map(String),
    open_to_work: checked(form, "open_to_work"),
    show_cv_button: checked(form, "show_cv_button"),
    mark_last_level: checked(form, "mark_last_level"),
  };

  // Optional new files.
  const [photo] = filesFrom(form, "photo");
  const [cv] = filesFrom(form, "cv");
  try {
    if (photo) values.photo_url = await uploadFile(supabase, photo, "profile", ACCEPT.image);
    if (cv) values.cv_url = await uploadFile(supabase, cv, "profile", ACCEPT.pdf);
  } catch (error) {
    return { ok: false, message: (error as Error).message };
  }

  // upsert = update row 1, or create it if the seed was never run.
  const { error } = await supabase.from("profile").upsert(values);
  if (error) return { ok: false, message: error.message };

  if (photo && current?.photo_url) await deleteByUrl(supabase, current.photo_url);
  if (cv && current?.cv_url) await deleteByUrl(supabase, current.cv_url);

  refresh();
  return { ok: true, message: "Profile saved." };
}

/** One level as sent by the Journey editor. New levels have no id yet. */
type LevelInput = { id?: string; year_label: string; title: string; place: string };

/**
 * Replaces the whole list of Journey levels with what the editor shows:
 * removed levels are deleted, the rest are saved in the given order.
 */
export async function saveJourney(levels: LevelInput[]): Promise<ActionResult> {
  const supabase = await requireAdmin();

  if (levels.some((l) => !l.year_label.trim() || !l.title.trim())) {
    return { ok: false, message: "Every level needs a year and a title." };
  }

  // 1. Delete levels that are no longer in the list.
  const keepIds = levels.flatMap((l) => (l.id ? [l.id] : []));
  const { data: existing } = await supabase.from("journey_levels").select("id");
  const removeIds = (existing ?? []).map((row) => row.id).filter((id) => !keepIds.includes(id));
  if (removeIds.length) {
    const { error } = await supabase.from("journey_levels").delete().in("id", removeIds);
    if (error) return { ok: false, message: error.message };
  }

  // 2. Update existing levels and insert new ones, numbered in list order.
  const rows = levels.map((level, index) => ({
    ...(level.id ? { id: level.id } : {}),
    year_label: level.year_label.trim(),
    title: level.title.trim(),
    place: level.place.trim(),
    sort_order: index + 1,
  }));
  const updates = rows.filter((r) => "id" in r);
  const inserts = rows.filter((r) => !("id" in r));

  if (updates.length) {
    const { error } = await supabase.from("journey_levels").upsert(updates);
    if (error) return { ok: false, message: error.message };
  }
  if (inserts.length) {
    const { error } = await supabase.from("journey_levels").insert(inserts);
    if (error) return { ok: false, message: error.message };
  }

  refresh();
  return { ok: true, message: "World map saved." };
}
