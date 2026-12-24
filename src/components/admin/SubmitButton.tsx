"use client";

/**
 * Submit button that disables itself and shows "Saving…" while the
 * surrounding form's Server Action is running, so it cannot be double-clicked.
 */
import { useFormStatus } from "react-dom";
import { cx } from "@/lib/utils";

type SubmitButtonProps = {
  children: React.ReactNode;
  variant?: "primary" | "ghost" | "danger";
  className?: string;
  /** Sent as the "intent" field, so one form can have several buttons. */
  intent?: string;
  /** Text while the action runs. */
  pendingText?: string;
};

export function SubmitButton({ children, variant = "primary", className, intent, pendingText = "Saving…" }: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      name={intent ? "intent" : undefined}
      value={intent}
      disabled={pending}
      className={cx("btn", `btn-${variant}`, className)}
    >
      {pending ? pendingText : children}
    </button>
  );
}
