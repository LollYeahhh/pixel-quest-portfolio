/**
 * Big title + one-line description at the top of every admin page.
 * `actions` is an optional slot on the right (e.g. a "+ ADD PROJECT" button).
 */
type PageHeaderProps = {
  title: string;
  description: string;
  actions?: React.ReactNode;
};

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-line px-12 pt-10 pb-6">
      <div>
        <h1 className="font-display text-5xl leading-none uppercase">{title}</h1>
        <p className="mt-1 text-muted">{description}</p>
      </div>
      {actions}
    </header>
  );
}
