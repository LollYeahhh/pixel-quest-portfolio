/**
 * Profile & Journey (Figma: "ADMIN · Profile & Journey").
 * Left: the Player card. Right: the World map levels.
 */
import { PageHeader } from "@/components/admin/PageHeader";
import { requireAdmin } from "@/lib/auth";
import type { JourneyLevel, Profile } from "@/lib/types";
import { JourneyEditor } from "./JourneyEditor";
import { ProfileForm } from "./ProfileForm";

export default async function ProfilePage() {
  const supabase = await requireAdmin();

  const [{ data: profile }, { data: levels }] = await Promise.all([
    supabase.from("profile").select("*").eq("id", 1).maybeSingle(),
    supabase.from("journey_levels").select("*").order("sort_order"),
  ]);

  return (
    <>
      <PageHeader title="Profile & Journey" description="Edit the Player card, About section and World map." />
      <div className="grid gap-6 p-12 xl:grid-cols-2">
        <ProfileForm profile={profile as Profile | null} />
        <JourneyEditor levels={(levels ?? []) as JourneyLevel[]} />
      </div>
    </>
  );
}
