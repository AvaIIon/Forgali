import type { ProductReview } from "../lib/reviews";

// Published customer reviews, keyed by product handle (the last part of the
// product URL: /product/<handle>).
//
// Add a review here only after it has been checked against a real order. The
// rules are at the top of src/lib/reviews.ts. Example entry:
//
//   "risa-banquette": [
//     {
//       id: "2026-12-08-marie-l",
//       author: "Marie L.",
//       rating: 5,
//       title: "Fits our kitchen corner perfectly",
//       body: "The review text, exactly as the customer wrote it.",
//       date: "2026-12-08",
//       location: "Québec, QC",
//       purchased: "Pecan",
//       verified: true,
//     },
//   ],
export const REVIEWS: Record<string, ProductReview[]> = {};
