import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  ResolvedOccasionCombo,
  SelectedDish,
  SelectedFilling,
} from "./types/menu";
import {
  categories,
  dishMatches,
  findMatchingFillings,
  getFillingExtraAmount,
  navCategories,
  resolveLaunchShowcase,
  resolveMostOrderedDishes,
  resolveOccasionCombos,
} from "./lib/menuIndex";
import { formatFillingBadge } from "./lib/whatsapp";
import { useInquiryBag } from "./hooks/useInquiryBag";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { CategoryNav } from "./components/CategoryNav";
import { CategoryMenuDrawer } from "./components/CategoryMenuDrawer";
import { FeaturedSection } from "./components/FeaturedSection";
import { MenuSection } from "./components/MenuSection";
import { DishDrawer } from "./components/DishDrawer";
import { InquiryBagBar } from "./components/InquiryBagBar";
import { InquiryBagPage } from "./components/InquiryBagPage";
import { LaunchPopup } from "./components/LaunchPopup";
import { ActionBar } from "./components/ActionBar";
import { Footer } from "./components/Footer";

const launchShowcase = resolveLaunchShowcase();
const mostOrderedDishes = resolveMostOrderedDishes();
const occasionCombos = resolveOccasionCombos();
const hasFeatured = mostOrderedDishes.length > 0 || occasionCombos.length > 0;

const isBagHash = () =>
  typeof window !== "undefined" && window.location.hash === "#/bag";

