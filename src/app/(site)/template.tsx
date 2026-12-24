/**
 * A template re-mounts on every navigation (a layout does not), so its
 * fade-in plays on each page change — the prototype's "Dissolve" transition.
 */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-dissolve">{children}</div>;
}
