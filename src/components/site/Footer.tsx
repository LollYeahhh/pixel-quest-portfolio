/**
 * Green ground strip at the bottom of every public page (Figma: Footer ground).
 * Hidden on the home page, whose contact section draws its own ground (see globals.css).
 */
export function Footer() {
  return (
    <footer className="site-footer border-t-[12px] border-green bg-grass">
      <div className="mx-auto flex h-[84px] max-w-[1440px] items-center justify-between px-6 font-label text-[9px] text-inset uppercase lg:px-20">
        <span>© {new Date().getFullYear()} Erik Widianto</span>
        <a href="#top" className="hover:underline">↑ Back to top</a>
      </div>
    </footer>
  );
}
