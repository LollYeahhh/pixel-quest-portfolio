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
    guild: text(form, "guild"),
    major: text(form, "major"),
    skills_main: form.getAll("skills_main").map(String),
    skills_extra: form.getAll("skills_extra").map(String),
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

/**
 * Replaces a whole list (Journey levels or work log) with what the editor shows:
 * removed rows are deleted, the rest are saved in the given order.
 */
async function replaceList(table: "journey_levels" | "work_log", items: ({ id?: string } & Record<string, unknown>)[]): Promise<ActionResult> {
  const supabase = await requireAdmin();

  // 1. Delete rows that are no longer in the list.
  const keepIds = items.flatMap((item) => (item.id ? [item.id] : []));
  const { data: existing } = await supabase.from(table).select("id");
  const removeIds = (existing ?? []).map((row) => row.id).filter((id) => !keepIds.includes(id));
  if (removeIds.length) {
    const { error } = await supabase.from(table).delete().in("id", removeIds);
    if (error) return { ok: false, message: error.message };
  }

  // 2. Update existing rows and insert new ones, numbered in list order.
  const rows = items.map(({ id, ...rest }, index) => ({ ...(id ? { id } : {}), ...rest, sort_order: index + 1 }));
  const updates = rows.filter((r) => "id" in r);
  const inserts = rows.filter((r) => !("id" in r));
  if (updates.length) {
    const { error } = await supabase.from(table).upsert(updates);
    if (error) return { ok: false, message: error.message };
  }
  if (inserts.length) {
    const { error } = await supabase.from(table).insert(inserts);
    if (error) return { ok: false, message: error.message };
  }

  refresh();
  return null;
}

/** One level as sent by the Journey editor. New levels have no id yet. */
export type LevelInput = {
  id?: string;
  year_label: string;
  title: string;
  place: string;
  kind: string;
  status: "cleared" | "in_progress";
  link_label: string;
  link_url: string;
};

export async function saveJourney(levels: LevelInput[]): Promise<ActionResult> {
  if (levels.some((l) => !l.year_label.trim() || !l.title.trim())) {
    return { ok: false, message: "Every level needs a year and a title." };
  }
  const rows = levels.map((l) => ({
    id: l.id,
    year_label: l.year_label.trim(),
    title: l.title.trim(),
    place: l.place.trim(),
    kind: l.kind.trim(),
    status: l.status === "in_progress" ? "in_progress" : "cleared",
    link_label: l.link_label.trim(),
    link_url: l.link_url.trim(),
  }));
  return (await replaceList("journey_levels", rows)) ?? { ok: true, message: "World map saved." };
}

/** One job as sent by the work log editor. */
export type JobInput = { id?: string; company: string; role: string; period: string; active: boolean };

export async function saveWorkLog(jobs: JobInput[]): Promise<ActionResult> {
  if (jobs.some((j) => !j.company.trim())) {
    return { ok: false, message: "Every job needs a company." };
  }
  const rows = jobs.map((j) => ({ id: j.id, company: j.company.trim(), role: j.role.trim(), period: j.period.trim(), active: j.active }));
  return (await replaceList("work_log", rows)) ?? { ok: true, message: "Work log saved." };
}
