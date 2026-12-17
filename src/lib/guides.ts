// Buying guides — the site's one editorial section. Content lives here so the
// hydrated GuidePage, the GuidesIndexPage and middleware.ts (initial HTML) all
// render the same copy and emit the same structured data from one source.
//
// Why: Search Console (2026-10-22) shows Forgali earning impressions almost
// only on bed queries it cannot win against bedsmart.ca, and almost none on
// the dining & living range where it is the Canadian Plank & Beam stockist.
// These guides target the sizing and how-to questions behind those searches
// ("what size dining table", "counter vs bar height", "coffee table size") and
// link into the subcategory pages, which had no editorial inbound links.
//
// Every number is either a published product fact (sizes, prices, finishes
// verified against the live Storefront on 2026-10-22) or standard furniture
// sizing guidance stated as guidance — no fabricated specs.

import type { Locale } from "../i18n/locale";
import { frenchEditorial, ownEntry } from "../i18n/editorial";
import { faqPageJsonLd } from "./categorySeo";

export interface GuideSection {
  h2: string;
  paragraphs: string[];
  bullets?: string[];
  links?: Array<{ label: string; href: string }>;
}

export interface Guide {
  slug: string;
  /** <title> + OG. */
  title: string;
  /** Meta description. */
  description: string;
  h1: string;
  lead: string;
  /** ISO date; feeds Article dateModified. Bump when the copy changes. */
  updated: string;
  sections: GuideSection[];
  faqs: Array<{ q: string; a: string }>;
  /** Subcategory keys from RELATED_LINKS, rendered as "Shop" links. */
  related: string[];
}

