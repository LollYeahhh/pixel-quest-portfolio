"use client";

/**
 * The email + password form. A client component only because it shows
 * the error that the signIn action sends back.
 */
import { useActionState } from "react";
import { FormMessage } from "@/components/admin/FormMessage";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { signIn } from "./actions";

export function LoginForm() {
  const [state, formAction] = useActionState(signIn, null);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@email.com" className="input" />
      </div>

      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
      </div>

      <FormMessage state={state} />

      <SubmitButton className="w-full">▶ Enter dashboard</SubmitButton>
    </form>
  );
}
