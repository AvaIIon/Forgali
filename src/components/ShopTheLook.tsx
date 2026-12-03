import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/i18n/LocaleContext";
import { Link } from "@/i18n/router";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useShopifyProducts, getProductByHandle } from "@/hooks/useShopifyProducts";
import { cdnImage, getProxiedImage } from "@/lib/imageProxy";
import { HolidayDivider, HolidayLights } from "@/components/HolidayLights";
import type { MessageKey } from "@/i18n/messages";
// The look photo is cropped by Shopify's CDN (crop=region) straight from the
// Risa Banquette's own product image, so no copy lives in src/assets.
// Hotspot positions are percentages of these exact crops — if either crop
// changes, the coordinates must be redone.
const LOOK_PHOTO =
  "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/2700336007-p05__2.jpg?v=1783708283";
// Desktop crop is 20:9 (2000x900), the same crop as the homepage hero, so the
// photo fills its half of the split layout.
const lookDesktop = `${LOOK_PHOTO}&crop=region&crop_left=0&crop_top=960&crop_width=2000&crop_height=900`;
const lookMobile = `${LOOK_PHOTO}&width=1000&height=1500&crop=region&crop_left=145&crop_top=0&crop_width=1333&crop_height=2000`;

// The static title/price/image values are fallbacks so the section renders
// even if the Storefront fetch fails; live catalog data replaces them once
// the shared products cache loads. `options` + `lookPrice` describe the exact
// variant in the photo, which is what "Add the Whole Look" puts in the cart.
const HOTSPOTS = [
  {
    number: 1,
    handle: "risa-banquette",
    title: "Plank & Beam Risa Banquette",
    price: 794.9,
    originalPrice: 880,
    fromPrice: true, // four finishes, with or without cushions
    sku: "2700336007-P05", // the exact variant in the photo (Pecan / Cream cushions)
    options: { Finish: "Pecan", "Cushion Addition": "Cream" } as Record<string, string>,
    lookPrice: 1024.9,
    image:
      "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/2700336000-007__1.jpg?v=1783608427",
    desktop: { top: "63%", left: "26%" },
    mobile: { top: "68%", left: "21%" },
  },
  {
    number: 2,
    handle: "verso-round-dining-table-47",
    title: 'Plank & Beam Verso Round Dining Table - 47"',
    price: 440.9,
    originalPrice: 490,
    fromPrice: true, // Black is priced below Pecan and Blonde
    sku: "2900306000-007", // Pecan — the finish in the photo
    options: { Finish: "Pecan" } as Record<string, string>,
    lookPrice: 670.9,
    image:
      "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/2900306000-007__1_eba921e7-237e-49aa-b44e-63af1dc7b0f9.jpg?v=1783608513",
    desktop: { top: "44%", left: "53%" },
    mobile: { top: "60%", left: "66%" },
  },
];

type Hotspot = (typeof HOTSPOTS)[number];
type Coords = { top: string; left: string };

