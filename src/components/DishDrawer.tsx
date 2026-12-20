import { useEffect, useRef, useState } from "react";
import { Drawer } from "vaul";
import type { SelectedDish, SelectedFilling } from "../types/menu";
import { whatsappUrl } from "../config/site";
import { dishImageSrc, onDishImageError } from "../lib/imagePath";
import {
  allFillings,
  fillingGroups,
  getFillingExtraAmount,
  getPieceCountPrompt,
  isFillingEligibleCategory,
  isNoteMandatoryItem,
  isWeightEligibleCategory,
} from "../lib/menuIndex";
import {
  buildSingleDishMessage,
  formatFillingBadge,
  INDICATIVE_ESTIMATE_TEXT,
} from "../lib/whatsapp";

type DishDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dish: SelectedDish | null;
  onAddToBag: (
    dish: SelectedDish,
    options: {
      filling: SelectedFilling | null;
      weight: string;
      quantity: number;
      note: string;
    }
  ) => void;
};

export function DishDrawer({
  open,
  onOpenChange,
  dish,
  onAddToBag,
}: DishDrawerProps) {
  const [selectedFillingId, setSelectedFillingId] = useState<string | null>(
    null
  );
  const [quantity, setQuantity] = useState(1);
  const [pieceCountInput, setPieceCountInput] = useState("1");
  const [pieceCountError, setPieceCountError] = useState<string | null>(null);
  const [weight, setWeight] = useState("");
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const noteInputRef = useRef<HTMLInputElement>(null);
  const pieceCountRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setSelectedFillingId(null);
      setQuantity(1);
      setPieceCountInput("1");
      setPieceCountError(null);
      setWeight("");
      setNote("");
      setNoteError(null);
    }
  }, [open, dish?.item.id]);

  if (!dish) return null;

  const canChooseFilling = isFillingEligibleCategory(dish.category.id);
  const canSpecifyWeight = isWeightEligibleCategory(dish.category.id);
  const requiresNote = isNoteMandatoryItem(dish.item.id);
  const piecePrompt = getPieceCountPrompt(dish.category.id);

  const selectedFilling: SelectedFilling | null = (() => {
    if (!canChooseFilling || !selectedFillingId) return null;
    const found = allFillings.find((f) => f.id === selectedFillingId);
    if (!found) return null;
    return {
      id: found.id,
      name: found.name,
      extraAmount: getFillingExtraAmount(found.id),
    };
  })();

  const handleToggleFilling = (fillingId: string) => {
    setSelectedFillingId((prev) => (prev === fillingId ? null : fillingId));
  };

  const validateBeforeAdd = (): boolean => {
    if (piecePrompt) {
      const parsed = Number.parseInt(pieceCountInput.trim(), 10);
      if (!Number.isFinite(parsed) || parsed < 1) {
        setPieceCountError(piecePrompt.errorMessage);
        pieceCountRef.current?.focus();
        return false;
      }
      setPieceCountError(null);
    }
    if (requiresNote && !note.trim()) {
      setNoteError(
        "Please type the cake flavour you'd like for these cupcakes before adding to your bag."
      );
      noteInputRef.current?.focus();
      return false;
    }
    setNoteError(null);
    return true;
  };

  const resolvedQuantity = piecePrompt
    ? Math.max(1, Number.parseInt(pieceCountInput.trim(), 10) || quantity)
    : quantity;

  const handleAdd = () => {
    if (!validateBeforeAdd()) return;
    onAddToBag(dish, {
      filling: selectedFilling,
      weight: canSpecifyWeight ? weight.trim() : "",
      quantity: resolvedQuantity,
      note,
    });
    onOpenChange(false);
  };

  const handleAskWhatsApp = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!validateBeforeAdd()) {
      e.preventDefault();
    }
  };

  const bookText = buildSingleDishMessage(
    dish,
    selectedFilling,
    canSpecifyWeight ? weight : "",
    note,
    resolvedQuantity
  );

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-choco-950/45 backdrop-blur-[1px]" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[90vh] flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl outline-none sm:mx-auto sm:max-w-lg">
          {/* Pinned close button — never scrolls off-screen while scrolling fillings */}
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close item popup"
            className="absolute top-3 right-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-choco-900 shadow-md ring-1 ring-choco-200 transition hover:bg-choco-50 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-choco-600"
          >
            <CloseIcon />
          </button>

          <div className="mx-auto mt-3 mb-1 h-1.5 w-12 shrink-0 rounded-full bg-choco-200" />

          <div className="flex-1 overflow-y-auto px-5 pt-2.5 pb-6">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-choco-100">
              <img
                src={dishImageSrc(dish.item.id)}
                alt={dish.item.name}
                onError={onDishImageError}
                className="h-full w-full object-cover"
              />
              {dish.item.isNew && (
                <span className="absolute top-2.5 left-2.5 rounded-full bg-choco-800/92 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-choco-50 uppercase shadow-sm">
                  New
                </span>
              )}
            </div>

            <div className="mt-4">
              {dish.groupTitle && (
                <p className="text-[11px] font-semibold tracking-widest text-choco-500 uppercase">
                  {dish.groupTitle}
                </p>
              )}
              <Drawer.Title className="font-display mt-0.5 text-2xl font-semibold text-choco-900 sm:text-3xl">
                {dish.item.name}
              </Drawer.Title>
              <p className="mt-0.5 text-xs font-medium tracking-wide text-choco-500 uppercase">
                {dish.category.title} · 100% eggless
              </p>
              <p className="mt-3 text-sm leading-relaxed text-choco-700">
                {dish.item.description}
              </p>
            </div>

            {piecePrompt && (
              <div className="mt-5 border-t border-choco-200/80 pt-4">
                <label
                  htmlFor="dish-piece-count"
                  className="mb-1.5 block text-xs font-semibold text-choco-900"
                >
                  {piecePrompt.label} <span className="text-red-700">*</span>
                </label>
                <input
                  ref={pieceCountRef}
                  id="dish-piece-count"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step={1}
                  required
                  value={pieceCountInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPieceCountInput(val);
                    const parsed = Number.parseInt(val, 10);
                    if (Number.isFinite(parsed) && parsed >= 1) {
                      setQuantity(parsed);
                      setPieceCountError(null);
                    }
                  }}
                  placeholder={piecePrompt.placeholder}
                  aria-invalid={Boolean(pieceCountError)}
                  className={`w-full rounded-xl bg-choco-50/70 px-3.5 py-2.5 text-base text-choco-900 ring-1 outline-none placeholder:text-choco-400 focus:bg-white focus:ring-2 focus:ring-choco-600 sm:text-sm ${
                    pieceCountError ? "ring-red-400" : "ring-choco-200"
                  }`}
                />
                <p className="mt-1.5 text-[11px] text-choco-500">
                  Enter any count you&apos;d like — final quote confirmed on
                  WhatsApp.
                </p>
                {pieceCountError && (
                  <p
                    role="alert"
                    className="mt-1 text-xs font-medium text-red-700"
                  >
                    {pieceCountError}
                  </p>
                )}
              </div>
            )}

            {canSpecifyWeight && (
              <div className="mt-5 border-t border-choco-200/80 pt-4">
                <label
                  htmlFor="dish-item-weight"
                  className="mb-1.5 block text-xs font-semibold text-choco-900"
                >
                  Preferred weight{" "}
                  <span className="font-normal text-choco-400">
                    (optional)
                  </span>
                </label>
                <input
                  id="dish-item-weight"
                  type="text"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="Type preferred weight (e.g. 500g, 1 kg, or loaf size)"
                  className="w-full rounded-xl bg-choco-50/70 px-3.5 py-2.5 text-base text-choco-900 ring-1 ring-choco-200 outline-none placeholder:text-choco-400 focus:bg-white focus:ring-2 focus:ring-choco-600 sm:text-sm"
                />
              </div>
            )}

            {canChooseFilling && (
              <div className="mt-5 border-t border-choco-200/80 pt-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-choco-900">
                    Custom Filling{" "}
                    <span className="font-normal text-choco-500">
                      (optional)
                    </span>
                  </h3>
                  <span className="text-[11px] text-choco-500">
                    Select one or none
                  </span>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Custom filling"
                  className="mt-3 space-y-4"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selectedFillingId === null}
                    onClick={() => setSelectedFillingId(null)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition ring-1 ${
                      selectedFillingId === null
                        ? "bg-choco-100/90 font-semibold text-choco-900 ring-choco-700"
                        : "bg-choco-50/50 text-choco-700 ring-choco-200 hover:bg-choco-100/60"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <RadioDot checked={selectedFillingId === null} />
                      <span>No extra filling</span>
                    </span>
                    <span className="text-xs font-medium text-choco-500">
                      Standard
                    </span>
                  </button>

                  {fillingGroups.map((group) => (
                    <div key={group.title}>
                      <p className="mb-2 text-[11px] font-semibold tracking-wider text-choco-500 uppercase">
                        {group.title}
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {group.items.map((filling) => {
                          const isSelected = selectedFillingId === filling.id;
                          const extraAmount = getFillingExtraAmount(filling.id);
                          return (
                            <button
                              key={filling.id}
                              type="button"
                              role="radio"
                              aria-checked={isSelected}
                              onClick={() => handleToggleFilling(filling.id)}
                              className={`flex items-start justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs transition ring-1 sm:text-[13px] ${
                                isSelected
                                  ? "bg-choco-100/90 font-semibold text-choco-900 ring-choco-700"
                                  : "bg-white text-choco-800 ring-choco-200 hover:bg-choco-50"
                              }`}
                            >
                              <span className="flex min-w-0 flex-1 items-start gap-2">
                                <span className="mt-0.5 shrink-0">
                                  <RadioDot checked={isSelected} />
                                </span>
                                <span className="leading-snug break-words">
                                  {filling.name}
                                </span>
                              </span>
                              <span
                                className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                                  isSelected
                                    ? "bg-choco-800 text-white"
                                    : "bg-choco-100 text-choco-700"
                                }`}
                              >
                                {formatFillingBadge(extraAmount)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {selectedFillingId !== null && (
                  <button
                    type="button"
                    onClick={() => setSelectedFillingId(null)}
                    className="mt-2.5 text-xs font-medium text-choco-600 underline underline-offset-2 hover:text-choco-900"
                  >
                    Clear filling selection
                  </button>
                )}
              </div>
            )}

            <div className="mt-5 border-t border-choco-200/80 pt-4">
              <label
                htmlFor="dish-item-note"
                className="mb-1.5 block text-xs font-semibold text-choco-900"
              >
                {requiresNote ? (
                  <>
                    Requested cake flavour{" "}
                    <span className="text-red-700">*</span>
                  </>
                ) : (
                  <>
                    Item note{" "}
                    <span className="font-normal text-choco-400">
                      (optional)
                    </span>
                  </>
                )}
              </label>
              <input
                ref={noteInputRef}
                id="dish-item-note"
                type="text"
                required={requiresNote}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  if (noteError && e.target.value.trim()) {
                    setNoteError(null);
                  }
                }}
                placeholder={
                  requiresNote
                    ? "e.g. Rasmalai, Biscoff, Red Velvet, Truffle…"
                    : "e.g. less sweet, theme preference, message on cake…"
                }
                aria-invalid={Boolean(noteError)}
                className={`w-full rounded-xl bg-choco-50/70 px-3.5 py-2.5 text-base text-choco-900 ring-1 outline-none placeholder:text-choco-400 focus:bg-white focus:ring-2 focus:ring-choco-600 sm:text-sm ${
                  noteError ? "ring-red-400" : "ring-choco-200"
                }`}
              />
              {noteError && (
                <p
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-red-700"
                >
                  {noteError}
                </p>
              )}
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-choco-500">
              {INDICATIVE_ESTIMATE_TEXT}
            </p>
          </div>

          <div className="shrink-0 border-t border-choco-200 bg-choco-50/70 px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center gap-3">
              <div className="inline-flex shrink-0 items-center rounded-full bg-white ring-1 ring-choco-300">
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.max(1, resolvedQuantity - 1);
                    setQuantity(next);
                    if (piecePrompt) {
                      setPieceCountInput(String(next));
                      setPieceCountError(null);
                    }
                  }}
                  aria-label="Decrease quantity"
                  className="inline-flex h-11 w-10 items-center justify-center rounded-full text-base font-semibold text-choco-800 transition hover:bg-choco-100"
                >
                  −
                </button>
                <span className="min-w-[1.75rem] text-center text-sm font-semibold text-choco-900">
                  {resolvedQuantity}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const next = resolvedQuantity + 1;
                    setQuantity(next);
                    if (piecePrompt) {
                      setPieceCountInput(String(next));
                      setPieceCountError(null);
                    }
                  }}
                  aria-label="Increase quantity"
                  className="inline-flex h-11 w-10 items-center justify-center rounded-full text-base font-semibold text-choco-800 transition hover:bg-choco-100"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 rounded-full bg-choco-800 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-choco-700 active:scale-[0.99]"
              >
                Add to Inquiry Bag
              </button>
            </div>

            <a
              href={whatsappUrl(bookText)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleAskWhatsApp}
              className="mt-2.5 flex w-full items-center justify-center rounded-full py-2 text-xs font-semibold text-choco-700 transition hover:bg-choco-100 hover:text-choco-900"
            >
              Or ask directly on WhatsApp →
            </a>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

function RadioDot({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${
        checked ? "border-choco-800 bg-choco-800" : "border-choco-300 bg-white"
      }`}
    >
      {checked && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
    </span>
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
