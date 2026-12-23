/**
 * Public home page — placeholder until the public site is built.
 * The admin dashboard comes first; this page only links to it.
 */
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="grid min-h-screen place-items-center p-8 text-center">
      <div>
        <h1 className="font-display text-6xl">PIXEL QUEST PORTFOLIO</h1>
        <p className="mt-2 text-muted">The public site is coming next.</p>
        <Link href="/admin" className="btn btn-primary mt-8">
          ▶ Open admin
        </Link>
      </div>
    </main>
  );
}