const HotspotPopover = ({
  spot,
  coords,
  title,
  price,
  originalPrice,
  image,
}: {
  spot: Hotspot;
  coords: Coords;
  title: string;
  price: number;
  originalPrice?: number;
  image: string;
}) => {
  const { t, money } = useLocale();
  // The card opens on hover as well as on tap or click (Daniel, 2026-12-02).
  // Leaving the dot starts a short timer so the pointer can travel onto the
  // card; entering the card cancels it. A click only ever opens: without the
  // preventDefault the trigger would toggle, and a click on a dot that hover
  // had already opened would close it.
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const show = () => {
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hideSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 180);
  };
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);
  return (
    <Popover open={open} onOpenChange={(next) => (next ? show() : setOpen(false))}>
      <PopoverTrigger asChild>
        <button
          aria-label={t("look.shopItem", { title })}
          style={{ top: coords.top, left: coords.left }}
          onMouseEnter={show}
          onMouseLeave={hideSoon}
          onClick={(e) => {
            e.preventDefault();
            show();
          }}
          // after:-inset-2.5 expands the tap target to ~48px (mobile guideline)
          // while the visible dot stays 28px
          className="absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[13px] font-semibold text-foreground shadow-md ring-2 ring-black/5 transition-all duration-200 after:absolute after:-inset-2.5 after:rounded-full after:content-[''] hover:scale-110 data-[state=open]:bg-brand data-[state=open]:text-white"
        >
          {/* Soft pulse so the dots read as tappable; still under reduced motion. */}
          <span className="absolute inset-0 -z-10 rounded-full bg-white/80 motion-safe:animate-ping" aria-hidden="true" />
          {spot.number}
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        className="w-64 p-3"
        onMouseEnter={show}
        onMouseLeave={hideSoon}
        // Hover must not pull keyboard focus off the page.
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <div className="flex gap-3">
          <Link to={`/product/${spot.handle}`} className="shrink-0">
            <img
              src={cdnImage(getProxiedImage(image), 200)}
              alt={title}
              loading="lazy"
              className="h-20 w-20 rounded-lg bg-brand-tint object-cover"
            />
          </Link>
          <div className="min-w-0">
            <Link
              to={`/product/${spot.handle}`}
              className="line-clamp-2 text-sm font-medium leading-snug hover:underline"
            >
              {title}
            </Link>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-bold text-brand-accent">
                {spot.fromPrice ? t("from") : ""}{money(price)}
              </span>
              {originalPrice && (
                <span className="text-xs text-muted-foreground line-through">
                  {money(originalPrice)}
                </span>
              )}
            </div>
            <Link
              to={`/product/${spot.handle}`}
              className="mt-2 inline-block text-sm font-semibold text-brand-accent hover:underline"
            >
              {t("look.shopNow")}
            </Link>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

// More rooms under the main look. Each card names one piece from the photo and
// shows its live price in the bubble; the bubble is left out until the catalog
// has loaded, so a stale or made-up price is never shown. The card links to the
// matching category so the shopper sees the rest of that room.
const ROOMS: Array<{ room: MessageKey; handle: string; href: string; image: string }> = [
  {
    room: "look.roomDining",
    handle: "classic-dining-set-with-walnut-chairs-72",
    href: "/category/dining?subcategory=dining-sets",
    image: "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/2872mc1008-150__1.jpg",
  },
  {
    room: "look.roomEntry",
    handle: "arcata-console-table-56",
    href: "/category/living?subcategory=console-tables",
    image:
      "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/2600425900-014__1_25f566d3-2d94-4b5f-a5dc-1a1fe4172f1b.jpg?v=1783608426",
  },
  {
    room: "look.roomLiving",
    handle: "arcata-coffee-table-45",
    href: "/category/living?subcategory=coffee-tables",
    image: "https://cdn.shopify.com/s/files/1/0972/6492/6995/files/2600567600-016__1.jpg?v=1783608423",
  },
];

const roomImage = (src: string, width: number) =>
  `${src}${src.includes("?") ? "&" : "?"}width=${width}&height=${Math.round((width * 9) / 16)}&crop=center`;

export const ShopTheLook = () => {
  const { t, money } = useLocale();
  const { products } = useShopifyProducts();

  const resolved = HOTSPOTS.map((spot) => {
    const live = getProductByHandle(products, spot.handle);
    // Resolve as a UNIT: once live data has loaded it wins for EVERY field,
    // including its absences. Field-by-field nullish fallback would re-apply
    // the hardcoded compare-at after a sale ends (live.originalPrice
    // undefined), showing a strikethrough that no longer exists.
    return live
      ? {
          spot,
          title: live.name,
          price: live.price,
          originalPrice: live.originalPrice,
          image: live.image || spot.image,
        }
      : {
          spot,
          title: spot.title,
          price: spot.price,
          originalPrice: spot.originalPrice,
          image: spot.image,
        };
  });

  return (
    // Christmas 2026: evergreen section with string lights. The photo and its
    // pieces sit side by side from lg up so the band has no empty green, and
    // three more rooms follow. The "Add the Whole Look to Cart" button was
    // removed on Daniel's call (2026-12-02): shoppers add each piece from its
    // own page. The regular section was white ("py-16"), an h2 alone, a
    // full-bleed photo and two plain text links.
    <section aria-label={t("look.aria")} className="relative overflow-hidden bg-brand pt-14 pb-10 text-white">
      <HolidayLights />
      <div className="mx-auto max-w-[1720px] px-4 md:px-7">
        <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-[minmax(0,2.1fr)_minmax(300px,1fr)]">
          <div className="relative w-full overflow-hidden rounded-2xl shadow-2xl ring-1 ring-brand-accent-light/50 aspect-[2/3] md:aspect-[20/9]">
            <picture>
              <source media="(max-width: 767px)" srcSet={lookMobile} />
              <img
                src={lookDesktop}
                alt={t("look.alt")}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </picture>

            <div className="hidden md:block">
              {resolved.map(({ spot, ...p }) => (
                <HotspotPopover key={spot.handle} spot={spot} coords={spot.desktop} {...p} />
              ))}
            </div>
            <div className="md:hidden">
              {resolved.map(({ spot, ...p }) => (
                <HotspotPopover key={spot.handle} spot={spot} coords={spot.mobile} {...p} />
              ))}
            </div>
          </div>

          <div className="flex flex-col items-start text-left">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-brand-accent-light">
              {t("look.aria")}
            </p>
            <h2 className="text-3xl font-bold leading-tight md:text-4xl">{t("look.title")}</h2>
            <HolidayDivider onDark className="mt-3 !justify-start" />
            <p className="mt-4 mb-5 text-white/80">{t("look.lead")}</p>
            {resolved.map(({ spot, title, price, originalPrice, image }) => (
              <Link
                key={spot.handle}
                to={`/product/${spot.handle}`}
                className="group mb-3 flex w-full items-center gap-3 rounded-xl bg-white p-2 pr-5 text-left text-foreground shadow-md transition-transform duration-200 hover:-translate-y-0.5"
              >
                <span className="relative shrink-0">
                  <img
                    src={cdnImage(getProxiedImage(image), 200)}
                    alt=""
                    loading="lazy"
                    className="h-14 w-14 rounded-lg bg-brand-tint object-cover"
                  />
                  <span className="absolute -left-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-accent text-[11px] font-semibold text-white">
                    {spot.number}
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium leading-snug group-hover:underline">{title}</span>
                  <span className="block text-sm font-bold text-brand-accent">
                    {spot.fromPrice ? t("from") : ""}{money(price)}
                    {originalPrice && (
                      <span className="ml-2 text-xs font-normal text-muted-foreground line-through">
                        {money(originalPrice)}
                      </span>
                    )}
                  </span>
                </span>
              </Link>
            ))}
            <Link
              to="/category/dining"
              className="mt-2 inline-block rounded-full border-[1.5px] border-white px-7 py-2.5 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-white hover:text-brand"
            >
              {t("look.shopDining")}
            </Link>
          </div>
        </div>

        <p className="mt-8 mb-4 text-center text-xs font-semibold uppercase tracking-[0.2em] text-brand-accent-light">
          {t("look.moreRooms")}
        </p>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          {ROOMS.map((room) => {
            const live = getProductByHandle(products, room.handle);
            return (
              <Link
                key={room.handle}
                to={room.href}
                className="group rounded-2xl bg-white p-2 text-foreground shadow-xl transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-brand-tint">
                  <img
                    src={roomImage(room.image, 800)}
                    alt={t(room.room)}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {live && (
                    <span className="absolute left-3 top-3 flex h-[120px] w-[120px] flex-col items-center justify-center rounded-full bg-brand-accent p-2.5 text-center text-white shadow-lg outline outline-2 -outline-offset-[5px] outline-brand-accent-light">
                      <span className="text-[17px] font-bold leading-tight">{money(live.price)}</span>
                      <span className="mt-0.5 line-clamp-5 text-[9.5px] leading-tight">
                        {/* Brand name removed wherever it sits: French names carry it mid-name. */}
                        {live.name.replace(/\s*Plank\s?[&+]\s?Beam\s*/i, " ").trim()}
                      </span>
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-3 px-2.5 pb-2 pt-3.5">
                  <h3 className="text-base font-bold md:text-lg">{t(room.room)}</h3>
                  <span className="shrink-0 rounded-full border-[1.5px] border-brand px-4 py-1.5 text-[13px] font-semibold text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                    {t("look.shopLook")}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ShopTheLook;
