import { useEffect, useId, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { BadgeCheck, ChevronLeft, ChevronRight, Star, X } from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import {
  displaySummary,
  formatAverage,
  formatReviewDate,
  isValidReview,
  orderForDisplay,
  reviewPhotos,
  reviewsFor,
  syndicatedBreakdown,
  syndicatedNoteKey,
  showsIncentiveNote,
  syndicatedReviewsUrl,
  type ProductReview,
  type ReviewPhoto,
} from "@/lib/reviews";
import { WEB3FORMS_ACCESS_KEY, WEB3FORMS_ENDPOINT } from "@/lib/web3forms";

/**
 * Customer reviews for one product: the average, the list, and the form a
 * customer uses to send theirs.
 *
 * Forgali's own reviews come from src/data/reviews.ts and are part of the
 * build, so they are also in the server-rendered HTML (middleware.ts
 * productBody) and in the Product structured data. A submitted review is
 * emailed to us and appears only after we have checked it; nothing a visitor
 * types is shown on the page directly.
 *
 * Reviews from plankandbeam.com (shown with the maker's permission) are loaded
 * from /reviews/<handle>.json when the section comes near the screen, listed
 * after Forgali's own. The star counts are in the build, so the average shows
 * at once. The rules for both kinds live at the top of src/lib/reviews.ts.
 *
 * Order: 5-star reviews with customer photos first, then the rest. Photos show
 * as small squares under the review and open larger when clicked.
 *
 * Deep link: /product/<handle>#write-review opens the form and scrolls to it.
 * Use that link in review-request emails.
 */

const WRITE_HASH = "#write-review";
const INITIAL_VISIBLE = 6;
const MORE_STEP = 12;
const MIN_BODY = 20;
const MAX_BODY = 3000;

type SendState = "idle" | "sending" | "sent" | "error";

/** How much of star `n` is filled for a rating. Works from the one-decimal
 *  number printed next to the stars, so the two always agree. Whole stars
 *  below the rating are full; the next star depends on the decimal:
 *  .1 and .2 = a quarter, .3 and .4 = half, .5 and up = full, .0 = empty. */
export const starFill = (value: number, n: number): number => {
  const tenthsTotal = Math.round(value * 10);
  const whole = Math.floor(tenthsTotal / 10);
  const tenths = tenthsTotal - whole * 10;
  if (n <= whole) return 1;
  if (n > whole + 1) return 0;
  if (tenths >= 5) return 1;
  if (tenths >= 3) return 0.5;
  if (tenths >= 1) return 0.25;
  return 0;
};

/** Read-only star row. `value` may be fractional (the average); see starFill
 *  for how the last star is filled. The exact number is always printed next
 *  to it by the caller. */
export const Stars = ({ value, className = "w-4 h-4" }: { value: number; className?: string }) => (
  <span className="inline-flex items-center gap-0.5 text-brand-accent" aria-hidden="true">
    {[1, 2, 3, 4, 5].map((n) => {
      const fill = starFill(value, n);
      if (fill === 1) return <Star key={n} className={`${className} fill-current`} />;
      if (fill === 0) return <Star key={n} className={`${className} opacity-30`} />;
      return (
        <span key={n} className={`relative inline-block shrink-0 ${className}`}>
          <Star className={`${className} block opacity-30`} />
          <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
            <Star className={`${className} block max-w-none fill-current`} />
          </span>
        </span>
      );
    })}
  </span>
);

interface Props {
  handle: string;
  productName: string;
}

export const ProductReviews = ({ handle, productName }: Props) => {
  const { t, locale } = useLocale();
  const own = reviewsFor(handle);
  const hasSyndicated = syndicatedBreakdown(handle) !== null;
  const summary = displaySummary(handle);
  const formId = useId();
  const formRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  // Plank & Beam reviews: null until loaded (or when the load failed, in
  // which case the average still shows and the list holds Forgali's own).
  const [syndicated, setSyndicated] = useState<ProductReview[] | null>(null);
  const [syndicatedDone, setSyndicatedDone] = useState(!hasSyndicated);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  // The enlarged photo: which review's set and which picture in it.
  const [viewer, setViewer] = useState<{ photos: ReviewPhoto[]; index: number; author: string } | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [status, setStatus] = useState<SendState>("idle");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [ratingMissing, setRatingMissing] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [purchased, setPurchased] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  // Web3Forms' honeypot convention: bots fill every field, people never see it.
  const [honeypot, setHoneypot] = useState("");

  const openForm = () => {
    setFormOpen(true);
    // After the form has rendered.
    window.setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  // Load the Plank & Beam reviews once the section is close to the screen.
  useEffect(() => {
    setSyndicated(null);
    setSyndicatedDone(!hasSyndicated);
    setVisibleCount(INITIAL_VISIBLE);
    if (!hasSyndicated) return;
    let cancelled = false;
    const load = () => {
      fetch(syndicatedReviewsUrl(handle), { headers: { Accept: "application/json" } })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (cancelled) return;
          const list = data && Array.isArray(data.reviews) ? data.reviews.filter(isValidReview) : [];
          setSyndicated(list);
        })
        .catch(() => undefined)
        .finally(() => {
          if (!cancelled) setSyndicatedDone(true);
        });
    };
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      load();
      return () => {
        cancelled = true;
      };
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          load();
        }
      },
      { rootMargin: "800px 0px" }
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [handle, hasSyndicated]);

  // A review-request email links straight to the form.
  useEffect(() => {
    if (window.location.hash === WRITE_HASH) openForm();
    // Run once per product page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) {
      setRatingMissing(true);
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `New product review: ${rating}/5 for ${productName}`,
          from_name: "Forgali product reviews",
          replyto: email,
          botcheck: honeypot,
          // Everything below lands in the email as labelled lines, ready to be
          // checked against the order and copied into src/data/reviews.ts.
          product: productName,
          product_handle: handle,
          product_url: `https://www.forgali.com/product/${handle}`,
          rating: `${rating} out of 5`,
          display_name: name,
          email,
          order_number: orderNumber || "(not given)",
          purchased: purchased || "(not given)",
          review_title: title || "(none)",
          review: body,
          language: locale,
        }),
      });
      const data = await res.json().catch(() => ({ success: false }));
      if (!res.ok || !data.success) throw new Error(data.message || `HTTP ${res.status}`);
      setStatus("sent");
    } catch {
      // Keep everything they typed so a second try costs one click.
      setStatus("error");
    }
  };

  const reviews = orderForDisplay([...own, ...(syndicated ?? [])]);
  const stepViewer = (by: number) =>
    setViewer((v) => (v ? { ...v, index: (v.index + by + v.photos.length) % v.photos.length } : v));
  const visible = reviews.slice(0, visibleCount);
  const inputClass = "w-full px-4 py-2 border border-border rounded-lg bg-background";
  const shownRating = hoverRating || rating;

  return (
    <section id="reviews" ref={sectionRef} className="py-12 border-t border-border scroll-mt-24">
      <div className="max-w-rail mx-auto px-4">
        <h2 className="text-2xl font-bold mb-6">{t("reviews.heading")}</h2>

        {summary.count > 0 ? (
          <div className="grid gap-10 md:grid-cols-[260px_1fr]">
            {/* Average + breakdown */}
            <div>
              <div className="flex items-end gap-3">
                <span className="text-5xl font-bold leading-none">{formatAverage(summary.average)}</span>
                <span className="text-muted-foreground pb-1">{t("reviews.outOf5")}</span>
              </div>
              <div className="mt-2">
                <Stars value={summary.average} className="w-5 h-5" />
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {summary.count === 1 ? t("reviews.basedOnOne") : t("reviews.basedOnMany", { count: summary.count })}
              </p>
              {hasSyndicated && syndicatedNoteKey(handle) && (
                <p className="text-xs text-muted-foreground mt-1">{t(syndicatedNoteKey(handle)!)}</p>
              )}
              <dl className="mt-4 space-y-1.5">
                {[5, 4, 3, 2, 1].map((n) => {
                  const c = summary.breakdown[n - 1];
                  return (
                    <div key={n} className="flex items-center gap-2 text-sm">
                      <dt className="w-14 shrink-0 text-muted-foreground">
                        {n === 1 ? t("reviews.starOne") : t("reviews.starMany", { count: n })}
                      </dt>
                      <dd className="flex-1 flex items-center gap-2 m-0">
                        <span className="flex-1 h-2 rounded-full bg-secondary overflow-hidden">
                          <span
                            className="block h-full bg-brand-accent"
                            style={{ width: `${(c / summary.count) * 100}%` }}
                          />
                        </span>
                        <span className="w-6 text-right tabular-nums text-muted-foreground">{c}</span>
                      </dd>
                    </div>
                  );
                })}
              </dl>
              {!formOpen && status !== "sent" && (
                <button
                  type="button"
                  onClick={openForm}
                  className="mt-6 bg-brand text-white px-6 py-3 rounded-lg font-medium hover:bg-brand-hover transition-colors"
                >
                  {t("reviews.write")}
                </button>
              )}
            </div>

            {/* The reviews */}
            <div>
              <ul className="divide-y divide-border">
                {visible.map((r) => (
                  <li key={r.id} id={`review-${r.id}`} className="py-6 first:pt-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <Stars value={r.rating} />
                      <span className="sr-only">{t("reviews.ratingLabel", { rating: r.rating })}</span>
                      {r.title && <h3 className="font-semibold">{r.title}</h3>}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 flex items-center gap-x-2 gap-y-1 flex-wrap">
                      <span className="font-medium text-foreground">{r.author}</span>
                      {r.location && <span>{r.location}</span>}
                      <time dateTime={r.date}>{formatReviewDate(r.date, locale)}</time>
                      {r.verified && (
                        <span className="inline-flex items-center gap-1 text-brand-accent font-medium">
                          <BadgeCheck className="w-4 h-4" /> {t("reviews.verified")}
                        </span>
                      )}
                    </p>
                    {r.purchased && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {t("reviews.purchased")} {r.purchased}
                      </p>
                    )}
                    <p className="mt-3 leading-relaxed whitespace-pre-line">{r.body}</p>
                    {reviewPhotos(r).length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {reviewPhotos(r).map((p, i, all) => (
                          <li key={p.thumb}>
                            <button
                              type="button"
                              onClick={() => setViewer({ photos: all, index: i, author: r.author })}
                              aria-label={t("reviews.photoOpen", { author: r.author })}
                              className="block w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden border border-border bg-secondary hover:opacity-90 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent"
                            >
                              <img
                                src={p.thumb}
                                alt={t("reviews.photoAlt", { author: r.author, name: productName })}
                                loading="lazy"
                                decoding="async"
                                width={96}
                                height={96}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                                // A picture the host no longer has: drop its square.
                                onError={(e) => {
                                  const li = e.currentTarget.closest("li");
                                  if (li) li.style.display = "none";
                                }}
                              />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    {showsIncentiveNote(r) && (
                      <p className="text-xs text-muted-foreground mt-2">{t("reviews.incentivized")}</p>
                    )}
                    {r.reply && (
                      <div className="mt-4 ml-4 pl-4 border-l-2 border-brand-accent/40">
                        <p className="text-sm font-semibold">{t("reviews.replyFrom")}</p>
                        <p className="text-sm mt-1 leading-relaxed whitespace-pre-line">{r.reply.body}</p>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              {!syndicatedDone && <p className="py-4 text-sm text-muted-foreground">{t("reviews.loading")}</p>}
              {reviews.length > visibleCount && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((n) => n + MORE_STEP)}
                  className="mt-2 text-brand-accent underline hover:text-foreground"
                >
                  {t("reviews.showMore")}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div>
            <p className="text-muted-foreground max-w-xl">{t("reviews.empty")}</p>
            {!formOpen && status !== "sent" && (
              <button
                type="button"
                onClick={openForm}
                className="mt-5 bg-brand text-white px-6 py-3 rounded-lg font-medium hover:bg-brand-hover transition-colors"
              >
                {t("reviews.writeFirst")}
              </button>
            )}
          </div>
        )}

        {/* The enlarged customer photo */}
        <Dialog.Root open={viewer !== null} onOpenChange={(open) => !open && setViewer(null)}>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-black/85" />
            <Dialog.Content
              aria-describedby={undefined}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") stepViewer(-1);
                if (e.key === "ArrowRight") stepViewer(1);
              }}
              onClick={(e) => {
                // A click on the dark area around the picture closes it.
                if (e.target === e.currentTarget) setViewer(null);
              }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-10 focus:outline-none"
            >
              <Dialog.Title className="sr-only">
                {viewer ? t("reviews.photoAlt", { author: viewer.author, name: productName }) : ""}
              </Dialog.Title>
              {viewer && (
                <img
                  key={viewer.photos[viewer.index].url}
                  src={viewer.photos[viewer.index].url}
                  alt={t("reviews.photoAlt", { author: viewer.author, name: productName })}
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-full object-contain rounded-lg bg-black/40"
                />
              )}
              <Dialog.Close
                aria-label={t("reviews.photoClose")}
                className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="w-6 h-6" />
              </Dialog.Close>
              {viewer && viewer.photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => stepViewer(-1)}
                    aria-label={t("reviews.photoPrev")}
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepViewer(1)}
                    aria-label={t("reviews.photoNext")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                  <p className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/60 text-white text-sm tabular-nums">
                    {viewer.index + 1} / {viewer.photos.length}
                  </p>
                </>
              )}
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>

        {/* The form */}
        <div ref={formRef} id="write-review" className="scroll-mt-24">
          {status === "sent" ? (
            <div className="mt-8 max-w-xl bg-secondary/40 border border-border rounded-xl p-6" role="status">
              <h3 className="text-lg font-semibold">{t("reviews.sentTitle")}</h3>
              <p className="text-muted-foreground mt-2">{t("reviews.sentBody")}</p>
            </div>
          ) : (
            formOpen && (
              <form onSubmit={handleSubmit} className="mt-8 max-w-xl space-y-4" aria-labelledby={`${formId}-title`}>
                <h3 id={`${formId}-title`} className="text-lg font-semibold">
                  {t("reviews.formTitle", { name: productName })}
                </h3>

                <fieldset>
                  <legend className="block text-sm font-medium mb-2">{t("reviews.fieldRating")}</legend>
                  <div
                    className="inline-flex items-center gap-1"
                    role="radiogroup"
                    aria-required="true"
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        role="radio"
                        aria-checked={rating === n}
                        aria-label={n === 1 ? t("reviews.starOne") : t("reviews.starMany", { count: n })}
                        onMouseEnter={() => setHoverRating(n)}
                        onFocus={() => setHoverRating(n)}
                        onBlur={() => setHoverRating(0)}
                        onClick={() => {
                          setRating(n);
                          setRatingMissing(false);
                        }}
                        className="p-1 text-brand-accent rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent"
                      >
                        <Star className={`w-8 h-8 ${n <= shownRating ? "fill-current" : "opacity-30"}`} />
                      </button>
                    ))}
                  </div>
                  {ratingMissing && (
                    <p className="text-sm text-destructive mt-1" role="alert">
                      {t("reviews.ratingRequired")}
                    </p>
                  )}
                </fieldset>

                <div>
                  <label htmlFor={`${formId}-body`} className="block text-sm font-medium mb-2">
                    {t("reviews.fieldBody")}
                  </label>
                  <textarea
                    id={`${formId}-body`}
                    rows={5}
                    required
                    minLength={MIN_BODY}
                    maxLength={MAX_BODY}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder={t("reviews.bodyPlaceholder")}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor={`${formId}-title-input`} className="block text-sm font-medium mb-2">
                    {t("reviews.fieldTitle")}
                  </label>
                  <input
                    id={`${formId}-title-input`}
                    type="text"
                    maxLength={100}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`${formId}-name`} className="block text-sm font-medium mb-2">
                      {t("reviews.fieldName")}
                    </label>
                    <input
                      id={`${formId}-name`}
                      type="text"
                      required
                      maxLength={60}
                      autoComplete="given-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t("reviews.namePlaceholder")}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor={`${formId}-purchased`} className="block text-sm font-medium mb-2">
                      {t("reviews.fieldPurchased")}
                    </label>
                    <input
                      id={`${formId}-purchased`}
                      type="text"
                      maxLength={80}
                      value={purchased}
                      onChange={(e) => setPurchased(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`${formId}-email`} className="block text-sm font-medium mb-2">
                      {t("reviews.fieldEmail")}
                    </label>
                    <input
                      id={`${formId}-email`}
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor={`${formId}-order`} className="block text-sm font-medium mb-2">
                      {t("reviews.fieldOrder")}
                    </label>
                    <input
                      id={`${formId}-order`}
                      type="text"
                      maxLength={30}
                      value={orderNumber}
                      onChange={(e) => setOrderNumber(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{t("reviews.privacyNote")}</p>

                {/* Honeypot: hidden from people, irresistible to bots. */}
                <input
                  type="checkbox"
                  name="botcheck"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  checked={honeypot === "true"}
                  onChange={(e) => setHoneypot(e.target.checked ? "true" : "")}
                  className="hidden"
                />

                {status === "error" && (
                  <p className="text-sm text-destructive" role="alert">
                    {t("reviews.sendError")}
                  </p>
                )}

                <div className="flex items-center gap-4 flex-wrap">
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="bg-brand text-white px-8 py-3 rounded-lg font-medium hover:bg-brand-hover transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {status === "sending" ? t("reviews.sending") : t("reviews.submit")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    {t("reviews.cancel")}
                  </button>
                </div>
              </form>
            )
          )}
        </div>
      </div>
    </section>
  );
};

export default ProductReviews;
