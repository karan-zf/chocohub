import { useEffect, useState } from "react";
import { launchConfig } from "../config/catalog";
import type { SelectedDish } from "../types/menu";
import { dishImageSrc, onDishImageError } from "../lib/imagePath";

type LaunchPopupProps = {
  items: SelectedDish[];
  onExploreCategory: (categoryId: string) => void;
};

/**
 * Module-scoped flag so the popup ALWAYS appears on a full page load / refresh,
 * but won't rudely reappear when navigating back from #/bag within the same session.
 */
let dismissedInSession = false;

export function LaunchPopup({ items, onExploreCategory }: LaunchPopupProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!launchConfig.enabled || items.length === 0 || dismissedInSession) return;
    const timer = window.setTimeout(() => setOpen(true), 320);
    return () => window.clearTimeout(timer);
  }, [items.length]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        dismissedInSession = true;
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!open || items.length === 0) return null;

  const dismiss = () => {
    dismissedInSession = true;
    setOpen(false);
  };

  const handleExplore = () => {
    dismissedInSession = true;
    setOpen(false);
    onExploreCategory(launchConfig.categoryId);
  };

  return (
    <div
      className="animate-choco-fade fixed inset-0 z-50 flex items-center justify-center bg-choco-950/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="launch-popup-title"
      onClick={dismiss}
    >
      <div
        className="animate-choco-pop relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-3xl bg-choco-50 shadow-2xl ring-1 ring-choco-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close popup"
          className="absolute top-3 right-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-choco-900 shadow-md ring-1 ring-choco-200 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-choco-600"
        >
          <CloseIcon />
        </button>

        <div className="grid grid-cols-2 gap-0.5 bg-choco-200/80">
          {items.slice(0, 4).map((dish) => (
            <div
              key={dish.item.id}
              className="relative aspect-[16/9] overflow-hidden bg-choco-100"
            >
              <img
                src={dishImageSrc(dish.item.id)}
                alt={dish.item.name}
                onError={onDishImageError}
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-1.5 left-1.5 rounded-full bg-choco-950/75 px-2 py-0.5 text-[10px] font-medium text-choco-50 backdrop-blur-[2px]">
                {dish.item.name.replace(" Pocket Cake", "")}
              </span>
            </div>
          ))}
        </div>

        <div className="px-5 pt-4 pb-5 text-center sm:px-6">
          <p className="inline-flex items-center rounded-full bg-choco-200/70 px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-choco-800 uppercase">
            {launchConfig.eyebrow}
          </p>
          <h2
            id="launch-popup-title"
            className="font-display mt-2.5 text-3xl leading-tight font-semibold text-choco-900 sm:text-[34px]"
          >
            {launchConfig.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-choco-700">
            {launchConfig.description}
          </p>
          <p className="mt-2.5 text-[11px] font-medium tracking-wide text-choco-500 uppercase">
            {launchConfig.occasions}
          </p>

          <div className="mt-3.5 flex flex-wrap justify-center gap-1.5">
            {items.map((dish) => (
              <span
                key={dish.item.id}
                className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-choco-800 ring-1 ring-choco-200"
              >
                {dish.item.name}
              </span>
            ))}
          </div>

          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={handleExplore}
              className="w-full rounded-full bg-choco-800 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-choco-700 active:scale-[0.99]"
            >
              Explore Pocket Cakes →
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="w-full rounded-full px-5 py-2 text-xs font-medium text-choco-700 transition hover:bg-choco-100"
            >
              Browse full menu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CloseIcon() {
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
      <path d="M5 5l10 10M15 5L5 15" />
    </svg>
  );
}
