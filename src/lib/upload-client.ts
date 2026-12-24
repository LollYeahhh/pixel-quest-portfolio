/**
 * Browser-side uploads for the admin forms.
 *
 * Files go straight from the browser to Supabase Storage, because Vercel
 * refuses requests over 4.5 MB to the server. The form then sends only the
 * resulting URLs to the Server Action, as "<field>_url" (and "<field>_name"
 * with the original file name).
 */
import { createClient } from "@/lib/supabase/client";
import { filesFrom, uploadFile } from "@/lib/storage";

type UploadSpec = { field: string; folder: string; allowed: string[] };

/** Uploads the picked files of each field and swaps them for their URLs in `form`. */
export async function uploadPicked(form: FormData, specs: UploadSpec[]) {
  const supabase = createClient();
  for (const { field, folder, allowed } of specs) {
    const files = filesFrom(form, field);
    form.delete(field);
    for (const file of files) {
      form.append(`${field}_url`, await uploadFile(supabase, file, folder, allowed));
      form.append(`${field}_name`, file.name);
    }
  }
}
