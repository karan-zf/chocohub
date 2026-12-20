import type {
  BagItem,
  GeoCoordinates,
  InquiryFormState,
  SelectedDish,
  SelectedFilling,
} from "../types/menu";
import { whatsappUrl } from "../config/site";

export const PHOTO_REMINDER_TEXT =
  "Attach your reference photo right after WhatsApp opens.";

export const INDICATIVE_ESTIMATE_TEXT =
  "Indicative estimate / final quote confirmed on WhatsApp.";

export function formatFillingBadge(extraAmount: number | null): string {
  if (typeof extraAmount === "number" && Number.isFinite(extraAmount)) {
    return `+₹${extraAmount}`;
  }
  return "+₹ extra";
}

export function formatFillingLine(filling: SelectedFilling): string {
  return `${filling.name} (${formatFillingBadge(filling.extraAmount)})`;
}

export function formatCoordinates(coords: GeoCoordinates): string {
  return `${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`;
}

export function buildGoogleMapsPinUrl(coords: GeoCoordinates): string {
  return `https://www.google.com/maps?q=${coords.lat.toFixed(6)},${coords.lng.toFixed(6)}`;
}

export function buildGoogleMapsPickerUrl(
  address: string,
  coords: GeoCoordinates | null
): string {
  if (coords) {
    return `https://www.google.com/maps/search/?api=1&query=${coords.lat.toFixed(6)},${coords.lng.toFixed(6)}`;
  }
  const trimmed = address.trim();
  if (trimmed) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmed)}`;
  }
  return "https://www.google.com/maps";
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function buildSingleDishMessage(
  dish: SelectedDish,
  filling: SelectedFilling | null,
  weight: string,
  note: string,
  quantity = 1
): string {
  const lines: string[] = [
    `Hi The Choco Hub Co.! I'd like to inquire about:`,
    ``,
    `• ${dish.item.name} (${dish.category.title}) × ${quantity}`,
  ];

  const trimmedWeight = weight.trim();
  if (trimmedWeight) {
    lines.push(`  Weight: ${trimmedWeight}`);
  }

  if (filling) {
    lines.push(`  Filling: ${formatFillingLine(filling)}`);
  }

  const trimmedNote = note.trim();
  if (trimmedNote) {
    lines.push(`  Note: ${trimmedNote}`);
  }

  lines.push(``);
  lines.push(PHOTO_REMINDER_TEXT);
  lines.push(INDICATIVE_ESTIMATE_TEXT);

  return lines.join("\n");
}

export function buildInquiryMessage(
  items: BagItem[],
  form: InquiryFormState
): string {
  const lines: string[] = [
    `Hi The Choco Hub Co.! I'd like to place a bakery inquiry:`,
    ``,
  ];

  const name = form.name.trim();
  const phone = form.phone.trim();
  const address = form.address.trim();
  const bakerNote = form.bakerNote.trim();

  if (name) lines.push(`Name: ${name}`);
  if (phone) lines.push(`Contact: ${phone}`);
  if (form.mode === "delivery") {
    lines.push(`Mode: Delivery`);
    if (address) lines.push(`Address: ${address}`);
    if (form.coordinates) {
      lines.push(
        `Location pin: ${formatCoordinates(form.coordinates)} (${buildGoogleMapsPinUrl(form.coordinates)})`
      );
    }
  } else {
    lines.push(`Mode: Pickup`);
  }
  if (form.deliveryDate) {
    lines.push(`Delivery Date: ${formatDisplayDate(form.deliveryDate)}`);
  }

  lines.push(``);
  lines.push(`Items:`);

  items.forEach((item, index) => {
    lines.push(
      `${index + 1}. ${item.itemName} (${item.categoryTitle}) × ${item.quantity}`
    );
    const itemWeight = item.weight.trim();
    if (itemWeight) {
      lines.push(`   Weight: ${itemWeight}`);
    }
    if (item.filling) {
      lines.push(`   Filling: ${formatFillingLine(item.filling)}`);
    }
    const itemNote = item.note.trim();
    if (itemNote) {
      lines.push(`   Note: ${itemNote}`);
    }
  });

  if (bakerNote) {
    lines.push(``);
    lines.push(`Note for baker: ${bakerNote}`);
  }

  lines.push(``);
  lines.push(PHOTO_REMINDER_TEXT);
  lines.push(INDICATIVE_ESTIMATE_TEXT);

  return lines.join("\n");
}

export function buildInquiryWhatsAppUrl(
  items: BagItem[],
  form: InquiryFormState
): string {
  return whatsappUrl(buildInquiryMessage(items, form));
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
