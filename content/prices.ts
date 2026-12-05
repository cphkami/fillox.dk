import type { ImageRef, Link, PriceValue } from "./types";
import { site } from "@/config/site";
import { photos } from "./photos";
import { routes } from "./routes";

/**
 * Priser page (design 6b desktop, mp mobile).
 *
 * Prices are numbers (render with formatPriceValue / formatPrice from lib).
 * The desktop cards render prices uppercase via CSS ("999 KR", "GRATIS"); the
 * data stores the natural case.
 */

export type PriceListRow = {
  label: string;
  /** Small secondary text after the label, e.g. "pr. område". */
  note?: string;
  price: PriceValue;
  /** Treatment the row belongs to (optional link target). */
  treatmentSlug?: string;
  /**
   * Section or item id on that treatment's page when the row is about one part of it, e.g. "lip-flip"
   * → /behandlinger/andre-behandlingsmuligheder#lip-flip (npm run check:market checks it exists).
   */
  treatmentAnchor?: string;
};

export type PriceCard = {
  /** Anchor id on /priser (#fillers) and chip target on mobile. */
  id: string;
  title: string; // "Fillers"
  /** Right-aligned card label (desktop), e.g. "HYALURONSYRE" (stored as shown; already uppercase). */
  eyebrow: string;
  /** Mobile jump-chip label, e.g. "Fillers". */
  chipLabel: string;
  /** Treatment category this card maps to (content/navigation.ts), if any. */
  categorySlug?: string;
  rows: PriceListRow[];
  /** A line under the card's rows on /priser (the laser card: `laserOnlineBookingNote`). */
  note?: string;
};

/**
 * The owner's line on the live fillox.dk/priser, right under "Laser hårfjerning" (fetched
 * 2026-11-30: "Vær opmærksom på, at der først åbnes for online booking af laser hårfjerning den 1.
 * Jan 2027."), shortened. Under the laser card on /priser, in the price card of the two laser pages
 * (content/treatments.ts → pricesIntro), in the laser packages on /behandlinger/for-maend
 * (content/pages/men.ts → laserPackages.intro), under the /booking intro (content/layout.ts →
 * booking.laserNote), in the hero of the two laser pages (content/treatments.ts → detail.heroNote:
 * under the buttons from 2026-12-04, a box under the lead since 2026-12-06), and since 2026-12-06 in
 * the laser row on /behandlinger/for-maend and the laser card on /ny-hos-fillox. Since 2026-12-06 Alberte's text (forwarded by the owner, verbatim:
 * "Øverst på siden under laser skal det fortsat stå tydeligt: Fillox tilbyder endnu ikke
 * laserhårfjerning. Vi åbner først for behandling og booking, når den nødvendige registrering hos
 * Styrelsen for Patientsikkerhed er på plads."), and the laser pages take no bookings
 * (`detail.bookingClosed`). Was "Online booking af laser hårfjerning åbner 1. januar 2027.". When
 * the registration is in place, set it to `undefined` and remove `bookingClosed` from the two laser
 * pages: every place then drops it (README → "Efter lancering").
 */
export const laserOnlineBookingNote: string | undefined =
  "Fillox tilbyder endnu ikke laserhårfjerning. Vi åbner først for behandling og booking, når den nødvendige registrering hos Styrelsen for Patientsikkerhed er på plads.";

/** `text` followed by the laser booking line while there is one. */
export const withLaserBookingNote = (text: string) => [text, laserOnlineBookingNote].filter(Boolean).join(" ");

