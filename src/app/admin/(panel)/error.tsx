"use client";

/**
 * Shown when an admin page or action throws (e.g. the database is down or
 * a save was refused). Lets you try again without reloading the whole app.
 */
export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="p-12">
      <div className="panel max-w-xl border-red">
        <h1 className="panel-title text-red">⚠ Something went wrong</h1>
        <p className="mb-6 text-muted">{error.message}</p>
        <button onClick={reset} className="btn btn-primary">↻ Try again</button>
      </div>
    </div>
  );
}