export const GUIDES: Guide[] = [
  {
    slug: "dining-table-size",
    title: "Dining Table Size and Height: Standard Dimensions | Forgali",
    description: "A standard dining table is 30 inches high and 32 to 38 inches wide. Sizes by seats: 48 inches for four, 72 for six, 84 to 94 for eight. Plus round vs rectangular.",
    h1: "What Size Dining Table Do You Need?",
    lead: "Measure the room, count the people you feed most weeks, and the right table length follows. This guide covers seats per size, round versus rectangular, and how much clearance to leave.",
    updated: "2026-11-24",
    sections: [
      {
        h2: "Start with the room, not the table",
        paragraphs: [
          "Measure the floor space you can give the table, then subtract 36 inches on every side where someone needs to pull out a chair and walk behind it. That 36 inches is the minimum; 42 to 48 inches is comfortable. Whatever is left is the largest table footprint the room can take.",
          "In a condo or an eat-in kitchen that usually leaves room for a 48-inch table or a 38 to 47 inch round. A dedicated dining room in a detached house typically takes a 72 to 84 inch table, and a 94-inch table needs a room about 14 feet long.",
        ],
      },
      {
        h2: "How many people each table length seats",
        paragraphs: [
          "Allow 24 inches of table edge per person for everyday meals, or 20 inches if you use benches and don't mind elbows touching at a holiday dinner. On a rectangular table that gives you these counts.",
        ],
        bullets: [
          "48-inch table: four people, one on each side or two per long side.",
          "60-inch table: four comfortably, six with a bench on each side.",
          "72-inch table: six, three per side. The most common size in the range.",
          "84-inch table: six to eight.",
          "94-inch table: eight, four per side.",
          "38-inch round: two to four. 47-inch round: four. 62-inch oval: four. 72-inch oval: six.",
        ],
        links: [
          { label: "All solid wood dining tables", href: "/category/dining?subcategory=dining-tables" },
          { label: "48-inch kitchen tables", href: "/category/dining?subcategory=kitchen-tables" },
        ],
      },
      {
        h2: "Standard dining table dimensions",
        paragraphs: [
          "A standard dining table is 30 inches high and 32 to 38 inches wide, and the length sets how many people it seats. These are the sizes in the Plank & Beam range.",
        ],
        bullets: [
          "48-inch kitchen tables: 48 by 32 inches.",
          "60-inch tables: 60 by 32 inches.",
          "72-inch tables: 72 by about 36 inches.",
          "84-inch tables: 84 by 36 inches.",
          "94-inch tables: 93.75 inches long and 35.75 to 37.75 inches wide.",
          "Round tables: 38 or 47 inches across. Oval tables: 62 by 34.5 inches and 72 by 42 inches.",
          "Counter height tables: about 41 inches square and 36 inches high.",
        ],
        links: [{ label: "Dining tables by size", href: "/category/dining?subcategory=dining-tables" }, { label: "Round and oval dining tables", href: "/category/dining?subcategory=round-dining-tables" }],
      },
      {
        h2: "Round or rectangular?",
        paragraphs: [
          "A round table seats four in less floor space than a rectangle, has no corners to walk around, and keeps everyone in one conversation. It is the better choice for a square room, a kitchen nook or a small condo dining area. Past four people, round tables get wide fast: a round table for six is 60 inches across and needs more room than a 72-inch rectangle.",
          "A rectangular table fits a long, narrow room, sits against a wall when you need the floor, and seats more people per square foot once you pass four. Oval tables are the middle option: the softer shape of a round with the capacity of a rectangle.",
        ],
        links: [{ label: "Round and oval dining tables", href: "/category/dining?subcategory=round-dining-tables" }],
      },
      {
        h2: "Plan for the biggest dinner you host regularly",
        paragraphs: [
          "None of the Plank & Beam tables have extension leaves, so the table you buy is the table you host on. If Thanksgiving means eight people, buy for eight and accept that four people at an 84-inch table look a little spread out the rest of the year. Benches help here: a bench seats three adults or four children on one side without adding chairs you have to store.",
          "If the room genuinely cannot take the bigger table, a 72-inch table with two benches seats six every day and eight when everyone squeezes in, which is the most seating the 72-inch footprint will give you.",
        ],
        links: [
          { label: "Dining benches", href: "/category/dining?subcategory=dining-benches" },
          { label: "Dining sets with benches included", href: "/category/dining?subcategory=dining-sets" },
        ],
      },
      {
        h2: "Table height",
        paragraphs: [
          "Standard dining tables are about 30 inches high and take chairs with an 18-inch seat. Counter height tables are 36 inches high and take 24 to 26 inch stools. Counter height works in an open kitchen where the table doubles as prep space or a breakfast bar, and it keeps sight lines level with the kitchen counter. For long dinners and for young children, standard height is more comfortable.",
        ],
        links: [{ label: "Counter stools", href: "/category/dining?subcategory=counter-stools" }],
      },
    ],
    faqs: [
      { q: "What size dining table fits a 10 by 12 foot room?", a: "A 72-inch table with chairs fits a 10 by 12 room with the recommended 36 inches of clearance on all sides. An 84-inch table leaves only 30 inches at each end of a 12-foot room, which works only if nobody needs to walk past the ends during a meal." },
      { q: "How much space do you need around a dining table?", a: "36 inches from the table edge to the wall or the next piece of furniture is the minimum for pulling out a chair and walking behind it. 42 to 48 inches is comfortable." },
      { q: "Is a round or rectangular table better for a small space?", a: "Round, up to four people. A 47-inch round seats four in a smaller footprint than a 60-inch rectangle and has no corners in the walkway. Past four people, rectangular tables use space more efficiently." },
      { q: "How many people fit at a 72-inch table?", a: "Six at 24 inches each, or up to eight with benches on both sides." },
      { q: "What are standard dining table dimensions?", a: "30 inches high and 32 to 38 inches wide. Common lengths are 48 to 60 inches for four people, 72 inches for six and 84 to 94 inches for up to eight." },
      { q: "How high is a dining table?", a: "A standard dining table is 30 inches high and takes chairs with a seat about 18 inches high. A counter height table is 36 inches high." },
    ],
    related: ["dining-tables", "round-dining-tables", "kitchen-tables", "dining-sets"],
  },
  {
    slug: "dining-bench-vs-chairs",
    title: "Dining Bench vs Chairs: Which Should You Buy? | Forgali",
    description: "Benches seat more people, cost less and hide under the table. Chairs are easier to get in and out of and more comfortable for long dinners. How to decide, and how to mix both.",
    h1: "Dining Bench vs Chairs: Which Should You Buy?",
    lead: "A bench seats more people in the same length, costs less than the chairs it replaces and disappears under the table. Chairs win on comfort and on getting in and out. Most dining rooms do best with one of each.",
    updated: "2026-10-22",
    sections: [
      {
        h2: "What a bench does better",
        paragraphs: [
          "Seating. A 60-inch bench takes three adults or four children on one side of a 72-inch table, where chairs give you three at most. When nobody is sitting on it, the bench slides fully under the table, which in a small room means the floor is clear and nobody trips over chair legs.",
          "Price. A 60-inch solid wood bench starts at $326 CAD. Two chairs in the same finish start at $454 each. Over a table that seats six, two benches instead of six chairs saves a meaningful amount and a lot of storage.",
          "Kids. Children slide onto a bench without help, there is nothing to tip over backwards, and a wood bench wipes clean.",
        ],
        links: [{ label: "Solid wood dining benches", href: "/category/dining?subcategory=dining-benches" }],
      },
      {
        h2: "What chairs do better",
        paragraphs: [
          "Comfort. A chair has a back. For dinners that run two hours, for older guests and for anyone with a bad back, a chair is simply more comfortable, and an upholstered seat more so.",
          "Access. The person in the middle of a bench has to ask the people on either end to move. With chairs everyone comes and goes on their own.",
          "Formality. Six matching chairs read as a dining room. Benches read as a kitchen or a farmhouse table, which is a look many people want, but not every room.",
        ],
        links: [{ label: "Solid wood dining chairs", href: "/category/dining?subcategory=dining-chairs" }],
      },
      {
        h2: "The usual answer: one bench, chairs on the rest",
        paragraphs: [
          "Put the bench on the side against the wall, where chairs would be hard to pull out anyway, and chairs on the open side and the ends. That gives you the seating and the clear floor of a bench where it matters, and the comfort of chairs where people sit longest. The Plank & Beam dining sets with a bench plus four chairs are built around exactly this layout.",
          "If you want a bench with a back, the Risa corner banquette is the one option in the range, designed for a breakfast nook rather than a long dining table.",
        ],
        links: [
          { label: "Dining sets with a bench and four chairs", href: "/category/dining?subcategory=dining-sets" },
          { label: "Banquette seating guide", href: "/guides/banquette-breakfast-nook" },
        ],
      },
      {
        h2: "Matching a bench to your table",
        paragraphs: [
          "A bench should be 12 to 14 inches shorter than the table so it slides underneath with the legs clear. The 46 to 49 inch benches fit 60-inch tables, the 58 to 61 inch benches fit 72-inch tables and the 83 and 85 inch benches fit the 94-inch tables. Every Plank & Beam table collection has a bench in the same finish, so a Modern table takes a Modern bench in Pecan, Walnut, Blonde, Black or Coastal White.",
        ],
        links: [{ label: "Dining table size guide", href: "/guides/dining-table-size" }],
      },
    ],
    faqs: [
      { q: "How many people can sit on a dining bench?", a: "Two on a 46 to 49 inch bench, three on a 58 to 61 inch bench and four on an 83 or 85 inch bench. Children fit one more than adults." },
      { q: "Is a dining bench comfortable?", a: "For a normal meal, yes. For a two-hour dinner, a chair with a back is more comfortable, which is why most people put the bench on the wall side and chairs on the open side." },
      { q: "Are benches cheaper than chairs?", a: "Yes. A 60-inch bench from $326 CAD replaces three chairs that start at $454 each." },
      { q: "Do any dining benches have a back?", a: "The Risa corner banquette has a backrest and an optional cushion. The straight benches are backless so they tuck under the table." },
    ],
    related: ["dining-benches", "dining-chairs", "dining-sets"],
  },
  {
    slug: "banquette-breakfast-nook",
    title: "Banquette Seating for a Breakfast Nook: Sizes and Layouts | Forgali",
    description: "How a corner banquette fits a kitchen nook, which table shape to pair it with, how many people it seats, and what to look for in a solid wood banquette bench shipped in Canada.",
    h1: "Banquette Seating for a Breakfast Nook",
    lead: "A corner banquette turns the dead corner of a kitchen into seating for three or four, with a backrest, in a footprint that chairs could never use. Here is how to size one and what to put in front of it.",
    updated: "2026-11-24",
    sections: [
      {
        h2: "Why a banquette works in a kitchen corner",
        paragraphs: [
          "Chairs need clearance behind them. A banquette sits against two walls, so the space that chairs would waste pulling in and out becomes seating. In a kitchen nook of 6 by 6 feet, a corner banquette plus a small table seats four, where four chairs around the same table would not fit.",
          "The other reason people choose a banquette is the backrest. Benches save space but most have no back; a banquette gives you the compact footprint and somewhere to lean.",
        ],
      },
      {
        h2: "Sizing the Risa banquette",
        paragraphs: [
          "The Plank & Beam Risa banquette is 63 inches along each wall, with a 17.75-inch seat and a low back panel that rises to 24.75 inches. It weighs 72.75 pounds and is built from knot-free solid pine and hardwood. It works in a left or right corner, so it fits either side of a kitchen. Three adults sit comfortably, four if two are children, and the optional Cream or Onyx cushion adds the padding of an upholstered seat without covering the wood.",
          "You need a clear corner of at least 63 by 63 inches, plus the table in front. Measure from the corner along both walls, and check that a window sill, a radiator or a baseboard heater does not sit in the way at seat height.",
        ],
        links: [{ label: "Plank & Beam Risa Banquette", href: "/product/risa-banquette" }],
      },
      {
        h2: "Breakfast nook dimensions",
        paragraphs: [
          "Start with the banquette: the Risa needs 63 inches, or 5 feet 3 inches, along each wall. A 38-inch round table in front of it fits a nook of about 6 by 6 feet. A 47-inch round or a 48-inch kitchen table wants closer to 7 feet on the longer side.",
          "Add 24 inches on any open side where a chair will sit, and 36 inches if people need to walk behind that chair. The seat is 17.75 inches high and the tables are 30 inches high, which leaves about 12 inches between seat and table top.",
        ],
        links: [{ label: "38 and 47 inch round tables", href: "/category/dining?subcategory=round-dining-tables" }],
      },
      {
        h2: "Which table goes with a banquette?",
        paragraphs: [
          "A round or a small square table. Round is the classic nook choice: a 38 or 47 inch round table in front of a corner banquette lets people slide in and out without catching a corner, and one or two chairs on the open side bring the total to four or five. A 48-inch kitchen table also works if the nook is deeper than it is wide.",
          "Keep the table top about 10 to 12 inches above the seat, and let it overlap the bench by a few inches so nobody is reaching for their plate.",
        ],
        links: [
          { label: "Round dining tables", href: "/category/dining?subcategory=round-dining-tables" },
          { label: "48-inch kitchen tables", href: "/category/dining?subcategory=kitchen-tables" },
          { label: "Dining chairs for the open side", href: "/category/dining?subcategory=dining-chairs" },
        ],
      },
      {
        h2: "Banquette or straight bench?",
        paragraphs: [
          "If the nook has only one wall, a straight bench along it with chairs opposite does the same job without the corner piece. The straight benches have no back, so put the bench against the wall and let the wall do the work. If you have the corner, the banquette seats more and gives everyone a backrest.",
        ],
        links: [
          { label: "Dining benches", href: "/category/dining?subcategory=dining-benches" },
          { label: "Bench vs chairs guide", href: "/guides/dining-bench-vs-chairs" },
        ],
      },
    ],
    faqs: [
      { q: "How many people does a corner banquette seat?", a: "The 63 by 63 inch Risa banquette seats three adults comfortably, or four with children, before you add chairs on the open side of the table." },
      { q: "What size table fits a corner banquette?", a: "A 38 or 47 inch round table, or a 48-inch kitchen table. Round tables are easier to slide in and out around." },
      { q: "Does the banquette come with a cushion?", a: "The cushion is optional, in Cream or Onyx. The bench is a finished solid wood seat on its own." },
      { q: "Does it ship assembled?", a: "No. It ships in one box with all hardware and instructions, free." },
      { q: "How much space does a breakfast nook need?", a: "About 6 by 6 feet for a 63-inch corner banquette with a 38-inch round table, plus 24 to 36 inches on any side where chairs go." },
    ],
    related: ["dining-benches", "round-dining-tables", "kitchen-tables"],
  },
  {
    slug: "counter-vs-bar-height-stools",
    title: "Counter Height vs Bar Height Stools: Measure Before You Buy | Forgali",
    description: "The one measurement that decides whether you need a 24-inch counter stool or a 30-inch bar stool, how many stools fit an island, and backless versus stools with backs.",
    h1: "Counter Height vs Bar Height Stools",
    lead: "Measure from the floor to the underside of your counter. If it is 36 inches you need counter stools; if it is 42 inches you need bar stools. Everything else follows from that number.",
    updated: "2026-11-24",
    sections: [
      {
        h2: "How to measure for bar stools and counter stools",
        paragraphs: [
          "Kitchen counters and most islands are 36 inches high, and take a counter stool with a seat 24 to 26 inches off the floor. A raised bar, a pub table or a bar-height island is 42 inches high, and takes a bar stool with a 30 to 31 inch seat. The rule is 10 to 12 inches between the top of the seat and the underside of the counter, which is the space your thighs need.",
          "Get it wrong in either direction and the stools are unusable: a bar stool at a 36-inch counter pins your knees, and a counter stool at a 42-inch bar leaves you with your chin on the counter. The Smythe, Beryl, Sereno and Solid Wood stools are sold in both heights, so measure first and then choose the style.",
        ],
        links: [
          { label: "Counter stools, 24 to 26 inch seat", href: "/category/dining?subcategory=counter-stools" },
          { label: "Bar stools, 30 to 31 inch seat", href: "/category/dining?subcategory=bar-stools" },
        ],
      },
      {
        h2: "How tall are counter height stools and bar stools?",
        paragraphs: [
          "Counter height stools have a seat 24 to 26 inches off the floor. In the Plank & Beam range the Smythe, Beryl, Elio, Sereno and Solid Wood counter stools sit at 24 inches, the Brio at 25 and the Loar at 26, all for a 36-inch counter or island. Bar stools have a seat 30 to 31 inches off the floor: the Smythe, Sereno and Solid Wood bar stools at 30 inches and the Beryl at 31, all for a 42-inch bar. For a standard 30-inch dining table, the 18-inch Smythe dining stool is the third height.",
        ],
        links: [{ label: "Dining chairs and stools", href: "/category/dining?subcategory=dining-chairs" }],
      },
      {
        h2: "How many stools fit",
        paragraphs: [
          "Allow 24 inches of counter per stool, measured centre to centre, and 6 inches between the edge of one seat and the next. A 6-foot island takes three stools, an 8-foot island takes four. If the stools have arms or a wide back, allow 28 inches.",
        ],
      },
      {
        h2: "Backless or with a back?",
        paragraphs: [
          "Backless stools like the Smythe and Beryl slide completely under the counter, which keeps a small kitchen looking open and keeps the walkway clear. They are also the least expensive, from $344 CAD. They suit an island people perch at for breakfast or a drink.",
          "Stools with a back, like the Solid Wood counter chair, the Elio, Sereno and Brio, and the Loar upholstered counter chair, are for an island that is the real table: homework, long breakfasts, guests who sit while you cook. An upholstered seat adds comfort for the same reason.",
        ],
      },
      {
        h2: "Matching stools to the kitchen",
        paragraphs: [
          "All of the stools come in Pecan, Walnut, Blonde and Black, which are the same finishes as the dining tables and chairs, so stools at the island and chairs at the table can match. With a white or grey kitchen, Walnut and Pecan add warmth; Black suits a darker or more modern kitchen; Blonde keeps a small kitchen light.",
        ],
        links: [
          { label: "All counter and bar stools", href: "/category/dining?subcategory=bar-counter-chairs" },
          { label: "Counter height tables", href: "/category/dining?subcategory=kitchen-tables" },
        ],
      },
    ],
    faqs: [
      { q: "How tall are counter height stools?", a: "24 to 26 inches at the seat, for a 36-inch counter or island. That leaves 10 to 12 inches of legroom under the counter." },
      { q: "How tall are bar stools?", a: "30 to 31 inches at the seat, for a 42-inch bar. A 36-inch kitchen counter needs a 24 to 26 inch counter stool instead." },
      { q: "How much space between bar stools?", a: "24 inches centre to centre for stools without arms, 28 inches with arms. A 6-foot island takes three stools." },
      { q: "Are backless stools comfortable?", a: "For short sits, yes, and the contoured seat on the Smythe and Beryl helps. For sitting longer than a meal, choose a stool with a back." },
    ],
    related: ["counter-stools", "bar-stools", "bar-counter-chairs"],
  },
  {
    slug: "coffee-table-size",
    title: "Coffee Table Size Guide: Dimensions, Height and Distance from the Sofa | Forgali",
    description: "How long a coffee table should be for your sofa, how high it should sit, how far from the seat, and when a round table beats a rectangular one.",
    h1: "Coffee Table Size Guide",
    lead: "The right coffee table is about two-thirds the length of your sofa, level with the seat cushion, and 14 to 18 inches in front of it. This guide turns those rules into a size you can order.",
    updated: "2026-11-24",
    sections: [
      {
        h2: "Length: two-thirds of the sofa",
        paragraphs: [
          "Measure your sofa from arm to arm and take two-thirds. A standard three-seat sofa is 84 to 90 inches, which calls for a 54 to 60 inch coffee table; the 54-inch Classic, Contour and Forma tables are the fit. A 72 to 78 inch sofa takes a 48-inch table, and a loveseat or an apartment sofa takes a 40-inch table.",
          "If the table is much shorter than two-thirds, the sofa looks like it has lost something. If it is longer than the sofa, people have to walk around it to sit down.",
        ],
        links: [{ label: "All solid wood coffee tables", href: "/category/living?subcategory=coffee-tables" }],
      },
      {
        h2: "Height: level with the seat",
        paragraphs: [
          "A coffee table should be within an inch or two of the height of your sofa seat cushion, which is usually 16 to 18 inches. Level is easiest for setting down a drink; a touch lower looks lighter. Check the Details tab on each product for the exact height before you order, and measure your sofa seat with the cushions compressed.",
        ],
      },
      {
        h2: "Standard coffee table dimensions",
        paragraphs: [
          "Most rectangular coffee tables are 40 to 54 inches long, 20 to 24 inches deep and 15 to 18 inches high. The Plank & Beam tables follow those standard sizes, so you can match one to your sofa by length alone.",
        ],
        bullets: [
          "40-inch tables: about 40 by 20 inches, for a loveseat or an apartment sofa.",
          "48-inch tables: 48 by 24 inches, for a 72 to 78 inch sofa.",
          "54-inch tables: 54 by 24 inches, for a full three-seat sofa.",
          "Round tables: 30, 34 or 36 inches across. The Forma square is 36 by 36 inches.",
          "Height: 17.75 inches for the Classic, Verso, Mid-Century Modern and Forma tables, and 15 inches for the lower Modern and Contour tables.",
        ],
        links: [{ label: "Coffee tables by size", href: "/category/living?subcategory=coffee-tables" }],
      },
      {
        h2: "Distance: 14 to 18 inches from the sofa",
        paragraphs: [
          "Leave 14 to 18 inches between the sofa seat and the table edge. Closer and you cannot get your legs past; further and you lean to reach. Leave at least 30 inches between the table and any other furniture or the TV stand so people can walk through.",
          "Add up the sofa depth, the 14 to 18 inch gap, the table depth and the 30-inch walkway, and you have the room depth the arrangement needs. In a narrow room, a 40-inch table or a round table saves the inches.",
        ],
      },
      {
        h2: "Round, square or rectangular?",
        paragraphs: [
          "Rectangular is the default for a straight sofa. Round is better with a sectional or an L-shaped arrangement, because people reach it from two directions and there is no corner pointed at the walkway, and it is the safer shape with toddlers. The 30-inch rounds suit a loveseat, the 34 to 36 inch rounds a full sofa. A 36-inch square, like the Forma square, suits a deep sofa or two sofas facing each other.",
        ],
        links: [
          { label: "Round coffee tables", href: "/category/living?subcategory=round-coffee-tables" },
          { label: "Side tables to match", href: "/category/living?subcategory=side-tables" },
        ],
      },
      {
        h2: "Storage underneath",
        paragraphs: [
          "If remotes, books and a laptop live on the coffee table, choose one with a lower shelf: the Modern coffee table with shelf in 40 and 48 inches, or any of the Forma tables. An open shelf keeps the top clear and still looks light from across the room.",
        ],
        links: [{ label: "Console table and sofa table guide", href: "/guides/console-table-behind-sofa" }],
      },
    ],
    faqs: [
      { q: "What size coffee table for an 84-inch sofa?", a: "About 54 inches long. Two-thirds of the sofa length is the rule, so a 48-inch table is fine with a 72-inch sofa and a 40-inch table with a loveseat." },
      { q: "How high should a coffee table be?", a: "Within an inch or two of your sofa seat height, which is usually 16 to 18 inches. The Classic, Verso, Mid-Century Modern and Forma coffee tables are 17.75 inches high, and the Modern and Contour tables are 15 inches." },
      { q: "What are standard coffee table dimensions?", a: "40 to 54 inches long, 20 to 24 inches deep and 15 to 18 inches high for a rectangular table, and 30 to 36 inches across for a round one." },
      { q: "How far should a coffee table be from the sofa?", a: "14 to 18 inches from the front of the seat cushion to the edge of the table." },
      { q: "Round or rectangular coffee table with a sectional?", a: "Round. A 34 or 36 inch round sits inside the corner of a sectional and is reachable from both sides." },
    ],
    related: ["coffee-tables", "round-coffee-tables", "side-tables"],
  },
  {
    slug: "console-table-behind-sofa",
    title: "Sofa Table vs Console Table: Height and Size Guide | Forgali",
    description: "The table behind a couch is a sofa table: a console 30 to 32 inches high, 12 to 14 inches deep and a few inches shorter than the sofa. How to size yours.",
    h1: "Console Table Sizing: Behind a Sofa or in an Entryway",
    lead: "A console table is a narrow table for a wall or the back of a sofa. The width and height depend entirely on what it sits against, so measure that first.",
    updated: "2026-11-24",
    sections: [
      {
        h2: "Behind a sofa",
        paragraphs: [
          "A sofa table should be a few inches shorter than the sofa and no taller than the sofa back, so it reads as part of the sofa rather than a separate piece. Most three-seat sofas are 84 to 90 inches long with a 32 to 36 inch back, which takes a 56 or 66 inch console. A 72-inch sofa or a loveseat takes a 46 or 47 inch console.",
          "Use it for lamps when the sofa floats in the middle of the room and there is no wall for a side table, or as the divider between a living area and a dining area in an open plan.",
        ],
        links: [{ label: "All solid wood console tables", href: "/category/living?subcategory=console-tables" }],
      },
      {
        h2: "What is a sofa table?",
        paragraphs: [
          "A sofa table is a console table placed behind a couch, so the two names describe the same piece: a narrow table, 12 to 14 inches deep and 30 to 32 inches high, named for where it sits. Put it behind a sofa and it is a sofa table; put it in a hallway and it is a console or entryway table. The Plank & Beam consoles are 30 to 32 inches high, which puts the top level with or just below the back of most sofas.",
        ],
        links: [{ label: "Console tables with storage", href: "/category/living?subcategory=console-tables-with-storage" }],
      },
      {
        h2: "In an entryway or hallway",
        paragraphs: [
          "The constraint in an entryway is the walkway. Leave at least 36 inches clear in front of the table, which in a typical 42 to 48 inch wide hallway means a console no deeper than about 12 to 14 inches, and in a narrow condo entry means a 36-inch console or nothing. Every console in the range is 12 inches deep, apart from the 12.75-inch Mid-Century Modern console with storage, so all of them fit.",
          "Width is then about the wall: a 36-inch console fits beside most front doors, a 46-inch console suits a standard entry wall, and 56 or 66 inches fills a long hallway or a mudroom wall.",
        ],
        links: [
          { label: "Console tables with storage", href: "/category/living?subcategory=console-tables-with-storage" },
          { label: "Entryway benches", href: "/category/living?subcategory=entryway" },
        ],
      },
      {
        h2: "Open base, shelf or cabinet?",
        paragraphs: [
          "An open base is the lightest look and the right choice behind a sofa. A lower shelf, like the Classic console with shelf or the Grande console with shelf, takes baskets and everyday shoes in an entryway. A cabinet, like the Mid-Century Modern console with storage, hides the clutter completely in a hallway you see from the living room.",
        ],
      },
      {
        h2: "Console table height and standard sizes",
        paragraphs: [
          "A standard console table is 30 to 32 inches high and 12 to 14 inches deep. In the Plank & Beam range every console is 12 inches deep, apart from the Mid-Century Modern console with storage at 12.75 inches, and 32 inches high, apart from the Grande console with shelf at 30 inches. Lengths are 36, 46, 47, 56 and 66 inches.",
          "That height is right for an entryway and for most sofa backs. If your sofa has a very low back, under 32 inches, measure before you buy so the table does not stand proud of it.",
        ],
        links: [{ label: "Coffee table size guide", href: "/guides/coffee-table-size" }],
      },
    ],
    faqs: [
      { q: "How long should a console table be behind a sofa?", a: "A few inches shorter than the sofa. A 56 or 66 inch console suits a standard 84 to 90 inch sofa, and a 46-inch console suits a loveseat." },
      { q: "How much space do you need in front of an entryway console?", a: "At least 36 inches of clear walkway, which rules out deep consoles in a narrow hallway." },
      { q: "Should a sofa table be taller than the sofa?", a: "No. Keep it level with or just below the sofa back." },
      { q: "What is the table behind a couch called?", a: "A sofa table, which is a console table placed behind the sofa. It is the same narrow 30 to 32 inch high table that goes in an entryway, named for where it sits." },
      { q: "Which console tables have storage?", a: "The Classic console with shelf in 36 and 46 inches, the Grande console with shelf, and the Mid-Century Modern console with storage, which has cabinets with pull-down doors." },
      { q: "How tall is a console table?", a: "30 to 32 inches. The Plank & Beam consoles are 32 inches high and 12 inches deep, apart from the Grande console with shelf, which is 30 inches high." },
    ],
    related: ["console-tables", "console-tables-with-storage", "entryway"],
  },
  {
    slug: "solid-pine-furniture-care",
    title: "How to Care for Solid Pine Furniture in a Canadian Home | Forgali",
    description: "Cleaning, humidity, heat marks, scratches and sun fading: how to keep solid pine dining and living furniture looking right through Canadian winters and summers.",
    h1: "How to Care for Solid Pine Furniture",
    lead: "Solid pine is forgiving. It cleans with a damp cloth, it wears in rather than out, and the only thing it really dislikes is a Canadian winter with the humidity at ten percent. Here is what to do and what to skip.",
    updated: "2026-10-22",
    sections: [
      {
        h2: "Everyday cleaning",
        paragraphs: [
          "Wipe with a soft cloth that is damp, not wet, and dry it after. For sticky spots, a drop of dish soap in warm water. Skip furniture polish, silicone sprays and anything with ammonia or bleach: the finishes on Plank & Beam pieces are low-VOC coatings that do not need polish and can be dulled by solvents. Crumbs and grit on a dining table act like sandpaper under plates, so a quick wipe after meals matters more than any product.",
        ],
      },
      {
        h2: "Humidity, which is the Canadian problem",
        paragraphs: [
          "Wood takes on and gives up moisture with the air. In July a house in Toronto or Montreal can sit at 60 percent humidity and in January, with the furnace on, at 15 percent. Pine moves with that swing: tabletops can show a hairline gap at a panel join in winter and close up in summer. That is normal and not a defect.",
          "Keep the house between 35 and 50 percent humidity year round and the movement is minimal. A humidifier in winter does more for solid wood furniture than any care product. Keep tables away from heat registers, radiators and the direct blast of a wood stove, which dry one side of the wood faster than the other.",
        ],
      },
      {
        h2: "Heat, water and sun",
        paragraphs: [
          "Use trivets under hot pots and coasters under cold glasses. Heat and standing water are the two things that mark a finished wood top. Wipe spills when they happen rather than later. Direct sun through a south window will slowly lighten a Walnut or Pecan finish and yellow a Blonde one; rotate what sits on the table and consider a sheer if the table lives in the sun.",
        ],
      },
      {
        h2: "Scratches and dents",
        paragraphs: [
          "Pine is softer than oak or maple, which is why it is affordable and why it will show a dent from a dropped mug. Most owners treat that as character. For a scratch that shows the raw wood, a wax touch-up stick in a matching tone hides it; for a dent, a damp cloth and a warm iron held over the spot for a few seconds will often raise the fibres. Felt pads under everything that sits on the table, and under the legs of chairs and benches, prevent most of it.",
        ],
      },
      {
        h2: "Assembly and moving",
        paragraphs: [
          "Tighten the bolts a few weeks after assembly, once the joints have settled, and again if a table starts to wobble after a move. The Classic and Modern tables have a three-panel top that comes apart for moving: take it apart rather than carrying a 72-inch table assembled through a doorway. Lift, never drag, and carry tables by the apron or the legs, not by the top.",
        ],
        links: [
          { label: "Assembly guide", href: "/assembly" },
          { label: "Warranty", href: "/warranty" },
          { label: "Dining tables", href: "/category/dining?subcategory=dining-tables" },
        ],
      },
    ],
    faqs: [
      { q: "Can I use furniture polish on Plank & Beam furniture?", a: "No need, and better not. The low-VOC finish just needs a damp cloth. Polish and silicone sprays build up and can dull it." },
      { q: "Why is there a small gap in my tabletop in winter?", a: "Pine shrinks slightly when indoor humidity drops with the furnace on. The gap closes again in summer. Keeping the house at 35 to 50 percent humidity minimises it." },
      { q: "Does solid pine scratch easily?", a: "It is softer than oak, so it will show dents and scratches sooner. Felt pads, coasters and trivets prevent most of it, and small marks can be touched up with a wax stick." },
      { q: "Is the finish safe for a dining table?", a: "Yes. Plank & Beam uses hand-applied, low-VOC finishes. Wipe spills promptly and use trivets under hot dishes." },
    ],
    related: ["dining-tables", "coffee-tables", "sideboards"],
  },
  {
    slug: "plank-and-beam-finishes",
    title: "Plank & Beam Finishes Compared: Pecan, Walnut, Blonde, Black and More | Forgali",
    description: "What each Plank & Beam finish looks like, which collections carry it, and how to match a table, bench, coffee table and sideboard across the dining and living range.",
    h1: "Plank & Beam Finishes Compared",
    lead: "Four core finishes run across almost the whole range, and a few collections add their own. This is what each one looks like, where you can get it, and how to keep a room consistent.",
    updated: "2026-10-22",
    sections: [
      {
        h2: "The four core finishes",
        paragraphs: [
          "Pecan is a warm medium brown with the pine grain showing through, the most popular finish and the safest with a white or grey kitchen. Walnut is darker and cooler, the classic mid-century tone, and reads richer in a room with a lot of light. Blonde is a pale natural pine, the Scandinavian look, and the best choice for keeping a small or dark room bright. Black is a solid painted finish with the grain texture still visible, for a modern or contrasting look.",
          "All four are hand-applied, low-VOC finishes, and all four are available on the Classic, Modern, Mid-Century Modern, Verso, Contour, Forma and Lido collections, which is what makes it possible to match a dining table, chairs, a coffee table and a sideboard across the house.",
        ],
        links: [
          { label: "Dining tables", href: "/category/dining?subcategory=dining-tables" },
          { label: "Coffee tables", href: "/category/living?subcategory=coffee-tables" },
          { label: "Sideboards", href: "/category/living?subcategory=sideboards" },
        ],
      },
      {
        h2: "Wirebrush and Coastal White on the Classic and Modern tables",
        paragraphs: [
          "The Classic and Modern dining tables, benches and sets come in wirebrushed versions of Pecan, Walnut, Blonde and Black. Wirebrushing pulls the softer grain out of the pine before the finish goes on, so the surface has a visible, slightly open texture that looks and feels like reclaimed wood. Seashell Wirebrush is a pale grey-white, and Coastal White is a solid off-white that suits a farmhouse or coastal room. The Grande consoles come in wirebrushed finishes only.",
        ],
        links: [{ label: "Dining sets", href: "/category/dining?subcategory=dining-sets" }],
      },
      {
        h2: "Rustic finishes on Camden",
        paragraphs: [
          "The Camden dining table, bench, console and mantel come in Rustic Barnwood, a weathered grey, Rustic Honey, a warm natural tone, and Rustic Char on the dining pieces. These are the only finishes in the range that leave the knots fully visible, which is the point of the Camden look.",
        ],
        links: [{ label: "Camden mantel shelves", href: "/category/living?subcategory=shelves" }],
      },
      {
        h2: "Oak veneer on Arcata",
        paragraphs: [
          "The Arcata coffee table and console tables are the one collection with a real oak veneer over a solid pine and engineered core, which is what allows the continuous waterfall edge. They come in Cashew, a light oak, Hazelnut, a mid brown, Cerused White, a whitewashed oak with the grain picked out, and Noir, a black oak. They do not share finishes with the pine collections, so treat Arcata as an accent rather than something to match.",
        ],
        links: [{ label: "Console tables", href: "/category/living?subcategory=console-tables" }],
      },
      {
        h2: "Fabric and colour on chairs, stools and the entryway bench",
        paragraphs: [
          "Upholstered chairs pair a wood finish with a seat colour: Ivory on the Brio, Elio and Sereno, Sesame or Toffee on the Loar, Terracotta on the Elio, Marine and Evergreen on the Brio, and Cream, Moss or Charcoal microsuede on the Ernesto armchair. The Chesnee chair takes a washable slipcover in Chocolate, Bone, Concrete, Ocean Blue or Sand. The Mid-Century Modern entryway bench adds White, Clay, Teal, Yellow and Natural to the core four.",
        ],
        links: [
          { label: "Dining chairs", href: "/category/dining?subcategory=dining-chairs" },
          { label: "Entryway benches", href: "/category/living?subcategory=entryway" },
        ],
      },
      {
        h2: "Matching across rooms",
        paragraphs: [
          "Pick one of the four core finishes and stay in it for the big pieces: dining table, sideboard, coffee table, TV stand. Then mix within the same tone family for chairs and stools. Walnut and Black go together, Pecan and Blonde go together, and Black works as an accent against any of the other three. Fabric seats in Ivory or Sesame soften a room that is otherwise all wood.",
        ],
        links: [{ label: "Mid-Century Modern living room furniture", href: "/category/living?subcategory=mid-century-modern" }],
      },
    ],
    faqs: [
      { q: "What is the most popular Plank & Beam finish?", a: "Pecan, a warm medium brown that works with most kitchens and flooring. Walnut is the choice for a darker, mid-century look." },
      { q: "Is Plank & Beam Black a paint or a stain?", a: "A solid painted finish with the wood grain texture still visible, applied the same low-VOC way as the stains." },
      { q: "What does wirebrush mean?", a: "The softer grain is brushed out of the pine before finishing, leaving a textured surface that looks like reclaimed wood. It is available on the Classic and Modern dining pieces and the Grande consoles." },
      { q: "Can I match a dining table and a coffee table?", a: "Yes. Pecan, Walnut, Blonde and Black run across the dining and living collections, so a Modern dining table in Walnut matches a Modern coffee table and sideboard in Walnut." },
    ],
    related: ["dining-tables", "coffee-tables", "sideboards", "mid-century-modern"],
  },
  {
    slug: "tv-stand-size",
    title: "What Size TV Stand Do You Need? 55, 65 and 75 Inch TVs | Forgali",
    description: "How wide and how tall a TV stand should be for a 55, 65 or 75 inch TV: real TV widths, the height that puts the screen at eye level, depth for a soundbar, and when to wall-mount above the stand.",
    h1: "What Size TV Stand Do You Need?",
    lead: "A TV stand should be at least as wide as the TV and should put the middle of the screen near eye level when you sit down. Here are the widths and heights that work for each screen size.",
    updated: "2026-12-08",
    sections: [
      {
        h2: "How wide is a 55, 65 or 75 inch TV?",
        paragraphs: [
          "Screen size is measured corner to corner, so a TV is always narrower than its name. These are the approximate widths of today's widescreen TVs.",
        ],
        bullets: [
          "43-inch TV: about 38 inches wide.",
          "50-inch TV: about 44 inches wide.",
          "55-inch TV: about 48 inches wide.",
          "65-inch TV: about 57 inches wide.",
          "75-inch TV: about 66 inches wide.",
          "85-inch TV: about 74 inches wide.",
        ],
      },
      {
        h2: "How wide should a TV stand be?",
        paragraphs: [
          "At least as wide as the TV, and a few inches wider on each side if the wall allows. A stand that is wider than the screen looks balanced and keeps the corners of the TV from being bumped in a walkway. If your TV sits on two feet near its ends, measure the distance between the feet as well, because both have to land on the top.",
          "The Plank & Beam TV stands are all 59 inches wide. That takes a 65-inch TV with about an inch to spare on each side, a 55-inch TV with about five inches on each side, and anything smaller with room for speakers or a plant. A 75-inch TV is about 66 inches wide and would hang over the ends, so mount it on the wall and use the stand underneath for storage.",
        ],
        links: [{ label: "Solid wood TV stands", href: "/category/living?subcategory=tv-stands" }],
      },
      {
        h2: "How tall should a TV stand be?",
        paragraphs: [
          "The middle of the screen should sit near your eye level when you are seated, which on most sofas is about 40 to 42 inches from the floor. A 65-inch TV is about 32 inches tall and a 55-inch TV about 27, so on its own feet the middle of the screen ends up roughly 16 to 19 inches above the top of the stand.",
          "On a 19-inch stand that puts the middle of the screen at about 35 to 38 inches, which suits a large TV and a low, deep sofa. On a 25-inch stand it sits at about 41 to 44 inches, which suits a 55-inch TV, a higher seat or a room where people also watch from the kitchen. The Contour and Mid-Century Modern TV stands are 19 inches high and the Modern TV stand is 25 inches high.",
        ],
        links: [
          { label: "Modern TV stand, 25 inches high", href: "/product/modern-tv-stand" },
          { label: "Contour TV stand, 19 inches high", href: "/product/contour-tv-stand" },
        ],
      },
      {
        h2: "Depth, shelves and cables",
        paragraphs: [
          "All three stands are 16 inches deep, which is enough for the feet of most TVs up to 65 inches with a soundbar in front. Check the depth of the feet in your TV's manual before you order. The open middle shelf takes a soundbar, a game console or a record player, the shelves behind the two doors adjust to three heights, and cord cutouts in the back keep the cables out of sight.",
        ],
      },
      {
        h2: "Can you use a sideboard as a TV stand?",
        paragraphs: [
          "Yes. A 59-inch sideboard is the same width and depth as the TV stands and has cord cutouts in the back. The difference is height: the sideboards are 30 to 34 inches high, so the screen sits about a foot higher. That works in a bedroom, where you watch from a bed, and in a room where the TV is seen from bar stools or from across an open kitchen. For a sofa a few feet away, the lower TV stands are more comfortable.",
        ],
        links: [{ label: "Sideboards", href: "/category/living?subcategory=sideboards" }],
      },
      {
        h2: "How far should the sofa be from the TV?",
        paragraphs: [
          "A common guide is 1.2 to 1.6 times the screen size. That is about 5.5 to 7.5 feet for a 55-inch TV, 6.5 to 8.5 feet for a 65-inch TV and 7.5 to 10 feet for a 75-inch TV. If the room puts the sofa closer than that, go down a screen size before you go down a stand size.",
        ],
        links: [{ label: "Coffee table size guide", href: "/guides/coffee-table-size" }],
      },
    ],
    faqs: [
      { q: "What size TV stand do I need for a 65 inch TV?", a: "A 65-inch TV is about 57 inches wide, so the stand should be at least 57 inches wide. A 59-inch stand fits it with about an inch to spare on each side." },
      { q: "What size TV stand do I need for a 55 inch TV?", a: "A 55-inch TV is about 48 inches wide. A stand 48 inches or wider works, and a 59-inch stand leaves about five inches on each side." },
      { q: "What size TV stand do I need for a 75 inch TV?", a: "A 75-inch TV is about 66 inches wide, so it needs a stand at least that wide or a wall mount. Over a 59-inch stand, mount the TV on the wall and use the stand below it for storage." },
      { q: "Should a TV stand be wider than the TV?", a: "Yes, if the wall allows. At least as wide as the TV is the minimum, and a few inches wider on each side looks balanced and protects the screen." },
      { q: "How high should a TV stand be?", a: "High enough to put the middle of the screen near seated eye level, about 40 to 42 inches from the floor. For most TVs that means a stand 19 to 25 inches high." },
    ],
    related: ["tv-stands", "sideboards", "coffee-tables"],
  },
  {
    slug: "sideboard-vs-buffet-vs-credenza",
    title: "Sideboard vs Buffet vs Credenza: What Is the Difference? | Forgali",
    description: "Sideboard, buffet and credenza are three names for a long, low storage cabinet. What each name traditionally means, how they differ from a hutch or a console, and the height, depth and width to buy.",
    h1: "Sideboard vs Buffet vs Credenza",
    lead: "They are three names for the same idea: a long, low cabinet with doors. The names come from where the piece traditionally stood, and today most stores use them interchangeably. Size matters more than the label.",
    updated: "2026-12-08",
    sections: [
      {
        h2: "What is the difference between a sideboard, a buffet and a credenza?",
        paragraphs: [
          "A sideboard is a long cabinet with doors and a flat top, traditionally placed against the dining room wall to store dishes and linens. A buffet is a sideboard that is used for serving food, and the name usually stays in the dining room. A credenza is traditionally lower and sleeker, often with sliding or slatted doors and short legs, and is as much at home in a living room or an office as in a dining room.",
          "In practice the same piece gets all three names depending on the room it is in. If it stores dishes and you serve from it, call it a buffet. If it holds records under a turntable, call it a credenza. Choose by height, depth and width, not by the name on the page.",
        ],
        links: [{ label: "Solid wood sideboards and buffets", href: "/category/living?subcategory=sideboards" }],
      },
      {
        h2: "Sideboard vs hutch, console table, TV stand and dresser",
        paragraphs: [
          "The pieces that get confused with a sideboard differ in one clear way each.",
        ],
        bullets: [
          "Hutch: a sideboard with a second cabinet or open shelves standing on top.",
          "Console table: shallower, usually 12 to 14 inches deep, and open underneath or with a single shelf.",
          "TV stand: the same width and depth but lower, about 19 to 25 inches high, so the screen sits at eye level.",
          "Dresser: drawers in place of doors, and usually deeper. It belongs in a bedroom.",
        ],
        links: [
          { label: "Console tables with storage", href: "/category/living?subcategory=console-tables-with-storage" },
          { label: "TV stands", href: "/category/living?subcategory=tv-stands" },
        ],
      },
      {
        h2: "Standard sideboard dimensions",
        paragraphs: [
          "Most sideboards are 30 to 36 inches high, 16 to 20 inches deep and 48 to 72 inches wide. A top at or just above dining table height, which is 30 inches, is comfortable to serve from while standing.",
          "The Plank & Beam sideboards are 59 inches wide, 16 inches deep and 30 inches high. The Modern 3-door sideboard is taller at 34 inches, and the Mid-Century Modern 2-door sideboard also comes in a 49-inch width for a shorter wall.",
        ],
      },
      {
        h2: "How to size a sideboard for your dining room",
        paragraphs: [
          "Measure the wall, then measure from the wall to the edge of the dining table. You need about 36 inches between the front of the sideboard and the table so a chair can be pulled out with the doors still able to open. A 16-inch-deep sideboard is the easiest depth to fit in a narrow dining room for that reason.",
          "For width, leave at least a few inches of wall showing at each end. A 59-inch sideboard sits well beside a 72 to 94 inch table, and the 49-inch width suits a kitchen table or a condo dining area.",
        ],
        links: [{ label: "Dining table size guide", href: "/guides/dining-table-size" }],
      },
      {
        h2: "Two doors or three?",
        paragraphs: [
          "The two-door sideboards have an open shelf in the middle for a lamp, a speaker or a coffee machine, with closed storage on each side. The three-door sideboards are closed all the way across, which hides more and looks calmer. Behind every door the shelf adjusts to three heights.",
          "The Modern sideboards have soft-close doors. The Contour and Mid-Century Modern sideboards have slatted doors that push to open, and the Mid-Century Modern ones stand on tapered legs.",
        ],
        links: [{ label: "Finishes compared", href: "/guides/plank-and-beam-finishes" }],
      },
    ],
    faqs: [
      { q: "Is a sideboard the same as a buffet?", a: "Yes, for practical purposes. A buffet is a sideboard used in a dining room for serving food. The furniture is the same." },
      { q: "What is a credenza?", a: "A long, low storage cabinet with doors, traditionally a little lower and sleeker than a sideboard, used in living rooms and offices as well as dining rooms." },
      { q: "How tall should a sideboard be?", a: "30 to 36 inches. At or just above the height of the dining table, which is 30 inches, is comfortable for serving." },
      { q: "How deep is a sideboard?", a: "Usually 16 to 20 inches. The Plank & Beam sideboards are 16 inches deep, which suits narrow dining rooms and hallways." },
      { q: "Can a sideboard be used as a TV stand?", a: "Yes. A 59-inch sideboard holds a TV up to 65 inches and has cord cutouts in the back. It is 30 to 34 inches high, so the screen sits higher than on a TV stand." },
    ],
    related: ["sideboards", "tv-stands", "dining-tables", "console-tables-with-storage"],
  },
  {
    slug: "entryway-bench-size",
    title: "Entryway Bench Size Guide: Height, Depth and Length | Forgali",
    description: "How high, how deep and how long an entryway bench should be, how much hallway to leave in front of it, where the boots go, and how to size a bench for the end of a bed.",
    h1: "What Size Entryway Bench Do You Need?",
    lead: "An entryway bench should be chair height, shallow enough to walk past and long enough for the people who use the door at the same time. These are the measurements that matter.",
    updated: "2026-12-08",
    sections: [
      {
        h2: "Standard entryway bench dimensions",
        paragraphs: [
          "A comfortable bench seat is 17 to 19 inches high, the same as a dining chair, so you can sit and stand without effort while pulling on boots. Depth runs 14 to 17 inches, and lengths run from about 36 to 60 inches.",
          "The Mid-Century Modern entryway bench is 17.5 inches high and 16.5 inches deep, in 41.25 and 56.25 inch lengths. The frame is solid pine and birch and is rated to 275 pounds.",
        ],
        links: [{ label: "Entryway benches", href: "/category/living?subcategory=entryway" }],
      },
      {
        h2: "How long should an entryway bench be?",
        paragraphs: [
          "Allow 20 to 24 inches of bench per adult. The 41-inch bench seats one adult with a bag beside them, or two people side by side. The 56-inch bench seats two adults who are both tying laces, or an adult and two children.",
          "Measure the wall and leave a few inches clear at each end, and check that the door swings fully open without touching the bench.",
        ],
      },
      {
        h2: "How much hallway do you need?",
        paragraphs: [
          "Keep about 36 inches of clear floor in front of the bench so two people can pass and someone can walk by while another person is sitting. With a 16.5-inch bench that means a hallway about 52 inches wide or more.",
          "In a narrower hall, use a slimmer bench. The solid wood dining benches are about 14 inches deep and 17.75 inches high, in lengths from 46 to 86 inches, and work just as well by the door.",
        ],
        links: [{ label: "Dining benches", href: "/category/dining?subcategory=dining-benches" }],
      },
      {
        h2: "Where do the boots go?",
        paragraphs: [
          "The entryway bench is an open slatted bench on legs, with clear floor underneath for a boot tray or a row of shoes. In winter a tray under the bench keeps salt and meltwater off the floor. Wipe the bench itself when it gets wet.",
          "For storage you can close a door on, put a console table with storage on the opposite wall. The Mid-Century Modern console with storage is 46.25 inches wide and only 12.75 inches deep, with pull-down cabinets for shoes and mail, and a top for keys.",
        ],
        links: [
          { label: "Console tables with storage", href: "/category/living?subcategory=console-tables-with-storage" },
          { label: "Console table sizing guide", href: "/guides/console-table-behind-sofa" },
        ],
      },
      {
        h2: "A bench for the end of the bed",
        paragraphs: [
          "The same bench works at the foot of a bed. Choose one a few inches narrower than the mattress and no higher than the top of it. A queen mattress is 60 inches wide, which suits the 56-inch bench, and a double is 54 inches wide, which suits the 41-inch bench.",
        ],
      },
      {
        h2: "Finishes",
        paragraphs: [
          "Both lengths come in Natural, White, Black, Pecan, Walnut, Teal and Clay, and the 56-inch bench also comes in Yellow. Every finish is low-VOC. The bench can also sit on a covered porch, out of direct rain and sun.",
        ],
        links: [{ label: "Mid-century modern furniture", href: "/category/living?subcategory=mid-century-modern" }],
      },
    ],
    faqs: [
      { q: "What is the standard height of an entryway bench?", a: "17 to 19 inches, the same as a dining chair seat. The Mid-Century Modern entryway bench is 17.5 inches high." },
      { q: "How deep should an entryway bench be?", a: "14 to 17 inches. Deeper is more comfortable to sit on, shallower is easier to walk past. Leave about 36 inches of clear floor in front." },
      { q: "How long should an entryway bench be?", a: "Allow 20 to 24 inches per adult. A 41-inch bench suits one or two people and a 56-inch bench seats two adults comfortably." },
      { q: "How much weight does the entryway bench hold?", a: "The Mid-Century Modern entryway bench is rated to 275 pounds in both lengths." },
      { q: "Can I use a dining bench in an entryway?", a: "Yes. The dining benches are about 14 inches deep, slimmer than the entryway bench, which helps in a narrow hallway." },
    ],
    related: ["entryway", "console-tables-with-storage", "dining-benches"],
  },
  {
    slug: "side-table-height",
    title: "How Tall Should a Side Table Be? End Table Height Guide | Forgali",
    description: "The right side table height next to a sofa, an armchair or a bed, how wide and deep an end table should be, and how tall the lamp on it should stand.",
    h1: "How Tall Should a Side Table Be?",
    lead: "A side table should be level with the arm of the sofa or up to two inches below it. For most sofas that is 22 to 26 inches. Here is how to measure, and what changes beside a chair or a bed.",
    updated: "2026-12-08",
    sections: [
      {
        h2: "Side table height next to a sofa",
        paragraphs: [
          "Measure from the floor to the top of the sofa arm. The table top should be at that height or one to two inches lower, so you can put a cup down without lifting your elbow or reaching down. A table that stands higher than the arm looks awkward and is easy to knock.",
          "Most sofa arms are 22 to 26 inches high, which is why 24 inches is the most common side table height.",
        ],
        links: [{ label: "Solid wood side tables", href: "/category/living?subcategory=side-tables" }],
      },
      {
        h2: "Next to an armchair, a low sofa or a bed",
        paragraphs: [
          "Beside an armchair, use the same rule: level with the arm or just below. Beside a low or armless sofa there is no arm to match, so go a few inches above the seat cushion, which usually means a table 17 to 20 inches high.",
          "Beside a bed, the table top should be level with the top of the mattress or up to two or three inches higher, so a glass or a phone is easy to reach lying down. With most beds that is 24 to 28 inches.",
        ],
        links: [{ label: "Nightstands", href: "/category/accessories?subcategory=nightstands" }],
      },
      {
        h2: "Side table heights in the Plank & Beam range",
        paragraphs: [
          "Most of the range is 24 inches high, with a lower and a higher option.",
        ],
        bullets: [
          "17.75 inches: the Verso round side table, 24 inches across, for a low sofa or a lounge chair.",
          "24 inches: the Classic, Modern, Contour, Forma and Mid-Century Modern side tables, in a 25 by 14.75 inch rectangle or a 20.25 inch square.",
          "25.5 inches: the Mid-Century Modern side table and the Mid-Century Modern side table with storage, for sofas with higher arms.",
        ],
        links: [{ label: "Mid-century modern side tables", href: "/category/living?subcategory=mid-century-modern" }],
      },
      {
        h2: "How wide and deep should a side table be?",
        paragraphs: [
          "No deeper than the sofa, so the front of the table does not stick out past the front of the arm. The 25 by 14.75 inch rectangular tables fit a tight gap between a sofa and a wall. A 20.25 inch square gives a lamp and a drink their own space.",
          "Where two sofas, or a sofa and a loveseat, meet in an L, a corner table fills the gap and serves both seats. The Modern square corner table is 32 by 32 inches and 24 inches high.",
        ],
      },
      {
        h2: "How tall should the lamp be?",
        paragraphs: [
          "Add the height of the table and the lamp together and aim for 58 to 64 inches from the floor to the top of the lamp. That puts the bottom of the shade near eye level when you are seated, so the bulb does not shine in your eyes. On a 24-inch table that means a lamp 34 to 40 inches tall counting the shade, or a shorter one on a taller table.",
        ],
        links: [{ label: "Coffee table size guide", href: "/guides/coffee-table-size" }],
      },
    ],
    faqs: [
      { q: "How tall should a side table be next to a couch?", a: "Level with the arm of the couch or up to two inches lower. Most couch arms are 22 to 26 inches high." },
      { q: "Should a side table be higher or lower than the sofa arm?", a: "Level or slightly lower. A table higher than the arm is awkward to reach over and easy to knock." },
      { q: "What is the standard end table height?", a: "22 to 26 inches, and most often 24 inches." },
      { q: "What is the difference between a side table and an end table?", a: "None in practice. End table is the older name for a table at the end of a sofa, and side table covers the same piece anywhere in the room." },
      { q: "How tall should a side table be next to a bed?", a: "Level with the top of the mattress or up to two or three inches higher, usually 24 to 28 inches." },
    ],
    related: ["side-tables", "coffee-tables", "round-coffee-tables"],
  },
  {
    slug: "mantel-shelf-height",
    title: "Mantel Shelf Height: How High to Hang a Floating Mantel | Forgali",
    description: "Standard mantel height, the clearance to check above a fireplace, how long a mantel should be for your firebox, how to hang a floating mantel and how far below a TV it should sit.",
    h1: "How High Should a Mantel Shelf Be?",
    lead: "Most mantels sit about 54 inches from the floor. The exact height depends on your fireplace, your ceiling and whether a TV goes above it. This is how to work it out before you drill.",
    updated: "2026-12-08",
    sections: [
      {
        h2: "Standard mantel height",
        paragraphs: [
          "In a room with an 8-foot ceiling, the usual height is about 54 inches from the floor to the top of the mantel, and most mantels fall between 50 and 60 inches. With a higher ceiling or a taller fireplace, the mantel can go up in proportion. Tape a strip of painter's tape on the wall at the height you plan and look at it from the sofa before you commit.",
        ],
        links: [{ label: "Solid pine mantel shelves", href: "/category/living?subcategory=shelves" }],
      },
      {
        h2: "Clearance above the fireplace",
        paragraphs: [
          "A wood mantel has to sit far enough above the fire that it does not overheat. A common rule for a wood-burning fireplace is at least 12 inches from the top of the firebox opening to the underside of the mantel, and more the further the mantel sticks out. Gas and electric fireplaces each publish their own mantel clearances.",
          "The installation manual for your fireplace and your local building code are the numbers to follow, and they overrule any rule of thumb. The Camden mantel is solid pine, 8 inches deep and 5 inches tall, so use those figures when you read the clearance chart.",
        ],
      },
      {
        h2: "How long should a mantel be?",
        paragraphs: [
          "At least as wide as the firebox opening, and a few inches longer on each side looks right. If the fireplace has a tile or stone surround, matching the width of the surround is the simplest answer.",
        ],
        bullets: [
          "48-inch mantel: a fireplace up to about 42 inches wide, or a short wall.",
          "60-inch mantel: a standard fireplace opening.",
          "72-inch mantel: a wide fireplace, or a wall with a large TV above.",
        ],
      },
      {
        h2: "A TV above the mantel",
        paragraphs: [
          "Leave 6 to 12 inches between the top of the mantel and the bottom of the TV, and check the TV maker's guidance on heat. A TV above a mantel sits higher than eye level, so a tilting wall mount makes it more comfortable to watch. For a 65-inch TV, which is about 57 inches wide, the 60 and 72 inch mantels both run past the edges of the screen.",
        ],
        links: [{ label: "TV stand size guide", href: "/guides/tv-stand-size" }],
      },
      {
        h2: "How to hang a floating mantel",
        paragraphs: [
          "The Camden mantel comes with a wooden wall bracket. Mark the height, find the wall studs, level the bracket and fasten it with the four screws, then slide the mantel over the bracket. On brick or stone, use masonry anchors made for the wall. The 72-inch mantel weighs just under 22 pounds, so a second pair of hands helps when you lift it into place.",
        ],
      },
      {
        h2: "Using a mantel as a floating shelf",
        paragraphs: [
          "No fireplace is needed. Mounted on any wall, the mantel is a deep floating shelf for books, plants and photos. Hang it at about 57 to 60 inches so what sits on it is at eye level, or 8 to 10 inches above the back of a sofa. It comes in Rustic Barnwood and Rustic Honey, with the knots and grain left showing.",
        ],
      },
    ],
    faqs: [
      { q: "What is the standard height for a mantel shelf?", a: "About 54 inches from the floor to the top of the mantel with an 8-foot ceiling. Most sit between 50 and 60 inches." },
      { q: "How far above a fireplace should a wood mantel be?", a: "A common rule is at least 12 inches above the firebox opening, and more for a deeper mantel. Follow the clearances in your fireplace's installation manual and your local building code." },
      { q: "How long should a mantel be?", a: "At least as wide as the firebox opening, and ideally a few inches longer on each side or the same width as the surround." },
      { q: "How do you hang a floating mantel?", a: "Fasten the included wooden bracket to the wall studs with four screws, check it is level, then slide the mantel over the bracket." },
      { q: "Can I hang a mantel without a fireplace?", a: "Yes. It works as a floating shelf on any wall, above a sofa, a console table or a TV." },
    ],
    related: ["shelves", "tv-stands"],
  },
  {
    slug: "mid-century-modern-furniture",
    title: "Mid-Century Modern Furniture: What It Is and How to Get the Look | Forgali",
    description: "What makes furniture mid-century modern, how to recognise it, which wood tones and colours suit it, and how to furnish a living room, entryway and dining room in the style with solid wood.",
    h1: "Mid-Century Modern Furniture: What It Is and How to Get the Look",
    lead: "Mid-century modern is the tapered-leg, clean-lined furniture of the 1950s and 60s. It is still popular because it is simple, light on its feet and easy to live with. Here is how to recognise it and how to furnish a room with it.",
    updated: "2026-12-08",
    sections: [
      {
        h2: "What makes furniture mid-century modern?",
        paragraphs: [
          "The style comes from the years after the Second World War, roughly the mid-1940s to the late 1960s, when designers set out to make furniture that was simple, practical and affordable to produce. The pieces are low and light, with little decoration, and the wood is the main feature.",
        ],
        bullets: [
          "Tapered legs, often set at a slight angle.",
          "Clean, straight lines with softened edges and no carving.",
          "Low profiles that keep sight lines open.",
          "Warm wood tones, with walnut the best known.",
          "Slatted or flat cabinet doors without visible handles.",
          "Furniture raised off the floor, so the room feels larger.",
        ],
        links: [{ label: "Mid-century modern furniture", href: "/category/living?subcategory=mid-century-modern" }],
      },
      {
        h2: "Wood tones and colours",
        paragraphs: [
          "Original pieces were usually teak, walnut or rosewood. The Plank & Beam Mid-Century Modern collection is knot-free solid pine with a low-VOC finish in Walnut, Pecan, Blonde or Black. Walnut is the closest to the period look, Pecan is warmer and lighter, and Black suits a more graphic room. One piece, the side table with storage, is melamine.",
          "The style pairs wood with a few strong colours: mustard yellow, teal, burnt orange and olive, against white or off-white walls. One or two colour accents are enough.",
        ],
        links: [{ label: "Finishes compared", href: "/guides/plank-and-beam-finishes" }],
      },
      {
        h2: "The living room",
        paragraphs: [
          "Start with the coffee table. The Mid-Century Modern coffee table is 17.75 inches high and comes as a 40.25 by 20 inch or a 48 by 24 inch rectangle, or a 36-inch round. Add a side table or two, then a long, low piece on the main wall: the 59-inch TV stand, which is 19 inches high with two slatted doors, or a sideboard in a 49 or 59 inch width.",
        ],
        links: [
          { label: "Coffee tables", href: "/category/living?subcategory=coffee-tables" },
          { label: "Sideboards", href: "/category/living?subcategory=sideboards" },
          { label: "TV stand size guide", href: "/guides/tv-stand-size" },
        ],
      },
      {
        h2: "The entryway and the dining room",
        paragraphs: [
          "By the door, the slatted entryway bench comes in 41 and 56 inch lengths, and this is the place for colour: it is made in Teal and Clay as well as the wood tones. The console with storage, 46.25 inches wide and 12.75 inches deep, hides shoes and mail behind pull-down doors.",
          "In the dining room, the Mid-Century Modern dining table is 72 by 35.75 inches and seats six, with a 48 by 32 inch kitchen table for four. The matching dining bench is 58.75 inches long, in Walnut or Black.",
        ],
        links: [
          { label: "Entryway bench size guide", href: "/guides/entryway-bench-size" },
          { label: "Mid-Century Modern dining tables and benches", href: "/category/dining?subcategory=mid-century-modern" },
        ],
      },
      {
        h2: "How to keep it from looking like a showroom",
        paragraphs: [
          "A room where every piece matches looks like a catalogue page. Keep one wood tone across the large pieces, then break it up: a black side table next to a walnut coffee table, a bench in a colour, a sofa and a rug from a different decade. Leave the legs showing, because the space under the furniture is part of the look. Hang art a little lower than usual to suit the low furniture.",
        ],
      },
      {
        h2: "Mid-century modern in a small space",
        paragraphs: [
          "The style suits condos and small living rooms because the furniture is shallow, low and raised on legs, so more floor shows. The smaller sizes in the collection are the 40-inch coffee table, the 49-inch sideboard, the 41-inch entryway bench and the 48-inch kitchen table.",
        ],
        links: [{ label: "Coffee table size guide", href: "/guides/coffee-table-size" }],
      },
    ],
    faqs: [
      { q: "What years are mid-century modern?", a: "Roughly the mid-1940s to the late 1960s, with the 1950s and early 60s at the centre." },
      { q: "What is the difference between mid-century modern and Scandinavian furniture?", a: "They overlap. Scandinavian design leans to paler woods, lighter colours and softer shapes. Mid-century modern leans to darker woods such as walnut, with stronger colour accents." },
      { q: "What wood is mid-century modern furniture made of?", a: "Original pieces were mostly teak, walnut and rosewood. The Plank & Beam Mid-Century Modern collection is knot-free solid pine in Walnut, Pecan, Blonde and Black finishes." },
      { q: "What colours go with mid-century modern furniture?", a: "White or off-white walls, warm wood, and accents in mustard, teal, burnt orange or olive." },
      { q: "Is the Mid-Century Modern collection solid wood?", a: "Yes, apart from the side table with storage, which is melamine. The cabinets are solid pine with engineered wood back panels." },
    ],
    related: ["mid-century-modern", "entryway", "coffee-tables"],
  },
]

