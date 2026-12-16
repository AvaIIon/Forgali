#!/usr/bin/env python3
"""Add Max & Lily's customer reviews to the Max & Lily products Forgali sells.

The reviews were collected from maxandlily.com's public review feed by
~/Documents/BedSmart/reviews-import/collect_max_and_lily_reviews.py (run that
first to refresh them). This script only matches them to Forgali's products
and writes the files the site reads. It leaves every Plank & Beam file and
entry exactly as it is.

Matching, in order:
  1. Item number: a Forgali variant SKU that is also on a maxandlily.com
     product (maxandlily.com's "ML"/"M" prefix is ignored).
  2. Name: the Forgali title equals the name of a product the collector
     already matched ("Max & Lily" and punctuation ignored).
Products matched by neither get no reviews and are listed at the end.

Left out: reviews signed "Amazon C." (brought into Max & Lily's feed from
Amazon). Text only: no customer photos, no Max & Lily replies.

Writes:
  public/reviews/<forgali-handle>.json       every review, fetched by the page
  src/data/syndicated-review-heads.json      first few per product (merged)
  src/data/syndicatedReviewIndex.ts          star counts + source (merged)

Usage:  python3 scripts/import-max-and-lily-reviews.py [collector-folder]
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COLLECTOR = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/Documents/BedSmart/reviews-import")
SHOP = "https://kjrq9s-yp.myshopify.com/api/2025-01/graphql.json"
STOREFRONT_TOKEN = "a657d35533c14d8ad23c908b75c56427"  # public, read-only (same as the site bundle)
HEAD_COUNT = 5        # reviews per product in the server-rendered HTML
HEAD_MIN_CHARS = 40   # prefer reviews that say something
SOURCE = "maxandlily"


def forgali_products():
    out, cursor = [], None
    while True:
        after = f', after: "{cursor}"' if cursor else ""
        q = ("{ products(first: 100%s) { pageInfo { hasNextPage endCursor } nodes { handle title vendor "
             "variants(first: 60) { nodes { sku } } } } }") % after
        raw = subprocess.run(["curl", "-s", "--max-time", "40", "-X", "POST", SHOP,
                              "-H", "Content-Type: application/json",
                              "-H", f"X-Shopify-Storefront-Access-Token: {STOREFRONT_TOKEN}",
                              "-d", json.dumps({"query": q})], capture_output=True, text=True).stdout
        d = json.loads(raw)["data"]["products"]
        out += d["nodes"]
        if not d["pageInfo"]["hasNextPage"]:
            return out
        cursor = d["pageInfo"]["endCursor"]


sku_norm = lambda s: re.sub(r"^(ML|M)(?=\d)", "", (s or "").strip().upper())
name_norm = lambda s: re.sub(r"[^a-z0-9]+", " ",
                             re.sub(r"max\s*(&|and)\s*lily", "", (s or "").lower()).replace("&", " and ")).strip()
clean = lambda s: re.sub(r"[ \t]+", " ", (s or "").replace("\r", "")).strip()


def convert(r):
    name = clean(r.get("author"))
    body = clean(r.get("body"))
    if not body or r.get("rating") not in (1, 2, 3, 4, 5) or name.startswith("Amazon"):
        return None
    out = {"id": r["id"], "author": "Max & Lily customer" if (not name or "@" in name) else name[:40],
           "rating": r["rating"], "body": body, "date": r["date"][:10], "source": SOURCE}
    title = clean(r.get("title"))
    if title and title != body and not body.startswith(title.rstrip(".…")):
        out["title"] = title[:120]
    if r.get("verified"):
        out["verified"] = True
    if r.get("incentivized"):
        out["incentivized"] = True
    return out


def main():
    collected = json.load(open(os.path.join(COLLECTOR, "out", "reviews.json")))
    catalog = json.load(open(os.path.join(COLLECTOR, "cache", "ml-products.json")))
    catalog = catalog if isinstance(catalog, list) else catalog["products"]
    ml_by_sku = {}
    for p in catalog:
        for v in p["variants"]:
            if v.get("sku"):
                ml_by_sku.setdefault(sku_norm(v["sku"]), set()).add(p["id"])
    by_ml_id, by_name = {}, {}
    for entry in collected.values():
        for s in entry["sources"]:
            by_ml_id.setdefault(s["id"], entry)
        by_name.setdefault(name_norm(entry["name"]), entry)

    fg = [p for p in forgali_products() if p["vendor"] == "Max & Lily"]
    out_dir = os.path.join(ROOT, "public", "reviews")
    heads_path = os.path.join(ROOT, "src", "data", "syndicated-review-heads.json")
    index_path = os.path.join(ROOT, "src", "data", "syndicatedReviewIndex.ts")
    heads = json.load(open(heads_path))
    text = open(index_path).read()
    index = json.loads(re.search(r"SYNDICATED_REVIEW_INDEX[^=]*= (\{.*?\});", text, re.S).group(1))
    # Start clean for the Max & Lily products only; Plank & Beam entries stay.
    for p in fg:
        heads.pop(p["handle"], None)
        index.pop(p["handle"], None)
        f = os.path.join(out_dir, p["handle"] + ".json")
        if os.path.exists(f):
            os.remove(f)

    sources, report = {}, []
    for p in sorted(fg, key=lambda x: x["handle"]):
        entry, how = None, None
        for v in p["variants"]["nodes"]:
            for i in ml_by_sku.get(sku_norm(v["sku"]), ()):
                if i in by_ml_id:
                    entry, how = by_ml_id[i], "item number"
                    break
            if entry:
                break
        if not entry and name_norm(p["title"]) in by_name:
            entry, how = by_name[name_norm(p["title"])], "name"
        if not entry:
            report.append((p["handle"], p["title"], "NO MATCH", 0))
            continue
        seen, reviews = set(), []
        for r in entry["reviews"]:
            c = convert(r)
            if c and c["id"] not in seen:
                seen.add(c["id"])
                reviews.append(c)
        reviews.sort(key=lambda r: r["date"], reverse=True)
        report.append((p["handle"], p["title"], f"{how}: {entry['name']}", len(reviews)))
        if not reviews:
            continue
        json.dump({"source": SOURCE, "sourceProduct": entry["sources"][-1]["url"].rsplit("/", 1)[-1], "reviews": reviews},
                  open(os.path.join(out_dir, p["handle"] + ".json"), "w"), ensure_ascii=False, separators=(",", ":"))
        wordy = [r for r in reviews if len(r["body"]) >= HEAD_MIN_CHARS]
        heads[p["handle"]] = (wordy + [r for r in reviews if r not in wordy])[:HEAD_COUNT]
        index[p["handle"]] = [sum(1 for r in reviews if r["rating"] == n) for n in (1, 2, 3, 4, 5)]
        sources[p["handle"]] = SOURCE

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
                + json.dumps(sources, separators=(",", ":"), sort_keys=True) + ";\n")
    json.dump([{"forgali_handle": h, "forgali_title": t, "matched": m, "reviews": n} for h, t, m, n in report],
              open(os.path.join(COLLECTOR, "out", "forgali-match-report.json"), "w"), indent=1, ensure_ascii=False)
    print(f"{len(fg)} Forgali Max & Lily products, {len(sources)} with reviews, "
          f"{sum(n for *_, n in report)} review rows written")
    for h, t, m, n in report:
        if n == 0:
            print("  none:", h, "|", m)


if __name__ == "__main__":
    main()
