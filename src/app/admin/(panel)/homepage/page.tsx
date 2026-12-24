/**
 * Homepage manager (Figma: "ADMIN · Homepage").
 * Loads the sections; the editing happens in HomepageEditor.
 */
import { PageHeader } from "@/components/admin/PageHeader";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Toggle } from "@/components/admin/Toggle";
import { requireAdmin } from "@/lib/auth";
import type { HomepageSection } from "@/lib/types";
import { setWebsiteOnline } from "./actions";
import { HomepageEditor } from "./HomepageEditor";

export default async function HomepagePage() {
  const supabase = await requireAdmin();
  const [{ data }, { data: profile }] = await Promise.all([
    supabase.from("homepage_sections").select("*").order("sort_order"),
    supabase.from("profile").select("maintenance").eq("id", 1).maybeSingle(),
  ]);
  const online = !profile?.maintenance;

  return (
    <>
      <PageHeader title="Homepage" description="Turn features on or off and change their order on the home page." />
      <div className="space-y-6 p-12">
        <form action={setWebsiteOnline} className="panel max-w-xl">
          <h2 className="panel-title">Website status</h2>
          {/* key: re-mount after a save so the switch shows the saved value. */}
          <Toggle key={String(online)} name="online" label="Website online" defaultChecked={online}
            hint={online ? "Visitors see the portfolio." : "Visitors see the maintenance screen. The admin still works."} />
          <SubmitButton className="mt-4">Save status</SubmitButton>
        </form>
        <HomepageEditor sections={(data ?? []) as HomepageSection[]} />
      </div>
    </>
  );
}
