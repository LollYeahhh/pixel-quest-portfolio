"use client";

/**
 * "Where I've worked" table: edit inline, add, remove and reorder, then save all at once.
 * Same pattern as JourneyEditor.
 */
import { useState, useTransition } from "react";
import { FormMessage } from "@/components/admin/FormMessage";
import type { ActionResult, WorkLog } from "@/lib/types";
import { moveItem } from "@/lib/utils";
import { type JobInput, saveWorkLog } from "./actions";

type Row = JobInput & { key: string };

const toRows = (jobs: WorkLog[]): Row[] =>
  jobs.map((j) => ({ key: j.id, id: j.id, company: j.company, role: j.role, period: j.period, active: j.active }));

export function WorkLogEditor({ jobs }: { jobs: WorkLog[] }) {
  const [rows, setRows] = useState(() => toRows(jobs));
  const [result, setResult] = useState<ActionResult>(null);
  const [saving, startSaving] = useTransition();

  // After a save the server sends fresh rows (new ones now have ids).
  const [lastJobs, setLastJobs] = useState(jobs);
  if (jobs !== lastJobs) {
    setLastJobs(jobs);
    setRows(toRows(jobs));
  }

  function edit(key: string, patch: Partial<JobInput>) {
    setRows((list) => list.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function save() {
    startSaving(async () => {
      setResult(await saveWorkLog(rows));
    });
  }

  return (
    <section className="panel h-fit space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="panel-title mb-0">Where I&apos;ve worked</h2>
        <button type="button" className="btn btn-ghost py-2"
          onClick={() => setRows((list) => [...list, { key: crypto.randomUUID(), company: "", role: "", period: "", active: false }])}>
          + Job
        </button>
      </div>

      <ol className="space-y-3">
        {rows.map((row, index) => (
          <li key={row.key} className="flex items-start gap-3 border-2 border-line bg-inset p-3">
            <span className="grid size-8 shrink-0 place-items-center bg-yellow font-label text-[10px] text-inset">{index + 1}</span>

            <div className="grid flex-1 gap-2 sm:grid-cols-2">
              <input value={row.company} onChange={(e) => edit(row.key, { company: e.target.value })}
                placeholder="Company" aria-label={`Job ${index + 1} company`} className="input py-2" />
              <input value={row.role} onChange={(e) => edit(row.key, { role: e.target.value })}
                placeholder="Role" aria-label={`Job ${index + 1} role`} className="input py-2" />
              <input value={row.period} onChange={(e) => edit(row.key, { period: e.target.value })}
                placeholder="Period, e.g. Nov 2026 – Present" aria-label={`Job ${index + 1} period`} className="input py-2" />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={row.active} onChange={(e) => edit(row.key, { active: e.target.checked })} className="size-4 accent-yellow" />
                Still working here (ACTIVE)
              </label>
            </div>

            <div className="flex flex-col gap-1">
              <button type="button" className="icon-btn size-6 text-xs" aria-label="Move up" disabled={index === 0}
                onClick={() => setRows(moveItem(rows, index, -1))}>▲</button>
              <button type="button" className="icon-btn size-6 text-xs" aria-label="Move down" disabled={index === rows.length - 1}
                onClick={() => setRows(moveItem(rows, index, 1))}>▼</button>
              <button type="button" className="icon-btn size-6 text-xs hover:border-red hover:text-red" aria-label={`Remove job ${index + 1}`}
                onClick={() => setRows(rows.filter((r) => r.key !== row.key))}>✕</button>
            </div>
          </li>
        ))}
      </ol>
      {rows.length === 0 && <p className="text-muted">No jobs yet. Add your first one.</p>}

      <FormMessage state={result} />
      <button type="button" onClick={save} disabled={saving} className="btn btn-primary">
        {saving ? "Saving…" : "Save changes"}
      </button>
    </section>
  );
}
