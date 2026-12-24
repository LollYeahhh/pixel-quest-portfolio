"use client";

/**
 * Drop zone for new photos. Picking files shows how many are ready;
 * the upload starts when you press "Upload".
 */
import { useState } from "react";
import { FormMessage } from "@/components/admin/FormMessage";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { ALBUMS } from "@/lib/constants";
import { ACCEPT } from "@/lib/storage";
import type { ActionResult } from "@/lib/types";
import { uploadPicked } from "@/lib/upload-client";
import { uploadPhotos } from "./actions";

export function UploadForm() {
  const [state, setState] = useState<ActionResult>(null);

  // Upload from the browser first, then add the photos with their URLs.
  async function submit(form: FormData) {
    try {
      await uploadPicked(form, [{ field: "photos", folder: "photos", allowed: ACCEPT.image }]);
    } catch (error) {
      setState({ ok: false, message: (error as Error).message });
      return;
    }
    setState(await uploadPhotos(null, form));
  }
  const [picked, setPicked] = useState(0);

  // React clears the file input after a successful upload; clear the counter too
  // (done during render when a new result arrives, so no extra effect is needed).
  const [lastState, setLastState] = useState(state);
  if (state !== lastState) {
    setLastState(state);
    if (state?.ok) setPicked(0);
  }

  return (
    <form action={submit} className="space-y-3">
      <label className="flex cursor-pointer flex-col items-center gap-1 border-2 border-dashed border-line p-8 text-center hover:border-yellow">
        <span>⇪ {picked ? `${picked} photo(s) ready` : "Drag photos here or browse"}</span>
        <span className="text-sm text-subtle">JPG, PNG or WebP · up to 10 MB each</span>
        <input type="file" name="photos" multiple accept="image/png,image/jpeg,image/webp" className="sr-only"
          onChange={(e) => setPicked(e.target.files?.length ?? 0)} />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="upload-album" className="label mb-0">Album</label>
        <select id="upload-album" name="album" className="input w-40 py-2">
          {ALBUMS.map((a) => <option key={a}>{a}</option>)}
        </select>
        <SubmitButton>⇪ Upload</SubmitButton>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