/** Shop links a guide can point at (dining & living subcategory pages). */
export const RELATED_LINKS: Record<string, { label: string; href: string }> = {
  "dining-tables": { label: "Dining tables", href: "/category/dining?subcategory=dining-tables" },
  "round-dining-tables": { label: "Round & oval dining tables", href: "/category/dining?subcategory=round-dining-tables" },
  "kitchen-tables": { label: "Kitchen tables", href: "/category/dining?subcategory=kitchen-tables" },
  "dining-chairs": { label: "Dining chairs", href: "/category/dining?subcategory=dining-chairs" },
  "dining-benches": { label: "Dining benches", href: "/category/dining?subcategory=dining-benches" },
  "bar-counter-chairs": { label: "Counter & bar stools", href: "/category/dining?subcategory=bar-counter-chairs" },
  "counter-stools": { label: "Counter stools", href: "/category/dining?subcategory=counter-stools" },
  "bar-stools": { label: "Bar stools", href: "/category/dining?subcategory=bar-stools" },
  "dining-sets": { label: "Dining sets", href: "/category/dining?subcategory=dining-sets" },
  "coffee-tables": { label: "Coffee tables", href: "/category/living?subcategory=coffee-tables" },
  "round-coffee-tables": { label: "Round coffee tables", href: "/category/living?subcategory=round-coffee-tables" },
  "console-tables": { label: "Console tables", href: "/category/living?subcategory=console-tables" },
  "console-tables-with-storage": { label: "Console tables with storage", href: "/category/living?subcategory=console-tables-with-storage" },
  "side-tables": { label: "Side tables", href: "/category/living?subcategory=side-tables" },
  "sideboards": { label: "Sideboards", href: "/category/living?subcategory=sideboards" },
  "tv-stands": { label: "TV stands", href: "/category/living?subcategory=tv-stands" },
  "shelves": { label: "Mantel shelves", href: "/category/living?subcategory=shelves" },
  "entryway": { label: "Entryway benches", href: "/category/living?subcategory=entryway" },
  "mid-century-modern": { label: "Mid-Century Modern living", href: "/category/living?subcategory=mid-century-modern" },
};

