/**
 * Heading blocks shared by the public pages (sizes from the Figma "WEB · …" frames).
 */
import Link from "next/link";

/**
 * Top of Skills / Player / Journey: breadcrumb, "02 · SKILL SELECT" eyebrow,
 * 64px title and a short description. Title and description are optional (Player has none).
 */
export function PageHeader({ crumb, eyebrow, title, description }: { crumb: string; eyebrow: string; title?: string; description?: string }) {
  return (
    <header>
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: crumb }]} />
      <p className="mt-9 font-label text-[10px] leading-4 text-yellow uppercase">{eyebrow}</p>
      {title && <h1 className="mt-3.5 font-display text-6xl leading-[60px] uppercase lg:text-[64px]">{title}</h1>}
      {description && <p className="mt-3.5 max-w-[800px] text-[17px] leading-[26px] text-muted">{description}</p>}
    </header>
  );
}

/** Small "SKILL TREE / WHAT I CAN DO" heading inside a page. */
export function SubHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="h-section">{title}</h2>
    </div>
  );
}

/** Old big heading block, still used by the Contact page. */
export function SectionTitle({ eyebrow, title, description, as: Heading = "h2" }: { eyebrow: string; title: string; description?: string; as?: "h1" | "h2" }) {
  return (
    <div>
      <p className="font-label text-xs text-yellow uppercase">{eyebrow}</p>
      <Heading className="mt-4 font-display text-7xl leading-none uppercase lg:text-[104px] lg:leading-[96px]">{title}</Heading>
      {description && <p className="mt-2 max-w-[620px] text-xl leading-8 text-muted lg:text-[22px]">{description}</p>}
    </div>
  );
}

/** "HOME / SKILLS / UI/UX DESIGN" trail. The last item is the current page. */
export function Breadcrumb({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="font-label text-[8px] leading-3 text-subtle uppercase">
      {items.map((item, i) => (
        <span key={item.label}>
          {i > 0 && <span className="mx-3">/</span>}
          {item.href ? (
            <Link href={item.href} className="border-2 border-transparent px-1 py-0.5 transition-[border-color,box-shadow] hover:border-yellow hover:shadow-px4">
              {item.label}
            </Link>
          ) : (
            <span aria-current="page">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
