import { useMemo, useState, type FormEvent } from "react";
import { Drawer } from "vaul";
import type { BagItem, FulfilmentMode, InquiryFormState } from "../types/menu";
import { dishImageSrc, onDishImageError } from "../lib/imagePath";
import { isWeightEligibleCategory } from "../lib/menuIndex";
import {
  buildGoogleMapsPickerUrl,
  buildGoogleMapsPinUrl,
  buildInquiryMessage,
  buildInquiryWhatsAppUrl,
  formatCoordinates,
  formatFillingBadge,
  getTodayIsoDate,
  INDICATIVE_ESTIMATE_TEXT,
  PHOTO_REMINDER_TEXT,
} from "../lib/whatsapp";

type InquiryBagDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: BagItem[];
  totalCount: number;
  numericFillingSubtotal: number | null;
  onUpdateQuantity: (key: string, delta: number) => void;
  onUpdateWeight: (key: string, weight: string) => void;
  onUpdateNote: (key: string, note: string) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
};

type FormErrors = Partial<
  Record<"name" | "phone" | "deliveryDate" | "address", string>
>;

const INITIAL_FORM: InquiryFormState = {
  name: "",
  phone: "",
  deliveryDate: "",
  mode: "pickup",
  address: "",
  coordinates: null,
  bakerNote: "",
};

