"use client";

/**
 * Reorder (▲▼) and switch (ON/OFF) homepage sections, see the result in the
 * preview on the right, then press "Save & publish". Nothing is saved until then.
 */
import { useState, useTransition } from "react";
import { FormMessage } from "@/components/admin/FormMessage";
import type { ActionResult, HomepageSection } from "@/lib/types";
import { cx, moveItem } from "@/lib/utils";
import { saveSections } from "./actions";

export function HomepageEditor({ sections: initial }: { sections: HomepageSection[] }) {
  const [sections, setSections] = useState(initial);
  const [result, setResult] = useState<ActionResult>(null);
  const [saving, startSaving] = useTransition();

  function toggle(key: string) {
    setSections((list) => list.map((s) => (s.key === key ? { ...s, enabled: !s.enabled } : s)));
  }

  function save() {
    startSaving(async () => {
      setResult(await saveSections(sections.map(({ key, enabled }) => ({ key, enabled }))));
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
      {/* Section list */}
      <ol className="space-y-3">
        {sections.map((section, index) => (
          <li key={section.key} className={cx("panel flex items-center gap-4 py-4", !section.enabled && "opacity-60")}>
            <div className="flex flex-col gap-1">
              <button type="button" className="icon-btn size-6 text-xs" aria-label={`Move ${section.label} up`}
                disabled={index === 0} onClick={() => setSections(moveItem(sections, index, -1))}>▲</button>
              <button type="button" className="icon-btn size-6 text-xs" aria-label={`Move ${section.label} down`}
                disabled={index === sections.length - 1} onClick={() => setSections(moveItem(sections, index, 1))}>▼</button>
            </div>

            <div className="flex-1">
              <p className="font-label text-xs uppercase">{section.label}</p>
              <p className="text-sm text-muted">{section.description}</p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={section.enabled}
              aria-label={`Show ${section.label}`}
              onClick={() => toggle(section.key)}
              className={cx("chip", section.enabled && "chip-active")}
            >
              {section.enabled ? "On" : "Hidden"}
            </button>
          </li>
        ))}
      </ol>

      {/* Mini preview: one block per section, in the current order. */}
      <aside className="panel h-fit">
        <h2 className="panel-title">Home preview</h2>
        <div className="space-y-2 border-2 border-line bg-inset p-3">
          {sections.map((section) => (
            <div
              key={section.key}
              className={cx(
                "border-2 px-3 py-3 font-label text-[9px] uppercase",
                section.enabled ? "border-line bg-surface text-cream" : "border-dashed border-line text-subtle",
              )}
            >
              {section.label}
              {!section.enabled && " · off"}
            </div>
          ))}
        </div>

        <button type="button" onClick={save} disabled={saving} className="btn btn-primary mt-6 w-full">
          {saving ? "Saving…" : "Save & publish"}
        </button>
        <div className="mt-3">
          <FormMessage state={result} />
        </div>
      </aside>
    </div>
  );
}
