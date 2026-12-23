"use server";

/**
 * Skills = the items in the public "Skills ▾" dropdown.
 */
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";
import { checked, slugify, text } from "@/lib/utils";

function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

/**
 * Creates (id = null) or edits a skill from the Add/Edit Skill dialog.
 * The slug is made from the name only when the skill is new, so existing
 * links like /skills/uiux keep working after a rename.
 */
export async function saveSkill(id: string | null, _prev: ActionResult, form: FormData): Promise<ActionResult> {
  const supabase = await requireAdmin();

  const name = text(form, "name");
  if (!name) return { ok: false, message: "Give the skill a name." };

  const color = text(form, "color");
  if (!/^#[0-9a-f]{6}$/i.test(color)) return { ok: false, message: "Pick a colour." };

  const values = {
    name,
    color,
    icon: text(form, "icon") || "◆",
    description: text(form, "description"),
    in_dropdown: checked(form, "in_dropdown"),
  };

  let error;
  if (id) {
    ({ error } = await supabase.from("skills").update(values).eq("id", id));
  } else {
    // New skills go to the end of the list.
    const { count } = await supabase.from("skills").select("id", { count: "exact", head: true });
    ({ error } = await supabase
      .from("skills")
      .insert({ ...values, slug: slugify(name), sort_order: (count ?? 0) + 1 }));
  }

  if (error) {
    const message = error.code === "23505" ? "A skill with this name already exists." : error.message;
    return { ok: false, message };
  }

  refresh();
  return { ok: true, message: id ? "Skill updated." : "Skill created." };
}

/**
 * Saves the order and the "in dropdown" switches from the Skills table.
 * `skills` arrive in the order they should appear.
 */
export async function saveSkillOrder(skills: { id: string; in_dropdown: boolean }[]): Promise<ActionResult> {
  const supabase = await requireAdmin();

  const results = await Promise.all(
    skills.map((skill, index) =>
      supabase.from("skills").update({ in_dropdown: skill.in_dropdown, sort_order: index + 1 }).eq("id", skill.id),
    ),
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) return { ok: false, message: failed.error.message };

  refresh();
  return { ok: true, message: "Order saved. Changes are live." };
}

/**
 * Deletes a skill. Projects keep their other skills; this skill simply
 * stops showing on them.
 */
export async function deleteSkill(id: string) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("skills").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}
