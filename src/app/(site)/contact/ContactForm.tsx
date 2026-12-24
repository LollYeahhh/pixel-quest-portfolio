"use client";

/**
 * "Send a message" form. React clears the fields after a successful send.
 */
import { useActionState } from "react";
import { FormMessage } from "@/components/admin/FormMessage";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { MESSAGE_TOPICS } from "@/lib/constants";
import { sendMessage } from "./actions";

export function ContactForm() {
  const [state, action] = useActionState(sendMessage, null);

  return (
    <form action={action} className="border-4 border-cream bg-section p-6 shadow-px8 lg:p-10">
      <div className="grid gap-[30px] sm:grid-cols-2 sm:gap-10">
        <div>
          <label htmlFor="name" className="mb-3 block font-label text-[9px] text-muted uppercase">Name</label>
          <input id="name" name="name" required maxLength={120} autoComplete="name" placeholder="Your name" className="h-14 w-full border-[3px] border-line bg-page px-4 text-lg text-cream placeholder:text-muted focus:border-yellow focus:outline-none" />
        </div>
        <div>
          <label htmlFor="email" className="mb-3 block font-label text-[9px] text-muted uppercase">Email</label>
          <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" placeholder="you@email.com" className="h-14 w-full border-[3px] border-line bg-page px-4 text-lg text-cream placeholder:text-muted focus:border-yellow focus:outline-none" />
        </div>
      </div>

      <div className="mt-[30px]">
        <label htmlFor="topic" className="mb-3 block font-label text-[9px] text-muted uppercase">Topic</label>
        <div className="relative">
          <select id="topic" name="topic" className="h-14 w-full border-[3px] border-line bg-page px-4 text-lg text-cream placeholder:text-muted focus:border-yellow focus:outline-none appearance-none">
            {MESSAGE_TOPICS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <i aria-hidden className="pointer-events-none absolute top-1/2 right-6 h-1.5 w-2.5 -translate-y-1/2 bg-yellow [clip-path:polygon(0_0,100%_0,50%_100%)]" />
        </div>
      </div>

      <div className="mt-[30px]">
        <label htmlFor="body" className="mb-3 block font-label text-[9px] text-muted uppercase">Message</label>
        <textarea id="body" name="body" required maxLength={5000} placeholder="Tell me about the quest…" className="h-14 w-full border-[3px] border-line bg-page px-4 text-lg text-cream placeholder:text-muted focus:border-yellow focus:outline-none h-[200px] resize-none py-4" />
      </div>

      {/* Spam trap, hidden from people and screen readers. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <div className="mt-[62px] flex flex-wrap items-center gap-[54px] gap-y-4">
        <SubmitButton pendingText="Sending…" className="qbtn py-4 text-[13px] leading-[13px] hover:translate-0">Send message ▶</SubmitButton>
        {/* Errors stay next to the button; success shows the toast below. */}
        {state && !state.ok ? <FormMessage state={state} /> : <p className="text-base text-muted">Messages land in my inbox.</p>}
      </div>

      {/* Figma: Overlay · Toast Sent. A new sentAt re-mounts it, so it replays on every send. */}
      {state?.ok && (
        <div key={state.sentAt} role="status" className="toast fixed right-6 bottom-6 z-50 flex items-center gap-5 border-4 border-green bg-section p-4 pr-8 shadow-px8">
          <span aria-hidden className="grid size-12 place-items-center bg-green text-inset">✓</span>
          <span>
            <span className="block font-label text-[11px] text-green uppercase">Message sent</span>
            <span className="mt-1 block">Thanks! I&apos;ll get back to you soon.</span>
          </span>
        </div>
      )}
    </form>
  );
}
