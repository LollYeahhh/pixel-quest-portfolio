/**
 * Shows the result of a form's Server Action: green when saved, red on error.
 * Screen readers announce it because of role="status".
 */
import type { ActionResult } from "@/lib/types";

export function FormMessage({ state }: { state: ActionResult }) {
  if (!state) return null;

  return (
    <p role="status" className={state.ok ? "text-green" : "text-red"}>
      {state.ok ? "✓ " : "⚠ "}
      {state.message}
    </p>
  );
}
