"use client";

/**
 * Player card form: photo, name, headline, bio, inventory, switches and CV.
 */
import { useActionState, useState } from "react";
import { FormMessage } from "@/components/admin/FormMessage";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { TagInput } from "@/components/admin/TagInput";
import { Toggle } from "@/components/admin/Toggle";
import type { Profile } from "@/lib/types";
import { saveProfile } from "./actions";

export function ProfileForm({ profile }: { profile: Profile | null }) {
  const [state, formAction] = useActionState(saveProfile, null);
  // Shows the newly picked photo before it is uploaded.
  const [photoPreview, setPhotoPreview] = useState(profile?.photo_url ?? "");
  const [cvName, setCvName] = useState("");

  return (
    <form action={formAction} className="panel space-y-5">
      <h2 className="panel-title">Player card</h2>

      <div className="flex items-center gap-4">
        <div className="size-24 border-4 border-yellow bg-inset bg-cover bg-center"
          style={photoPreview ? { backgroundImage: `url(${photoPreview})` } : undefined} role="img" aria-label="Profile photo" />
        <label className="btn btn-ghost">
          Change photo
          <input type="file" name="photo" accept="image/png,image/jpeg,image/webp" className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) setPhotoPreview(URL.createObjectURL(file));
            }} />
        </label>
      </div>

      <div>
        <label htmlFor="name" className="label">Name</label>
        <input id="name" name="name" required defaultValue={profile?.name} className="input" />
      </div>
      <div>
        <label htmlFor="headline" className="label">Class / headline</label>
        <input id="headline" name="headline" defaultValue={profile?.headline} placeholder="UI/UX + Frontend" className="input" />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="guild" className="label">Guild (school / company)</label>
          <input id="guild" name="guild" defaultValue={profile?.guild} placeholder="Telkom University Purwokerto" className="input" />
        </div>
        <div>
          <label htmlFor="major" className="label">Major</label>
          <input id="major" name="major" defaultValue={profile?.major} placeholder="Informatics" className="input" />
        </div>
      </div>
      <div>
        <label htmlFor="bio" className="label">Bio</label>
        <textarea id="bio" name="bio" rows={4} defaultValue={profile?.bio} className="input" />
      </div>
      <div>
        <span className="label">Skill tree · main skills (◆)</span>
        <TagInput name="skills_main" defaultValue={profile?.skills_main} />
      </div>
      <div>
        <span className="label">Skill tree · extra skills (◇)</span>
        <TagInput name="skills_extra" defaultValue={profile?.skills_extra} />
      </div>
      <div>
        <span className="label">Inventory (tools)</span>
        <TagInput name="inventory" defaultValue={profile?.inventory} />
      </div>

      <Toggle name="open_to_work" label="Open to work badge" defaultChecked={profile?.open_to_work ?? true} />
      <Toggle name="show_cv_button" label="Show Download CV button" defaultChecked={profile?.show_cv_button ?? true} />
      <Toggle name="mark_last_level" label={'Mark the last map level as "You are here"'} defaultChecked={profile?.mark_last_level ?? true} />

      <div className="flex flex-wrap items-center gap-3">
        <label className="btn btn-ghost">
          ⇪ Replace CV (PDF)
          <input type="file" name="cv" accept="application/pdf" className="sr-only"
            onChange={(e) => setCvName(e.target.files?.[0]?.name ?? "")} />
        </label>
        {cvName ? (
          <span className="text-sm text-yellow">{cvName} · uploads on save</span>
        ) : profile?.cv_url ? (
          <a href={profile.cv_url} target="_blank" className="link">Current CV ↗</a>
        ) : (
          <span className="text-sm text-subtle">No CV uploaded yet</span>
        )}
      </div>

      <FormMessage state={state} />
      <SubmitButton>Save changes</SubmitButton>
    </form>
  );
}
