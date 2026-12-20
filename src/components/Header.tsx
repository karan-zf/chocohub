import { useEffect, useRef } from "react";
import { site } from "../config/site";
import { ActionBar } from "./ActionBar";

type HeaderProps = {
  headerRef?: (el: HTMLElement | null) => void;
  bagCount: number;
  onOpenBag: () => void;
  searchOpen: boolean;
  onToggleSearch: () => void;
  query: string;
  onQueryChange: (value: string) => void;
};

export function Header({
  headerRef,
  bagCount,
  onOpenBag,
  searchOpen,
  onToggleSearch,
  query,
  onQueryChange,
}: HeaderProps) {
  const mobileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) mobileInputRef.current?.focus();
  }, [searchOpen]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-choco-200/80 bg-choco-50/95 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className="font-display text-xl leading-tight font-semibold tracking-tight text-choco-900 sm:text-2xl">
            {site.name}
          </p>
          <p className="truncate text-[11px] tracking-[0.2em] text-choco-600 uppercase sm:text-xs">
            {site.subtitle}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden sm:block">
            <ActionBar variant="header" />
          </div>

          <button
            type="button"
            onClick={onToggleSearch}
            aria-label={searchOpen ? "Close search" : "Search menu"}
            aria-expanded={searchOpen}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition active:scale-[0.97] sm:hidden ${
              searchOpen || query
                ? "bg-choco-800 text-white shadow-sm"
                : "bg-white text-choco-800 ring-1 ring-choco-200 hover:bg-choco-100"
            }`}
          >
            <SearchIcon />
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            aria-label={
              bagCount > 0
                ? `Open Inquiry Bag with ${bagCount} items`
                : "Open Inquiry Bag"
            }
            className={`relative inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold transition active:scale-[0.98] sm:h-auto sm:px-3.5 sm:py-2 ${
              bagCount > 0
                ? "bg-choco-900 text-white shadow-sm hover:bg-choco-800"
                : "bg-white text-choco-800 ring-1 ring-choco-200 hover:bg-choco-100"
            }`}
          >
            <BagIcon />
            <span className="hidden sm:inline">Bag</span>
            {bagCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-choco-50 px-1.5 text-[11px] font-bold text-choco-900">
                {bagCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-choco-200/70 bg-choco-50/98 px-4 py-2.5 sm:hidden">
          <div className="relative">
            <label htmlFor="mobile-menu-search" className="sr-only">
              Search dishes, flavours, and fillings
            </label>
            <input
              id="mobile-menu-search"
              ref={mobileInputRef}
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") onToggleSearch();
              }}
              placeholder="Search cakes, treats & fillings…"
              className="w-full rounded-full bg-white py-2 pr-14 pl-4 text-base text-choco-900 ring-1 ring-choco-300 outline-none placeholder:text-choco-400 focus:ring-2 focus:ring-choco-600 sm:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                className="absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-choco-600 hover:text-choco-900"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
    >
      <circle cx="8.5" cy="8.5" r="5.25" />
      <path d="M12.5 12.5 17 17" strokeLinecap="round" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 7h10l1 10H4L5 7Z" />
      <path d="M7.5 7V5.5a2.5 2.5 0 0 1 5 0V7" />
    </svg>
  );
}
