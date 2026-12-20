import menuData from "../data/menu.json";
import {
  cheesecakeAdditionsOverlay,
  excludedCheesecakeItemIds,
  fillingEligibleCategoryIds,
  fillingExtraAmountById,
  hiddenCategoryIds,
  launchConfig,
  mandatoryNoteItemIds,
  mostOrderedItemIds,
  navHiddenCategoryIds,
  occasionCombos,
  pieceCountPromptByCategoryId,
  pocketCakesCategoryOverlay,
  weightEligibleCategoryIds,
} from "../config/catalog";
import type {
  MenuCategory,
  MenuGroup,
  MenuItem,
  PieceCountPromptConfig,
  ResolvedOccasionCombo,
  SelectedDish,
} from "../types/menu";

const baseCategories = menuData.categories as MenuCategory[];

const excludedCheesecakeSet = new Set<string>(excludedCheesecakeItemIds);

function buildMergedCategories(): MenuCategory[] {
  const merged: MenuCategory[] = [];
  for (const cat of baseCategories) {
    if (cat.id === "cheesecakes") {
      const existingUnique = cat.groups
        .flatMap((g) => g.items)
        .filter((item) => !excludedCheesecakeSet.has(item.id));
      merged.push({
        ...cat,
        // Single flat group: no subcategory headings and no duplicate Blueberry/Motichoor.
        groups: [
          {
            title: cat.title,
            items: [...cheesecakeAdditionsOverlay, ...existingUnique],
          },
        ],
      });
    } else {
      merged.push(cat);
    }

    // Insert Pocket Cakes naturally right after Cakes.
    if (cat.id === "cakes") {
      merged.push(pocketCakesCategoryOverlay);
    }
  }
  return merged;
}

export const allCategories: MenuCategory[] = buildMergedCategories();

const hiddenCategorySet = new Set<string>(hiddenCategoryIds);
const navHiddenCategorySet = new Set<string>(navHiddenCategoryIds);

/** Categories displayed in main menu sections (excludes standalone Fillings). */
export const categories: MenuCategory[] = allCategories.filter(
  (category) => !hiddenCategorySet.has(category.id)
);

/** Categories displayed as tabs in the sticky CategoryNav bar. */
export const navCategories: MenuCategory[] = categories.filter(
  (category) => !navHiddenCategorySet.has(category.id)
);

const itemMap = new Map<string, SelectedDish>();
const categoryMap = new Map<string, MenuCategory>();

for (const category of allCategories) {
  categoryMap.set(category.id, category);
  for (const group of category.groups) {
    for (const item of group.items) {
      itemMap.set(item.id, {
        item,
        category,
        groupTitle: category.groups.length > 1 ? group.title : undefined,
      });
    }
  }
}

const fillingEligibleSet = new Set<string>(fillingEligibleCategoryIds);
const weightEligibleSet = new Set<string>(weightEligibleCategoryIds);
const mandatoryNoteSet = new Set<string>(mandatoryNoteItemIds);

export const fillingsCategory: MenuCategory | undefined =
  categoryMap.get("fillings");
export const fillingGroups: MenuGroup[] = fillingsCategory?.groups ?? [];
export const allFillings: MenuItem[] = fillingGroups.flatMap((g) => g.items);

export function getDishById(itemId: string): SelectedDish | undefined {
  return itemMap.get(itemId);
}

export function isFillingEligibleCategory(categoryId: string): boolean {
  return fillingEligibleSet.has(categoryId) && allFillings.length > 0;
}

export function isWeightEligibleCategory(categoryId: string): boolean {
  return weightEligibleSet.has(categoryId);
}

export function isNoteMandatoryItem(itemId: string): boolean {
  return mandatoryNoteSet.has(itemId);
}

export function getPieceCountPrompt(
  categoryId: string
): PieceCountPromptConfig | null {
  return pieceCountPromptByCategoryId[categoryId] ?? null;
}

export function getFillingExtraAmount(fillingId: string): number | null {
  const value = fillingExtraAmountById[fillingId];
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : null;
}

export function resolveLaunchShowcase(): {
  category: MenuCategory | null;
  items: SelectedDish[];
} {
  if (!launchConfig.enabled) return { category: null, items: [] };
  const category = categoryMap.get(launchConfig.categoryId) ?? null;
  const items: SelectedDish[] = [];
  for (const id of launchConfig.itemIds) {
    const dish = itemMap.get(id);
    if (dish) items.push(dish);
  }
  return { category, items };
}

export function resolveMostOrderedDishes(): SelectedDish[] {
  const resolved: SelectedDish[] = [];
  for (const id of mostOrderedItemIds) {
    const dish = itemMap.get(id);
    if (dish) resolved.push(dish);
  }
  return resolved;
}

export function resolveOccasionCombos(): ResolvedOccasionCombo[] {
  const resolved: ResolvedOccasionCombo[] = [];
  for (const combo of occasionCombos) {
    const items: SelectedDish[] = [];
    for (const id of combo.itemIds) {
      const dish = itemMap.get(id);
      if (dish) items.push(dish);
    }
    if (items.length === combo.itemIds.length && items.length > 0) {
      resolved.push({
        id: combo.id,
        label: combo.label,
        occasion: combo.occasion,
        items,
      });
    }
  }
  return resolved;
}

export function dishMatches(
  item: MenuItem,
  category: MenuCategory,
  groupTitle: string,
  normalizedQuery: string
): boolean {
  const haystack = [
    item.name,
    item.description,
    item.searchQuery,
    category.title,
    groupTitle,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(normalizedQuery);
}

export function findMatchingFillings(normalizedQuery: string): MenuItem[] {
  if (!normalizedQuery || !fillingsCategory) return [];
  const matches: MenuItem[] = [];
  for (const group of fillingsCategory.groups) {
    for (const item of group.items) {
      if (dishMatches(item, fillingsCategory, group.title, normalizedQuery)) {
        matches.push(item);
      }
    }
  }
  return matches;
}
