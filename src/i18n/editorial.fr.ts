// Everything French that src/i18n/editorial.ts can hold, in one module, so
// src/main.tsx can pull it in with a single dynamic import on /fr pages.
import type { FrenchEditorial } from "./editorial";
import { CATEGORY_SEO_FR_BEDS } from "../lib/categorySeo.fr.beds";
import { CATEGORY_SEO_FR_DINING } from "../lib/categorySeo.fr.dining";
import { CATEGORY_SEO_FR_LIVING } from "../lib/categorySeo.fr.living";
import { GUIDES_FR_A } from "../lib/guides.fr.a";
import { GUIDES_FR_B } from "../lib/guides.fr.b";
import {
  CATEGORY_INFO_FR,
  GUIDES_INDEX_FR,
  SITE_FAQS_FR,
  STATIC_PAGES_FR,
} from "../lib/editorialSmall.fr";

export const FRENCH_EDITORIAL: FrenchEditorial = {
  categorySeo: { ...CATEGORY_SEO_FR_BEDS, ...CATEGORY_SEO_FR_DINING, ...CATEGORY_SEO_FR_LIVING },
  guides: [...GUIDES_FR_A, ...GUIDES_FR_B],
  guidesIndex: GUIDES_INDEX_FR,
  relatedLabels: {
    "dining-tables": "Tables de salle à manger",
    "round-dining-tables": "Tables rondes et ovales",
    "kitchen-tables": "Tables de cuisine",
    "dining-chairs": "Chaises de salle à manger",
    "dining-benches": "Bancs de salle à manger",
    "bar-counter-chairs": "Tabourets de comptoir et de bar",
    "counter-stools": "Tabourets de comptoir",
    "bar-stools": "Tabourets de bar",
    "dining-sets": "Ensembles de salle à manger",
    "coffee-tables": "Tables basses",
    "round-coffee-tables": "Tables basses rondes",
    "console-tables": "Consoles",
    "console-tables-with-storage": "Consoles avec rangement",
    "side-tables": "Tables d'appoint",
    sideboards: "Buffets",
    "tv-stands": "Meubles TV",
    shelves: "Tablettes de foyer",
    entryway: "Bancs d'entrée",
    "mid-century-modern": "Salon Mid-Century Modern",
  },
  categoryInfo: CATEGORY_INFO_FR,
  staticPages: STATIC_PAGES_FR,
  siteFaqs: SITE_FAQS_FR,
};
