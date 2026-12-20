import type { ResolvedOccasionCombo, SelectedDish } from "../types/menu";
import { dishImageSrc, onDishImageError } from "../lib/imagePath";
import {
  getPieceCountPrompt,
  isFillingEligibleCategory,
  isNoteMandatoryItem,
  isWeightEligibleCategory,
} from "../lib/menuIndex";

type FeaturedSectionProps = {
  mostOrdered: SelectedDish[];
  combos: ResolvedOccasionCombo[];
  sectionRef: (el: HTMLElement | null) => void;
  quantityByItemId: Map<string, number>;
  onSelectDish: (dish: SelectedDish) => void;
  onQuickAdd: (dish: SelectedDish) => void;
  onAddCombo: (combo: ResolvedOccasionCombo) => void;
};

export function FeaturedSection({
  mostOrdered,
  combos,
  sectionRef,
  quantityByItemId,
  onSelectDish,
  onQuickAdd,
  onAddCombo,
}: FeaturedSectionProps) {
  if (mostOrdered.length === 0 && combos.length === 0) return null;

  return (
    <section
      id="category-featured"
      ref={sectionRef}
      className="scroll-mt-[78px] py-7 sm:scroll-mt-[134px] sm:py-9"
    >
      {mostOrdered.length > 0 && (
        <div>
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] text-choco-500 uppercase">
                From our menu
              </p>
              <h2 className="font-display mt-0.5 text-2xl font-semibold text-choco-900 sm:text-3xl">
                Most Ordered
              </h2>
            </div>
            <p className="hidden text-xs text-choco-500 sm:block">
              Tap any bake to customise or add to your Inquiry Bag
            </p>
          </div>

          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-6">
            {mostOrdered.map((dish) => {
              const qty = quantityByItemId.get(dish.item.id) ?? 0;
              const isCustomise =
                isFillingEligibleCategory(dish.category.id) ||
                isWeightEligibleCategory(dish.category.id) ||
                isNoteMandatoryItem(dish.item.id);
              const needsCookiePrompt = Boolean(
                getPieceCountPrompt(dish.category.id)
              );
              const opensPopup = isCustomise || needsCookiePrompt;
              return (
                <article
                  key={dish.item.id}
                  className="group flex w-[160px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-choco-200/80 transition hover:shadow-md hover:ring-choco-300 sm:w-auto"
                >
                  <button
                    type="button"
                    onClick={() => onSelectDish(dish)}
                    className="flex flex-1 flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-choco-600"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-choco-100">
                      <img
                        src={dishImageSrc(dish.item.id)}
                        alt={dish.item.name}
                        loading="lazy"
                        decoding="async"
                        onError={onDishImageError}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      {dish.item.isNew && (
                        <span className="absolute top-2 left-2 rounded-full bg-choco-800/92 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-choco-50 uppercase shadow-sm">
                          New
                        </span>
                      )}
                      {qty > 0 && (
                        <span className="absolute top-2 right-2 rounded-full bg-choco-900/90 px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm">
                          {qty} in bag
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col px-3 pt-2.5 pb-1">
                      <p className="text-[10px] font-semibold tracking-wider text-choco-500 uppercase">
                        {dish.category.title}
                      </p>
                      <h3 className="mt-0.5 line-clamp-2 text-sm leading-snug font-medium text-choco-900">
                        {dish.item.name}
                      </h3>
                    </div>
                  </button>
                  <div className="mt-auto px-3 pt-1.5 pb-3">
                    <button
                      type="button"
                      onClick={() =>
                        opensPopup ? onSelectDish(dish) : onQuickAdd(dish)
                      }
                      className="w-full rounded-full border border-choco-300 bg-choco-50 px-3 py-1.5 text-xs font-semibold text-choco-800 transition hover:border-choco-700 hover:bg-choco-800 hover:text-white active:scale-[0.98]"
                    >
                      {isCustomise ? "Customise" : "Add"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {combos.length > 0 && (
        <div className={mostOrdered.length > 0 ? "mt-8" : ""}>
          <div className="mb-4">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-choco-500 uppercase">
              Curated from existing bakes
            </p>
            <h2 className="font-display mt-0.5 text-2xl font-semibold text-choco-900 sm:text-3xl">
              Occasion Combos
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            {combos.map((combo) => (
              <div
                key={combo.id}
                className="flex flex-col rounded-2xl bg-gradient-to-br from-white to-choco-100/70 p-4 shadow-sm ring-1 ring-choco-200/90"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-choco-500 uppercase">
                      {combo.occasion}
                    </p>
                    <h3 className="font-display mt-0.5 text-xl font-semibold text-choco-900">
                      {combo.label}
                    </h3>
                  </div>
                  <div className="flex -space-x-2.5 shrink-0">
                    {combo.items.slice(0, 3).map((dish) => (
                      <img
                        key={dish.item.id}
                        src={dishImageSrc(dish.item.id)}
                        alt={dish.item.name}
                        loading="lazy"
                        decoding="async"
                        onError={onDishImageError}
                        className="h-10 w-10 rounded-full object-cover ring-2 ring-white"
                      />
                    ))}
                  </div>
                </div>

                <ul className="mt-3 flex-1 space-y-1.5 border-t border-choco-200/70 pt-3">
                  {combo.items.map((dish) => (
                    <li key={dish.item.id}>
                      <button
                        type="button"
                        onClick={() => onSelectDish(dish)}
                        className="flex w-full items-center justify-between gap-2 text-left text-xs text-choco-800 transition hover:text-choco-950"
                      >
                        <span className="font-medium underline-offset-2 hover:underline">
                          {dish.item.name}
                        </span>
                        <span className="shrink-0 text-[11px] text-choco-500">
                          {dish.category.title}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => onAddCombo(combo)}
                  className="mt-4 w-full rounded-full bg-choco-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-choco-700 active:scale-[0.98]"
                >
                  {combo.items.length === 2
                    ? "Add both to Inquiry Bag"
                    : `Add all ${combo.items.length} to Inquiry Bag`}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
