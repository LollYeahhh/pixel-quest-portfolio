/**
 * File uploads to the public Supabase Storage bucket "media".
 */
import type { SupabaseClient } from "@supabase/supabase-js";

const BUCKET = "media";
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB, as promised in the Media page hint

/** File types each upload area accepts. */
export const ACCEPT = {
  image: ["image/png", "image/jpeg", "image/webp"],
  pdf: ["application/pdf"],
};

/**
 * Uploads one file and returns its public URL.
 *
 * @param folder  where to put it inside the bucket, e.g. "projects/dikafarm"
 * @param allowed list of accepted MIME types (see ACCEPT)
 * @throws when the file is too big, the wrong type, or the upload fails
 */
export async function uploadFile(
  supabase: SupabaseClient,
  file: File,
  folder: string,
  allowed: string[],
): Promise<string> {
  if (!allowed.includes(file.type)) {
    throw new Error(`"${file.name}" is not an accepted file type.`);
  }
  if (file.size > MAX_BYTES) {
    throw new Error(`"${file.name}" is bigger than 10 MB.`);
  }

  // A timestamp prefix keeps two files with the same name from clashing.
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
  const path = `${folder}/${Date.now()}-${safeName}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type });
  if (error) throw new Error(`Upload failed: ${error.message}`);

  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/**
 * Returns the real files picked in an <input type="file" name={name}>.
 * Browsers send one empty "file" when nothing was picked; this drops it.
 */
export function filesFrom(form: FormData, name: string): File[] {
  return form
    .getAll(name)
    .filter((value): value is File => value instanceof File && value.size > 0);
}

/**
 * URLs of files the browser uploaded (see lib/upload-client.ts), sent as form
 * field `name`. Only public URLs of our own bucket are kept.
 */
export function urlsFrom(form: FormData, name: string): string[] {
  const prefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/`;
  return form.getAll(name).map(String).filter((url) => url.startsWith(prefix));
}

/**
 * Deletes a file given the public URL that uploadFile() returned.
 * URLs that are not from our bucket are ignored.
 */
export async function deleteByUrl(supabase: SupabaseClient, url: string) {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const index = url.indexOf(marker);
  if (index === -1) return;
  await supabase.storage.from(BUCKET).remove([url.slice(index + marker.length)]);
}