export default function App() {
  const [activeId, setActiveId] = useState(
    hasFeatured ? "featured" : (categories[0]?.id ?? "")
  );
  const [view, setView] = useState<"menu" | "bag">(() =>
    isBagHash() ? "bag" : "menu"
  );
  const [selectedDish, setSelectedDish] = useState<SelectedDish | null>(null);
  const [dishDrawerOpen, setDishDrawerOpen] = useState(false);
  const [menuDrawerOpen, setMenuDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [headerHeight, setHeaderHeight] = useState(64);
  const [toast, setToast] = useState<string | null>(null);

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const observerRef = useRef<IntersectionObserver | null>(null);
  const pendingScroll = useRef<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const headerElRef = useRef<HTMLElement | null>(null);

  const bag = useInquiryBag();

  const showToast = useCallback((message: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setView(isBagHash() ? "bag" : "menu");
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const openBagPage = useCallback(() => {
    if (window.location.hash !== "#/bag") {
      window.location.hash = "#/bag";
    }
    setView("bag");
  }, []);

  const backToMenu = useCallback(() => {
    if (window.location.hash === "#/bag") {
      window.history.pushState(null, "", window.location.pathname + window.location.search);
    }
    setView("menu");
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const setHeaderRef = useCallback((el: HTMLElement | null) => {
    headerElRef.current = el;
    if (el) {
      setHeaderHeight(Math.round(el.getBoundingClientRect().height));
    }
  }, []);

  useEffect(() => {
    const el = headerElRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      setHeaderHeight(Math.round(el.getBoundingClientRect().height));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const visibleCategories = useMemo(() => {
    if (!normalizedQuery) return categories;
    return categories
      .map((category) => ({
        ...category,
        groups: category.groups
          .map((group) => ({
            ...group,
            items: group.items.filter((item) =>
              dishMatches(item, category, group.title, normalizedQuery)
            ),
          }))
          .filter((group) => group.items.length > 0),
      }))
      .filter((category) => category.groups.length > 0);
  }, [normalizedQuery]);

  const matchingFillings = useMemo(
    () => findMatchingFillings(normalizedQuery),
    [normalizedQuery]
  );

  const setSectionRef = useCallback(
    (id: string) => (el: HTMLElement | null) => {
      sectionRefs.current[id] = el;
    },
    []
  );

  const performScrollToSection = useCallback((id: string) => {
    const el = sectionRefs.current[id];
    if (!el) return;
    const isDesktop = window.matchMedia("(min-width: 640px)").matches;
    const stickyOffset = headerHeight + (isDesktop ? 62 : 12);
    const targetTop = Math.max(
      0,
      el.getBoundingClientRect().top + window.scrollY - stickyOffset
    );
    window.scrollTo({ top: targetTop, behavior: "smooth" });
  }, [headerHeight]);

  useEffect(() => {
    observerRef.current?.disconnect();
    observerRef.current = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0];
        if (top?.target.id) {
          const id = top.target.id.replace("category-", "");
          setActiveId(id);
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.25, 0.5] }
    );

    if (!normalizedQuery && hasFeatured) {
      const featuredEl = sectionRefs.current["featured"];
      if (featuredEl) observerRef.current.observe(featuredEl);
    }

    for (const cat of visibleCategories) {
      const el = sectionRefs.current[cat.id];
      if (el) observerRef.current.observe(el);
    }

    if (!normalizedQuery && pendingScroll.current) {
      const id = pendingScroll.current;
      pendingScroll.current = null;
      window.requestAnimationFrame(() => performScrollToSection(id));
    }

    return () => observerRef.current?.disconnect();
  }, [normalizedQuery, visibleCategories, performScrollToSection, view]);

  const scrollToCategory = useCallback(
    (id: string) => {
      setActiveId(id);
      if (searchOpen) setSearchOpen(false);
      if (normalizedQuery) {
        pendingScroll.current = id;
        setQuery("");
        return;
      }
      performScrollToSection(id);
    },
    [normalizedQuery, searchOpen, performScrollToSection]
  );

  const toggleSearch = () => {
    setSearchOpen((open) => {
      if (open) setQuery("");
      return !open;
    });
  };

  const onSelectDish = useCallback((dish: SelectedDish) => {
    setSelectedDish(dish);
    setDishDrawerOpen(true);
  }, []);

  const handleAddToBag = useCallback(
    (
      dish: SelectedDish,
      options: {
        filling: SelectedFilling | null;
        weight: string;
        quantity: number;
        note: string;
      }
    ) => {
      bag.addItem(dish, options);
      showToast(`Added ${dish.item.name} to Inquiry Bag`);
    },
    [bag, showToast]
  );

  const handleQuickAdd = useCallback(
    (dish: SelectedDish) => {
      bag.addItem(dish, { filling: null, weight: "", quantity: 1, note: "" });
      showToast(`Added ${dish.item.name} to Inquiry Bag`);
    },
    [bag, showToast]
  );

  const handleQuickDecrement = useCallback(
    (itemId: string) => {
      bag.decrementSimpleItem(itemId);
    },
    [bag]
  );

  const handleAddCombo = useCallback(
    (combo: ResolvedOccasionCombo) => {
      bag.addMultipleItems(combo.items);
      showToast(`Added ${combo.label} items to Inquiry Bag`);
    },
    [bag, showToast]
  );

  if (view === "bag") {
    return (
      <InquiryBagPage
        items={bag.items}
        totalCount={bag.totalCount}
        numericFillingSubtotal={bag.numericFillingSubtotal}
        onBackToMenu={backToMenu}
        onUpdateQuantity={bag.updateQuantity}
        onUpdateWeight={bag.updateWeight}
        onUpdateNote={bag.updateNote}
        onRemoveItem={bag.removeItem}
        onClearBag={bag.clearBag}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        headerRef={setHeaderRef}
        bagCount={bag.totalCount}
        onOpenBag={openBagPage}
        searchOpen={searchOpen}
        onToggleSearch={toggleSearch}
        query={query}
        onQueryChange={setQuery}
      />

      <Hero />

      <CategoryNav
        categories={navCategories}
        hasFeatured={hasFeatured}
        activeId={activeId}
        stickyTop={headerHeight}
        onSelect={scrollToCategory}
        searchOpen={searchOpen}
        onToggleSearch={toggleSearch}
        query={query}
        onQueryChange={setQuery}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
        {!normalizedQuery && hasFeatured && (
          <FeaturedSection
            mostOrdered={mostOrderedDishes}
            combos={occasionCombos}
            sectionRef={setSectionRef("featured")}
            quantityByItemId={bag.quantityByItemId}
            onSelectDish={onSelectDish}
            onQuickAdd={handleQuickAdd}
            onAddCombo={handleAddCombo}
          />
        )}

        {normalizedQuery && matchingFillings.length > 0 && (
          <div className="mt-5 rounded-2xl bg-choco-100/80 px-4 py-3.5 ring-1 ring-choco-200/90">
            <p className="text-xs font-semibold text-choco-900">
              Matching custom fillings — available as optional add-ons inside
              any Cake or Brownie popup:
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {matchingFillings.map((filling) => (
                <button
                  key={filling.id}
                  type="button"
                  onClick={() => {
                    scrollToCategory("cakes");
                    showToast(
                      `Tap any Cake or Brownie to add ${filling.name} filling`
                    );
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-choco-800 ring-1 ring-choco-200 transition hover:bg-choco-800 hover:text-white"
                >
                  <span>{filling.name}</span>
                  <span className="text-[10px] font-semibold opacity-75">
                    {formatFillingBadge(getFillingExtraAmount(filling.id))}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {visibleCategories.length === 0 && matchingFillings.length === 0 && (
          <div className="py-14 text-center">
            <p className="text-sm text-choco-700">
              No dishes or fillings match “{query.trim()}”.
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-4 rounded-full bg-white px-5 py-2 text-xs font-semibold text-choco-800 ring-1 ring-choco-300 transition hover:bg-choco-100"
            >
              Show full menu
            </button>
          </div>
        )}

        {visibleCategories.map((category) => (
          <MenuSection
            key={category.id}
            category={category}
            sectionRef={setSectionRef(category.id)}
            quantityByItemId={bag.quantityByItemId}
            onSelectDish={onSelectDish}
            onQuickAdd={handleQuickAdd}
            onQuickDecrement={handleQuickDecrement}
          />
        ))}
      </main>

      <Footer hasBagBar={bag.totalCount > 0} />

      {bag.totalCount > 0 ? (
        <InquiryBagBar
          totalCount={bag.totalCount}
          numericFillingSubtotal={bag.numericFillingSubtotal}
          onOpen={openBagPage}
          onOpenMenu={() => setMenuDrawerOpen(true)}
        />
      ) : (
        <ActionBar
          variant="fixed"
          onOpenMenu={() => setMenuDrawerOpen(true)}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`animate-choco-pop pointer-events-none fixed left-1/2 z-50 -translate-x-1/2 rounded-full bg-choco-950/92 px-4 py-2 text-xs font-medium whitespace-nowrap text-choco-50 shadow-lg ${
            bag.totalCount > 0
              ? "bottom-[86px] sm:bottom-[94px]"
              : "bottom-20 sm:bottom-6"
          }`}
        >
          {toast}
        </div>
      )}

      <DishDrawer
        open={dishDrawerOpen}
        onOpenChange={setDishDrawerOpen}
        dish={selectedDish}
        onAddToBag={handleAddToBag}
      />

      <CategoryMenuDrawer
        open={menuDrawerOpen}
        onOpenChange={setMenuDrawerOpen}
        categories={categories}
        hasFeatured={hasFeatured}
        activeId={activeId}
        onSelectCategory={scrollToCategory}
      />

      <LaunchPopup
        items={launchShowcase.items}
        onExploreCategory={scrollToCategory}
      />
    </div>
  );
}
