import type {
  BagItem,
  GeoCoordinates,
  InquiryFormState,
  SelectedDish,
  SelectedFilling,
} from "../types/menu";
import { whatsappUrl } from "../config/site";
import { getPieceCountPrompt } from "./menuIndex";

export const ORDERING_FOR_SOMEONE_ELSE_TEXT =
  "Please share their location and phone number on WhatsApp with inquiry.";

export const PHOTO_REMINDER_TEXT =
  "Please share your reference photo for customisation right after WhatsApp opens.";

export const INDICATIVE_ESTIMATE_TEXT =
  "Indicative estimate / final quote confirmed on WhatsApp.";

const WA_ORDERING_FOR_SOMEONE_ELSE_LINE =
  "I will share their location and phone number on WhatsApp shortly in following messages.";

const WA_PHOTO_LINE =
  "I'll share the reference photo for customisation if I have any customisation requests.";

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

export function formatQuantityLabel(
  categoryId: string,
  quantity: number
): string {
  const prompt = getPieceCountPrompt(categoryId);
  if (prompt) {
    return `× ${quantity} ${quantity === 1 ? prompt.singular : prompt.plural}`;
  }
  return `× ${quantity}`;
}

export function buildSingleDishMessage(
  dish: SelectedDish,
  filling: SelectedFilling | null,
  weight: string,
  note: string,
  quantity = 1
): string {
  const lines: string[] = [
    `*The Choco Hub Co. — Menu Inquiry*`,
    ``,
    `• *${dish.item.name}* (${dish.category.title}) ${formatQuantityLabel(dish.category.id, quantity)}`,
  ];

  const trimmedWeight = weight.trim();
  if (trimmedWeight) {
    lines.push(`  – Weight: ${trimmedWeight}`);
  }

  if (filling) {
    lines.push(`  – Filling: ${formatFillingLine(filling)}`);
  }

  const trimmedNote = note.trim();
  if (trimmedNote) {
    lines.push(`  – Note: ${trimmedNote}`);
  }

  lines.push(``);
  lines.push(`_${WA_PHOTO_LINE}_`);
  lines.push(`_${INDICATIVE_ESTIMATE_TEXT}_`);

  return lines.join("\n");
}

export function buildInquiryMessage(
  items: BagItem[],
  form: InquiryFormState
): string {
  const lines: string[] = [`*The Choco Hub Co. — Bakery Inquiry*`, ``];

  const name = form.name.trim();
  const phone = form.phone.trim();
  const address = form.address.trim();
  const bakerNote = form.bakerNote.trim();

  lines.push(`*Order Details*`);
  if (name) lines.push(`• Name: ${name}`);
  if (phone) lines.push(`• Contact: ${phone}`);
  if (form.deliveryDate) {
    lines.push(`• Date: ${formatDisplayDate(form.deliveryDate)}`);
  }
  if (form.mode === "delivery") {
    lines.push(`• Mode: Delivery`);
    if (form.orderingForSomeoneElse) {
      lines.push(`• Ordering for someone else: Yes`);
      lines.push(`  – ${WA_ORDERING_FOR_SOMEONE_ELSE_LINE}`);
    }
    if (address) lines.push(`• Address: ${address}`);
    if (form.coordinates) {
      lines.push(
        `• Location Pin: ${formatCoordinates(form.coordinates)} — ${buildGoogleMapsPinUrl(form.coordinates)}`
      );
    }
  } else {
    lines.push(`• Mode: Pickup`);
  }

  lines.push(``);
  lines.push(`*Items*`);

  items.forEach((item, index) => {
    lines.push(
      `${index + 1}. *${item.itemName}* (${item.categoryTitle}) ${formatQuantityLabel(item.categoryId, item.quantity)}`
    );
    const itemWeight = item.weight.trim();
    if (itemWeight) {
      lines.push(`   – Weight: ${itemWeight}`);
    }
    if (item.filling) {
      lines.push(`   – Filling: ${formatFillingLine(item.filling)}`);
    }
    const itemNote = item.note.trim();
    if (itemNote) {
      lines.push(`   – Note: ${itemNote}`);
    }
    if (index < items.length - 1) {
      lines.push(``);
    }
  });

  if (bakerNote) {
    lines.push(``);
    lines.push(`*Note for Baker*`);
    lines.push(bakerNote);
  }

  lines.push(``);
  lines.push(`—`);
  lines.push(WA_PHOTO_LINE);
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
