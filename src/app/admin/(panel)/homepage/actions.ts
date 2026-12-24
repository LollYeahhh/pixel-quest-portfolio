"use server";

/**
 * Homepage sections: turn them on/off and change their order.
 */
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { checked } from "@/lib/utils";

/** Refreshes every page that shows the homepage sections. */
function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/");
}

/**
 * Flips one section on or off. Used by the quick toggles on the dashboard.
 * Call with .bind(): toggleSection.bind(null, "hero", false)
 */
export async function toggleSection(key: string, enabled: boolean) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("homepage_sections").update({ enabled }).eq("key", key);
  if (error) throw new Error(error.message);
  refresh();
}

/**
 * Saves the whole list from the Homepage editor: order and on/off state.
 * `sections` arrive in the order they should appear on the site.
 */
export async function saveSections(sections: { key: string; enabled: boolean }[]) {
  const supabase = await requireAdmin();

  // sort_order starts at 1 and follows the list order.
  const results = await Promise.all(
    sections.map((section, index) =>
      supabase
        .from("homepage_sections")
        .update({ enabled: section.enabled, sort_order: index + 1 })
        .eq("key", section.key),
    ),
  );

  const failed = results.find((r) => r.error);
  if (failed?.error) return { ok: false, message: failed.error.message };

  refresh();
  return { ok: true, message: "Homepage saved and published." };
}

/**
 * Website status switch. "online" off = every public page shows the maintenance screen.
 * Needs migration 003 (profile.maintenance).
 */
export async function setWebsiteOnline(form: FormData) {
  const supabase = await requireAdmin();
  // upsert so it also works when the profile row does not exist yet.
  const { error } = await supabase.from("profile").upsert({ id: 1, maintenance: !checked(form, "online") });
  if (error) throw new Error(error.message);
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}
