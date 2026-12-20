type InquiryBagBarProps = {
  totalCount: number;
  numericFillingSubtotal: number | null;
  onOpen: () => void;
  onOpenMenu: () => void;
};

export function InquiryBagBar({
  totalCount,
  numericFillingSubtotal,
  onOpen,
  onOpenMenu,
}: InquiryBagBarProps) {
  if (totalCount <= 0) return null;

  const itemLabel = totalCount === 1 ? "1 item" : `${totalCount} items`;

  return (
    <div className="animate-choco-pop pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-5">
      <div className="pointer-events-auto mx-auto flex max-w-2xl items-center gap-2">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open menu categories"
          className="inline-flex h-[58px] w-[58px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl bg-white text-choco-900 shadow-lg ring-1 ring-choco-300 transition hover:bg-choco-50 active:scale-[0.97] sm:hidden"
        >
          <HamburgerIcon />
          <span className="text-[10px] font-semibold tracking-wide">Menu</span>
        </button>

        <button
          type="button"
          onClick={onOpen}
          className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-2xl bg-choco-900 px-3.5 py-2.5 text-left text-white shadow-xl ring-1 ring-choco-700/80 transition hover:bg-choco-800 active:scale-[0.99] sm:gap-4 sm:px-5 sm:py-3.5"
        >
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-choco-700/90 text-sm font-semibold text-choco-50 sm:h-10 sm:w-10">
              {totalCount}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                <span className="sm:hidden">{itemLabel} in Bag</span>
                <span className="hidden sm:inline">
                  Inquiry Bag · {itemLabel}
                </span>
              </p>
              <p className="truncate text-[11px] text-choco-200 sm:text-xs">
                {numericFillingSubtotal !== null ? (
                  <>
                    <span className="sm:hidden">
                      +₹{numericFillingSubtotal} · Quote on WA
                    </span>
                    <span className="hidden sm:inline">
                      Filling add-ons +₹{numericFillingSubtotal} · Final quote
                      on WhatsApp
                    </span>
                  </>
                ) : (
                  <>
                    <span className="sm:hidden">Quote on WhatsApp</span>
                    <span className="hidden sm:inline">
                      Final quote confirmed on WhatsApp
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-choco-50 px-3 py-2 text-xs font-semibold text-choco-900 shadow-sm sm:gap-1.5 sm:px-4 sm:text-sm">
            View
            <span className="hidden sm:inline">Bag</span>
            <ArrowRightIcon />
          </span>
        </button>
      </div>
    </div>
  );
}

function HamburgerIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="h-4.5 w-4.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="h-3.5 w-3.5 sm:h-4 sm:w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 10h12M11 5l5 5-5 5" />
    </svg>
  );
}
