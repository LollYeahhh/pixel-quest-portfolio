"use client";

/**
 * World map levels: edit inline, add, remove and reorder, then save all at once.
 */
import { useState, useTransition } from "react";
import { FormMessage } from "@/components/admin/FormMessage";
import type { ActionResult, JourneyLevel } from "@/lib/types";
import { moveItem } from "@/lib/utils";
import { type LevelInput, saveJourney } from "./actions";

/** A level in the editor. `key` is only for React; `id` is empty for new levels. */
type Row = LevelInput & { key: string };

const toRows = (levels: JourneyLevel[]): Row[] =>
  levels.map((l) => ({
    key: l.id, id: l.id, year_label: l.year_label, title: l.title, place: l.place,
    kind: l.kind ?? "", status: l.status ?? "cleared", link_label: l.link_label ?? "", link_url: l.link_url ?? "",
  }));

export function JourneyEditor({ levels }: { levels: JourneyLevel[] }) {
  const [rows, setRows] = useState(() => toRows(levels));
  const [result, setResult] = useState<ActionResult>(null);
  const [saving, startSaving] = useTransition();

  // After a save the server sends fresh levels (new ones now have ids).
  // Reset the rows to them so a second save does not insert duplicates.
  const [lastLevels, setLastLevels] = useState(levels);
  if (levels !== lastLevels) {
    setLastLevels(levels);
    setRows(toRows(levels));
  }

  /** Changes one field of one row. */
  function edit(key: string, field: Exclude<keyof LevelInput, "id">, value: string) {
    setRows((list) => list.map((r) => (r.key === key ? { ...r, [field]: value } : r)));
  }

  function addLevel() {
    setRows((list) => [...list, { key: crypto.randomUUID(), year_label: "", title: "", place: "", kind: "", status: "cleared", link_label: "", link_url: "" }]);
  }

  function save() {
    startSaving(async () => {
      setResult(await saveJourney(rows));
    });
  }

  return (
    <section className="panel h-fit space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="panel-title mb-0">World map levels</h2>
        <button type="button" onClick={addLevel} className="btn btn-ghost py-2">+ Level</button>
      </div>

      <ol className="space-y-3">
        {rows.map((row, index) => (
          <li key={row.key} className="flex items-start gap-3 border-2 border-line bg-inset p-3">
            <span className="grid size-8 shrink-0 place-items-center bg-yellow font-label text-[10px] text-inset">{index + 1}</span>

            <div className="grid flex-1 gap-2 sm:grid-cols-[7rem_1fr]">
              <input value={row.year_label} onChange={(e) => edit(row.key, "year_label", e.target.value)}
                placeholder="Year" aria-label={`Level ${index + 1} year`} className="input py-2" />
              <input value={row.title} onChange={(e) => edit(row.key, "title", e.target.value)}
                placeholder="Title" aria-label={`Level ${index + 1} title`} className="input py-2" />
              <input value={row.place} onChange={(e) => edit(row.key, "place", e.target.value)}
                placeholder="Place" aria-label={`Level ${index + 1} place`} className="input py-2 sm:col-span-2" />
              <input value={row.kind} onChange={(e) => edit(row.key, "kind", e.target.value)}
                placeholder="Kind (Work, Education…)" aria-label={`Level ${index + 1} kind`} className="input py-2" />
              <select value={row.status} onChange={(e) => edit(row.key, "status", e.target.value)}
                aria-label={`Level ${index + 1} status`} className="input py-2">
                <option value="cleared">Cleared</option>
                <option value="in_progress">In progress</option>
              </select>
              <input value={row.link_label} onChange={(e) => edit(row.key, "link_label", e.target.value)}
                placeholder="Button label (optional)" aria-label={`Level ${index + 1} button label`} className="input py-2" />
              <input value={row.link_url} onChange={(e) => edit(row.key, "link_url", e.target.value)}
                placeholder="Button link, e.g. /projects/dikafarm" aria-label={`Level ${index + 1} button link`} className="input py-2" />
            </div>

            <div className="flex flex-col gap-1">
              <button type="button" className="icon-btn size-6 text-xs" aria-label="Move up" disabled={index === 0}
                onClick={() => setRows(moveItem(rows, index, -1))}>▲</button>
              <button type="button" className="icon-btn size-6 text-xs" aria-label="Move down" disabled={index === rows.length - 1}
                onClick={() => setRows(moveItem(rows, index, 1))}>▼</button>
              <button type="button" className="icon-btn size-6 text-xs hover:border-red hover:text-red" aria-label={`Remove level ${index + 1}`}
                onClick={() => setRows(rows.filter((r) => r.key !== row.key))}>✕</button>
            </div>
          </li>
        ))}
      </ol>
      {rows.length === 0 && <p className="text-muted">No levels yet. Add your first one.</p>}

      <FormMessage state={result} />
      <button type="button" onClick={save} disabled={saving} className="btn btn-primary">
        {saving ? "Saving…" : "Save changes"}
      </button>
    </section>
  );
}
