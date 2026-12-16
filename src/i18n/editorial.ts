// French editorial copy registry.
//
// The long-form copy (category pages, buying guides, FAQs, static page titles)
// lives in src/lib/*.fr.*.ts and is only wanted on /fr. English visitors must
// not download it, so nothing here imports those files: src/main.tsx loads
// them with a dynamic import when the URL is under /fr and registers them
// here before the first render. Until something is registered, every getter
// that takes a locale returns the English copy.
import type { CategorySeo } from "../lib/categorySeo";
import type { Guide } from "../lib/guides";
import type { Faq } from "../lib/siteFaqs";

export interface FrenchEditorial {
  categorySeo: Record<string, CategorySeo>;
  guides: Guide[];
  guidesIndex: { title: string; description: string; h1: string; lead: string };
  /** Labels for the guides' "Shop" links, keyed like RELATED_LINKS in guides.ts. */
  relatedLabels: Record<string, string>;
  categoryInfo: Record<string, { title: string; description: string }>;
  staticPages: Record<string, { title: string; description: string }>;
  siteFaqs: Faq[];
}

let french: FrenchEditorial | null = null;

export const registerFrenchEditorial = (copy: FrenchEditorial): void => {
  french = copy;
};

/** The registered French copy, or null on English pages and before it loads. */
export const frenchEditorial = (): FrenchEditorial | null => french;

export const ownEntry = <T,>(map: Record<string, T> | undefined, key: string): T | null =>
  map && Object.prototype.hasOwnProperty.call(map, key) ? map[key] : null;
