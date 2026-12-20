import { useCallback, useEffect, useMemo, useState } from "react";
import type { BagItem, SelectedDish, SelectedFilling } from "../types/menu";

const STORAGE_KEY = "chocohub_inquiry_bag_v2";

function makeBagKey(
  itemId: string,
  fillingId: string | null,
  weight: string
): string {
  const normalizedWeight = weight.trim().toLowerCase() || "noweight";
  return `${itemId}::${fillingId ?? "none"}::${normalizedWeight}`;
}

function loadStoredBag(): BagItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is Partial<BagItem> &
          Pick<
            BagItem,
            | "key"
            | "itemId"
            | "itemName"
            | "categoryId"
            | "categoryTitle"
            | "quantity"
          > =>
          Boolean(entry) &&
          typeof entry.key === "string" &&
          typeof entry.itemId === "string" &&
          typeof entry.itemName === "string" &&
          typeof entry.categoryId === "string" &&
          typeof entry.categoryTitle === "string" &&
          typeof entry.quantity === "number" &&
          entry.quantity > 0
      )
      .map((entry) => ({
        key: entry.key,
        itemId: entry.itemId,
        itemName: entry.itemName,
        categoryId: entry.categoryId,
        categoryTitle: entry.categoryTitle,
        quantity: entry.quantity,
        filling: entry.filling ?? null,
        weight: typeof entry.weight === "string" ? entry.weight : "",
        note: typeof entry.note === "string" ? entry.note : "",
      }));
  } catch {
    return [];
  }
}

export function useInquiryBag() {
  const [items, setItems] = useState<BagItem[]>(() =>
    typeof window === "undefined" ? [] : loadStoredBag()
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or private-mode failures.
    }
  }, [items]);

  const addItem = useCallback(
    (
      dish: SelectedDish,
      options?: {
        filling?: SelectedFilling | null;
        weight?: string;
        quantity?: number;
        note?: string;
      }
    ) => {
      const filling = options?.filling ?? null;
      const weight = options?.weight?.trim() ?? "";
      const quantity = Math.max(1, options?.quantity ?? 1);
      const note = options?.note?.trim() ?? "";
      const key = makeBagKey(dish.item.id, filling?.id ?? null, weight);

      setItems((prev) => {
        const existingIndex = prev.findIndex((entry) => entry.key === key);
        if (existingIndex >= 0) {
          const updated = [...prev];
          const existing = updated[existingIndex];
          updated[existingIndex] = {
            ...existing,
            quantity: existing.quantity + quantity,
            note: note
              ? existing.note && existing.note !== note
                ? `${existing.note}; ${note}`
                : note
              : existing.note,
          };
          return updated;
        }
        return [
          ...prev,
          {
            key,
            itemId: dish.item.id,
            itemName: dish.item.name,
            categoryId: dish.category.id,
            categoryTitle: dish.category.title,
            quantity,
            filling,
            weight,
            note,
          },
        ];
      });
    },
    []
  );

  const addMultipleItems = useCallback((dishes: SelectedDish[]) => {
    setItems((prev) => {
      const next = [...prev];
      for (const dish of dishes) {
        const key = makeBagKey(dish.item.id, null, "");
        const existingIndex = next.findIndex((entry) => entry.key === key);
        if (existingIndex >= 0) {
          next[existingIndex] = {
            ...next[existingIndex],
            quantity: next[existingIndex].quantity + 1,
          };
        } else {
          next.push({
            key,
            itemId: dish.item.id,
            itemName: dish.item.name,
            categoryId: dish.category.id,
            categoryTitle: dish.category.title,
            quantity: 1,
            filling: null,
            weight: "",
            note: "",
          });
        }
      }
      return next;
    });
  }, []);

  const updateQuantity = useCallback((key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((entry) =>
          entry.key === key
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  }, []);

  const updateNote = useCallback((key: string, note: string) => {
    setItems((prev) =>
      prev.map((entry) => (entry.key === key ? { ...entry, note } : entry))
    );
  }, []);

  const updateWeight = useCallback((key: string, weight: string) => {
    setItems((prev) =>
      prev.map((entry) => (entry.key === key ? { ...entry, weight } : entry))
    );
  }, []);

  const decrementSimpleItem = useCallback((itemId: string) => {
    const key = makeBagKey(itemId, null, "");
    setItems((prev) =>
      prev
        .map((entry) =>
          entry.key === key ? { ...entry, quantity: entry.quantity - 1 } : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((entry) => entry.key !== key));
  }, []);

  const clearBag = useCallback(() => {
    setItems([]);
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, entry) => sum + entry.quantity, 0),
    [items]
  );

  const quantityByItemId = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of items) {
      map.set(entry.itemId, (map.get(entry.itemId) ?? 0) + entry.quantity);
    }
    return map;
  }, [items]);

  const numericFillingSubtotal = useMemo(() => {
    let hasNumeric = false;
    let sum = 0;
    for (const entry of items) {
      if (
        entry.filling &&
        typeof entry.filling.extraAmount === "number" &&
        Number.isFinite(entry.filling.extraAmount)
      ) {
        hasNumeric = true;
        sum += entry.filling.extraAmount * entry.quantity;
      }
    }
    return hasNumeric ? sum : null;
  }, [items]);

  return {
    items,
    totalCount,
    quantityByItemId,
    numericFillingSubtotal,
    addItem,
    addMultipleItems,
    updateQuantity,
    updateNote,
    updateWeight,
    decrementSimpleItem,
    removeItem,
    clearBag,
  };
}
