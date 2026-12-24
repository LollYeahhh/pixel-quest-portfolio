"use client";

/**
 * Photography grid + lightbox (Figma: Skill · PHOTOGRAPHY and Overlay · Photo Lightbox).
 *
 * Click a tile to open it big. In the lightbox: ◀ ▶ buttons or the arrow keys
 * move between photos, thumbnails jump to one, ✕ / Esc / clicking outside closes.
 * Uses the native <dialog>, so focus is trapped and Esc works for free.
 */
import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/lib/types";
import { cx } from "@/lib/utils";

export function PhotoGallery({ photos }: { photos: Photo[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);

  // Open / close the native dialog when the selected photo changes.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (index !== null && !dialog.open) dialog.showModal();
    if (index === null && dialog.open) dialog.close();
  }, [index]);

  if (photos.length === 0) {
    return <p className="border-4 border-dashed border-line p-10 text-center text-muted">No photos yet. Check back soon.</p>;
  }

  const step = (by: number) => setIndex((i) => (i === null ? i : (i + by + photos.length) % photos.length));
  const photo = index === null ? null : photos[index];

  return (
    <>
      {/* Masonry-style columns, like the Figma tiles of different heights. */}
      <ul className="columns-1 gap-6 sm:columns-2 lg:columns-3">
        {photos.map((p, i) => (
          <li key={p.id} className="mb-6 break-inside-avoid">
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="block w-full border-[3px] border-line transition-[border-color,box-shadow] hover:border-yellow hover:shadow-px4"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- Supabase Storage URL */}
              <img src={p.url} alt={p.caption || `Photo ${i + 1}`} loading="lazy" className="w-full" />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={() => setIndex(null)}
        onClick={(e) => e.target === e.currentTarget && setIndex(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
        aria-label="Photo viewer"
        className="lightbox m-0 h-full max-h-none w-full max-w-none bg-inset/95 text-cream backdrop:bg-inset/80"
      >
        {photo && index !== null && (
          <div className="flex h-full flex-col items-center justify-center gap-6 p-6">
            <button type="button" onClick={() => setIndex(null)} aria-label="Close" className="btn btn-primary absolute top-6 right-6 px-4">
              ✕
            </button>

            <div className="flex w-full max-w-5xl items-center gap-6">
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="btn btn-ghost px-4">
                ◀
              </button>
              <figure className="flex-1">
                {/* eslint-disable-next-line @next/next/no-img-element -- Supabase Storage URL */}
                <img src={photo.url} alt={photo.caption || `Photo ${index + 1}`} className="max-h-[65vh] w-full border-4 border-cream object-contain shadow-px8" />
                <figcaption className="mt-4 flex justify-between gap-4">
                  <span>
                    <span className="block font-display text-3xl uppercase">{photo.caption || `Photo ${index + 1}`}</span>
                    <span className="text-muted">
                      {[photo.album, photo.taken_on].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <span className="font-label text-[10px] text-yellow">
                    {index + 1} / {photos.length}
                  </span>
                </figcaption>
              </figure>
              <button type="button" onClick={() => step(1)} aria-label="Next photo" className="btn btn-ghost px-4">
                ▶
              </button>
            </div>

            <ul className="flex max-w-full gap-3 overflow-x-auto">
              {photos.map((p, i) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Show photo ${i + 1}`}
                    aria-current={i === index}
                    className={cx("block size-12 border-2 bg-cover bg-center", i === index ? "border-yellow" : "border-line")}
                    style={{ backgroundImage: `url(${p.url})` }}
                  />
                </li>
              ))}
            </ul>
          </div>
        )}
      </dialog>
    </>
  );
}
