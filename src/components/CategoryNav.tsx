import { useEffect, useRef } from "react";
import type { MenuCategory } from "../types/menu";

type CategoryNavProps = {
  categories: MenuCategory[];
  hasFeatured: boolean;
  activeId: string;
  stickyTop: number;
  onSelect: (id: string) => void;
  searchOpen: boolean;
  onToggleSearch: () => void;
  query: string;
  onQueryChange: (value: string) => void;
};

export function CategoryNav({
  categories,
  hasFeatured,
  activeId,
  stickyTop,
  onSelect,
  searchOpen,
  onToggleSearch,
  query,
  onQueryChange,
}: CategoryNavProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const rail = railRef.current;
    const activePill = pillRefs.current[activeId];
    if (!rail || !activePill || activePill.offsetParent === null) return;
    const targetLeft =
      activePill.offsetLeft - rail.clientWidth / 2 + activePill.clientWidth / 2;
    rail.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, [activeId]);

  return (
    <nav
      style={{ top: `${stickyTop}px` }}
      className="sticky z-30 hidden border-b border-choco-200/80 bg-choco-50/95 shadow-[0_1px_0_rgba(42,28,22,0.03)] backdrop-blur-md sm:block"
      aria-label="Menu categories"
    >
      <div className="mx-auto max-w-6xl px-4 py-2.5 sm:px-6 sm:py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSearch}
            aria-expanded={searchOpen}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
              searchOpen || query
                ? "bg-choco-800 text-white shadow-sm"
                : "bg-white text-choco-800 ring-1 ring-choco-300 hover:bg-choco-100"
            }`}
          >
            <SearchIcon />
            <span>Search</span>
          </button>

          <div className="relative min-w-0 flex-1">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3 bg-gradient-to-r from-choco-50/95 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-5 bg-gradient-to-l from-choco-50/95 to-transparent"
            />
            <div ref={railRef} className="no-scrollbar overflow-x-auto px-1">
              <ul className="flex gap-2 pr-4">
                {hasFeatured && (
                  <li className="shrink-0">
                    <button
                      ref={(el) => {
                        pillRefs.current["featured"] = el;
                      }}
                      type="button"
                      onClick={() => onSelect("featured")}
                      className={`rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition ${
                        activeId === "featured"
                          ? "bg-choco-800 text-white shadow-sm"
                          : "bg-white text-choco-700 ring-1 ring-choco-200 hover:bg-choco-100"
                      }`}
                    >
                      ★ Featured
                    </button>
                  </li>
                )}

                {categories.map((cat) => {
                  const isActive = cat.id === activeId;
                  return (
                    <li key={cat.id} className="shrink-0">
                      <button
                        ref={(el) => {
                          pillRefs.current[cat.id] = el;
                        }}
                        type="button"
                        onClick={() => onSelect(cat.id)}
                        className={`rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition ${
                          isActive
                            ? "bg-choco-800 text-white shadow-sm"
                            : "bg-white text-choco-700 ring-1 ring-choco-200 hover:bg-choco-100"
                        }`}
                      >
                        {cat.emoji ? `${cat.emoji} ` : ""}
                        {cat.title}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>

        {searchOpen && (
          <div className="relative mt-2.5">
            <label htmlFor="menu-search" className="sr-only">
              Search dishes, flavours, and fillings
            </label>
            <input
              id="menu-search"
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") onToggleSearch();
              }}
              placeholder="Search cakes, treats & fillings (e.g. Biscoff, Ganache, Elaichi)…"
              className="w-full rounded-full bg-white py-2.5 pr-14 pl-4 text-base text-choco-900 ring-1 ring-choco-300 outline-none placeholder:text-choco-400 focus:ring-2 focus:ring-choco-600 sm:text-sm"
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
        )}
      </div>
    </nav>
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