/**
 * Credit warning, shown wherever the site mentions instalments or financing (the payment can be
 * split through the third-party lender Sundhed+, README → "Sundhed+"). The owner, 2026-12-01: "Vi
 * skriver del betaling op i rater. Men der skal står advarsel at det koster penge at låne penge
 * agtig. Nye finanslov mm", then the exact text: "Advarsel! Lån med omtanke - det koster penge. så
 * længe det står de forskellige steder, burde det vær ok". The EU consumer credit directive
 * (2023/2225), in Danish law markedsføringsloven § 18, stk. 1 (lov nr. 1322 af 20/11/2025, in
 * force 20 November 2026), requires all credit marketing to carry a clear and prominent warning
 * that borrowing money costs money; Forbrugerombudsmanden's guidance (November 2026, box 4.2) lists
 * the owner's wording as accepted. The wording is the owner's, with Danish typesetting only: an en
 * dash with a no-break space before it, so the dash never starts a line, and one in "koster
 * penge", so "penge." never sits alone on a line.
 *
 * The places (ARCHITECTURE.md → "Credit warning"): the /priser financing box
 * (`pricesPage.financing.warning`) and trust band (`pricesPage.trustNote`, a line under the
 * points, one of them "Finansiering mulig"), the desktop "Priser" dropdown's financing teaser
 * (components/layout/menuData.ts), the footer's financing strip on every page (content/layout.ts →
 * footer.financing, 2026-12-03) and /finansiering (content/pages/financing.ts: under the intro, in
 * the side card and in the meta description). Until 2026-12-03 also under the hero facts of five
 * treatment pages that showed "Finansiering: Via Sundhed+"; the owner: "Advarsel! Lån med omtanke –
 * det koster penge på Hage mm giver ikke mening", so no treatment page mentions financing any more
 * (their facts are duration, longevity or the number of treatments, and recovery, as on the others). Any new mention of
 * instalments or financing takes this line too, and copy that explains the financing names the lender and the
 * credit approval (see `pricesPage.financing`). No cost figures are shown anywhere.
 */
export const creditWarning = "Advarsel! Lån med omtanke – det koster penge.";

const kr = (
  amount: number,
  treatmentSlug?: string,
  treatmentAnchor?: string,
): Pick<PriceListRow, "price" | "treatmentSlug" | "treatmentAnchor"> => ({
  price: { kind: "amount", amount },
  ...(treatmentSlug ? { treatmentSlug } : {}),
  ...(treatmentAnchor ? { treatmentAnchor } : {}),
});

/**
 * The two pages of the Rynkebehandling card (content/treatments.ts): the hub, and the page for the
 * other areas, whose sections the rows point to (lip flip, gummy smile, mundvige, tyggemuskler,
 * platysma, svedtendens). The hub's "fra" price is the lowest row tagged with it.
 */
const WRINKLES = "rynkebehandling";
const OTHER = "andre-behandlingsmuligheder";

const FREE: PriceValue = { kind: "free", label: "gratis" };

/**
 * Live: the Botox area packages are "Gældende for områderne: Pande, bekymringsrynke, kragetæer,
 * platysma bånd, nefertiti lift, gummy smile, lip flip, rygerynker, nedgående mundvige, nose
 * slimming, bunny lines & brynløft", i.e. the single areas listed above them, not the "Øvrige
 * Botox behandlinger" (tyggemuskler, hyperhidrose, Traptox) below.
 * Notes never wrap next to their label (from 768px); on phones a note has its own line, so keep it
 * short enough for a 320px screen (it wraps there only when the user enlarges text spacing).
 */
export const BOTOX_PACKAGE_NOTE = "gælder områderne ovenfor";

/** Live: "Vælg mellem; Kindben, Hage, pre-jowl, nasolabial linjer & kæbelinjer". */
const AREAS_4ML = "kindben, hage, kæbelinje m.fl.";

/**
 * The price list of the live fillox.dk/priser (fetched 2026-10-01; every amount re-checked
 * against the live list on 2026-11-24, after it changed on 2026-11-17: Opløsning af filler 899 → 999,
 * Microneedling 999 / 2.499 → 1.200 / 3.000): every priced row, in the live order, in the
 * design's card structure. The live sub-headings ("Andre fillerpriser (op til
 * 1 ml)", "Øvrige Botox behandlinger", "Ansigt", "Arme" …) have no place in a card, so their
 * rows follow each other in the same order, with the sub-heading's condition as a note where it
 * changes the price ("op til 1 ml", the area packages). The live "Mænd" and "Pakkepriser" laser
 * lists are cards of their own (a single laser card would be ~50 rows); since 2026-11-26 the "Mænd"
 * list is "Laserpakker, overkrop", for everyone, and "Laserpakker" has three rows less (see there).
 *
 * Counts and their unit are joined by a no-break space ("1 behandling") so a long label
 * never ends a line on the bare number.
 *
 * Not shown, needs Fillox: Sunekos 1200, Sunekos Body and Sunekos Cell are listed live
 * without a price. The cancellation fees are not a price card: they are on /handelsbetingelser
 * (content/pages/legal.ts: 500 kr for a treatment, 250 kr for a consultation, cancelled less
 * than 24 hours before). Open question for Fillox: the live sources disagree on a no-show
 * (/priser: a flat 500 kr; handelsbetingelser: 100% of the booking, also for a cancellation
 * later than 6 hours before), and the /priser rule that only weekdays count (a Monday
 * appointment must be cancelled by the Friday before) is on neither new page.
 *
 * `treatmentSlug` links a row to its treatment page and gives that treatment its "fra" price
 * (content/treatments.ts reads the lowest tagged amount), so tag every row of a treatment.
 */
