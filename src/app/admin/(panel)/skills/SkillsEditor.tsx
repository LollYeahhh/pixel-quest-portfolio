"use client";

/**
 * Skills table: reorder with ▲▼, switch "in dropdown" on/off, then press
 * "Save order". Editing and deleting a single skill save straight away.
 * The right column previews the public dropdown.
 */
import { useState, useTransition } from "react";
import { FormMessage } from "@/components/admin/FormMessage";
import type { ActionResult, Skill } from "@/lib/types";
import { cx, moveItem } from "@/lib/utils";
import { deleteSkill, saveSkillOrder } from "./actions";
import { SkillDialog } from "./SkillDialog";

type SkillsEditorProps = {
  skills: Skill[];
  /** Label per skill id, e.g. "7 projects". */
  counts: Record<string, string>;
};

export function SkillsEditor({ skills: initial, counts }: SkillsEditorProps) {
  const [skills, setSkills] = useState(initial);
  const [result, setResult] = useState<ActionResult>(null);
  const [pending, startTransition] = useTransition();

  // When the server sends a new list (e.g. a skill was added in the dialog),
  // show it instead of the old local copy.
  const [lastInitial, setLastInitial] = useState(initial);
  if (initial !== lastInitial) {
    setLastInitial(initial);
    setSkills(initial);
  }

  function toggle(id: string) {
    setSkills((list) => list.map((s) => (s.id === id ? { ...s, in_dropdown: !s.in_dropdown } : s)));
  }

  function saveOrder() {
    startTransition(async () => {
      setResult(await saveSkillOrder(skills.map(({ id, in_dropdown }) => ({ id, in_dropdown }))));
    });
  }

  function remove(skill: Skill) {
    // A short native confirm is enough here: deleting a skill keeps all projects.
    if (!confirm(`Delete the skill "${skill.name}"? Its projects stay, but this skill page disappears.`)) return;
    startTransition(async () => {
      await deleteSkill(skill.id);
      setSkills((list) => list.filter((s) => s.id !== skill.id));
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
      <div className="space-y-4">
        <div className="flex justify-end"><SkillDialog skill={null} /></div>

        <ol className="panel p-0">
          {skills.map((skill, index) => (
            <li key={skill.id} className="flex items-center gap-4 border-b-2 border-line p-4 last:border-0">
              <div className="flex flex-col gap-1">
                <button type="button" className="icon-btn size-6 text-xs" aria-label={`Move ${skill.name} up`}
                  disabled={index === 0} onClick={() => setSkills(moveItem(skills, index, -1))}>▲</button>
                <button type="button" className="icon-btn size-6 text-xs" aria-label={`Move ${skill.name} down`}
                  disabled={index === skills.length - 1} onClick={() => setSkills(moveItem(skills, index, 1))}>▼</button>
              </div>

              <span className="grid size-10 place-items-center border-2 border-inset font-label text-[10px] text-inset"
                style={{ background: skill.color }} aria-hidden>{skill.icon}</span>

              <div className="flex-1">
                <p className="font-label text-xs uppercase">{skill.name}</p>
                <p className="text-sm text-muted">{counts[skill.id]}</p>
              </div>

              <button type="button" role="switch" aria-checked={skill.in_dropdown} aria-label={`Show ${skill.name} in dropdown`}
                onClick={() => toggle(skill.id)} className={cx("chip", skill.in_dropdown && "chip-active")}>
                {skill.in_dropdown ? "In dropdown" : "Hidden"}
              </button>

              <SkillDialog skill={skill} />
              <button type="button" className="icon-btn hover:border-red hover:text-red" aria-label={`Delete ${skill.name}`}
                onClick={() => remove(skill)} disabled={pending}>✕</button>
            </li>
          ))}
        </ol>
        <p className="text-sm text-muted">Tip: turning a skill off hides it from the dropdown and its page.</p>
      </div>

      {/* Preview of the public dropdown with only the visible skills. */}
      <aside className="panel h-fit">
        <h2 className="panel-title">Dropdown preview</h2>
        <ul className="border-2 border-inset bg-section shadow-px4">
          {skills.filter((s) => s.in_dropdown).map((skill) => (
            <li key={skill.id} className="flex items-center gap-3 border-b-2 border-line px-4 py-3 last:border-0">
              <span style={{ color: skill.color }} aria-hidden>{skill.icon}</span>
              <span className="font-label text-[10px] uppercase">{skill.name}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">Changes go live when you press Save.</p>
        <button type="button" onClick={saveOrder} disabled={pending} className="btn btn-primary mt-4 w-full">
          {pending ? "Saving…" : "Save order"}
        </button>
        <div className="mt-3"><FormMessage state={result} /></div>
      </aside>
    </div>
  );
}
