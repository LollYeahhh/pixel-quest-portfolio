"use client";

/**
 * ✕ button that opens the "Delete project?" dialog
 * (Figma: "ADMIN · Overlay · Delete Confirm").
 * Offers a safer "Hide instead" so the project can come back later.
 */
import { useRef } from "react";
import { Modal } from "@/components/admin/Modal";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { deleteProject, setProjectStatus } from "./actions";

export function DeleteProjectButton({ id, title }: { id: string; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className="icon-btn hover:border-red hover:text-red" aria-label={`Delete ${title}`}
        onClick={() => dialog.current?.showModal()}>
        ✕
      </button>

      <Modal ref={dialog} title="⚠ Delete project?" danger>
        <p className="font-display text-3xl uppercase">Delete “{title}”?</p>
        <p className="mb-6 text-muted">It will be removed from every skill page. This cannot be undone.</p>

        <div className="flex flex-wrap gap-3">
          <form action={deleteProject.bind(null, id)}>
            <SubmitButton variant="danger">Delete</SubmitButton>
          </form>
          <form action={setProjectStatus.bind(null, id, "hidden")} onSubmit={() => dialog.current?.close()}>
            <SubmitButton variant="ghost">Hide instead</SubmitButton>
          </form>
          <button type="button" className="btn text-muted" onClick={() => dialog.current?.close()}>
            Cancel
          </button>
        </div>
      </Modal>
    </>
  );
}
