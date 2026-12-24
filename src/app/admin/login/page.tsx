/**
 * Admin login page (Figma: "ADMIN · Login").
 * A night sky with a login window in the middle and grass at the bottom.
 */
import { signOut } from "./actions";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Admin · Log in" };

type Props = { searchParams: Promise<{ error?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { error } = await searchParams;

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-page px-4">
      {/* Grass strip along the bottom, like the public site's world map. */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-16 border-t-8 border-green bg-grass" />

      <section className="relative w-full max-w-sm border-4 border-cream bg-section shadow-px8">
        <h1 className="bg-cream px-4 py-3 font-label text-[11px] text-inset">ADMIN · LOG IN</h1>

        <div className="p-6">
          <h2 className="font-display text-4xl leading-none">WELCOME BACK</h2>
          <p className="mb-6 text-sm text-muted">Only you can edit this portfolio.</p>

          {error === "not-admin" ? (
            // Signed in, but not in the `admins` table: offer a way out
            // instead of the login form.
            <div role="alert" className="space-y-4">
              <p className="text-red">⚠ This account is signed in but is not an admin.</p>
              <p className="text-sm text-muted">
                Add it to the <code>admins</code> table in Supabase (see README step 6), then sign in again.
              </p>
              <form action={signOut}>
                <button className="btn btn-primary w-full">⏻ Sign out</button>
              </form>
            </div>
          ) : (
            <LoginForm />
          )}
        </div>
      </section>
    </main>
  );
}