export const priceCards: PriceCard[] = [
  {
    id: "fillers",
    title: "Fillers",
    eyebrow: "HYALURONSYRE",
    chipLabel: "Fillers",
    categorySlug: "fillers",
    rows: [
      // "Revanesse®" with the mark, as in Alberte's texts (2026-11-27; live "Revanesse"). Looked up by
      // these labels in content/treatments.ts (lip filler's price list) and content/blog.ts
      // (lipFillerPrice). TODO: copy review (2026-11-27, Alberte)
      { label: "Lip filler · Revanesse® 0,3 ml", ...kr(999, "lip-filler") },
      { label: "Lip filler · Revanesse® 0,5 ml", ...kr(1199, "lip-filler") },
      { label: "Lip filler · Revanesse® 0,7 ml", ...kr(1399, "lip-filler") },
      { label: "Lip filler · Revanesse® 1,0 ml", ...kr(1599, "lip-filler") },
      // Tagged 2026-11-26 with the new filler pages (Alberte, forwarded by the owner: tindinger,
      // "Linjer og folder" for marionet- and nasolabiale linjer, "Fillox Signatur" for
      // ansigtskonturering), which take their "fra" price and price list from these rows. No amount
      // changed. Kindben, kæbelinje and hage still list the 4 ml row by its label
      // (content/pages/treatments.ts → priceRowLabels).
      // "Face Contouring" since 2026-12-06 (Alberte's name for the 4 ml treatment; was "Ansigtskonturering · 4 ml").
      { label: "Face Contouring · 4 ml", note: AREAS_4ML, ...kr(3999, "ansigtskonturering") },
      // Without the product name (live: "Opløsning af filler (Hyalase)"): Hyalase is a prescription
      // medicine (hyaluronidase), and the owner's rule for Botox applies (owner 2026-11-26: "ret det
      // hele som du har skrevet til mig. alt fra punkt 1-9"; lægemiddelloven § 66,
      // https://www.retsinformation.dk/eli/lta/2023/339). Looked up by this label in
      // content/treatments.ts, content/blog.ts and content/pages/treatments.ts. TODO: copy review
      { label: "Opløsning af filler", note: "pr. område", ...kr(999) },
      // Alberte's spelling (2026-11-26: "marionetlinjer og nasolabiale folder"; live "Marionettelinjer",
      // "Nasolabiale linjer"; Retskrivningsordbogen: marionet). Labels only, the amounts are unchanged;
      // Gecko's treatment names may need the same change. TODO: copy review (2026-11-27, Alberte)
      { label: "Marionetlinjer", note: "op til 1 ml", ...kr(1699, "linjer-og-folder") },
      { label: "Nasolabiale folder", note: "op til 1 ml", ...kr(1699, "linjer-og-folder") },
      { label: "Hage", note: "op til 1 ml", ...kr(1699, "hage") },
      { label: "Pre-jowls", note: "op til 1 ml", ...kr(1699) },
      { label: "Kæbelinje", note: "op til 1 ml", ...kr(1699, "kaebelinje") },
      { label: "Kindben", note: "op til 1 ml", ...kr(1699, "kindben") },
      // "v. Tom (læge)" since 2026-12-03 (Alberte: "Det skal fremgå, at denne behandling udelukkende
      // udføres af Tom"), as næsekorrektion's note. The amount is unchanged.
      { label: "Tear trough", note: "op til 1 ml, v. Tom\u00a0(læge)", ...kr(1999, "tear-trough") },
      { label: "Tindinger", note: "op til 1 ml", ...kr(2499, "tindinger") },
      // "v. Tom (læge)", was "v. Dr. Tom" (the owner, 2026-11-30: "drop dr. tom"); "v." like the
      // other notes ("v. kosmetisk sygeplejerske"). "Tom (læge)" never breaks inside: below 360px
      // the note can take two lines on the næsekorrektion page, and "(læge)" was left alone.
      { label: "Næsekorrektion", note: "op til 1 ml, v. Tom\u00a0(læge)", ...kr(3999, "naesekorrektion") },
    ],
  },
  {
    id: "rynkebehandling",
    title: "Rynkebehandling",
    // TODO: copy review — no product name (Botox is a prescription medicine; 2026-10). The eyebrow
    // is the agency's term from the hub ("Mimiske rynker"), not "RYNKEBEHANDLING", which would
    // repeat the title right next to it; the chip is the card's title.
    eyebrow: "MIMISKE RYNKER M.M.",
    chipLabel: "Rynkebehandling",
    categorySlug: "rynkebehandling",
    rows: [
      // Links (2026-10, the owner's new pages): wrinkle areas and the area packages → the hub; the
      // areas the other page covers → its section. Traptox has no link: neither page mentions it
      // (TODO: Fillox decides whether it belongs on a page; the old /behandlinger/traptox URL
      // redirects to the other page, content/redirects.ts).
      // Nefertiti lift treats the platysma along the jaw, so it points to "Platysma".
      { label: "Pande", ...kr(999, WRINKLES) },
      { label: "Bekymringsrynke", ...kr(999, WRINKLES) },
      { label: "Kragetæer", ...kr(999, WRINKLES) },
      { label: "Platysmabånd", ...kr(999, OTHER, "platysma") },
      { label: "Nefertiti lift", ...kr(999, OTHER, "platysma") },
      { label: "Gummy smile", ...kr(799, OTHER, "gummy-smile") },
      { label: "Lip flip", ...kr(799, OTHER, "lip-flip") },
      { label: "Rygerynker", ...kr(799, WRINKLES) },
      { label: "Nedadgående mundvige", ...kr(799, OTHER, "nedadgaaende-mundvige") },
      { label: "Nose slimming", ...kr(799, WRINKLES) },
      { label: "Bunny lines", ...kr(799, WRINKLES) },
      { label: "Brynløft", ...kr(799, WRINKLES) },
      { label: "2 områder", note: BOTOX_PACKAGE_NOTE, ...kr(1499, WRINKLES) },
      { label: "3 områder", note: BOTOX_PACKAGE_NOTE, ...kr(1999, WRINKLES) },
      { label: "4 områder", note: BOTOX_PACKAGE_NOTE, ...kr(2499, WRINKLES) },
      { label: "5 områder", note: BOTOX_PACKAGE_NOTE, ...kr(2999, WRINKLES) },
      { label: "6 områder", note: BOTOX_PACKAGE_NOTE, ...kr(3499, WRINKLES) },
      { label: "7 områder", note: BOTOX_PACKAGE_NOTE, ...kr(3999, WRINKLES) },
      { label: "Reduktion af kraftige tyggemuskler", ...kr(1699, OTHER, "tyggemuskler") },
      { label: "Hyperhidrose (overdreven sved)", ...kr(2499, OTHER, "svedtendens") },
      { label: "Traptox", ...kr(2999) },
    ],
  },
  {
    id: "hudforbedring",
    title: "Hudforbedring",
    eyebrow: "SKINBOOSTER M.M.",
    chipLabel: "Hud",
    categorySlug: "hudforbedring",
    rows: [
      { label: "Profhilo · 1\u00a0behandling", ...kr(2499, "profhilo") },
      { label: "Profhilo · 2\u00a0behandlinger", ...kr(4499, "profhilo") },
      { label: "Profhilo Structura 2\u00a0ml · 1\u00a0behandling", ...kr(3250, "profhilo") },
      { label: "Profhilo Structura 2\u00a0ml · 2\u00a0behandlinger", ...kr(5250, "profhilo") },
      { label: "Ejal40 · 1\u00a0behandling", ...kr(1499, "skinbooster") },
      { label: "Ejal40 · 3\u00a0behandlinger", ...kr(3199, "skinbooster") },
      { label: "Sunekos Performa · 1\u00a0behandling", ...kr(1599, "skinbooster") },
      { label: "Sunekos Performa · 3\u00a0behandlinger", ...kr(3999, "skinbooster") },
      {
        // "Signaturbehandling" since 2026-12-06 (Alberte: "Dr. Dennis Gross Signaturbehandling"; was "Signatur").
        label: "Signaturbehandling · Dr. Dennis Gross",
        note: "peeling, maske & LED",
        ...kr(999, "signatur-ansigtsbehandling"),
      },
      // The polynukleotider of the skinbooster page (Alberte 2026-11-26, forwarded by the owner:
      // "Ejal40, Sunekos og polynukleotider" … "Tilbyder til ansigt, urner øjnen og hår"; the scalp
      // is PolyPhil Hair, on the "Hårtab & hovedbund" card): tagged 2026-11-26, so the page lists
      // their prices and /priser links them there. The skinbooster "fra" price stays Ejal40's
      // (1.499 kr < 1.800 kr). No amount changed. TODO: copy review (2026-11-26, Alberte): confirm
      // that these rows are the polynukleotider she means.
      { label: "PolyPhil eye · 1\u00a0behandling", ...kr(1800, "skinbooster") },
      { label: "PolyPhil eye · 3\u00a0behandlinger", ...kr(4500, "skinbooster") },
      { label: "PolyPhil classic · 1\u00a0behandling", ...kr(1800, "skinbooster") },
      { label: "PolyPhil classic · 3\u00a0behandlinger", ...kr(4500, "skinbooster") },
      { label: "PolyPhil med HA · 1\u00a0behandling", ...kr(1800, "skinbooster") },
      { label: "PolyPhil med HA · 3\u00a0behandlinger", ...kr(4500, "skinbooster") },
      { label: "Microneedling · 1\u00a0behandling", ...kr(1200, "microneedling") },
      { label: "Microneedling · 3\u00a0behandlinger", ...kr(3000, "microneedling") },
      { label: "Microneedling med NCTF 135 HA · 1\u00a0behandling", ...kr(1699, "microneedling") },
      { label: "Microneedling med NCTF 135 HA · 3\u00a0behandlinger", ...kr(4249, "microneedling") },
      { label: "NCTF 135 HA injektion · 1\u00a0behandling", ...kr(1699) },
      { label: "NCTF 135 HA injektion · 3\u00a0behandlinger", ...kr(4249) },
      { label: "PRF hud · 1\u00a0behandling", ...kr(2499, "prf-hud") },
      { label: "PRF hud · 3\u00a0behandlinger", ...kr(5499, "prf-hud") },
    ],
  },
  {
    id: "laser-harfjerning",
    title: "Laser hårfjerning",
    eyebrow: "ALLE HUDTYPER",
    chipLabel: "Laser",
    categorySlug: "laser-harfjerning",
    note: laserOnlineBookingNote,
    rows: [
      // Ansigt
      { label: "Helt ansigt", ...kr(1000, "laser-harfjerning") },
      { label: "Overlæbe", ...kr(500, "laser-harfjerning") },
      { label: "Bakkenbarter", ...kr(500, "laser-harfjerning") },
      { label: "Kinder & kæbe", ...kr(500, "laser-harfjerning") },
      { label: "Hage", ...kr(500, "laser-harfjerning") },
      { label: "Hals", ...kr(500, "laser-harfjerning") },
      // Arme
      { label: "Armhuler", ...kr(600, "laser-harfjerning") },
      { label: "Hænder", ...kr(500, "laser-harfjerning") },
      { label: "Halve arme (inkl. hænder)", ...kr(750, "laser-harfjerning") },
      { label: "Hele arme (inkl. hænder)", ...kr(1200, "laser-harfjerning") },
      // Ben
      { label: "Fødder", ...kr(500, "laser-harfjerning") },
      { label: "Underben (inkl. knæ + fødder)", ...kr(2000, "laser-harfjerning") },
      { label: "Hele ben (inkl. fødder)", ...kr(3000, "laser-harfjerning") },
      // Ryg
      { label: "Lænd", ...kr(500, "laser-harfjerning") },
      { label: "Nakke (inkl. barbering)", ...kr(600, "laser-harfjerning") },
      { label: "Skuldre", ...kr(850, "laser-harfjerning") },
      { label: "Ryg (inkl. lænd)", ...kr(1200, "laser-harfjerning") },
      // Bikini
      { label: "Bikinilinje", ...kr(700, "laser-harfjerning") },
      { label: "Baller", ...kr(1000, "laser-harfjerning") },
      { label: "Brazilian", ...kr(1100, "laser-harfjerning") },
      // Overkrop
      { label: "Navle og ned", ...kr(500, "laser-harfjerning") },
      { label: "Mellem bryster", ...kr(500, "laser-harfjerning") },
      { label: "Brystvorter", ...kr(500, "laser-harfjerning") },
      { label: "Bryst", ...kr(900, "laser-harfjerning") },
      { label: "Mave", ...kr(800, "laser-harfjerning") },
    ],
  },
  {
    // Live: the "Mænd" list under laser hårfjerning (same rows and amounts). Since 2026-11-26 a
    // package card for everyone: the live "Mænd" packages were cheaper than the general packages for
    // the same areas (Mave / bryst 1.500 vs 1.700 kr, Ryg / skuldre 2.000 vs 2.750, Ryg / skuldre /
    // mave / bryst 3.500 vs 3.900), and the general ones cost more than their single areas added
    // up (Ryg inkl. lænd 1.200 + Skuldre 850 = 2.050 kr). The owner (2026-11-26, on that point: "ret
    // det med priser osv osv.. det ikke mening"). Done as: one price per combination for everyone
    // (the lower one, which is also below its single areas added up), no amount changed or invented,
    // no price tied to gender. Open for Fillox (README): three rows here still cost more than their
    // single areas added up, if "Ryg" is "Ryg (inkl. lænd)" and "arme" "Hele arme": Ryg / skuldre /
    // arme 3.400 (1.200 + 850 + 1.200 = 3.250), Ryg / skuldre / nakke 2.700 (1.200 + 850 + 600 =
    // 2.650), Ryg / skuldre / bryst 3.100 (1.200 + 850 + 900 = 2.950). Ligestillingsloven (LBK nr. 5 af
    // 06/01/2025, https://www.retsinformation.dk/eli/lta/2025/5) § 1 a, nr. 2 (anyone who provides
    // services available to the public) and § 2 (no direct or indirect discrimination on grounds
    // of sex); it implements Council Directive 2004/113/EC (https://eur-lex.europa.eu/eli/dir/2004/113/oj).
    // So: no "mænd" in the title, chip or id (was "Laserpakker for mænd", "Laser mænd",
    // "laser-maend"), and the rows link to laser hårfjerning (was laser-for-maend), as the
    // "Laserpakker" rows do. The laser-for-maend page and /behandlinger/for-maend show this card's
    // rows (content/treatments.ts, content/pages/men.ts), never as prices for men.
    // No categorySlug: the Priser dropdown then shows this card's own lowest row ("fra 1.000 kr"),
    // not the lowest laser price. TODO: copy review (title and chip)
    id: "laser-overkrop",
    title: "Laserpakker, overkrop",
    // Says which areas, so the two package cards' labels differ (the owner, 2026-11-30; was
    // "KOMBINEREDE OMRÅDER", next to "FLERE OMRÅDER" on "Laserpakker").
    eyebrow: "RYG, SKULDRE, BRYST M.M.",
    chipLabel: "Laser overkrop",
    rows: [
      { label: "Ryg / skuldre / arme", ...kr(3400, "laser-harfjerning") },
      { label: "Mave / bryst", ...kr(1500, "laser-harfjerning") },
      { label: "Ryg / skuldre", ...kr(2000, "laser-harfjerning") },
      { label: "Nakke / skæglinje", ...kr(1000, "laser-harfjerning") },
      { label: "Ryg / nakke", ...kr(1800, "laser-harfjerning") },
      { label: "Ryg / skuldre / nakke", ...kr(2700, "laser-harfjerning") },
      { label: "Ryg / skuldre / bryst", ...kr(3100, "laser-harfjerning") },
      { label: "Ryg / skuldre / mave / bryst", ...kr(3500, "laser-harfjerning") },
    ],
  },
  {
    // Live: "Pakkepriser på permanent hårfjerning". No categorySlug, as "laser-overkrop" ("fra 1.300 kr" in the dropdown).
    // Without the live "Mave + bryst" 1.700, "Ryg + skuldre" 2.750 and "Ryg + skuldre + mave + bryst"
    // 3.900 kr (2026-11-26): the same combinations are on "Laserpakker, overkrop" at 1.500, 2.000
    // and 3.500 kr, one price for everyone (see that card).
    id: "laser-pakker",
    title: "Laserpakker",
    // The areas, as on "Laserpakker, overkrop" (the owner, 2026-11-30; was "FLERE OMRÅDER").
    eyebrow: "BEN, BIKINI, ARMHULER M.M.",
    chipLabel: "Laserpakker",
    rows: [
      { label: "Bikinilinje + armhuler", ...kr(1300, "laser-harfjerning") },
      { label: "Brazilian + armhuler", ...kr(1700, "laser-harfjerning") },
      { label: "Underben + armhuler", ...kr(2500, "laser-harfjerning") },
      { label: "Underben + Brazilian", ...kr(3100, "laser-harfjerning") },
      { label: "Underben + armhuler + Brazilian", ...kr(3700, "laser-harfjerning") },
      { label: "Underben + bikinilinje", ...kr(2600, "laser-harfjerning") },
      { label: "Hele ben + bikinilinje", ...kr(3500, "laser-harfjerning") },
      { label: "Hele ben + armhuler", ...kr(3600, "laser-harfjerning") },
      { label: "Hele ben + Brazilian", ...kr(4100, "laser-harfjerning") },
      { label: "Hele ben + armhuler + Brazilian", ...kr(4700, "laser-harfjerning") },
      { label: "Hele ben + bikinilinje + armhuler", ...kr(4100, "laser-harfjerning") },
      { label: "Hel krop", ...kr(6000, "laser-harfjerning") },
    ],
  },
  {
    id: "hartab",
    title: "Hårtab & hovedbund",
    eyebrow: "PRF & POLYNUKLEOTIDER",
    chipLabel: "Hår",
    categorySlug: "hartab",
    rows: [
      { label: "PRF hår · 1\u00a0behandling", ...kr(2499, "prf-har") },
      { label: "PRF hår · 3\u00a0behandlinger", ...kr(5499, "prf-har") },
      { label: "PolyPhil Hair · 1\u00a0behandling", ...kr(1800, "polyphil-hair") },
      { label: "PolyPhil Hair · 4\u00a0behandlinger", ...kr(6299, "polyphil-hair") },
    ],
  },
  {
    // Labels are referenced by content/pages/treatments.ts (prices.extraRows).
    id: "konsultation",
    title: "Konsultation & kontrol",
    eyebrow: "ALTID GRATIS",
    chipLabel: "Konsultation",
    rows: [
      // "Fillerkonsultation", one word (2026-12-04; the design's "Fillers konsultation").
      { label: "Fillerkonsultation", note: "30 min, v. kosmetisk sygeplejerske", price: FREE },
      {
        label: "Specialist-tillæg (behandling v.\u00a0læge)",
        note: "valgfrit",
        price: { kind: "on-request", label: "efter aftale" },
      },
      // Live: "Lægekonsultation før første botox". "rynkebehandling" in place of the product name, as on
      // the rest of the site (owner 2026-11-26: "ret det hele … alt fra punkt 1-9"; lægemiddelloven
      // § 66, https://www.retsinformation.dk/eli/lta/2023/339). TODO: copy review
      { label: "Lægekonsultation før første rynkebehandling", note: "lovpligtig, 15 min", price: FREE },
      { label: "Kontrol efter behandling", note: "valgfri, ca. 14 dage efter", price: FREE },
    ],
  },
];