const SITE = "https://www.forgali.com";

// Own-property lookup so a URL slug like "constructor" can't hit the prototype.
/**
 * The guides in `locale`, in GUIDES order. French guides come from the copy
 * registered in src/i18n/editorial.ts; a guide without a translation keeps its
 * English text.
 */
export const guidesFor = (locale: Locale = "en"): Guide[] => {
  const fr = locale === "fr" ? frenchEditorial()?.guides : undefined;
  if (!fr) return GUIDES;
  return GUIDES.map((g) => fr.find((f) => f.slug === g.slug) ?? g);
};

export const getGuide = (slug: string | undefined, locale: Locale = "en"): Guide | null => {
  if (!slug) return null;
  return guidesFor(locale).find((g) => g.slug === slug) ?? null;
};

export const relatedLinks = (g: Guide, locale: Locale = "en") =>
  g.related
    .filter((k) => Object.prototype.hasOwnProperty.call(RELATED_LINKS, k))
    .map((k) => {
      const label = locale === "fr" ? ownEntry(frenchEditorial()?.relatedLabels, k) : null;
      return label ? { ...RELATED_LINKS[k], label } : RELATED_LINKS[k];
    });

export const guidesIndexSeo = (locale: Locale = "en") => {
  const fr = locale === "fr" ? frenchEditorial()?.guidesIndex : undefined;
  return fr ? { ...GUIDES_INDEX_SEO, ...fr } : GUIDES_INDEX_SEO;
};

