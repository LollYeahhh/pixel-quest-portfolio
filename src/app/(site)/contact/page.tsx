/**
 * /contact — message form + other channels (Figma: WEB · Contact).
 */
import { SectionTitle } from "@/components/site/SectionTitle";
import { SOCIALS } from "@/lib/constants";
import { ContactForm } from "./ContactForm";

export const metadata = { title: "Contact · Erik Widianto" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-6 pt-[52px] pb-20 lg:px-20">
      <SectionTitle
        as="h1"
        eyebrow="05 · Next quest"
        title="Send a message"
        description="Open to Frontend Developer and UI/UX Designer roles, as well as freelance projects."
      />

      <div className="mt-[46px] grid gap-[60px] lg:grid-cols-[1fr_460px]">
        <ContactForm />

        <aside className="border-4 border-line bg-section p-8">
          <h2 className="font-label text-[10px] text-muted uppercase">Other channels</h2>
          <ul className="mt-7 space-y-4">
            {SOCIALS.map((s) => (
              <li key={s.key}>
                <a
                  href={s.href}
                  target={s.key === "email" ? undefined : "_blank"}
                  rel="noreferrer"
                  className="flex h-24 items-center gap-5 border-[3px] border-line bg-page px-4 transition-colors hover:border-yellow"
                >
                  <span aria-hidden className="grid size-14 shrink-0 place-items-center border-[3px] border-yellow bg-raised font-label text-[11px] text-yellow">
                    {s.icon}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-label text-[9px] text-muted uppercase">{s.label}</span>
                    <span className="mt-3 block truncate text-lg leading-[22px] font-semibold">{s.text}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
