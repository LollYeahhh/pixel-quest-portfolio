/**
 * Profile & Journey (Figma: "ADMIN · Profile & Journey").
 * Left: the Player card. Right: the World map levels.
 */
import { PageHeader } from "@/components/admin/PageHeader";
import { requireAdmin } from "@/lib/auth";
import type { JourneyLevel, Profile, WorkLog } from "@/lib/types";
import { JourneyEditor } from "./JourneyEditor";
import { ProfileForm } from "./ProfileForm";
import { WorkLogEditor } from "./WorkLogEditor";

export default async function ProfilePage() {
  const supabase = await requireAdmin();

  const [{ data: profile }, { data: levels }, { data: jobs }] = await Promise.all([
    supabase.from("profile").select("*").eq("id", 1).maybeSingle(),
    supabase.from("journey_levels").select("*").order("sort_order"),
    // Empty until migration 002 creates the work_log table.
    supabase.from("work_log").select("*").order("sort_order"),
  ]);

  return (
    <>
      <PageHeader title="Profile & Journey" description="Edit the Player card, World map and work log." />
      <div className="grid gap-6 p-12 xl:grid-cols-2">
        <ProfileForm profile={profile as Profile | null} />
        <div className="space-y-6">
          <JourneyEditor levels={(levels ?? []) as JourneyLevel[]} />
          <WorkLogEditor jobs={(jobs ?? []) as WorkLog[]} />
        </div>
      </div>
    </>
  );
}