/**
 * The subcategory views a guide shops from, as (category, slug) pairs, so
 * GuidePage and middleware.ts pick the same products to show under "Shop the
 * pieces in this guide": the first GUIDE_PICKS_PER_VIEW of each view, in the
 * category's own (available-first) order, GUIDE_PICKS_MAX in all.
 */
export const guideShopViews = (g: Guide): Array<{ category: string; subcategory: string }> =>
  relatedLinks(g).flatMap((l) => {
    const m = l.href.match(/^\/category\/([a-z-]+)\?subcategory=([a-z-]+)$/);
    return m ? [{ category: m[1], subcategory: m[2] }] : [];
  });
export const GUIDE_PICKS_PER_VIEW = 3;
export const GUIDE_PICKS_MAX = 8;

/**
 * Guides for a product page: the guides whose "Shop" links include the
 * product's breadcrumb subcategory, topped up (dining and living only) from
 * the category's general sizing, finish and care guides, PRODUCT_GUIDES_MAX
 * in all. Bed categories get none — the guides are dining & living copy.
 * Shared by ProductPage and middleware.ts so the hydrated page and the crawler
 * body list the same guides in the same order. Why: Search Console (2026-11-17)
 * has the guides earning 1,255 impressions at positions 13–60 with inbound
 * links only from the category pages and the footer; the 298 product pages
 * carried none.
 */
