"use server";

/**
 * Photos for the Photography page: upload, edit details, delete.
 */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { ALBUMS } from "@/lib/constants";
import { deleteByUrl, urlsFrom } from "@/lib/storage";
import type { ActionResult } from "@/lib/types";
import { checked, text } from "@/lib/utils";

function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

/** Adds photos (already uploaded by the browser, see lib/upload-client.ts) to the chosen album. */
export async function uploadPhotos(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const urls = urlsFrom(form, "photos_url");
  if (urls.length === 0) return { ok: false, message: "Pick at least one photo." };

  const album = ALBUMS.includes(text(form, "album")) ? text(form, "album") : ALBUMS[0];
  const names = form.getAll("photos_name").map(String);
  // Caption starts as the file name without its extension.
  const rows = urls.map((url, i) => ({ url, album, caption: (names[i] ?? "").replace(/\.[^.]+$/, "") }));
  const { error } = await supabase.from("photos").insert(rows);
  if (error) return { ok: false, message: error.message };

  refresh();
  return { ok: true, message: `${urls.length} photo(s) uploaded.` };
}

/** Saves caption, album, date and visibility of one photo. */
export async function savePhoto(id: string, _prev: ActionResult, form: FormData): Promise<ActionResult> {
  const supabase = await requireAdmin();

  const { error } = await supabase
    .from("photos")
    .update({
      caption: text(form, "caption"),
      album: ALBUMS.includes(text(form, "album")) ? text(form, "album") : ALBUMS[0],
      taken_on: text(form, "taken_on") || null, // empty date field → no date
      visible: checked(form, "visible"),
    })
    .eq("id", id);
  if (error) return { ok: false, message: error.message };

  refresh();
  return { ok: true, message: "Photo saved." };
}

/** Deletes a photo row and its file. */
export async function deletePhoto(id: string) {
  const supabase = await requireAdmin();

  const { data: photo } = await supabase.from("photos").select("url").eq("id", id).single();
  const { error } = await supabase.from("photos").delete().eq("id", id);
  if (error) throw new Error(error.message);
  if (photo) await deleteByUrl(supabase, photo.url);

  refresh();
  redirect("/admin/media");
}
