import type { MenuItem } from "../types/menu";
import { dishImageSrc, onDishImageError } from "../lib/imagePath";

type MenuCardProps = {
  item: MenuItem;
  quantityInBag: number;
  customisable: boolean;
  weightApplicable: boolean;
  noteMandatory: boolean;
  cookieCountPrompt: boolean;
  onSelect: () => void;
  onQuickAdd: () => void;
  onQuickDecrement?: () => void;
};

export function MenuCard({
  item,
  quantityInBag,
  customisable,
  weightApplicable,
  noteMandatory,
  cookieCountPrompt,
  onSelect,
  onQuickAdd,
  onQuickDecrement,
}: MenuCardProps) {
  const requiresPopup =
    customisable || weightApplicable || noteMandatory || cookieCountPrompt;

  const badgeMobile = noteMandatory
    ? "Flavour"
    : cookieCountPrompt
      ? "By count"
      : customisable
        ? "Fillings"
        : weightApplicable
          ? "Weight"
          : "Eggless";

  const badgeDesktop = noteMandatory
    ? "Specify flavour"
    : cookieCountPrompt
      ? "Choose count"
      : customisable
        ? "Custom fillings"
        : weightApplicable
          ? "Optional weight"
          : "100% eggless";

  const ctaLabel = noteMandatory
    ? "Choose flavour"
    : customisable || weightApplicable
      ? "Customise"
      : "Add";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-choco-200/80 transition duration-200 hover:-translate-y-0.5 hover:shadow-md hover:ring-choco-300">
      <button
        type="button"
        onClick={onSelect}
        className="flex flex-1 flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-choco-600"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-choco-100">
          <img
            src={dishImageSrc(item.id)}
            alt={item.name}
            loading="lazy"
            decoding="async"
            onError={onDishImageError}
            className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-105"
          />
          {item.isNew && (
            <span className="absolute top-1.5 left-1.5 rounded-full bg-choco-800/92 px-2 py-0.5 text-[9px] font-semibold tracking-wider text-choco-50 uppercase shadow-sm sm:top-2 sm:left-2 sm:px-2.5 sm:text-[10px]">
              New
            </span>
          )}
          {quantityInBag > 0 && (
            <span className="absolute top-1.5 right-1.5 rounded-full bg-choco-950/88 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-sm sm:top-2 sm:right-2 sm:px-2 sm:text-[11px]">
              {quantityInBag}
              <span className="hidden sm:inline"> in bag</span>
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col px-2.5 pt-2.5 pb-1.5 sm:px-3.5 sm:pt-3 sm:pb-2">
          <h3 className="text-[13px] leading-snug font-semibold text-choco-900 sm:text-[15px]">
            {item.name}
          </h3>
          <p className="mt-1 text-[11px] font-medium text-choco-500 sm:hidden">
            Tap for details
          </p>
          <p className="mt-1.5 hidden text-xs leading-relaxed text-choco-600 sm:block">
            {item.description}
          </p>
        </div>
      </button>

      <div className="mt-auto flex items-center justify-between gap-1.5 border-t border-choco-100/80 px-2.5 py-2 sm:gap-2 sm:px-3.5 sm:py-2.5">
        <span className="min-w-0 truncate text-[9px] font-medium tracking-wide text-choco-500 uppercase sm:text-[10px]">
          <span className="sm:hidden">{badgeMobile}</span>
          <span className="hidden sm:inline">{badgeDesktop}</span>
        </span>

        {!requiresPopup && quantityInBag > 0 && onQuickDecrement ? (
          <div className="inline-flex shrink-0 items-center rounded-full bg-choco-800 text-white shadow-sm">
            <button
              type="button"
              onClick={onQuickDecrement}
              aria-label={`Remove one ${item.name}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold transition hover:bg-choco-700"
            >
              −
            </button>
            <span className="min-w-[1.2rem] text-center text-xs font-semibold">
              {quantityInBag}
            </span>
            <button
              type="button"
              onClick={onQuickAdd}
              aria-label={`Add another ${item.name}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold transition hover:bg-choco-700"
            >
              +
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={requiresPopup ? onSelect : onQuickAdd}
            className={`shrink-0 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition active:scale-[0.97] sm:px-3 sm:text-xs ${
              quantityInBag > 0
                ? "bg-choco-800 text-white shadow-sm hover:bg-choco-700"
                : "border border-choco-300 bg-choco-50 text-choco-800 hover:border-choco-700 hover:bg-choco-800 hover:text-white"
            }`}
          >
            {ctaLabel}
          </button>
        )}
      </div>
    </article>
  );
}
