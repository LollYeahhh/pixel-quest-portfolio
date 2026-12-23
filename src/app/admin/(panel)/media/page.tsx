/**
 * Media library (Figma: "ADMIN · Media").
 *
 * The album filter (?album=Travel) and the selected photo (?photo=<id>)
 * are kept in the URL, so clicking a tile is just a link.
 */
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { requireAdmin } from "@/lib/auth";
import { ALBUMS } from "@/lib/constants";
import type { Photo } from "@/lib/types";
import { cx } from "@/lib/utils";
import { PhotoForm } from "./PhotoForm";
import { UploadForm } from "./UploadForm";

type Props = { searchParams: Promise<{ album?: string; photo?: string }> };

export default async function MediaPage({ searchParams }: Props) {
  const { album = "", photo: selectedId } = await searchParams;
  const supabase = await requireAdmin();

  const { data } = await supabase.from("photos").select("*").order("created_at", { ascending: false });
  const allPhotos = (data ?? []) as Photo[];
  const photos = album ? allPhotos.filter((p) => p.album === album) : allPhotos;
  const selected = allPhotos.find((p) => p.id === selectedId);

  /** Link that changes one URL value and keeps the other. */
  const href = (next: { album?: string; photo?: string }) => {
    const params = new URLSearchParams();
    const a = next.album ?? album;
    const p = "photo" in next ? next.photo : selectedId;
    if (a) params.set("album", a);
    if (p) params.set("photo", p);
    return `/admin/media${params.size ? `?${params}` : ""}`;
  };

  return (
    <>
      <PageHeader title="Media" description="Photos for the Photography page." />

      <div className="grid gap-6 p-12 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <nav className="flex flex-wrap gap-3" aria-label="Albums">
            <Link href={href({ album: "" })} className={cx("chip", !album && "chip-active")}>All {allPhotos.length}</Link>
            {ALBUMS.map((name) => (
              <Link key={name} href={href({ album: name })} className={cx("chip", album === name && "chip-active")}>
                {name} {allPhotos.filter((p) => p.album === name).length}
              </Link>
            ))}
          </nav>

          <UploadForm />

          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {photos.map((photo) => (
              <li key={photo.id}>
                <Link
                  href={href({ photo: photo.id })}
                  aria-current={photo.id === selectedId ? "true" : undefined}
                  className={cx(
                    "relative block aspect-square border-2 bg-inset bg-cover bg-center hover:border-yellow",
                    photo.id === selectedId ? "border-yellow shadow-px4" : "border-line",
                    !photo.visible && "opacity-50",
                  )}
                  style={{ backgroundImage: `url(${photo.url})` }}
                >
                  <span className="sr-only">{photo.caption || "Photo"}</span>
                  {photo.id === selectedId && (
                    <span className="absolute top-1 right-1 bg-yellow px-1 font-label text-[9px] text-inset">✓</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
          {photos.length === 0 && <p className="text-muted">No photos in this album yet.</p>}
        </div>

        <aside className="panel h-fit">
          <h2 className="panel-title">Selected photo</h2>
          {selected ? (
            // key = id: picking another photo starts the form fresh.
            <PhotoForm key={selected.id} photo={selected} />
          ) : (
            <p className="text-muted">Click a photo to edit its caption, album and date.</p>
          )}
        </aside>
      </div>
    </>
  );
}
