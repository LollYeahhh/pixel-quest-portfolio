"use client";

/**
 * 500 page: shown when a page crashes, e.g. the database is unreachable
 * (Figma: "WEB · Error 500 · v2"). "Try again" re-renders the page.
 */
import { ErrorScreen } from "@/components/site/ErrorScreen";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <ErrorScreen code={500} eyebrow="Game crashed" message="Something broke on our side. Try again in a moment.">
      <button type="button" onClick={reset} className="qbtn qbtn-ghost py-4 text-[13px]">Try again</button>
    </ErrorScreen>
  );
}
