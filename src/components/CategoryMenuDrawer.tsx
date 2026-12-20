import { Drawer } from "vaul";
import type { MenuCategory } from "../types/menu";

type CategoryMenuDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: MenuCategory[];
  hasFeatured: boolean;
  activeId: string;
  onSelectCategory: (id: string) => void;
};

export function CategoryMenuDrawer({
  open,
  onOpenChange,
  categories,
  hasFeatured,
  activeId,
  onSelectCategory,
}: CategoryMenuDrawerProps) {
  const handleSelect = (id: string) => {
    onOpenChange(false);
    // Wait for vaul drawer exit & body scroll-lock release before scrolling.
    window.setTimeout(() => onSelectCategory(id), 360);
  };

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-choco-950/50 backdrop-blur-[1px]" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[82vh] flex-col rounded-t-3xl bg-choco-50 shadow-2xl outline-none">
          <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-choco-300" />

          <div className="flex shrink-0 items-center justify-between border-b border-choco-200 px-5 py-3.5">
            <div>
              <Drawer.Title className="font-display text-2xl font-semibold text-choco-900">
                Browse Menu
              </Drawer.Title>
              <p className="text-xs text-choco-600">
                Jump straight to any category
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close menu categories"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-choco-800 ring-1 ring-choco-200 transition hover:bg-choco-100"
            >
              <CloseIcon />
            </button>
          </div>

          <nav
            aria-label="Mobile menu categories"
            className="flex-1 overflow-y-auto px-4 py-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
          >
            <ul className="space-y-1.5">
              {hasFeatured && (
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelect("featured")}
                    className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                      activeId === "featured"
                        ? "bg-choco-800 text-white shadow-sm"
                        : "bg-white text-choco-900 ring-1 ring-choco-200/80 hover:bg-choco-100/70"
                    }`}
                  >
                    <span>★ Featured & Most Ordered</span>
                    <span
                      className={`text-xs ${
                        activeId === "featured"
                          ? "text-choco-100"
                          : "text-choco-500"
                      }`}
                    >
                      Top picks
                    </span>
                  </button>
                </li>
              )}

              {categories.map((cat) => {
                const isActive = cat.id === activeId;
                const count = cat.groups.reduce(
                  (sum, group) => sum + group.items.length,
                  0
                );
                return (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(cat.id)}
                      className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                        isActive
                          ? "bg-choco-800 text-white shadow-sm"
                          : "bg-white text-choco-900 ring-1 ring-choco-200/80 hover:bg-choco-100/70"
                      }`}
                    >
                      <span>
                        {cat.emoji ? `${cat.emoji} ` : ""}
                        {cat.title}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          isActive
                            ? "bg-choco-700 text-choco-50"
                            : "bg-choco-100 text-choco-700"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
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
