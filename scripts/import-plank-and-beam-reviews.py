#!/usr/bin/env python3
"""Import Plank & Beam's customer reviews for the products Forgali also sells.

Maxwood (the maker of Plank & Beam) gave Forgali permission to show these
reviews (confirmed by the owner, 2026-12-08). They are shown labelled as
posted on plankandbeam.com and are NOT put in the Product structured data
(see src/lib/reviews.ts for why).

What it does, start to finish (re-run it any time to refresh):
  1. Lists Forgali's Plank & Beam products from the Storefront API.
  2. Lists plankandbeam.com's catalog (/products.json).
  3. Matches the two by variant SKU. The P&B product that holds the reviews is
     the size-specific page, not its "(Combined Listing)" twin.
  4. Downloads each matched product's reviews from Plank & Beam's public
     review feed (Yotpo).
  5. Writes:
       public/reviews/<forgali-handle>.json     every review, fetched by the page
       src/data/syndicated-review-heads.json    first few per product, for the
                                                server-rendered HTML
       src/data/syndicatedReviewIndex.ts        star counts per product

Customer photos come along with their review (`photos`: a small square
thumbnail and the full picture, both served from Plank & Beam's review image
host, not copied into this repo). Plank & Beam's replies are left out.

Order: 5-star reviews that have photos come first (owner's request,
2026-12-16), then everything else; newest first inside each group. The page
shows the file in this order.

Usage:  python3 scripts/import-plank-and-beam-reviews.py [cache-dir]
"""
import json, os, re, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, ".review-import-cache")
SHOP = "https://kjrq9s-yp.myshopify.com/api/2025-01/graphql.json"
STOREFRONT_TOKEN = "a657d35533c14d8ad23c908b75c56427"  # public, read-only (same as the site bundle)
YOTPO_KEY = "RjQAdkrUAcrOxuuIIgpgW3gdPKRmUK6BooR3MW5h"  # plankandbeam.com's public widget key
HEAD_COUNT = 5        # reviews per product in the server-rendered HTML
HEAD_MIN_CHARS = 40   # prefer reviews that say something
MAX_PHOTOS = 6        # per review
PHOTO_HOST = "https://cdn-yotpo-images-production.yotpo.com/"  # the only host a photo may come from


def curl(*args):
    return subprocess.run(["curl", "-s", "--max-time", "40", *args], capture_output=True, text=True).stdout


def cached(name, fetch):
    path = os.path.join(CACHE, name)
    if os.path.exists(path):
        return json.load(open(path))
    data = fetch()
    os.makedirs(os.path.dirname(path), exist_ok=True)
    json.dump(data, open(path, "w"))
    return data


def forgali_products():
    out, cursor = [], None
    while True:
        after = f', after: "{cursor}"' if cursor else ""
        q = ("{ products(first: 100%s) { pageInfo { hasNextPage endCursor } nodes { handle title vendor "
             "variants(first: 60) { nodes { sku } } } } }") % after
        d = json.loads(curl("-X", "POST", SHOP, "-H", "Content-Type: application/json",
                            "-H", f"X-Shopify-Storefront-Access-Token: {STOREFRONT_TOKEN}",
                            "-d", json.dumps({"query": q})))["data"]["products"]
        out += d["nodes"]
        if not d["pageInfo"]["hasNextPage"]:
            return out
        cursor = d["pageInfo"]["endCursor"]


def pb_products():
    out, page = [], 1
    while True:
        d = json.loads(curl("-A", "Mozilla/5.0", f"https://plankandbeam.com/products.json?limit=250&page={page}"))["products"]
        out += d
        if len(d) < 250:
            return out
        page += 1
        time.sleep(2)


def yotpo_reviews(pid):
    revs, page = [], 1
    while True:
        url = f"https://api-cdn.yotpo.com/v1/widget/{YOTPO_KEY}/products/{pid}/reviews.json?per_page=150&page={page}"
        d = None
        for attempt in range(4):
            try:
                d = json.loads(curl(url))["response"]
                break
            except Exception:
                time.sleep(2 + attempt * 3)
        if d is None:
            raise SystemExit(f"could not read reviews for {pid}")
        revs += d["reviews"]
        if page * 150 >= d["pagination"]["total"] or not d["reviews"]:
            return revs
        page += 1
        time.sleep(0.3)


norm = lambda s: re.sub(r"^PB", "", (s or "").strip().upper())
clean = lambda s: re.sub(r"[ \t]+", " ", (s or "").replace("\r", "")).strip()


def author(name):
    name = clean(name)
    # Never publish an email address used as a display name.
    return "Plank+Beam customer" if (not name or "@" in name) else name[:40]


def convert(r):
    body = clean(r.get("content")) or clean(r.get("title"))
    title = clean(r.get("title"))
    score = r.get("score")
    if r.get("deleted") or not body or score not in (1, 2, 3, 4, 5):
        return None
    out = {"id": f"pb-{r['id']}", "author": author(r["user"].get("display_name")), "rating": score,
           "body": body, "date": r["created_at"][:10], "source": "plankandbeam"}
    # Yotpo fills the title with the start of the review when the customer left it blank.
    if title and title != body and not body.startswith(title.rstrip(".…")):
        out["title"] = title[:120]
    for f in (r.get("custom_fields") or {}).values():
        if f.get("title") == "Finish" and f.get("value"):
            out["purchased"] = clean(str(f["value"]))[:60]
    photos = []
    for im in r.get("images_data") or []:
        thumb, full = im.get("thumb_url") or "", im.get("original_url") or ""
        if thumb.startswith(PHOTO_HOST) and full.startswith(PHOTO_HOST):
            photos.append({"thumb": thumb, "url": full})
    if photos:
        out["photos"] = photos[:MAX_PHOTOS]
    if r.get("verified_buyer"):
        out["verified"] = True
    if r.get("is_incentivized"):
        out["incentivized"] = True
    return out


