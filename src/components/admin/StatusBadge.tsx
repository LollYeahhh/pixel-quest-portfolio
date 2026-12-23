/**
 * Project status label (the "Status Badge" component in Figma).
 * PUBLISHED = solid green, DRAFT = outlined, HIDDEN = outlined grey.
 */
import type { ProjectStatus } from "@/lib/types";

const STYLES: Record<ProjectStatus, string> = {
  published: "bg-green text-inset border-green",
  draft: "border-cream text-cream",
  hidden: "border-subtle text-subtle",
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className={`inline-block border-2 px-2 py-1 font-label text-[8px] uppercase ${STYLES[status]}`}>
      {status}
    </span>
  );
}
