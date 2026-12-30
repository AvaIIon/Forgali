import { useRef, useState } from "react";
import { Search, User, ShoppingCart, Menu, ChevronDown, LogOut } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "@/i18n/router";
import { useLocale } from "@/i18n/LocaleContext";
import type { MessageKey } from "@/i18n/messages";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useCart } from "@/context/CartContext";
import { useCustomer } from "@/context/CustomerContext";
import LoginDialog from "@/components/LoginDialog";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cdnImage, cdnSrcSet } from "@/lib/imageProxy";
import { SaleCountdown } from "@/components/SaleCountdown";
import { SaleBarArt, SaleIcon } from "@/components/SaleTheme";
import { saleCodeActive, saleCopy } from "@/lib/saleCode";

// Category imagery is served from Forgali's own Shopify CDN — the previous
// bedsmart.ca hotlinks (via a free no-SLA proxy) coupled the storefront to the
// sister brand and leaked "max-and-lily" in the network tab.
//
// Every label is a dictionary key (src/i18n/messages.ts) rendered through t():
// `label` is the menu entry, `shopAll`/`shop`/`alt` the panel's "Shop All …"
// link, image caption and image alt for the category.
interface NavItem {
  label: MessageKey;
  href: string;
  highlight?: boolean;
  // The four below exist together on the dropdown categories only.
  image?: string;
  shopAll?: MessageKey;
  shop?: MessageKey;
  alt?: MessageKey;
  subcategories?: Array<{ name: MessageKey; href: string }>;
}

const navItems: NavItem[] = [
  {
    label: "nav.dining",
    href: "/category/dining",
    image: "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/3400388400-155__1.jpg?v=1783608444",
    shopAll: "nav.dining.shopAll",
    shop: "nav.dining.shop",
    alt: "nav.dining.alt",
    subcategories: [
      { name: "nav.diningTables", href: "/category/dining?subcategory=dining-tables" },
      { name: "nav.diningChairs", href: "/category/dining?subcategory=dining-chairs" },
      { name: "nav.diningBenches", href: "/category/dining?subcategory=dining-benches" },
      { name: "nav.barCounterChairs", href: "/category/dining?subcategory=bar-counter-chairs" },
      { name: "nav.diningSets", href: "/category/dining?subcategory=dining-sets" },
    ]
  },
  {
    label: "nav.living",
    href: "/category/living",
    image: "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/2600567600-016__1.jpg?v=1783608423",
    shopAll: "nav.living.shopAll",
    shop: "nav.living.shop",
    alt: "nav.living.alt",
    subcategories: [
      { name: "nav.coffeeTables", href: "/category/living?subcategory=coffee-tables" },
      { name: "nav.consoleTables", href: "/category/living?subcategory=console-tables" },
      { name: "nav.sideTables", href: "/category/living?subcategory=side-tables" },
      { name: "nav.sideboards", href: "/category/living?subcategory=sideboards" },
      { name: "nav.tvStands", href: "/category/living?subcategory=tv-stands" },
      { name: "nav.shelves", href: "/category/living?subcategory=shelves" },
    ]
  },
  {
    label: "nav.bedroom",
    href: "/category/bedroom",
    // Harbor Canopy Bed, King, Walnut.
    image: "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/3700225300-458__2.jpg?v=1787945313",
    shopAll: "nav.bedroom.shopAll",
    shop: "nav.bedroom.shop",
    alt: "nav.bedroom.alt",
    subcategories: [
      { name: "nav.bunkBeds", href: "/category/bunk-beds" },
      { name: "nav.loftBeds", href: "/category/loft-beds" },
      { name: "nav.singleBeds", href: "/category/single-beds" },
    ]
  },
  {
    label: "nav.storage",
    href: "/category/accessories",
    image: "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/99a332ac-solid-wood-max-and-lily-6-drawer-dresser-in-white-finish.jpg?v=1773961846",
    shopAll: "nav.storage.shopAll",
    shop: "nav.storage.shop",
    alt: "nav.storage.alt",
    subcategories: [
      { name: "nav.mattresses", href: "/category/mattresses" },
      { name: "nav.dressersStorage", href: "/category/accessories?subcategory=storage" },
      { name: "nav.nightstands", href: "/category/accessories?subcategory=nightstands" },
      { name: "nav.desks", href: "/category/accessories?subcategory=desks" },
      { name: "nav.bookcasesShelves", href: "/category/accessories?subcategory=bookcases-shelves" },
    ]
  },
  { label: "nav.smartDeals", href: "/smart-deals", highlight: true },
];