def main():
    fg = [p for p in cached("forgali-products.json", forgali_products) if p["vendor"] == "Plank & Beam"]
    pb = cached("pb-products.json", pb_products)
    by_sku = {}
    for p in pb:
        for v in p["variants"]:
            if v.get("sku"):
                by_sku.setdefault(norm(v["sku"]), []).append(p["id"])
    pb_by_id = {p["id"]: p for p in pb}

    out_dir = os.path.join(ROOT, "public", "reviews")
    os.makedirs(out_dir, exist_ok=True)
    # Start clean for the Plank & Beam products only: the Max & Lily files and
    # entries (scripts/import-max-and-lily-reviews.py) stay as they are.
    heads_path = os.path.join(ROOT, "src", "data", "syndicated-review-heads.json")
    index_path = os.path.join(ROOT, "src", "data", "syndicatedReviewIndex.ts")
    heads = json.load(open(heads_path)) if os.path.exists(heads_path) else {}
    index, other_sources = {}, "{}"
    if os.path.exists(index_path):
        text = open(index_path).read()
        index = json.loads(re.search(r"SYNDICATED_REVIEW_INDEX[^=]*= (\{.*?\});", text, re.S).group(1))
        m = re.search(r"SYNDICATED_REVIEW_SOURCE[^=]*= (\{.*?\});", text, re.S)
        other_sources = m.group(1) if m else "{}"
    keep = set(json.loads(other_sources))
    for h in [h for h in set(heads) | set(index) if h not in keep]:
        heads.pop(h, None)
        index.pop(h, None)
    for f in os.listdir(out_dir):
        if f.endswith(".json") and f[:-5] not in keep:
            os.remove(os.path.join(out_dir, f))

    report = []
    for p in sorted(fg, key=lambda x: x["handle"]):
        ids = []
        for v in p["variants"]["nodes"]:
            for i in by_sku.get(norm(v["sku"]), []):
                if i not in ids:
                    ids.append(i)
        if not ids:
            report.append((p["handle"], p["title"], "NO MATCH on plankandbeam.com", 0))
            continue
        pulled = {i: cached(f"yotpo/{i}.json", lambda i=i: yotpo_reviews(i)) for i in ids}
        best = max(ids, key=lambda i: len(pulled[i]))
        seen, reviews = set(), []
        for r in pulled[best]:
            c = convert(r)
            if c and c["id"] not in seen:
                seen.add(c["id"])
                reviews.append(c)
        reviews.sort(key=lambda r: r["date"], reverse=True)
        reviews.sort(key=lambda r: not (r["rating"] == 5 and "photos" in r))  # stable: keeps newest first
        report.append((p["handle"], p["title"], pb_by_id[best]["title"], len(reviews)))
        if not reviews:
            continue
        breakdown = [sum(1 for r in reviews if r["rating"] == n) for n in (1, 2, 3, 4, 5)]
        json.dump({"source": "plankandbeam", "sourceProduct": pb_by_id[best]["handle"], "reviews": reviews},
                  open(os.path.join(out_dir, f"{p['handle']}.json"), "w"), ensure_ascii=False, separators=(",", ":"))
        # The server-rendered HTML shows the same first reviews as the page.
        heads[p["handle"]] = reviews[:HEAD_COUNT]
        index[p["handle"]] = breakdown

    json.dump(heads, open(heads_path, "w"), ensure_ascii=False, separators=(",", ":"))
    with open(index_path, "w") as f:
        f.write("// GENERATED by scripts/import-plank-and-beam-reviews.py and\n"
                "// scripts/import-max-and-lily-reviews.py. Do not edit by hand.\n"
                "// Reviews collected by the maker for the same product: how many at each\n"
                "// star, [1 star, 2, 3, 4, 5], keyed by Forgali product handle. The reviews\n"
                "// themselves are in public/reviews/<handle>.json.\n"
                "export const SYNDICATED_REVIEW_INDEX: Record<string, [number, number, number, number, number]> = "
                + json.dumps(index, separators=(",", ":"), sort_keys=True) + ";\n"
                "// Products whose reviews come from Max & Lily; every other one in the index\n"
                "// above is Plank & Beam.\n"
                "export const SYNDICATED_REVIEW_SOURCE: Record<string, \"maxandlily\"> = "
                + other_sources + ";\n")
    json.dump([{"forgali_handle": h, "forgali_title": t, "plank_and_beam_product": m, "reviews": n}
               for h, t, m, n in report],
              open(os.path.join(CACHE, "match-report.json"), "w"), indent=1, ensure_ascii=False)
    total = sum(n for *_, n in report)
    print(f"{len(fg)} Forgali P&B products, {len(index) - len(keep)} with reviews, {total} review rows written")
    for h, t, m, n in report:
        if n == 0:
            print("  none:", h, "|", m)


if __name__ == "__main__":
    main()