export const PRODUCT_GUIDES_MAX = 3;
const PRODUCT_GUIDE_FALLBACK: Record<string, string[]> = {
  dining: ["dining-table-size", "plank-and-beam-finishes", "solid-pine-furniture-care"],
  living: ["coffee-table-size", "plank-and-beam-finishes", "solid-pine-furniture-care"],
};
export const guidesForProduct = (
  category: string | null,
  subcategory: string | null,
  locale: Locale = "en",
): Guide[] => {
  const all = guidesFor(locale);
  // Guides written for this subcategory (it is their first Shop link) lead,
  // ahead of general guides that only mention it; the sort is stable.
  const out: Guide[] = subcategory
    ? all.filter((g) => g.related.includes(subcategory)).sort(
        (a, b) => Number(b.related[0] === subcategory) - Number(a.related[0] === subcategory),
      )
    : [];
  const fallback =
    category && Object.prototype.hasOwnProperty.call(PRODUCT_GUIDE_FALLBACK, category)
      ? PRODUCT_GUIDE_FALLBACK[category]
      : [];
  for (const slug of fallback) {
    if (out.length >= PRODUCT_GUIDES_MAX) break;
    const g = all.find((x) => x.slug === slug);
    if (g && !out.includes(g)) out.push(g);
  }
  return out.slice(0, PRODUCT_GUIDES_MAX);
};

