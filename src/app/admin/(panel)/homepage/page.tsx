/**
 * Homepage manager (Figma: "ADMIN · Homepage").
 * Loads the sections; the editing happens in HomepageEditor.
 */
import { PageHeader } from "@/components/admin/PageHeader";
import { requireAdmin } from "@/lib/auth";
import type { HomepageSection } from "@/lib/types";
import { HomepageEditor } from "./HomepageEditor";

export default async function HomepagePage() {
  const supabase = await requireAdmin();
  const { data } = await supabase.from("homepage_sections").select("*").order("sort_order");

  return (
    <>
      <PageHeader title="Homepage" description="Turn features on or off and change their order on the home page." />
      <div className="p-12">
        <HomepageEditor sections={(data ?? []) as HomepageSection[]} />
      </div>
    </>
  );
}
