"use client";

/**
 * Edit the details of the selected photo, or delete it.
 */
import { useActionState } from "react";
import { FormMessage } from "@/components/admin/FormMessage";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Toggle } from "@/components/admin/Toggle";
import { ALBUMS } from "@/lib/constants";
import type { Photo } from "@/lib/types";
import { deletePhoto, savePhoto } from "./actions";

export function PhotoForm({ photo }: { photo: Photo }) {
  const [state, formAction] = useActionState(savePhoto.bind(null, photo.id), null);

  return (
    <div className="space-y-4">
      <div className="aspect-video border-2 border-line bg-inset bg-contain bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${photo.url})` }} role="img" aria-label={photo.caption || "Selected photo"} />

      <form action={formAction} className="space-y-4">
        <div>
          <label htmlFor="caption" className="label">Caption</label>
          <input id="caption" name="caption" defaultValue={photo.caption} className="input" />
        </div>
        <div>
          <label htmlFor="album" className="label">Album</label>
          <select id="album" name="album" defaultValue={photo.album} className="input">
            {ALBUMS.map((a) => <option key={a}>{a}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="taken_on" className="label">Date</label>
          <input id="taken_on" name="taken_on" type="date" defaultValue={photo.taken_on ?? ""} className="input [color-scheme:dark]" />
        </div>
        <Toggle name="visible" label="Show on Photography page" defaultChecked={photo.visible} />
        <FormMessage state={state} />
        <SubmitButton>Save</SubmitButton>
      </form>

      <form
        action={deletePhoto.bind(null, photo.id)}
        onSubmit={(e) => { if (!confirm("Delete this photo? This cannot be undone.")) e.preventDefault(); }}
      >
        <SubmitButton variant="danger">Delete</SubmitButton>
      </form>
    </div>
  );
}
