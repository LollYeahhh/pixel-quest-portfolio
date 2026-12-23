"use client";

/**
 * Add / edit skill dialog (Figma: "ADMIN · Overlay · Add Skill").
 * Renders its own trigger button: "+ ADD SKILL" for new, ✎ for edit.
 */
import { useActionState, useEffect, useRef } from "react";
import { FormMessage } from "@/components/admin/FormMessage";
import { Modal } from "@/components/admin/Modal";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Toggle } from "@/components/admin/Toggle";
import type { Skill } from "@/lib/types";
import { saveSkill } from "./actions";

/** Pixel glyphs the user can pick as the skill icon. */
const ICONS = ["</>", "◆", "▤", "✶", "◉", "♪", "▶", "✎"];

/** Accent colours from the design system (PQ · Semantic / skill/*). */
const COLORS = ["#6ea8ff", "#ffce3a", "#5cc56b", "#ff8a4c", "#e879f9", "#e2574c"];

export function SkillDialog({ skill }: { skill: Skill | null }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, formAction] = useActionState(saveSkill.bind(null, skill?.id ?? null), null);

  // Close the dialog after a successful save.
  useEffect(() => {
    if (state?.ok) dialog.current?.close();
  }, [state]);

  return (
    <>
      {skill ? (
        <button type="button" className="icon-btn" aria-label={`Edit ${skill.name}`} onClick={() => dialog.current?.showModal()}>✎</button>
      ) : (
        <button type="button" className="btn btn-primary" onClick={() => dialog.current?.showModal()}>+ Add skill</button>
      )}

      <Modal ref={dialog} title={skill ? "✎ Edit skill" : "+ Add skill"}>
        <form action={formAction} className="space-y-5">
          <div>
            <label htmlFor={`name-${skill?.id ?? "new"}`} className="label">Skill name</label>
            <input id={`name-${skill?.id ?? "new"}`} name="name" required defaultValue={skill?.name} placeholder="e.g. Video Editing" className="input" />
          </div>

          <fieldset>
            <legend className="label">Icon</legend>
            <div className="flex flex-wrap gap-2">
              {ICONS.map((icon) => (
                <label key={icon} className="grid size-11 cursor-pointer place-items-center border-2 border-line has-checked:border-yellow has-checked:text-yellow">
                  <input type="radio" name="icon" value={icon} defaultChecked={(skill?.icon ?? ICONS[1]) === icon} className="sr-only" />
                  {icon}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="label">Color</legend>
            <div className="flex gap-2">
              {COLORS.map((color) => (
                <label key={color} className="size-9 cursor-pointer border-2 border-inset has-checked:outline-2 has-checked:outline-cream" style={{ background: color }}>
                  <input type="radio" name="color" value={color} defaultChecked={(skill?.color ?? COLORS[1]) === color} className="sr-only" aria-label={color} />
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor={`desc-${skill?.id ?? "new"}`} className="label">Short description</label>
            <textarea id={`desc-${skill?.id ?? "new"}`} name="description" rows={2} defaultValue={skill?.description}
              placeholder="Shown under the title on the skill page." className="input" />
          </div>

          <Toggle name="in_dropdown" label="Show in Skills dropdown" defaultChecked={skill?.in_dropdown ?? true} />

          <FormMessage state={state?.ok ? null : state} />

          <div className="flex gap-3">
            <SubmitButton>{skill ? "Save skill" : "Create skill"}</SubmitButton>
            <button type="button" className="btn btn-ghost" onClick={() => dialog.current?.close()}>Cancel</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
