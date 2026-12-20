import { site, telUrl, whatsappUrl } from "../config/site";

type ActionBarProps = {
  variant?: "header" | "fixed";
  bookMessage?: string;
  onOpenMenu?: () => void;
};

export function ActionBar({
  variant = "fixed",
  bookMessage,
  onOpenMenu,
}: ActionBarProps) {
  const waUrl = whatsappUrl(bookMessage);

  const base =
    "inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition active:scale-[0.98]";

  const callClass =
    variant === "fixed"
      ? `${base} flex-1 py-2.5 bg-white text-choco-900 shadow-sm ring-1 ring-choco-200`
      : `${base} bg-white text-choco-900 ring-1 ring-choco-200 hover:bg-choco-100`;

  const bookClass =
    variant === "fixed"
      ? `${base} flex-1 py-2.5 bg-choco-800 text-white shadow-sm`
      : `${base} bg-choco-800 text-white hover:bg-choco-700`;

  if (variant === "fixed") {
    return (
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-choco-200 bg-choco-50/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2.5">
          {onOpenMenu && (
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Open menu categories"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-choco-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition active:scale-[0.97]"
            >
              <HamburgerIcon />
              <span>Menu</span>
            </button>
          )}
          <a href={telUrl()} className={callClass}>
            Call
          </a>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={bookClass}
          >
            WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <a href={telUrl()} className={callClass}>
        Call {site.phoneE164.replace("+91", "+91 ")}
      </a>
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={bookClass}
      >
        WhatsApp
      </a>
    </div>
  );
}

function HamburgerIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13" />
    </svg>
  );
}
