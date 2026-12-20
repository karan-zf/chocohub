import type {
  LaunchConfig,
  MenuCategory,
  MenuItem,
  OccasionComboConfig,
  PieceCountPromptConfig,
} from "../types/menu";

/**
 * Manual storefront configuration & menu overlay.
 *
 * Existing entries in `src/data/menu.json` and existing images in
 * `public/images/menu/` are NEVER altered, renamed, or deleted.
 * New categories and items live cleanly in this overlay module.
 */

export const launchConfig: LaunchConfig = {
  enabled: true,
  launchKey: "pocket-cakes-v1",
  storagePrefix: "chocohub_launch_seen_",
  cooldownDays: 7,
  eyebrow: "Just launched",
  title: "Pocket Cakes",
  description:
    "Single-serving hand-held sponge treats in individual wrappers — no knife, no plates, no waiting, no sharing drama.",
  occasions: "Weddings · Birthdays · Office parties · Chai breaks",
  categoryId: "pocket-cakes",
  itemIds: [
    "pocket-biscoff",
    "pocket-strawberry",
    "pocket-chocolate",
    "pocket-blueberry",
  ],
};

/**
 * New Pocket Cakes category inserted right after "cakes" in navigation & sections.
 */
export const pocketCakesCategoryOverlay: MenuCategory = {
  id: "pocket-cakes",
  title: "Pocket Cakes",
  description:
    "Single-serving hand-held sponge treats in individual wrappers — no knife, no plates, no waiting, no sharing drama.",
  highlightNote:
    "Individually wrapped for effortless serving at weddings, birthdays, office parties, and chai breaks.",
  emoji: "🧁",
  groups: [
    {
      title: "Four Signature Flavours",
      items: [
        {
          id: "pocket-biscoff",
          name: "Biscoff Pocket Cake",
          description:
            "A single-serving hand-held sponge treat layered with silky caramelised Biscoff cream and biscuit crumble, neatly sealed in an individual wrapper for effortless chai-break or party snacking.",
          searchQuery: "pocket cake biscoff caramel biscuit wrapper",
          isNew: true,
        },
        {
          id: "pocket-strawberry",
          name: "Strawberry Pocket Cake",
          description:
            "Soft vanilla sponge layered with blush strawberry cream and glossy berry compote in an individual hand-held wrapper. Bright, fruity, and ready to enjoy straight out of the pack.",
          searchQuery: "pocket cake strawberry berry wrapper",
          isNew: true,
        },
        {
          id: "pocket-chocolate",
          name: "Chocolate Pocket Cake",
          description:
            "Rich dark cocoa sponge layered with silky chocolate cream and ganache, packed into a convenient individual wrapper — pure chocolate indulgence with no knife or plate needed.",
          searchQuery: "pocket cake chocolate cocoa ganache wrapper",
          isNew: true,
        },
        {
          id: "pocket-blueberry",
          name: "Blueberry Pocket Cake",
          description:
            "Tender vanilla sponge layered with smooth cream and glossy blueberry compote, individually wrapped for mess-free enjoyment at celebrations, offices, and tea time.",
          searchQuery: "pocket cake blueberry berry wrapper",
          isNew: true,
        },
      ],
    },
  ],
};

/**
 * New cheesecake creations appended cleanly to the existing "cheesecakes"
 * category without modifying `src/data/menu.json` or overwriting existing WebP files.
 */
export const cheesecakeAdditionsGroupTitle = "New Creations";

export const cheesecakeAdditionsOverlay: readonly MenuItem[] = [
  {
    id: "cheese-blueberry-cheesecake",
    name: "Blueberry Cheesecake",
    description:
      "Creamy eggless baked cheesecake on a golden biscuit crust, crowned with glossy deep-violet blueberry compote and plump berry notes in every spoonful.",
    searchQuery: "blueberry cheesecake compote baked",
    isNew: true,
  },
  {
    id: "cheese-motichoor-cheesecake",
    name: "Motichoor Cheesecake",
    description:
      "A fusion eggless baked cheesecake topped with golden-orange motichoor laddu crumbles, fragrant cardamom, chopped pistachios, and delicate saffron-syrup notes.",
    searchQuery: "motichoor cheesecake laddu cardamom pistachio saffron fusion",
    isNew: true,
  },
  {
    id: "cheese-strawberry-blueberry-cheesecake",
    name: "Strawberry Blueberry Cheesecake",
    description:
      "Silky eggless baked cheesecake on a buttery biscuit base, finished with a vibrant split berry compote topping pairing ruby strawberry and rich blueberry.",
    searchQuery: "strawberry blueberry cheesecake split berry compote",
    isNew: true,
  },
];

/**
 * Categories hidden from main navigation pills and menu sections while keeping
 * their data usable for eligible item add-ons and filling search.
 */
export const hiddenCategoryIds: readonly string[] = ["fillings"];

/**
 * Categories kept visible & searchable inside the main menu sections,
 * omitted from the desktop sticky CategoryNav tab bar. Empty so both
 * Pocket Cakes and Cheesecakes appear cleanly in desktop top nav.
 */