// Dropdown panel width: 860px, or 92% of the window when that is narrower. The
// panel's own style and the centering math in handleNavValueChange both use it.
const PANEL_WIDTH = 860;
const PANEL_WINDOW_SHARE = 0.92;

interface HeaderProps {
  /** The homepage's slightly bigger logo. Every other page keeps the compact
      one so its content stays high on the screen. */
  largeLogo?: boolean;
}

export const Header = ({ largeLogo = false }: HeaderProps) => {
  const { getTotalItems, setIsCartOpen } = useCart();
  const { customer, logout: customerLogout } = useCustomer();
  const [isLoginDialogOpen, setIsLoginDialogOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // The shared dropdown viewport glides under whichever trigger is active:
  // on item change we measure that trigger and position the panel's center on
  // it, clamped 16px inside the window so edge items never clip off-screen.
  const menuRef = useRef<HTMLElement | null>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [dropdownLeft, setDropdownLeft] = useState(0);
  const handleNavValueChange = (value: string) => {
    const trigger = value ? triggerRefs.current[value] : null;
    const root = menuRef.current;
    if (!trigger || !root) return;
    const t = trigger.getBoundingClientRect();
    const rootRect = root.getBoundingClientRect();
    const panelW = Math.min(PANEL_WIDTH, window.innerWidth * PANEL_WINDOW_SHARE);
    const minLeft = 16 - rootRect.left;
    // clientWidth leaves out the scrollbar, which innerWidth counts: without it
    // a right-edge panel sticks out and gives the page a sideways scrollbar.
    const maxLeft = document.documentElement.clientWidth - 16 - panelW - rootRect.left;
    const centered = t.left - rootRect.left + t.width / 2 - panelW / 2;
    setDropdownLeft(Math.round(Math.max(minLeft, Math.min(centered, maxLeft))));
  };
  const totalItems = getTotalItems();
  const navigate = useNavigate();
  const { t } = useLocale();
  const [searchQuery, setSearchQuery] = useState("");
  const codeActive = saleCodeActive();
  const copy = saleCopy();
  // The sale link takes the running sale's name (saleCopy).
  const navLabel = (label: MessageKey) => t(label === "nav.smartDeals" ? copy.sale : label);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      setMobileOpen(false);
      navigate(`/search?q=${encodeURIComponent(q)}`);
    }
  };

  return (
    <header className="w-full">
      {/* Top banner — the universal risk-reversal (applies to the bed traffic
          that actually lands here). */}
      {/* Brass bar, plum during the New Year look; the sale line links to /smart-deals (40% off: Beryl bar
          stool singles + MCM side table 23", since Nov 30). Keep the
          middleware.ts fg-bar in step. */}
      {/* Sale-code countdown pill (SaleCountdown.tsx): under the sale line
          below xl, beside it from xl up. It removes itself when the code ends
          (src/lib/saleCode.ts) and the bar is the single line it was. */}
      <div
        className={`${copy.theme === "newYear" ? "bg-brand" : "bg-brand-accent"} relative overflow-hidden text-white text-center text-sm sm:text-base font-semibold px-4 ${
          codeActive ? "py-2 flex flex-col xl:flex-row items-center justify-center gap-y-1.5 gap-x-4" : "py-2.5"
        }`}
      >
        <SaleBarArt />
        <div className="relative">
          <SaleIcon className="mr-2 inline-block h-4 w-4 -translate-y-px" />
          <Link to="/smart-deals" className="underline-offset-4 hover:underline">{t(copy.bar)}</Link>
          <span className="hidden sm:inline">
            {" · "}
            <span className="whitespace-nowrap">{t("common.freeShipping")}</span>
          </span>
          <span className="hidden md:inline">
            {" · "}
            <span className="whitespace-nowrap">{t("common.returns30")}</span>
          </span>
        </div>
        {codeActive && <SaleCountdown />}
      </div>

      {/* Main header */}
      <div className="border-b border-border">
        <div className={`max-w-[1920px] mx-auto px-4 py-4 flex items-center justify-between gap-3 ${largeLogo ? "sm:py-3 md:gap-8" : ""}`}>
          {/* Left: mobile menu button + desktop search */}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            {/* Mobile menu */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  className="md:hidden flex items-center justify-center w-10 h-10 rounded-full hover:bg-muted transition-colors"
                  aria-label={t("header.openMenu")}
                >
                  <Menu className="w-5 h-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[360px] overflow-y-auto bg-background">
                <SheetHeader>
                  <SheetTitle className="text-left">{t("header.menu")}</SheetTitle>
                </SheetHeader>
                <form onSubmit={handleSearchSubmit} className="relative mt-4" role="search">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder={t("searchPlaceholder")}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-background border-border rounded-full h-10"
                    aria-label={t("searchPlaceholder")}
                  />
                </form>
                <nav className="mt-4 flex flex-col gap-1">
                  {navItems.map((item) =>
                    item.subcategories ? (
                      <Collapsible key={item.label}>
                        <div className="flex items-center">
                          <SheetClose asChild>
                            <Link
                              to={item.href}
                              className="flex-1 py-3 text-sm font-medium hover:text-brand-accent transition-colors"
                            >
                              {navLabel(item.label)}
                            </Link>
                          </SheetClose>
                          <CollapsibleTrigger
                            className="p-3 text-muted-foreground"
                            aria-label={t("header.expand", { label: navLabel(item.label) })}
                          >
                            <ChevronDown className="w-4 h-4 transition-transform [[data-state=open]_&]:rotate-180" />
                          </CollapsibleTrigger>
                        </div>
                        <CollapsibleContent className="pl-4 pb-2">
                          {item.subcategories.map((sub) => (
                            <SheetClose asChild key={sub.name}>
                              <Link
                                to={sub.href}
                                className="block py-2 text-sm text-muted-foreground hover:text-brand-accent transition-colors"
                              >
                                {t(sub.name)}
                              </Link>
                            </SheetClose>
                          ))}
                        </CollapsibleContent>
                      </Collapsible>
                    ) : (
                      <SheetClose asChild key={item.label}>
                        <Link
                          to={item.href}
                          className={`py-3 text-sm font-medium hover:text-brand-accent transition-colors ${
                            item.highlight ? "text-brand-accent" : ""
                          }`}
                        >
                          {navLabel(item.label)}
                        </Link>
                      </SheetClose>
                    )
                  )}
                </nav>
                <div className="mt-6 border-t border-border pt-4">
                  <LanguageSwitcher />
                </div>
              </SheetContent>
            </Sheet>

            {/* Desktop search */}
            <form onSubmit={handleSearchSubmit} className="relative w-full max-w-sm hidden md:block" role="search">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder={t("searchPlaceholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-background border-border rounded-full h-10"
                aria-label={t("searchPlaceholder")}
              />
            </form>
          </div>

          {/* Logo - Center. forgali-logo-color.svg is the dark logo's artwork in
              amber #C8700A. Keep the middleware.ts fg-logo in step. */}
          <Link to="/" className="flex flex-col items-center justify-center gap-1 shrink-0" aria-label={t("header.home")}>
            <img
              src="/forgali-logo-color.svg"
              alt="Forgali"
              className={
                largeLogo
                  ? "h-auto w-[140px] min-[360px]:w-[155px] sm:w-[210px]"
                  : "h-7 sm:h-8 w-auto"
              }
              width={1670}
              height={335}
            />
            <p className={`hidden sm:block text-[10px] text-muted-foreground ${largeLogo ? "tracking-[0.28em]" : "tracking-[0.2em]"}`}>
              {t("common.tagline")}
            </p>
          </Link>

          {/* Right side */}
          <div className="flex items-center gap-3 sm:gap-6 justify-end flex-1 min-w-0">
            <div className="hidden lg:flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">{t("country")}</span>
              {/* CAD-only store: static chip, not a selector */}
              <div className="flex items-center gap-1">
                <span className="text-lg">🇨🇦</span>
                <span>CAD</span>
              </div>
            </div>
            <LanguageSwitcher className="hidden md:flex" />
            {customer ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="flex items-center justify-center w-10 h-10 rounded-full bg-muted hover:bg-muted/70 transition-colors text-sm font-semibold text-brand-accent"
                    aria-label={t("header.yourAccount")}
                  >
                    {(customer.firstName?.[0] || customer.email[0]).toUpperCase()}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5 text-sm">
                    <div className="font-medium">
                      {customer.firstName ? `${customer.firstName} ${customer.lastName ?? ""}`.trim() : t("header.yourAccountTitle")}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">{customer.email}</div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={customerLogout} className="cursor-pointer">
                    <LogOut className="w-4 h-4 mr-2" />
                    {t("header.signOut")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <button
                onClick={() => setIsLoginDialogOpen(true)}
                className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-muted transition-colors"
                aria-label={t("header.signIn")}
              >
                <User className="w-5 h-5 text-foreground cursor-pointer" />
              </button>
            )}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative"
              aria-label={
                totalItems > 0
                  ? t(totalItems === 1 ? "header.openCartOne" : "header.openCartMany", { count: totalItems })
                  : t("header.openCart")
              }
            >
              <ShoppingCart className="w-5 h-5 text-foreground cursor-pointer" />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center font-medium">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Login Dialog */}
      <LoginDialog open={isLoginDialogOpen} onOpenChange={setIsLoginDialogOpen} />

      {/* Desktop navigation (hidden on mobile — the hamburger Sheet covers it) */}
      <nav className="border-b border-border hidden md:block">
        <div className="max-w-[1920px] mx-auto px-4">
          <NavigationMenu
            ref={menuRef}
            className="max-w-none justify-center"
            onValueChange={handleNavValueChange}
            style={{ "--nav-viewport-left": `${dropdownLeft}px` } as React.CSSProperties}
          >
            <NavigationMenuList className="gap-1">
              {navItems.map((item) => (
                <NavigationMenuItem key={item.label} value={item.label}>
                  {item.subcategories ? (
                    <>
                      <NavigationMenuTrigger
                        ref={(el) => { triggerRefs.current[item.label] = el; }}
                        className={`text-sm whitespace-nowrap bg-transparent hover:bg-transparent data-[state=open]:bg-transparent ${
                          item.highlight ? 'text-brand-accent font-medium' : ''
                        }`}
                      >
                        {navLabel(item.label)}
                      </NavigationMenuTrigger>
                      <NavigationMenuContent>
                        {/* border/shadow/rounding come from the shared viewport */}
                        <div
                          className="p-8 bg-background"
                          style={{ width: PANEL_WIDTH, maxWidth: `${PANEL_WINDOW_SHARE * 100}vw` }}
                        >
                          <div className="grid grid-cols-[2fr_3fr] gap-10">
                            {/* Subcategories */}
                            <div className="flex flex-col">
                              <h3 className="text-2xl font-semibold text-foreground">
                                {navLabel(item.label)}
                              </h3>
                              <ul className="my-4 space-y-1">
                                {item.subcategories.map((sub) => (
                                  <li key={sub.name}>
                                    <NavigationMenuLink asChild>
                                      <Link
                                        to={sub.href}
                                        className="block text-lg py-2 hover:text-brand-accent transition-colors"
                                      >
                                        {t(sub.name)}
                                      </Link>
                                    </NavigationMenuLink>
                                  </li>
                                ))}
                              </ul>
                              <Link
                                to={item.href}
                                className="mt-auto border-t border-border pt-4 text-base font-semibold text-brand-accent hover:underline"
                              >
                                {t(item.shopAll)}
                              </Link>
                            </div>
                            {/* Featured Image — links to the category like everything else in the panel */}
                            {item.image && (
                              <NavigationMenuLink asChild>
                                <Link
                                  to={item.href}
                                  className="relative block aspect-[11/10] rounded-lg overflow-hidden group"
                                >
                                  <img
                                    src={cdnImage(item.image, 900)}
                                    srcSet={cdnSrcSet(item.image, [600, 900, 1200])}
                                    sizes="(min-width: 935px) 454px, 50vw"
                                    alt={t(item.alt)}
                                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                  />
                                  <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/70 to-transparent" />
                                  <div className="absolute bottom-6 left-6 right-6 text-white">
                                    <p className="text-xl font-semibold group-hover:underline">{t(item.shop)}</p>
                                  </div>
                                </Link>
                              </NavigationMenuLink>
                            )}
                          </div>
                        </div>
                      </NavigationMenuContent>
                    </>
                  ) : (
                    <Link
                      to={item.href}
                      className={`flex items-center gap-1 px-4 py-2 text-sm whitespace-nowrap transition-colors text-foreground hover:text-brand-accent
                        ${item.highlight ? 'text-brand-accent font-medium' : ''}
                      `}
                    >
                      {navLabel(item.label)}
                    </Link>
                  )}
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </div>
      </nav>
    </header>
  );
};
