import type { MenuCategory, SelectedDish } from "../types/menu";
import {
  getPieceCountPrompt,
  isFillingEligibleCategory,
  isNoteMandatoryItem,
  isWeightEligibleCategory,
} from "../lib/menuIndex";
import { MenuCard } from "./MenuCard";

type MenuSectionProps = {
  category: MenuCategory;
  sectionRef: (el: HTMLElement | null) => void;
  quantityByItemId: Map<string, number>;
  onSelectDish: (dish: SelectedDish) => void;
  onQuickAdd: (dish: SelectedDish) => void;
  onQuickDecrement: (itemId: string) => void;
};

export function MenuSection({
  category,
  sectionRef,
  quantityByItemId,
  onSelectDish,
  onQuickAdd,
  onQuickDecrement,
}: MenuSectionProps) {
  const customisable = isFillingEligibleCategory(category.id);
  const weightApplicable = isWeightEligibleCategory(category.id);
  const cookieCountPrompt = Boolean(getPieceCountPrompt(category.id));
  const categoryItemCount = category.groups.reduce(
    (sum, group) => sum + group.items.length,
    0
  );

  return (
    <section
      id={`category-${category.id}`}
      ref={sectionRef}
      className="scroll-mt-[78px] border-t border-choco-200/70 py-7 first:border-t-0 sm:scroll-mt-[134px] sm:py-9"
    >
      <div className="mb-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold text-choco-900 sm:text-3xl">
            {category.emoji ? `${category.emoji} ` : ""}
            {category.title}
          </h2>
          <span className="shrink-0 text-xs text-choco-500">
            {categoryItemCount} {categoryItemCount === 1 ? "item" : "items"}
          </span>
        </div>
        {category.description && (
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-choco-600 sm:text-sm">
            {category.description}
          </p>
        )}
        {category.highlightNote && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-gradient-to-r from-choco-100/90 to-choco-50 px-4 py-2.5 text-xs font-medium text-choco-800 ring-1 ring-choco-200/90">
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-choco-800 text-[10px] font-bold text-white">
              ★
            </span>
            <span>{category.highlightNote}</span>
          </div>
        )}
      </div>

      <div className="space-y-7">
        {category.groups.map((group) => (
          <div key={group.title}>
            {category.groups.length > 1 && (
              <h3 className="mb-3 text-xs font-semibold tracking-widest text-choco-500 uppercase">
                {group.title}
              </h3>
            )}
            <ul className="grid grid-cols-2 items-stretch gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
              {group.items.map((item) => {
                const dish: SelectedDish = {
                  item,
                  category,
                  groupTitle:
                    category.groups.length > 1 ? group.title : undefined,
                };
                return (
                  <li key={item.id} className="h-full">
                    <MenuCard
                      item={item}
                      quantityInBag={quantityByItemId.get(item.id) ?? 0}
                      customisable={customisable}
                      weightApplicable={weightApplicable}
                      noteMandatory={isNoteMandatoryItem(item.id)}
                      cookieCountPrompt={cookieCountPrompt}
                      onSelect={() => onSelectDish(dish)}
                      onQuickAdd={() => onQuickAdd(dish)}
                      onQuickDecrement={() => onQuickDecrement(item.id)}
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