export function InquiryBagDrawer({
  open,
  onOpenChange,
  items,
  totalCount,
  numericFillingSubtotal,
  onUpdateQuantity,
  onUpdateWeight,
  onUpdateNote,
  onRemoveItem,
  onClearBag,
}: InquiryBagDrawerProps) {
  const [form, setForm] = useState<InquiryFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [copied, setCopied] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const minDate = useMemo(() => getTodayIsoDate(), []);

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
    setForm((prev) => ({ ...prev, mode }));
    if (mode === "pickup") {
      setErrors((prev) => ({ ...prev, address: undefined }));
      setLocationError(null);
    }
  };

  const handleUseCurrentLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationError(
        "Location access is not supported in this browser. You can type your address or pick on Google Maps."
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
            "Location permission was denied. Please type your address or pick a pin on Google Maps."
          );
        } else if (err.code === err.TIMEOUT) {
          setLocationError(
            "Location request timed out. Please try again or type your address."
          );
        } else {
          setLocationError(
            "Unable to fetch your location right now. Please type your address manually."
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!form.name.trim()) {
      next.name = "Please enter your name.";
    }
    const phoneDigits = form.phone.replace(/\D/g, "");
    if (phoneDigits.length < 7) {
      next.phone = "Please enter a valid contact number.";
    }
    if (!form.deliveryDate) {
      next.deliveryDate = "Please select a delivery or pickup date.";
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
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-choco-950/50 backdrop-blur-[1px]" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[92vh] flex-col rounded-t-3xl bg-choco-50 shadow-2xl outline-none sm:mx-auto sm:max-w-xl">
          <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-choco-300" />

          <div className="flex shrink-0 items-center justify-between border-b border-choco-200 px-5 py-3.5">
            <div>
              <Drawer.Title className="font-display text-2xl font-semibold text-choco-900">
                Inquiry Bag
              </Drawer.Title>
              <p className="text-xs text-choco-600">
                {totalCount === 0
                  ? "No items added yet"
                  : `${totalCount} ${totalCount === 1 ? "item" : "items"} · WhatsApp inquiry`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={onClearBag}
                  className="rounded-full px-3 py-1.5 text-xs font-medium text-choco-600 transition hover:bg-choco-100 hover:text-choco-900"
                >
                  Clear all
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close Inquiry Bag"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-choco-800 ring-1 ring-choco-200 transition hover:bg-choco-100"
              >
                <CloseIcon />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            {items.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-display text-xl text-choco-800">
                  Your Inquiry Bag is empty
                </p>
                <p className="mt-2 text-sm text-choco-600">
                  Add cakes, pocket cakes, brownies, cheesecakes, or sweet tins
                  from the menu to build your WhatsApp inquiry.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className="mt-6 rounded-full bg-choco-800 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-choco-700"
                >
                  Browse menu
                </button>
              </div>
            ) : (
              <form
                id="inquiry-bag-form"
                onSubmit={handleSubmit}
                noValidate
                className="space-y-6 pb-4"
              >
                <ul className="space-y-3">
                  {items.map((item) => {
                    const weightApplicable = isWeightEligibleCategory(
                      item.categoryId
                    );
                    return (
                      <li
                        key={item.key}
                        className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-choco-200/80"
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={dishImageSrc(item.itemId)}
                            alt={item.itemName}
                            onError={onDishImageError}
                            className="h-14 w-14 shrink-0 rounded-xl bg-choco-100 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-sm leading-snug font-semibold text-choco-900">
                                  {item.itemName}
                                </p>
                                <p className="text-[11px] text-choco-500">
                                  {item.categoryTitle}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.key)}
                                aria-label={`Remove ${item.itemName}`}
                                className="shrink-0 rounded-full p-1 text-choco-400 transition hover:bg-choco-100 hover:text-choco-800"
                              >
                                <TrashIcon />
                              </button>
                            </div>

                            {item.filling && (
                              <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-choco-100 px-2.5 py-0.5 text-[11px] font-medium text-choco-800">
                                Filling: {item.filling.name}{" "}
                                <span className="font-semibold text-choco-700">
                                  ({formatFillingBadge(item.filling.extraAmount)})
                                </span>
                              </p>
                            )}

                            <div className="mt-2.5 flex items-center justify-between gap-2">
                              <div className="inline-flex items-center rounded-full bg-choco-50 ring-1 ring-choco-200">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQuantity(item.key, -1)}
                                  aria-label={`Decrease quantity of ${item.itemName}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-choco-800 transition hover:bg-choco-200/70"
                                >
                                  −
                                </button>
                                <span className="min-w-[1.75rem] text-center text-xs font-semibold text-choco-900">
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

                        <div className="mt-2.5 space-y-2">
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
                                className="w-full rounded-xl bg-choco-50/70 px-3 py-2 text-xs text-choco-900 ring-1 ring-choco-200/80 outline-none placeholder:text-choco-400 focus:bg-white focus:ring-2 focus:ring-choco-600"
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
                              className="w-full rounded-xl bg-choco-50/70 px-3 py-2 text-xs text-choco-900 ring-1 ring-choco-200/80 outline-none placeholder:text-choco-400 focus:bg-white focus:ring-2 focus:ring-choco-600"
                            />
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="space-y-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-choco-200/80">
                  <h3 className="font-display text-xl font-semibold text-choco-900">
                    Your Details
                  </h3>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                        className={`w-full rounded-xl bg-choco-50/60 px-3.5 py-2.5 text-sm text-choco-900 ring-1 outline-none placeholder:text-choco-400 focus:bg-white focus:ring-2 focus:ring-choco-600 ${
                          errors.name ? "ring-red-400" : "ring-choco-200"
                        }`}
                      />
                      {errors.name && (
                        <p className="mt-1 text-xs text-red-700">
                          {errors.name}
                        </p>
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
                        className={`w-full rounded-xl bg-choco-50/60 px-3.5 py-2.5 text-sm text-choco-900 ring-1 outline-none placeholder:text-choco-400 focus:bg-white focus:ring-2 focus:ring-choco-600 ${
                          errors.phone ? "ring-red-400" : "ring-choco-200"
                        }`}
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-red-700">
                          {errors.phone}
                        </p>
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
                      onChange={(e) =>
                        updateField("deliveryDate", e.target.value)
                      }
                      className={`w-full rounded-xl bg-choco-50/60 px-3.5 py-2.5 text-sm text-choco-900 ring-1 outline-none focus:bg-white focus:ring-2 focus:ring-choco-600 ${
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
                    <div className="space-y-2.5">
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
                          onChange={(e) =>
                            updateField("address", e.target.value)
                          }
                          placeholder="House/flat number, street, landmark, area"
                          className={`w-full resize-none rounded-xl bg-choco-50/60 px-3.5 py-2.5 text-sm text-choco-900 ring-1 outline-none placeholder:text-choco-400 focus:bg-white focus:ring-2 focus:ring-choco-600 ${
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
                        <a
                          href={buildGoogleMapsPickerUrl(
                            form.address,
                            form.coordinates
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-choco-800 ring-1 ring-choco-300 transition hover:bg-choco-50"
                        >
                          <MapIcon />
                          Pick on Google Maps
                        </a>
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
                      <span className="font-normal text-choco-400">
                        (optional)
                      </span>
                    </label>
                    <textarea
                      id="inquiry-baker-note"
                      rows={2}
                      value={form.bakerNote}
                      onChange={(e) => updateField("bakerNote", e.target.value)}
                      placeholder="Theme, colours, message on cake, allergies, or healthier request"
                      className="w-full resize-none rounded-xl bg-choco-50/60 px-3.5 py-2.5 text-sm text-choco-900 ring-1 ring-choco-200 outline-none placeholder:text-choco-400 focus:bg-white focus:ring-2 focus:ring-choco-600"
                    />
                  </div>

                  <div className="rounded-xl bg-choco-100/75 px-3.5 py-3 text-xs leading-relaxed text-choco-800 ring-1 ring-choco-200/80">
                    <p className="font-medium">{PHOTO_REMINDER_TEXT}</p>
                  </div>
                </div>

                <div className="rounded-2xl bg-choco-100/60 px-4 py-3.5 text-xs text-choco-700 ring-1 ring-choco-200/70">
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
                </div>
              </form>
            )}
          </div>

          {items.length > 0 && (
            <div className="shrink-0 border-t border-choco-200 bg-white px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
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
                className="mt-2 w-full rounded-full py-1.5 text-xs font-medium text-choco-600 transition hover:bg-choco-50 hover:text-choco-900"
              >
                {copied ? "Copied message text" : "Copy inquiry message"}
              </button>
            </div>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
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

function MapIcon() {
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
      <path d="M3 5.2 7.5 3.5l5 1.8L17 3.5v11.3l-4.5 1.7-5-1.8L3 16.5V5.2Z" />
      <path d="M7.5 3.5v11.2M12.5 5.3v11.2" />
    </svg>
  );
}
