"use client";

/**
 * Pop-up window built on the native <dialog> element, which already handles
 * focus trapping, the Esc key and the dark backdrop.
 *
 * Usage:
 *   const ref = useRef<HTMLDialogElement>(null);
 *   <button onClick={() => ref.current?.showModal()}>Open</button>
 *   <Modal ref={ref} title="+ ADD SKILL">…content…</Modal>
 */
import type { Ref } from "react";

type ModalProps = {
  ref: Ref<HTMLDialogElement>;
  title: string;
  children: React.ReactNode;
  /** Red title bar for destructive dialogs like "Delete project?". */
  danger?: boolean;
};

export function Modal({ ref, title, children, danger }: ModalProps) {
  return (
    <dialog
      ref={ref}
      className="m-auto w-full max-w-lg border-2 border-inset bg-surface p-0 text-cream shadow-px8 backdrop:bg-inset/80"
    >
      <header
        className={`flex items-center justify-between px-6 py-3 font-label text-xs uppercase ${
          danger ? "bg-red text-cream" : "bg-cream text-inset"
        }`}
      >
        {title}
        {/* A form with method="dialog" closes the dialog without any JS. */}
        <form method="dialog">
          <button aria-label="Close">✕</button>
        </form>
      </header>
      <div className="p-6">{children}</div>
    </dialog>
  );
}
