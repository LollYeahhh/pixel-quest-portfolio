/**
 * Maintenance screen (Figma: "WEB · Maintenance · v3"), shown instead of every
 * public page while Admin › Homepage › Website status is off.
 * Dino on the left on the grass, text on the right; stacked on small screens.
 */
export function Maintenance() {
  return (
    <div className="hero-sky relative flex min-h-screen flex-col overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative static SVG */}
      <img src="/art/hero-stars.svg" alt="" aria-hidden className="pointer-events-none absolute inset-x-0 top-0 w-full opacity-80" />

      <header className="relative px-6 pt-10 lg:px-[120px]">
        <span className="font-display text-4xl leading-none text-cream">ERIK.W</span>
      </header>

      <main className="relative mx-auto grid w-full max-w-[1440px] flex-1 gap-12 px-6 pt-16 lg:grid-cols-[auto_minmax(0,1fr)] lg:px-[120px] lg:pt-0 min-[1440px]:gap-[92px]">
        <section className="self-center lg:order-2">
          <p className="eyebrow">◆ Server offline</p>
          <h1 className="mt-6 font-display text-5xl leading-[0.95] text-cream lg:text-[64px] lg:leading-[60px] min-[1440px]:text-[72px] min-[1440px]:leading-[68px]">
            Yahh, sayang banget…
            <span className="block text-yellow">lagi maintenance</span>
          </h1>
          <p className="mt-8 max-w-[520px] text-[22px] leading-8 text-muted">
            Websitenya lagi di-upgrade biar makin keren. Coba balik lagi sebentar lagi, ya!
          </p>
          <div className="mt-8 h-8 w-full max-w-[480px] border-[3px] border-cream bg-inset p-[3px]" role="progressbar" aria-label="Updating">
            <div className="maintenance-bar h-full" />
          </div>
          <p className="mt-4 font-label text-[10px] text-cream uppercase">Updating…</p>
        </section>

        {/* Dino and barrier stand on the grass below. */}
        <div aria-hidden className="flex items-end gap-8 self-end lg:order-1 lg:pl-[30px] min-[1440px]:gap-12">
          {/* eslint-disable-next-line @next/next/no-img-element -- static pixel sprite */}
          <img src="/art/dino-hardhat.svg" alt="" className="pixelated w-[196px] lg:w-[252px] min-[1440px]:w-[336px]" />
          {/* eslint-disable-next-line @next/next/no-img-element -- static pixel sprite */}
          <img src="/art/barrier.svg" alt="" className="pixelated w-[84px] lg:w-[105px] min-[1440px]:w-[140px]" />
        </div>
      </main>

      <footer className="relative h-[120px] border-t-[12px] border-green bg-grass px-6 pt-11 lg:px-[120px]">
        <span className="font-label text-[9px] text-inset">© {new Date().getFullYear()} Erik Widianto</span>
      </footer>
    </div>
  );
}
