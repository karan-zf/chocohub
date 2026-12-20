import { site, telUrl, whatsappUrl } from "../config/site";

type FooterProps = {
  hasBagBar: boolean;
};

export function Footer({ hasBagBar }: FooterProps) {
  return (
    <footer
      className={`border-t border-choco-200 bg-choco-100/55 ${
        hasBagBar ? "pb-24 sm:pb-24" : "pb-20 sm:pb-10"
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 py-8 text-center sm:px-6 sm:py-10">
        <p className="font-display text-xl font-medium text-choco-800">
          Made with care, served with love.
        </p>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-choco-600">
          Every bake is 100% eggless and made fresh to order. Customisations are
          welcome, and healthier versions can be prepared on request.
        </p>
        <p className="mt-5 font-display text-lg text-choco-900">{site.name}</p>
        <p className="text-xs tracking-[0.2em] text-choco-500 uppercase">
          {site.subtitle}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-choco-700">
          <a href={telUrl()} className="underline-offset-2 hover:underline">
            {site.phoneE164}
          </a>
          <span aria-hidden="true" className="text-choco-300">
            ·
          </span>
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-2 hover:underline"
          >
            Chat on WhatsApp
          </a>
        </div>
        <p className="mt-5 text-xs text-choco-500">
          Photos are for design inspiration only; every cake is custom-made to
          order.
        </p>
      </div>
    </footer>
  );
}
