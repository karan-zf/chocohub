import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { BagItem, FulfilmentMode, InquiryFormState } from "../types/menu";
import { site } from "../config/site";
import { dishImageSrc, onDishImageError } from "../lib/imagePath";
import { getPieceCountPrompt, isWeightEligibleCategory } from "../lib/menuIndex";
import {
  buildGoogleMapsPinUrl,
  buildInquiryMessage,
  buildInquiryWhatsAppUrl,
  formatCoordinates,
  formatFillingBadge,
  formatQuantityLabel,
  getTodayIsoDate,
  INDICATIVE_ESTIMATE_TEXT,
  ORDERING_FOR_SOMEONE_ELSE_TEXT,
  PHOTO_REMINDER_TEXT,
} from "../lib/whatsapp";

type InquiryBagPageProps = {
  items: BagItem[];
  totalCount: number;
  numericFillingSubtotal: number | null;
  onBackToMenu: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onUpdateWeight: (key: string, weight: string) => void;
  onUpdateNote: (key: string, note: string) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
};

type FormErrors = Partial<
  Record<"name" | "phone" | "deliveryDate" | "address", string>
>;

const FORM_STORAGE_KEY = "chocohub_inquiry_form_v1";

const INITIAL_FORM: InquiryFormState = {
  name: "",
  phone: "",
  deliveryDate: "",
  mode: "pickup",
  orderingForSomeoneElse: false,
  address: "",
  coordinates: null,
  bakerNote: "",
};

function loadStoredForm(): InquiryFormState {
  try {
    const raw = window.localStorage.getItem(FORM_STORAGE_KEY);
    if (!raw) return INITIAL_FORM;
    const parsed = JSON.parse(raw) as Partial<InquiryFormState>;
    const mode: FulfilmentMode =
      parsed.mode === "delivery" ? "delivery" : "pickup";
    return {
      name: typeof parsed.name === "string" ? parsed.name : "",
      phone: typeof parsed.phone === "string" ? parsed.phone : "",
      deliveryDate:
        typeof parsed.deliveryDate === "string" ? parsed.deliveryDate : "",
      mode,
      orderingForSomeoneElse:
        mode === "delivery" && Boolean(parsed.orderingForSomeoneElse),
      address: typeof parsed.address === "string" ? parsed.address : "",
      coordinates:
        parsed.coordinates &&
        typeof parsed.coordinates.lat === "number" &&
        typeof parsed.coordinates.lng === "number"
          ? { lat: parsed.coordinates.lat, lng: parsed.coordinates.lng }
          : null,
      bakerNote: typeof parsed.bakerNote === "string" ? parsed.bakerNote : "",
    };
  } catch {
    return INITIAL_FORM;
  }
}

