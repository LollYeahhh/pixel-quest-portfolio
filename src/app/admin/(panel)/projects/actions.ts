"use server";

/**
 * Create, edit, hide, feature and delete projects.
 */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { ACCEPT, deleteByUrl, filesFrom, uploadFile } from "@/lib/storage";
import type { ActionResult, ProjectStatus } from "@/lib/types";
import { checked, slugify, text } from "@/lib/utils";

/** Refreshes the admin pages and the public site after any project change. */
function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

/**
 * Saves the project form. `id` is null for a new project.
 * Bind the id first: saveProject.bind(null, project?.id ?? null)
 *
 * Status rule: the DRAFT button always saves a draft. The SAVE button
 * publishes when the "Published" switch is on, otherwise saves a draft.
 */
export async function saveProject(id: string | null, _prev: ActionResult, form: FormData): Promise<ActionResult> {
  const supabase = await requireAdmin();

  const title = text(form, "title");
  const slug = slugify(text(form, "slug") || title);
  if (!title) return { ok: false, message: "Give the project a title." };
  if (!slug) return { ok: false, message: "The URL slug needs at least one letter or number." };

  const status: ProjectStatus =
    form.get("intent") === "draft" || !checked(form, "published") ? "draft" : "published";

  // Images: keep the existing ones that were not removed, then add new uploads.
  // Only URLs that really belong to this project may be kept.
  const oldImages: string[] = id
    ? ((await supabase.from("projects").select("images").eq("id", id).single()).data?.images ?? [])
    : [];
  let images = form.getAll("keep_images").map(String).filter((url) => oldImages.includes(url));
  try {
    for (const file of filesFrom(form, "images")) {
      images.push(await uploadFile(supabase, file, `projects/${slug}`, ACCEPT.image));
    }
  } catch (error) {
    return { ok: false, message: (error as Error).message };
  }
  images = images.filter(Boolean);

  const values = {
    title,
    slug,
    status,
    images,
    type: text(form, "type"),
    platform: text(form, "platform") === "mobile" ? "mobile" : "website",
    skill_slugs: form.getAll("skill_slugs").map(String),
    description: text(form, "description"),
    role: text(form, "role"),
    period: text(form, "period"),
    tools: form.getAll("tools").map(String),
    screen_label: text(form, "screen_label"),
    client: text(form, "client"),
    // One feature per line, written "Title | description".
    features: text(form, "features").split("\n").map((line) => line.trim()).filter(Boolean),
    featured: checked(form, "featured"),
    show_play: checked(form, "show_play"),
  };

  const { data, error } = id
    ? await supabase.from("projects").update(values).eq("id", id).select("id").single()
    : await supabase.from("projects").insert(values).select("id").single();

  if (error) {
    // 23505 = unique violation → another project already uses this slug.
    const message = error.code === "23505" ? `The slug "/${slug}" is already used by another project.` : error.message;
    return { ok: false, message };
  }

  // Delete files of images the user removed (only after the save succeeded).
  const removed = oldImages.filter((url) => !images.includes(url));
  await Promise.all(removed.map((url) => deleteByUrl(supabase, url)));

  refresh();
  // Always reopen the edit page with fresh data. For a new project this gives it
  // its own URL, so a second save updates it instead of making a copy.
  redirect(`/admin/projects/${data.id}?saved=${status}`);
}

/** Changes only the status, e.g. "Hide instead" in the delete dialog. */
export async function setProjectStatus(id: string, status: ProjectStatus) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("projects").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}

/** Turns the "Featured on home" star on or off from the projects table. */
export async function setFeatured(id: string, featured: boolean) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("projects").update({ featured }).eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}

/** Deletes a project and its uploaded images. This cannot be undone. */
export async function deleteProject(id: string) {
  const supabase = await requireAdmin();

  const { data: project } = await supabase.from("projects").select("images").eq("id", id).single();
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) throw new Error(error.message);

  // Delete the files only after the row is gone, so a failed delete loses nothing.
  await Promise.all((project?.images ?? []).map((url: string) => deleteByUrl(supabase, url)));

  refresh();
  redirect("/admin/projects");
}
