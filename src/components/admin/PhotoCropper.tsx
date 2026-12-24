"use client";

/**
 * Crop dialog for a picked photo: drag to move, slider (or +/-) to zoom,
 * arrow keys to nudge. "Use photo" returns a new JPEG file cut to `aspect`.
 */
import { useEffect, useRef, useState } from "react";

const FRAME_W = 280; // on-screen crop frame width
const OUT_W = 960; // width of the saved image

type PhotoCropperProps = {
  file: File;
  /** width / height, e.g. 4 / 5 */
  aspect: number;
  onDone: (file: File) => void;
  onCancel: () => void;
};

export function PhotoCropper({ file, aspect, onDone, onCancel }: PhotoCropperProps) {
  const frameH = Math.round(FRAME_W / aspect);
  const dialog = useRef<HTMLDialogElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const [src] = useState(() => URL.createObjectURL(file));
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  // Scale at zoom 1: the photo just covers the frame.
  const base = natural ? Math.max(FRAME_W / natural.w, frameH / natural.h) : 1;
  const scale = base * zoom;
  const imgW = (natural?.w ?? 0) * scale;
  const imgH = (natural?.h ?? 0) * scale;

  /** Keeps the photo covering the whole frame (no empty edges). */
  const clamp = (x: number, y: number, w = imgW, h = imgH) => ({
    x: Math.min(0, Math.max(FRAME_W - w, x)),
    y: Math.min(0, Math.max(frameH - h, y)),
  });

  function changeZoom(next: number) {
    if (!natural) return;
    const z = Math.min(4, Math.max(1, next));
    // Zoom around the middle of the frame.
    const cx = (FRAME_W / 2 - pos.x) / scale, cy = (frameH / 2 - pos.y) / scale;
    const s = base * z;
    setZoom(z);
    setPos(clamp(FRAME_W / 2 - cx * s, frameH / 2 - cy * s, natural.w * s, natural.h * s));
  }

  function save() {
    if (!natural || !img.current) return;
    const outH = Math.round(OUT_W / aspect);
    const canvas = document.createElement("canvas");
    canvas.width = OUT_W;
    canvas.height = outH;
    canvas.getContext("2d")?.drawImage(img.current, -pos.x / scale, -pos.y / scale, FRAME_W / scale, frameH / scale, 0, 0, OUT_W, outH);
    canvas.toBlob((blob) => {
      if (blob) onDone(new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" }));
    }, "image/jpeg", 0.9);
  }

  return (
    <dialog ref={dialog} onCancel={(e) => { e.preventDefault(); onCancel(); }}
      className="m-auto border-4 border-cream bg-section p-6 text-cream shadow-px8 backdrop:bg-inset/80">
      <h2 className="panel-title">Crop photo</h2>
      <p className="mb-4 text-sm text-muted">Drag to move · slider to zoom</p>

      <div
        tabIndex={0}
        aria-label="Crop area. Arrow keys move the photo."
        className="relative mx-auto cursor-grab touch-none overflow-hidden border-4 border-yellow bg-inset outline-none select-none focus-visible:border-cream active:cursor-grabbing"
        style={{ width: FRAME_W, height: frameH }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
        }}
        onPointerMove={(e) => { if (drag.current) setPos(clamp(e.clientX - drag.current.x, e.clientY - drag.current.y)); }}
        onPointerUp={() => (drag.current = null)}
        onKeyDown={(e) => {
          const step = { ArrowLeft: [10, 0], ArrowRight: [-10, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[e.key];
          if (step) { e.preventDefault(); setPos(clamp(pos.x + step[0], pos.y + step[1])); }
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
        <img ref={img} src={src} alt="Photo to crop" draggable={false}
          onLoad={(e) => {
            const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
            const s = Math.max(FRAME_W / w, frameH / h);
            setNatural({ w, h });
            URL.revokeObjectURL(src); // the loaded image stays usable; free the blob
            setPos({ x: (FRAME_W - w * s) / 2, y: (frameH - h * s) / 2 }); // start centred
          }}
          className="pointer-events-none absolute max-w-none" style={{ left: pos.x, top: pos.y, width: imgW || undefined, height: imgH || undefined }} />
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button type="button" className="icon-btn size-8" aria-label="Zoom out" onClick={() => changeZoom(zoom - 0.2)}>−</button>
        <input type="range" min={1} max={4} step={0.01} value={zoom} onChange={(e) => changeZoom(Number(e.target.value))}
          aria-label="Zoom" className="flex-1 accent-yellow" />
        <button type="button" className="icon-btn size-8" aria-label="Zoom in" onClick={() => changeZoom(zoom + 0.2)}>+</button>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="button" className="btn btn-primary" onClick={save} disabled={!natural}>Use photo</button>
      </div>
    </dialog>
  );
}