export function InquiryBagPage({
  items,
  totalCount,
  numericFillingSubtotal,
  onBackToMenu,
  onUpdateQuantity,
  onUpdateWeight,
  onUpdateNote,
  onRemoveItem,
  onClearBag,
}: InquiryBagPageProps) {
  const [form, setForm] = useState<InquiryFormState>(() =>
    typeof window === "undefined" ? INITIAL_FORM : loadStoredForm()
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [copied, setCopied] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const minDate = useMemo(() => getTodayIsoDate(), []);

  useEffect(() => {
    try {
      window.localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(form));
    } catch {
      // Ignore storage errors in private browsing modes.
    }
  }, [form]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const updateField = <K extends keyof InquiryFormState>(
    field: K,
    value: InquiryFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const setMode = (mode: FulfilmentMode) => {
    setForm((prev) => ({
      ...prev,
      mode,
      orderingForSomeoneElse:
        mode === "pickup" ? false : prev.orderingForSomeoneElse,
    }));
    if (mode === "pickup") {
      setErrors((prev) => ({ ...prev, address: undefined }));
      setLocationError(null);
    }
  };

  const handleUseCurrentLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationError(
        "Location access is not supported in this browser. Please type your delivery address manually."
      );
      return;
    }

    setLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setForm((prev) => ({
          ...prev,
          coordinates: { lat, lng },
        }));
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError(
            "Location permission was denied. Please type your delivery address manually."
          );
        } else if (err.code === err.TIMEOUT) {
          setLocationError(
            "Location request timed out. Please try again or type your delivery address."
          );
        } else {
          setLocationError(
            "Unable to fetch your location right now. Please type your delivery address manually."
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    const today = getTodayIsoDate();
    if (!form.name.trim()) {
      next.name = "Please enter your name.";
    }
    const phoneDigits = form.phone.replace(/\D/g, "");
    if (phoneDigits.length < 7) {
      next.phone = "Please enter a valid contact number.";
    }
    if (!form.deliveryDate) {
      next.deliveryDate = "Please select a delivery or pickup date.";
    } else if (
      !/^\d{4}-\d{2}-\d{2}$/.test(form.deliveryDate) ||
      form.deliveryDate < today
    ) {
      next.deliveryDate = "Please choose today or a future date.";
    }
    if (form.mode === "delivery" && !form.address.trim()) {
      next.address = "Please enter your delivery address.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!validate()) return;
    const url = buildInquiryWhatsAppUrl(items, form);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleCopy = async () => {
    if (items.length === 0) return;
    const message = buildInquiryMessage(items, form);
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable; silently ignore.
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-choco-50">
      <header className="sticky top-0 z-40 border-b border-choco-200/80 bg-choco-50/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onBackToMenu}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-choco-900 ring-1 ring-choco-200 transition hover:bg-choco-100 active:scale-[0.98] sm:text-sm"
          >
            <BackIcon />
            <span>Back to menu</span>
          </button>

          <div className="min-w-0 text-right">
            <p className="font-display truncate text-xl leading-tight font-semibold text-choco-900">
              Inquiry Bag
            </p>
            <p className="truncate text-[11px] text-choco-600">
              {totalCount === 0
                ? site.name
                : `${totalCount} ${totalCount === 1 ? "item" : "items"} · WhatsApp inquiry`}
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 pb-32 sm:px-6 sm:py-8 sm:pb-14">
        {items.length === 0 ? (
          <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-choco-200/80">
            <h1 className="font-display text-3xl font-semibold text-choco-900">
              Your Inquiry Bag is empty
            </h1>
            <p className="mx-auto mt-2.5 max-w-sm text-sm leading-relaxed text-choco-600">
              Add cakes, pocket cakes, brownies, cookies, cheesecakes, or
              chocolates from the menu to build your WhatsApp inquiry.
            </p>
            <button
              type="button"
              onClick={onBackToMenu}
              className="mt-6 rounded-full bg-choco-800 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-choco-700 active:scale-[0.98]"
            >
              Browse menu
            </button>
          </div>
        ) : (
          <form
            id="inquiry-bag-form"
            onSubmit={handleSubmit}
            noValidate
            className="space-y-6"
          >
            <section aria-labelledby="bag-items-heading">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h1
                  id="bag-items-heading"
                  className="font-display text-2xl font-semibold text-choco-900 sm:text-3xl"
                >
                  Selected Items
                </h1>
                <button
                  type="button"
                  onClick={onClearBag}
                  className="rounded-full px-3 py-1.5 text-xs font-medium text-choco-600 transition hover:bg-choco-100 hover:text-choco-900"
                >
                  Clear all
                </button>
              </div>

              <ul className="space-y-3">
                {items.map((item) => {
                  const weightApplicable = isWeightEligibleCategory(
                    item.categoryId
                  );
                  const piecePrompt = getPieceCountPrompt(item.categoryId);
                  return (
                    <li
                      key={item.key}
                      className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-choco-200/80"
                    >
                      <div className="flex items-start gap-3.5">
                        <img
                          src={dishImageSrc(item.itemId)}
                          alt={item.itemName}
                          onError={onDishImageError}
                          className="h-16 w-16 shrink-0 rounded-xl bg-choco-100 object-cover sm:h-20 sm:w-20"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm leading-snug font-semibold text-choco-900 sm:text-base">
                                {item.itemName}
                              </p>
                              <p className="mt-0.5 text-xs text-choco-500">
                                {item.categoryTitle}
                                {piecePrompt && (
                                  <span className="ml-1.5 font-medium text-choco-700">
                                    ·{" "}
                                    {formatQuantityLabel(
                                      item.categoryId,
                                      item.quantity
                                    )}
                                  </span>
                                )}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Remove ${item.itemName}`}
                              className="shrink-0 rounded-full p-1.5 text-choco-400 transition hover:bg-choco-100 hover:text-choco-800"
                            >
                              <TrashIcon />
                            </button>
                          </div>

                          {item.filling && (
                            <p className="mt-1.5 inline-flex flex-wrap items-center gap-1 rounded-full bg-choco-100 px-2.5 py-0.5 text-[11px] font-medium text-choco-800">
                              <span>Filling: {item.filling.name}</span>
                              <span className="font-semibold text-choco-700">
                                ({formatFillingBadge(item.filling.extraAmount)})
                              </span>
                            </p>
                          )}

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center rounded-full bg-choco-50 ring-1 ring-choco-200">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, -1)}
                                aria-label={`Decrease quantity of ${item.itemName}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-choco-800 transition hover:bg-choco-200/70"
                              >
                                −
                              </button>
                              <span className="min-w-[2rem] text-center text-xs font-semibold text-choco-900">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, 1)}
                                aria-label={`Increase quantity of ${item.itemName}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-choco-800 transition hover:bg-choco-200/70"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 space-y-2">
                        {weightApplicable && (
                          <div>
                            <label
                              htmlFor={`weight-${item.key}`}
                              className="sr-only"
                            >
                              Optional weight for {item.itemName}
                            </label>
                            <input
                              id={`weight-${item.key}`}
                              type="text"
                              value={item.weight}
                              onChange={(e) =>
                                onUpdateWeight(item.key, e.target.value)
                              }
                              placeholder="Optional weight (e.g. 500g, 1 kg)"
                              className="w-full rounded-xl bg-choco-50/70 px-3 py-2 text-base text-choco-900 ring-1 ring-choco-200/80 outline-none placeholder:text-choco-400 focus:bg-white focus:ring-2 focus:ring-choco-600 sm:text-xs"
                            />
                          </div>
                        )}

                        <div>
                          <label
                            htmlFor={`note-${item.key}`}
                            className="sr-only"
                          >
                            Optional note for {item.itemName}
                          </label>
                          <input
                            id={`note-${item.key}`}
                            type="text"
                            value={item.note}
                            onChange={(e) =>
                              onUpdateNote(item.key, e.target.value)
                            }
                            placeholder="Optional note (flavour twist, sweetness, message…)"
                            className="w-full rounded-xl bg-choco-50/70 px-3 py-2 text-base text-choco-900 ring-1 ring-choco-200/80 outline-none placeholder:text-choco-400 focus:bg-white focus:ring-2 focus:ring-choco-600 sm:text-xs"
                          />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section
              aria-labelledby="your-details-heading"
              className="space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-choco-200/80 sm:p-6"
            >
              <h2
                id="your-details-heading"
                className="font-display text-2xl font-semibold text-choco-900"
              >
                Your Details
              </h2>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="inquiry-name"
                    className="mb-1 block text-xs font-medium text-choco-700"
                  >
                    Name <span className="text-choco-500">*</span>
                  </label>
                  <input
                    id="inquiry-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Your full name"
                    className={`w-full rounded-xl bg-choco-50/60 px-3.5 py-2.5 text-base text-choco-900 ring-1 outline-none placeholder:text-choco-400 focus:bg-white focus:ring-2 focus:ring-choco-600 sm:text-sm ${
                      errors.name ? "ring-red-400" : "ring-choco-200"
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-700">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="inquiry-phone"
                    className="mb-1 block text-xs font-medium text-choco-700"
                  >
                    Contact / Phone number{" "}
                    <span className="text-choco-500">*</span>
                  </label>
                  <input
                    id="inquiry-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder="+91 98765 43210"
                    className={`w-full rounded-xl bg-choco-50/60 px-3.5 py-2.5 text-base text-choco-900 ring-1 outline-none placeholder:text-choco-400 focus:bg-white focus:ring-2 focus:ring-choco-600 sm:text-sm ${
                      errors.phone ? "ring-red-400" : "ring-choco-200"
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-700">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="inquiry-date"
                  className="mb-1 block text-xs font-medium text-choco-700"
                >
                  Delivery Date <span className="text-choco-500">*</span>
                </label>
                <input
                  id="inquiry-date"
                  type="date"
                  required
                  min={minDate}
                  value={form.deliveryDate}
                  onChange={(e) => {
                    const value = e.target.value;
                    updateField("deliveryDate", value);
                    if (value && value < getTodayIsoDate()) {
                      setErrors((prev) => ({
                        ...prev,
                        deliveryDate: "Please choose today or a future date.",
                      }));
                    }
                  }}
                  className={`w-full rounded-xl bg-choco-50/60 px-3.5 py-2.5 text-base text-choco-900 ring-1 outline-none focus:bg-white focus:ring-2 focus:ring-choco-600 sm:text-sm ${
                    errors.deliveryDate ? "ring-red-400" : "ring-choco-200"
                  }`}
                />
                {errors.deliveryDate && (
                  <p className="mt-1 text-xs text-red-700">
                    {errors.deliveryDate}
                  </p>
                )}
              </div>

              <div>
                <p className="mb-1.5 text-xs font-medium text-choco-700">
                  Fulfilment mode <span className="text-choco-500">*</span>
                </p>
                <div
                  role="radiogroup"
                  aria-label="Fulfilment mode"
                  className="grid grid-cols-2 gap-2 rounded-2xl bg-choco-100/80 p-1"
                >
                  {(["pickup", "delivery"] as const).map((option) => {
                    const selected = form.mode === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setMode(option)}
                        className={`rounded-xl py-2.5 text-sm font-semibold transition ${
                          selected
                            ? "bg-choco-800 text-white shadow-sm"
                            : "text-choco-700 hover:bg-white/70"
                        }`}
                      >
                        {option === "pickup" ? "Pickup" : "Delivery"}
                      </button>
                    );
                  })}
                </div>
              </div>

              {form.mode === "delivery" && (
                <div className="space-y-3.5">
                  <div className="rounded-xl bg-choco-50/80 px-3.5 py-3 ring-1 ring-choco-200/80">
                    <label
                      htmlFor="inquiry-someone-else"
                      className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-choco-900"
                    >
                      <input
                        id="inquiry-someone-else"
                        type="checkbox"
                        checked={form.orderingForSomeoneElse}
                        onChange={(e) =>
                          updateField(
                            "orderingForSomeoneElse",
                            e.target.checked
                          )
                        }
                        className="h-4 w-4 shrink-0 rounded border-choco-300 accent-choco-800"
                      />
                      <span>Ordering for someone else</span>
                    </label>
                    {form.orderingForSomeoneElse && (
                      <p className="mt-2 pl-6.5 text-xs leading-relaxed font-medium text-choco-700">
                        {ORDERING_FOR_SOMEONE_ELSE_TEXT}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-address"
                      className="mb-1 block text-xs font-medium text-choco-700"
                    >
                      Delivery Address{" "}
                      <span className="text-choco-500">*</span>
                    </label>
                    <textarea
                      id="inquiry-address"
                      required
                      rows={2}
                      value={form.address}
                      onChange={(e) => updateField("address", e.target.value)}
                      placeholder="House/flat number, street, landmark, area"
                      className={`w-full resize-none rounded-xl bg-choco-50/60 px-3.5 py-2.5 text-base text-choco-900 ring-1 outline-none placeholder:text-choco-400 focus:bg-white focus:ring-2 focus:ring-choco-600 sm:text-sm ${
                        errors.address ? "ring-red-400" : "ring-choco-200"
                      }`}
                    />
                    {errors.address && (
                      <p className="mt-1 text-xs text-red-700">
                        {errors.address}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleUseCurrentLocation}
                      disabled={locating}
                      className="inline-flex items-center gap-1.5 rounded-full bg-choco-100 px-3 py-1.5 text-xs font-semibold text-choco-800 ring-1 ring-choco-200 transition hover:bg-choco-200/80 disabled:opacity-60"
                    >
                      <PinIcon />
                      {locating
                        ? "Fetching location…"
                        : "Use current location"}
                    </button>
                  </div>

                  {form.coordinates && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-choco-100/70 px-3 py-2 text-[11px] text-choco-800 ring-1 ring-choco-200/80">
                      <div className="min-w-0">
                        <span className="font-semibold">Pin attached: </span>
                        <span className="font-mono">
                          {formatCoordinates(form.coordinates)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href={buildGoogleMapsPinUrl(form.coordinates)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold underline underline-offset-2 hover:text-choco-950"
                        >
                          Open pin
                        </a>
                        <button
                          type="button"
                          onClick={() => updateField("coordinates", null)}
                          className="text-choco-500 hover:text-choco-900"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  )}

                  {locationError && (
                    <p
                      role="alert"
                      className="text-xs leading-relaxed text-red-700"
                    >
                      {locationError}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="inquiry-baker-note"
                  className="mb-1 block text-xs font-medium text-choco-700"
                >
                  Note for baker{" "}
                  <span className="font-normal text-choco-400">(optional)</span>
                </label>
                <textarea
                  id="inquiry-baker-note"
                  rows={2}
                  value={form.bakerNote}
                  onChange={(e) => updateField("bakerNote", e.target.value)}
                  placeholder="Theme, colours, message on cake, allergies, or healthier request"
                  className="w-full resize-none rounded-xl bg-choco-50/60 px-3.5 py-2.5 text-base text-choco-900 ring-1 ring-choco-200 outline-none placeholder:text-choco-400 focus:bg-white focus:ring-2 focus:ring-choco-600 sm:text-sm"
                />
              </div>

              <div className="rounded-xl bg-choco-100/75 px-3.5 py-3 text-xs leading-relaxed text-choco-800 ring-1 ring-choco-200/80">
                <p className="font-medium">{PHOTO_REMINDER_TEXT}</p>
              </div>
            </section>

            <section className="rounded-2xl bg-choco-100/60 px-4 py-4 text-xs text-choco-700 ring-1 ring-choco-200/70">
              <div className="flex items-center justify-between gap-2 font-medium text-choco-900">
                <span>Selected items</span>
                <span>
                  {totalCount} {totalCount === 1 ? "item" : "items"}
                </span>
              </div>
              {numericFillingSubtotal !== null && (
                <div className="mt-1.5 flex items-center justify-between gap-2 text-choco-700">
                  <span>Configured filling add-ons</span>
                  <span className="font-semibold">
                    +₹{numericFillingSubtotal}
                  </span>
                </div>
              )}
              <p className="mt-2 border-t border-choco-200/70 pt-2 leading-relaxed text-choco-600">
                {INDICATIVE_ESTIMATE_TEXT}
              </p>
            </section>

            <div className="hidden space-y-2 sm:block">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-choco-800 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-choco-700 active:scale-[0.99]"
              >
                Send Inquiry on WhatsApp
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="w-full rounded-full py-2 text-xs font-medium text-choco-600 transition hover:bg-choco-100 hover:text-choco-900"
              >
                {copied ? "Copied message text" : "Copy inquiry message"}
              </button>
            </div>
          </form>
        )}
      </main>

      {items.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-choco-200 bg-white/98 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:hidden">
          <button
            type="submit"
            form="inquiry-bag-form"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-choco-800 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-choco-700 active:scale-[0.99]"
          >
            Send Inquiry on WhatsApp
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="mt-1.5 w-full rounded-full py-1 text-xs font-medium text-choco-600 transition hover:bg-choco-50 hover:text-choco-900"
          >
            {copied ? "Copied message text" : "Copy inquiry message"}
          </button>
        </div>
      )}
    </div>
  );
}

function BackIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 10H4M9 5l-5 5 5 5" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3.5 5.5h13M8 5.5V4h4v1.5M5.5 5.5l.7 10.5h7.6l.7-10.5" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="h-3.5 w-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 17.5s5.5-4.7 5.5-9a5.5 5.5 0 1 0-11 0c0 4.3 5.5 9 5.5 9Z" />
      <circle cx="10" cy="8.5" r="2" />
    </svg>
  );
}
