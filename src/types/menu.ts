export interface MenuItem {
  id: string;
  name: string;
  description: string;
  searchQuery?: string;
  isNew?: boolean;
}

export interface MenuGroup {
  title: string;
  items: MenuItem[];
}

export interface MenuCategory {
  id: string;
  title: string;
  description: string;
  emoji?: string;
  highlightNote?: string;
  groups: MenuGroup[];
}

export interface MenuData {
  categories: MenuCategory[];
}

export interface SelectedDish {
  item: MenuItem;
  category: MenuCategory;
  groupTitle?: string;
}

export interface SelectedFilling {
  id: string;
  name: string;
  /** Numeric extra amount in INR, or null when quoted on WhatsApp. */
  extraAmount: number | null;
}

export interface BagItem {
  /** Stable composite key distinguishing item + selected filling + weight. */
  key: string;
  itemId: string;
  itemName: string;
  categoryId: string;
  categoryTitle: string;
  quantity: number;
  filling: SelectedFilling | null;
  /** Optional free-text weight for weight-applicable items (e.g. Cakes, Dry Cakes). */
  weight: string;
  note: string;
}

export type FulfilmentMode = "pickup" | "delivery";

export interface GeoCoordinates {
  lat: number;
  lng: number;
}

export interface InquiryFormState {
  name: string;
  phone: string;
  deliveryDate: string;
  mode: FulfilmentMode;
  orderingForSomeoneElse: boolean;
  address: string;
  coordinates: GeoCoordinates | null;
  bakerNote: string;
}

export interface PieceCountPromptConfig {
  label: string;
  singular: string;
  plural: string;
  placeholder: string;
  errorMessage: string;
}

export interface LaunchConfig {
  enabled: boolean;
  /** Change this key to show the popup again to repeat visitors immediately. */
  launchKey: string;
  storagePrefix: string;
  /** Days before a dismissed popup may appear again for the same launchKey. */
  cooldownDays: number;
  eyebrow: string;
  title: string;
  description: string;
  occasions: string;
  /** Target category section to jump to when the CTA is clicked. */
  categoryId: string;
  /** Featured item IDs (resolved from menu.json or overlay). */
  itemIds: string[];
}

export interface OccasionComboConfig {
  id: string;
  label: string;
  occasion: string;
  /** Every id must match an existing item id in menu.json or overlay. */
  itemIds: string[];
}

export interface ResolvedOccasionCombo {
  id: string;
  label: string;
  occasion: string;
  items: SelectedDish[];
}