export const navHiddenCategoryIds: readonly string[] = [];

/**
 * Duplicate legacy IDs excluded from the merged Cheesecakes flat grid so the
 * newly added Blueberry Cheesecake and Motichoor Cheesecake replace them cleanly
 * without modifying `src/data/menu.json` or existing image files.
 */
export const excludedCheesecakeItemIds: readonly string[] = [
  "cheese-blueberry",
  "cheese-motichoor",
];

/**
 * REAL-WORLD BAKERY RULES:
 *
 * 1. Custom Fillings (`+₹` optional single-select):
 *    Only for layered cakes & brownies where custom fillings are genuinely offered.
 *    Explicitly excluded: Cookies (incl. Oats & Raisin), Cupcakes & Muffins,
 *    Tins/cans, Cheesecakes, Puddings, Pocket Cakes, Dry Cakes, Chocolates.
 */
export const fillingEligibleCategoryIds: readonly string[] = [
  "cakes",
  "brownies-blondies",
];

/**
 * 2. Optional Per-Item Free-Text Weight (inside DishDrawer & eligible bag rows):
 *    Only where weight genuinely applies in real life (celebration cakes & tea-time loaves).
 *    Omitted for single-serve, unit, canned, or boxed items: Pocket Cakes, Cheesecakes,
 *    Tins/cans, Cupcakes & Muffins, Cookies & Biscuits, Brownies & Blondies, Puddings, Chocolates.
 */
export const weightEligibleCategoryIds: readonly string[] = [
  "cakes",
  "dry-cakes",
];

/**
 * 3. Mandatory Item Note:
 *    Custom / "any cake flavour" cupcake requires the buyer to type their requested
 *    cake flavour before adding to the Inquiry Bag.
 */
export const mandatoryNoteItemIds: readonly string[] = ["cupcake-any-flavour"];

/**
 * 4. Piece Quantity Prompt:
 *    Categories that open DishDrawer asking the buyer how many pieces they want
 *    with a free numeric input before adding to the bag (no fixed pack prices).
 */
export const pieceCountPromptByCategoryId: Readonly<
  Record<string, PieceCountPromptConfig>
> = {
  "cookies-biscuits": {
    label: "How many cookies?",
    singular: "cookie",
    plural: "cookies",
    placeholder: "Enter cookie count (e.g. 6, 12, 24)",
    errorMessage: "Please enter how many cookies you'd like (minimum 1).",
  },
  chocolates: {
    label: "How many chocolates?",
    singular: "chocolate",
    plural: "chocolates",
    placeholder: "Enter chocolate count (e.g. 6, 12, 24)",
    errorMessage: "Please enter how many chocolates you'd like (minimum 1).",
  },
  "pocket-cakes": {
    label: "How many pocket cakes?",
    singular: "pocket cake",
    plural: "pocket cakes",
    placeholder: "Enter pocket cake count (e.g. 4, 8, 12)",
    errorMessage: "Please enter how many pocket cakes you'd like (minimum 1).",
  },
};

/**
 * Optional numeric "+₹" extra amounts keyed by filling item ID from `menu.json`.
 * Keep `null` when pricing varies by weight/order — renders `+₹ extra` without
 * inventing fixed prices. Replace any `null` with a number (e.g. `150`) to show `+₹150`.
 */
export const fillingExtraAmountById: Readonly<Record<string, number | null>> = {
  "fill-elaichi": null,
  "fill-ganache": null,
  "fill-rice-krispies": null,
  "fill-fruit": null,
  "fill-berries": null,
  "fill-dry-fruits": null,
  "fill-flavoured-cream": null,
  "fill-chocolate-mousse": null,
  "fill-cake-layers": null,
  "fill-brownie": null,
  "fill-fruit-compote": null,
  "fill-nutella": null,
  "fill-biscoff": null,
};

/**
 * Verified existing + overlay item IDs shown in "Most Ordered" near the top.
 */
export const mostOrderedItemIds: readonly string[] = [
  "pocket-biscoff",
  "cake-truffle",
  "cake-biscoff",
  "brownie-fudge",
  "cheese-motichoor-cheesecake",
  "tin-dream-cake",
];

/**
 * Verified Occasion Pairings built strictly from existing `menu.json` item IDs.
 * Adding a pairing places each real constituent item into the Inquiry Bag.
 */
export const occasionCombos: readonly OccasionComboConfig[] = [
  {
    id: "combo-celebration",
    label: "Celebration Pairing",
    occasion: "Birthdays & parties",
    itemIds: ["cake-truffle", "cupcake-chocolate"],
  },
  {
    id: "combo-gifting",
    label: "Gifting Pairing",
    occasion: "Festivals & gifting",
    itemIds: ["tin-brownie", "tin-cookie"],
  },
  {
    id: "combo-teatime",
    label: "Tea-Time Pairing",
    occasion: "Evening tea & sharing",
    itemIds: ["dry-dates-walnut", "cookie-butter"],
  },
];
