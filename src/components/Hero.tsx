import { site } from "../config/site";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-choco-200/70 bg-gradient-to-b from-choco-100/80 via-choco-50 to-choco-50">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 h-52 w-[40rem] -translate-x-1/2 rounded-full bg-choco-200/35 blur-3xl"
      />
      <div className="relative mx-auto max-w-6xl px-4 py-7 text-center sm:px-6 sm:py-10">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1 text-[11px] font-semibold tracking-[0.14em] text-choco-700 uppercase shadow-xs ring-1 ring-choco-200/80">
          100% Eggless Bakery · WhatsApp Ordering
        </p>
        <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight text-choco-900 sm:text-5xl">
          {site.heroLine}
        </h1>
        <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-choco-600 sm:text-base">
          {site.tagline}
        </p>
        <p className="mt-2.5 text-xs tracking-wide text-choco-500">
          Made fresh to order · 100% eggless · Fully customisable
        </p>
      </div>
    </section>
  );
}