/** Page copy for /priser. */
export const pricesPage = {
  meta: {
    title: "Priser på æstetiske behandlinger i København",
    // TODO: copy review — "rynkebehandling" in place of "botox" (a prescription medicine; 2026-10).
    description:
      "Se alle priser på fillers, rynkebehandling, hudforbedring, laser hårfjerning og hårtab. Konsultation og kontrol er altid gratis.",
  },
  eyebrow: "Priser",
  /** H1: desktop breaks the line before `titleAccent` and colours it plum; mobile runs it on one line. */
  title: "Gennemsigtige",
  titleAccent: "priser",
  intro:
    "Alle priser er vejledende. Den endelige pris fastlægges altid ved din konsultation, og vi behandler kun, når det giver mening. Konsultation og kontrol er altid gratis.",
  introShort: "Alle priser er vejledende. Konsultation og kontrol er altid gratis.",
  /** Plum trust band under the hero (desktop). */
  trustChips: ["Gratis konsultation", "Kun læger og sygeplejersker", "Vagtlæge 24/7", "Finansiering mulig"],
  /** Second line in the trust band: "Finansiering mulig" mentions credit (see `creditWarning`). */
  trustNote: creditWarning,
  /** Accessible name of the mobile jump-chip row. */
  chipsLabel: "Hop til kategori",
  /**
   * Hidden text after a row's link when another card has a link with the same label ("Hage" on
   * Fillers and on Laser hårfjerning), so the two read "Hage (fillers)" and "Hage (laser
   * hårfjerning)" in a screen reader's link list. TODO: copy review (not visible)
   */
  rowLinkContext: (cardTitle: string) => ` (${cardTitle.toLocaleLowerCase(site.locale)})`,
  financing: {
    /** Anchor id (legacy /finansiering redirected to /priser#finansiering until it became a page, 2026-12-03). */
    id: "finansiering",
    eyebrow: "Finansiering",
    /*
     * Alberte 2026-12-02 (e-mail "Hjemmeside", forwarded by the owner): "Erstat den nuværende
     * finansieringstekst med information om Sundhed+. Brug Sundhed+ som overskrift." Was "Del
     * betalingen op i rater" (also the title of the "Priser" dropdown's teaser); the eyebrow stays.
     * TODO: copy review (2026-12-02, Alberte)
     */
    title: "Sundhed+",
    /*
     * `text` (desktop box, ≥ 768px): Alberte's text (2026-12-02) without her sentence "Det er gratis
     * at blive medlem af Sundhed+ og at ansøge om kredit.": "gratis" about the credit is a cost word,
     * and Forbrugerombudsmandens vejledning (November 2026, 4.3) asks for a full representative
     * example wherever credit marketing gives a figure or such a cost word. It is left out for good,
     * settled by the owner on 2026-12-02: "ja glem kredit grænse og det fint med fjerne gratis at
     * blive medlem osv" (README → "Rettet 2/12-2026"). Her note under the text ("Kreditgrænsen er
     * udeladt af teksten …") is not copy, and by the same decision no credit limit is on the site.
     * `textShort` (mobile box, the "Priser" dropdown's teaser): her first and last sentence in
     * their shortest form (was "Via Sundhed+, efter kreditgodkendelse. Spørg i klinikken."); a
     * no-break space keeps "din ansøgning." together (the dropdown's 188px column left
     * "ansøgning." alone on its last line). The dropdown panel keeps its height (449px from 1024px:
     * the category column sets it; the teaser is 1 + 4 lines, was 1 + 3). Both
     * texts name the lender (vejledning 4.7) and say that Sundhed+ assesses the application, so the
     * credit is never offered unconditionally (markedsføringsloven § 11 c; Sundhed+ itself says
     * "Finansiering forudsætter kreditgodkendelse"). No "nemt", "hurtigt" or "få råd til" (§ 11 d),
     * no "ved booking" (the public Gecko booking offers no financing; customers apply at
     * Sundhed+), no figures, "rentefri" or "gratis".
     * TODO: copy review (2026-12-02, Alberte)
     */
    text: "Med en Sundhed+ Kredit kan du dele betalingen for din behandling hos Fillox op. Sundhed+ vurderer din ansøgning ud fra din økonomi og oplyser, hvor meget du eventuelt kan låne, og på hvilke vilkår.",
    textShort: "Med en Sundhed+ Kredit kan du dele betalingen op. Sundhed+ vurderer din ansøgning.",
    /** Under the text at every width, also in the "Priser" dropdown's teaser (see `creditWarning`). */
    warning: creditWarning,
    cta: { label: "Book tid", href: site.booking.href } satisfies Link,
    /**
     * The page about Sundhed+ (routes.financing, 2026-12-03): an arrow link beside the button, and
     * the "Priser" dropdown teaser's link (one wording for both, the dropdown's "Læs om
     * finansiering" since 2026-11; it fits the dropdown's 188px column).
     */
    // TODO: copy review (2026-12-03)
    more: { label: "Læs om finansiering", href: routes.financing } satisfies Link,
    // A practitioner reading a leaflet (content/photos.ts; hidden below 768px).
    // TODO: copy review (image choice + alt text)
    image: photos.behandlerFolder satisfies ImageRef,
  },
};