/**
 * Article + BreadcrumbList + FAQPage for one guide. Shared by GuidePage and
 * middleware.ts so the injected and hydrated schema are byte-identical.
 */
export const guideJsonLd = (g: Guide): Array<Record<string, unknown>> => [
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.h1,
    description: g.description,
    dateModified: g.updated,
    datePublished: g.updated,
    mainEntityOfPage: `${SITE}/guides/${g.slug}`,
    author: { "@type": "Organization", name: "Forgali", url: SITE },
    publisher: { "@type": "Organization", name: "Forgali", url: SITE },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Forgali", item: SITE },
      { "@type": "ListItem", position: 2, name: "Buying Guides", item: `${SITE}/guides` },
      { "@type": "ListItem", position: 3, name: g.h1, item: `${SITE}/guides/${g.slug}` },
    ],
  },
  faqPageJsonLd(g.faqs),
];

export const GUIDES_INDEX_SEO = {
  title: "Furniture Buying Guides – Sizing, Seating & Care | Forgali",
  description:
    "Plain-language guides to choosing solid wood furniture in Canada: dining table size, bench vs chairs, counter vs bar stools, coffee, console and side table sizing, TV stands, sideboards, entryway benches, mantels, pine care and finishes.",
  path: "/guides",
  h1: "Furniture Buying Guides",
  lead: "Short, practical answers to the sizing and layout questions people ask before buying solid wood furniture, with the measurements that matter.",
};
