import type {
  Bestseller,
  FaqItem,
  ImageRef,
  PriceRow,
  Treatment,
  TreatmentSection,
  TreatmentSectionCard,
  TreatmentSectionItem,
} from "./types";
import { treatmentCategoryHref } from "./navigation";
import { routes } from "./routes";
import { blogPage } from "./pages/blog";
import { treatmentPage } from "./pages/treatments";
import { photos } from "./photos";
import { laserOnlineBookingNote, priceCards, withLaserBookingNote } from "./prices";
import { formatPrice } from "@/lib/format";
import { site } from "@/config/site";

/**
 * Every treatment. Slugs match content/navigation.ts categories.
 *
 * Prices: `priceFrom` and every price on a treatment page are read from the price list
 * (content/prices.ts, the live fillox.dk/priser), never typed here: `priceFrom` is the lowest
 * amount among the rows tagged with the treatment's slug.
 *
 * `detail`: Lip filler (6c/mb) is designed in full. The other treatments with a page on the live
 * fillox.dk get a `detail` on the generic template (6c) with that page's facts (behandlingstid,
 * holdbarhed, restitution), "om behandlingen" and FAQ, adapted to the new tone.
 * Sources (fetched 2026-10-01): fillox.dk/fillers/<kindben|kaebelinje|tear-trough|naesekorrektion|
 * lip-filler|ansigtskonturering>, /fillers/faq-om-fillers-behandling, /skinbooster/<profhilo|ejal-40|
 * sunekos>, /hudforbedring/<infini-microneedling|infini-microneedling-copy (Signatur)>,
 * /prf-hudbehandling, /harfjerning, /prf-mod-hartab, /om-os/kontrol-eftertjek.
 *
 * Rynkebehandling (the hub; it replaces the Botox page and the live /rynkebehandling) and Andre
 * behandlingsmuligheder (it replaces the live /ovrige-botox-behandlinger and the lip flip, gummy
 * smile, hyperhidrose, Traptox and Botox for mænd pages) are long-form pages (`detail.sections`,
 * content/types.ts) with the owner's new copy, VERBATIM: Google Drive › Fillox › Fillox.dk ›
 * "Botox og rynkebehandling" (the agency's Google Doc, tabs 1 and 2, 2026-10-09). The text is
 * written not to advertise a prescription medicine (Botox / botulinumtoksin, lægemiddellovens
 * § 66): the product or its active substance is named only where the source does, in four places
 * on the hub: the FAQ question "Hvad er forskellen på Botox og filler?" (a visible h3 and the
 * FAQPage JSON-LD question name) and its answer, the FAQ answer "Ved kosmetisk behandling med
 * botulinumtoksin …" and the "konsultation" section's paragraph "Hvis der er tale om en behandling
 * med botulinumtoksin …" (both FAQ answers are in the JSON-LD too). TODO (owner + legal, README):
 * the heading and the structured data name a prescription medicine; there are no
 * prices or reviews on these pages (before/after may be shown since 2026-12-01, see "Before/after
 * results" below; none is shown yet); the hub's blog section lists only the rynkebehandling
 * articles, written the same way (content/blog.ts, owner 2026-11-25); the CTAs are the author's
 * ("Book en konsultation", "Kontakt os"). Keep it that way when editing them. Two sections on the
 * hub are not the agency's: Alberte's "Hvad er Botox?" (it names the product and botulinumtoksin
 * type A) and "Vi forbedrer, vi forandrer ikke" (2026-11-26, below). The owner, told about § 66,
 * answered "gør hvad hun skriver og det samme gælder botox": an accepted risk (README "Før
 * lancering"), like the "Botox" menu labels (content/navigation.ts) and "hyaluronidase" in lip
 * filler's FAQ.
 *
 * Alberte's corrections of 2026-11-26 (kosmetisk sygeplejerske at Fillox, forwarded by the owner;
 * each marked `TODO: copy review (2026-11-26, Alberte)`): the filler FAQ (Revanesse® as the only
 * filler brand, "Hvor længe holder filler?"), lip filler's intro and "Om behandlingen", kindben,
 * kæbelinje's "Om behandlingen", the chin before/after moved from Kæbelinje to Hage, and three new
 * filler pages (tindinger, linjer-og-folder, ansigtskonturering "Fillox Signatur") for the fillers
 * page's nine cards (content/pages/fillers.ts); the skinbooster page (her intro, Ejal40, Sunekos
 * and polynukleotider), Profhilo's line on Profhilo Structura and polynukleotider, and the
 * rynkebehandling hub's sections "Hvad er Botox?" and "Vi forbedrer, vi forandrer ikke". Round two
 * (2026-11-27, the owner: "gør hvad hun skriver og det samme gælder botox"; marked `TODO: copy
 * review (2026-11-27, Alberte)`): "Hvad er Botox?", her 14-day follow-up sentence, "hyaluronidase"
 * in the dissolving FAQ, the Revanesse® FAQ in her words on every filler page, "Vores skinboostere",
 * the Structura text, kæbelinje's lead and "Godt til". Round three (2026-12-02, her e-mail
 * "Hjemmeside", forwarded by the owner; marked `TODO: copy review (2026-12-02, Alberte)`): the
 * skinbooster page's "Hvad er en skinbooster …", "Hvilke behandlinger tilbyder vi hos Fillox?" (in
 * place of "Vores skinboostere") and "Hvor mange behandlinger skal jeg have?", the Profhilo page
 * ("Profhilo og Profhilo Structura") and the microneedling page ("Microneedling med Dr. Pen"), and
 * "injektion" / "injicere" for "sprøjte" in every treatment text (her "HUSK - skriv injektion og
 * ikke sprøjte"), and the hub's structure (her "Samme opbygning på filler- og botoxsiderne"): the
 * fillers page's order, hero with one intro → "Hvad er Botox?" → "Behandlingsområder"
 * (`wrinkleAreaCards`) → the rest. The agency's sentences stay verbatim; three paragraphs that the
 * page said twice are left out, and the heading "Hvilke typer rynker kan behandles?" (listed at the
 * hub and in README → "Rettet 2/12-2026 (Albertes rettelser)").
 *
 * Without a live page (minimal content, generic fallbacks): hage, polyphil-hair, and the three new
 * filler pages (their one-liner is Alberte's card text). Since 2026-12-03 each has its own hero
 * facts (`fillerFacts`; PolyPhil Hair's in its entry), partly proposals for Fillox to confirm. Copy marked
 * `// TODO: copy review` is not from the design, the live site or the owner's documents and needs
 * a review by Fillox before launch.
 *
 * SEO phase 2 (2026-12-05; marked `SEO fase 2` below): the drafts in docs/SEO-FASE2-UDKAST.md,
 * approved by the owner as a whole ("OK TIL DET HELE PUSH"), the values in it marked "[skal
 * bekræftes]" included (hage and tindinger 9–12 mdr, linjer og folder 4–6 mdr, Fillox Signatur
 * 6–12 mdr and 4 ml, the laser answers). H1 second lines (`headingAccent`), "København" in the leads
 * of the most-searched pages, a meta description per page, own "Om behandlingen" and FAQ for hage,
 * tindinger, linjer og folder and Fillox Signatur (they keep the template's "Sådan foregår det"
 * list), PRF hud's own answers where it repeated PRF hår, a block only for men on the men's jaw and
 * hair pages, four laser FAQs. The laser preparation and suitability answers and Signatur
 * ansigtsbehandling's "uden nåle" and recovery were checked against sources the same day (the
 * owner: "det med laser mm kan vi selv undersøge online"; see `laserFaq` and the entry).
 * TODO: copy review (Alberte, the texts of 2.2 and 2.6)
 */

/* ------------------------------------------------------------------ helpers */

type Detail = NonNullable<Treatment["detail"]>;

const from = (amount: number) => `fra ${formatPrice(amount)}`;

/** A price inside an FAQ answer: "1.699 kr" with a no-break space, so the amount and "kr" stay on one line. */
const priceInText = (amount: number) => formatPrice(amount).replace(/ /g, "\u00a0");

const row = (label: string, amount: number, extra: Omit<PriceRow, "label" | "price" | "amount"> = {}): PriceRow => ({
  label,
  price: formatPrice(amount),
  amount,
  ...extra,
});

/** Amount of a row on the price list (content/prices.ts). Throws when the row is gone or has no amount. */
function listPrice(cardId: string, label: string): number {
  const price = priceCards.find((c) => c.id === cardId)?.rows.find((r) => r.label === label)?.price;
  if (price?.kind !== "amount") throw new Error(`treatments: no price for "${label}" in price card "${cardId}"`);
  return price.amount;
}

/** Lowest amount among the price-list rows tagged with a treatment: its "fra" price. */
function lowestListPrice(treatmentSlug: string): number {
  const amounts = priceCards.flatMap((card) =>
    card.rows.flatMap((r) => (r.treatmentSlug === treatmentSlug && r.price.kind === "amount" ? [r.price.amount] : [])),
  );
  if (!amounts.length) throw new Error(`treatments: no price-list row tagged "${treatmentSlug}"`);
  return Math.min(...amounts);
}

/** Every numeric row of a price card as treatment-page rows (label, note and amount as on /priser). */
function cardRows(cardId: string): PriceRow[] {
  const card = priceCards.find((c) => c.id === cardId);
  if (!card) throw new Error(`treatments: no price card "${cardId}"`);
  return card.rows.flatMap((r) =>
    r.price.kind === "amount" ? [row(r.label, r.price.amount, r.note ? { note: r.note } : {})] : [],
  );
}

/** Hero photo of a page on the generic template: its category's photo (content/pages/treatments.ts). */
const categoryImage = (categorySlug: string): ImageRef =>
  treatmentPage.categoryImages[categorySlug] ?? treatmentPage.defaultImage;

/*
 * Before/after results (detail.resultsTitle / resultsIntro / results, components/treatment/
 * ResultsSection): the clinic's own photos of its own clients, shown with their consent (the
 * owner, 2026-11-24; the written consent per client stays in the journal, README). Files:
 * public/images/resultater/<pair>-foer.jpg / -efter.jpg, cut from the clinic's composites: crop
 * only, both halves the same pixel size, no other edit (no retouching, exposure or colour change,
 * and no resizing except one uniform scale where one half is closer or zoomed in more: rynker-1,
 * laeber-4 and kaebelinje-2, below; the clinic's logo, frame, labels and divider are left out). hage-1 uses the
 * same window on both halves; in the other pairs of 2026-12-02 the window is shifted a few pixels
 * between the halves (never scaled) so the treated area sits at the same place in both.
 *
 * Rules (a legal check of 2026-11-24, README → "Før lancering"; lov om markedsføring af
 * sundhedsydelser § 2, VEJ 9319/2013 pkt. 6.2 and 12, BEK 834/2014 § 37), relaxed on 2026-12-02
 * by the clinic (Alberte: "Hvad med billederne af behandlingerne som jeg har lagt i mapper";
 * Annika, fagligt ansvarlig: "synes også vi mangler billederne af behandlingerne"; forwarded by
 * the owner):
 * - same person on both halves, which the intro says; the order follows the clinic's composite
 *   (its "FØR" / "EFTER" labels, else top = before) and the visible change: confirm it in the
 *   journal (README); nothing about amounts, time since treatment, light or filters;
 * - REAL pairs from the clinic are shown even when the head pose or the light differs slightly
 *   between the halves, or when the "after" is taken right after treatment (until 2026-12-02 such
 *   pairs were held back). An "after" taken right after treatment needs the honest note in the
 *   intro: on lip filler "Efter-billederne er taget lige efter behandlingen, hvor læberne kan
 *   være hævede. Det endelige resultat ses efter cirka en uge." (the page's FAQ and the lip filler
 *   articles say the same);
 * - still never: a pair that is AI-made or edited (the Sunekos file "Before and After Eye
 *   Enhancement" is ChatGPT-made per its C2PA data; the Botox frown-lines "efter" is an edited copy of its "før", BOTOX › "Billede 11";
 *   the gummy smile "efter" looks generated from its "før"; the lips pair laeber › "Billede
 *   28.jpg" carries the marker of Apple's generative "Clean Up" edit), a single "after" shot
 *   without its "before" in this section (outside it, one such shot is the lip filler page's hero
 *   since 2026-12-03, at the owner's request: content/photos.ts → klientSpejl, uncaptioned),
 *   amounts (ml), time claims ("efter 2 uger"), "uden filter", "samme lys".
 *   One exception, the owner's (2026-12-03, on the man's lips below): a photo with Apple's "Clean
 *   Up" marker may be used when the owner vouches for it ("du må godt bruge de billeder, de er fint
 *   og kun gemt i den app"; Clean Up erases a spot in a real photo). That word covers IMG_2118
 *   and, since 2026-12-03, "Billede 28.jpg" (Alberte uploaded it again that day for the website:
 *   laeber-5), and since 2026-12-05 kaebelinje-2's "efter" (the owner, asked about it: "Yes"; the
 *   smudge it left is on the wall, outside the window); another Clean Up file needs the same word. An image that ChatGPT or another
 *   generator drew (C2PA "c2pa.created", trainedAlgorithmicMedia) is not a photo and stays out;
 * - the caption is the treated area only; "Resultater varierer fra person til person" in the intro;
 * - Botox before/after may be shown on the clinic's own website, never on social media (the owner,
 *   2026-12-01: "de må gerne vises på egne hjemmesider … bare ikke på sociale medier"); og:image and
 *   the structured data use the hero, never a pair. On the Botox pages the intro, alt texts and
 *   caption never name the product ("før og efter behandling"); check:market rule 19 reads the alt
 *   texts and captions, not the intro.
 * Shown today (Drive folders "Filler - Læber", "Filler Hage", "Filler kæbe"; README lists the
 * source file of each pair and what the clinic must confirm):
 * - Lip filler: four lips pairs (`lipResults`). laeber-4 first (2026-12-03, Alberte, forwarded
 *   by the owner: "nyt læbebillede før/efter af en mand der gerne må komme på hjemmesiden i stedet
 *   for det første før/efter billede"): a man's lips, "Filler - Læber" › IMG_2119 (før: thinner
 *   upper lip, dry, fine lines) / IMG_2118 (efter: fuller, glossy, an injection dot on the lower
 *   lip), two screenshots without labels, the order by the visible change. IMG_2118 carries Apple
 *   Photos' "Clean Up" marker (IMG_2119, saved the same way, does not), used on the owner's word
 *   (the exception above); what was erased is not visible (the injection dot and a bluish mark on
 *   the upper lip are still there). The "før" screenshot is zoomed in more: it is scaled by 0.935
 *   (Lanczos) so the moustache and chin line up with the "efter" (registered with the lips masked
 *   out; the head is turned 1–3° differently, so the outer cheeks differ by up to ≈30 px), then
 *   each is cut to a 1124 × 554 window, offset by the registration (efter (80, 150) in IMG_2118,
 *   før (2, 168) in the scaled IMG_2119); the "efter" is crop only. Then laeber-2 and laeber-3
 *   from two unlabelled screenshots, top = before. laeber-1 ("Billede 28-kopi", labelled FØR /
 *   EFTER) went on 2026-12-03: Alberte, "det første før/efter billede, som ikke er et før/efter
 *   billede" (both halves show glossy lips right after treatment). laeber-5 last (2026-12-03):
 *   "Billede 28.jpg", labelled BEFORE / AFTER, the halves shifted by the nose and jaw (+36/+2 px),
 *   cut above the labels;
 * - PRF hår and Hårtab for mænd: one crown from above (`prfHairResults`, 2026-12-03: "PRF - Hår" ›
 *   IMG_2116.jpg, unlabelled; bottom = før by the visible change, crop only);
 * - Hage: three chin profiles (`chinResults`: hage-1, on Kæbelinje until Alberte's note of
 *   2026-11-26, "Skift det nuværende billede til et, da det[e]r før/efter billede af hage";
 *   hage-2 from "Filler Hage" › "Billede 28", unlabelled, top = before; the head is tilted back in
 *   its "før" half and level in its "efter" half; hage-3 from "Filler Hage" › IMG_7690.JPG,
 *   2026-12-03, unlabelled, top = before, the "efter" half red from the treatment; the head turned
 *   a little between the shots (nose and ear matched −61/+8 and 0/−14 px), so the windows are
 *   shifted by the mean, −30/−3 px, never scaled);
 * - Kæbelinje and Kæbelinje for mænd: two jawline pairs (`jawResults`): kaebelinje-1 from the
 *   front, from "Filler kæbe" › "Billede 11", labelled FØR / EFTER (the chin is slightly raised and
 *   the colour balance pinker in its "efter" half); kaebelinje-2 in profile, 2026-12-05 from the
 *   owner's chat ("Og endnu en flot kæbelinje"), two screenshots, before = the softer jawline, after
 *   = the sharper jaw and chin with red marks from the treatment; the before half is closer, so it
 *   is scaled to 0.77 (eye–chin and nose–chin matched), then the same landscape 880 x 530 window
 *   (eye line to below the jaw; landscape like kaebelinje-1, so the section keeps its
 *   before-over-after cards and the frontal pair is not cut to a portrait strip); the head is
 *   turned a little more towards the camera in the before half.
 * - Rynkebehandling (2026-12-02, the owner: "det her også før efter til botox … lad os smide det
 *   på", linking BOTOX › "Billede 11", the composite under "still never"): two pairs of that same
 *   client from the camera files it was made from (`wrinkleResults`, Drive "Før/efter - Hjemmeside"
 *   › "BOTOX"): rynker-1 = IMG_0003 (2025-05-07, frowning) / IMG_3206 (2025-05-26, frowning again),
 *   rynker-2 = IMG_0004 (2025-05-07, brows raised) / IMG_3207 (2025-05-26, brows raised). Order by
 *   the EXIF dates. The two "efter" files are camera originals; the two "før" files were saved from
 *   the retouch app TouchRetouch on 2025-05-28 (an app that removes things; what was removed cannot
 *   be seen: Fillox to confirm against the journal's originals, README). rynker-1's "efter" window
 *   is 1.164× larger (the camera was closer) and scaled down to the "før" half's pixel size: a
 *   uniform resize (as laeber-4's "før"), so the face is the same size in both halves.
 * - Skinbooster: one pair of the eye area after Sunekos (`sunekosResults`, "Før/efter - Hjemmeside"
 *   › "SUNEKOS" › "Billede 11", the clinic's BEFORE / AFTER composite; its logo and labels are
 *   outside the crop, so the brows are too). The "after" half is lit warmer.
 * - Tear trough and Næsekorrektion (2026-12-05, the owner in chat: "Tear trough og næser", six
 *   composites, not on Drive): `tearTroughResults` (two clients from the front, top = before) and
 *   `noseResults` (four profiles, left = before; every "efter" half shows red injection marks, so
 *   the intro says they are taken right after treatment, with the page's own "cirka 2 uger"). Two
 *   are screenshots of the clinic's Instagram (tear-trough-2, naese-1): the old FILLOX watermark,
 *   the "1/3" badge and the profile icon are outside the windows, never retouched. Windows shifted
 *   by the pupils on the tear trough pairs (never scaled), the same window on both nose halves.
 *   naese-4's "efter" half is lit much warmer (orange skin, bluish shadows) and shows a stray hair;
 *   it is last. tear-trough-1's "efter" half is lit much brighter (the README asks the owner). Recipe and offsets: scratchpad tt-nose/cut.mjs (crop only, mozjpeg q82, no
 *   metadata), README → "Før/efter på Tear trough og Næsekorrektion".
 * Not shown (reasons in the README): the pairs listed under "still never"; the gummy smile
 * screenshots IMG_8600 / IMG_8601 (different distance and light, and the order cannot be read from
 * the files); from the same folders
 * the single lips shot ("Kubss") and the two shots of one moment ("813C175A", not a before and an
 * after); and the files of the first review (2026-11-24: IMG_7619/7633, the men's lips
 * IMG_7904/7905, "Billede 3", IMG_5189, IMG_7689/7690), none of which is a file in the clinic's
 * three folders (a chin composite named IMG_7690.JPG, uploaded to "Filler Hage" on 2026-12-03,
 * is hage-3). Added by Alberte on 2026-12-03, not shown: PRF hair, "PRF - Hår" › IMG_2117.PNG
 * (drawn by ChatGPT, gpt-image, per its C2PA data: "c2pa.created", trainedAlgorithmicMedia, so the
 * hair in it is generated, not photographed). The same evening she uploaded IMG_2116.jpg, the
 * screenshot of the clinic's own composite ChatGPT was given one minute before: that one is
 * shown (`prfHairResults`, below). From "SKINBOOST" (a practitioner injecting a
 * client's neck, not a before/after): IMG_2162 is the home Skinbooster card's photo since
 * 2026-12-04 (content/photos.ts → behandlingSkinboosterSide; IMG_2161 from 2026-12-03 to 2026-12-04).
 */
/** The intro's three sentences, the same on every page with pairs of several clients. */
const RESULTS_INTRO =
  "Billeder af vores egne klienter, vist med deres samtykke. Hvert par viser den samme person før og efter behandling med filler. Resultater varierer fra person til person.";
/** The same for a page with one pair. */
const RESULTS_INTRO_SINGLE =
  "Billeder af en af vores egne klienter, vist med klientens samtykke. Billederne viser den samme person før og efter behandling med filler. Resultater varierer fra person til person.";

type Results = Pick<Detail, "resultsTitle" | "resultsIntro" | "results">;
type Pair = NonNullable<Detail["results"]>[number];

/**
 * One pair: both halves have the same pixel size and the treated area at the same place, so they
 * share one crop (`position`, "50% 50%" unless the treated area sits off centre, as on some nose
 * profiles: noseResults). `subject` is what the photo shows
 * ("Læber set forfra"), used in both alt texts; `caption` the treated area only. `treatment` ends
 * both alt texts: " med filler", or "" on the rynkebehandling pages, which never name the product
 * (check:market rule 19).
 */
function resultPair(
  file: string,
  width: number,
  height: number,
  subject: string,
  caption: string,
  treatment = " med filler",
  position = "50% 50%",
): Pair {
  const half = (name: string, alt: string) => ({
    src: `/images/resultater/${file}-${name}.jpg`,
    alt,
    position,
    width,
    height,
  });
  return {
    before: half("foer", `${subject} før behandling${treatment}`),
    after: half("efter", `Samme klients ${subject.charAt(0).toLowerCase()}${subject.slice(1)} efter behandling${treatment}`),
    caption,
  };
}

// TODO: copy review (alt texts, captions and the intro). Caption "Hage og læber" kept from the
// clinic's composite: Fillox to confirm whether the lips were treated too (else "Hage"). The
// second pair (2026-12-02) is captioned "Hage": its folder is "Filler Hage" (the lips look fuller
// in its "efter" half too: Fillox to confirm, README). The third (2026-12-03, Alberte: "Jeg har
// uploadet nye billeder på drev - … hage"; "Filler Hage" › IMG_7690.JPG) is a chin in profile whose
// "efter" half is red from the treatment, so the intro says that some "efter" photos are taken
// right after treatment, with the filler pages' "cirka en uge".
const chinResults: Results = {
  resultsTitle: "Før og efter",
  resultsIntro: `${RESULTS_INTRO} Nogle efter-billeder er taget lige efter behandlingen, hvor huden kan være rød og hævet. Det endelige resultat ses efter cirka en uge.`,
  results: [
    resultPair("hage-1", 863, 363, "Hage og læber i profil", "Hage og læber"),
    resultPair("hage-2", 890, 374, "Hage i profil", "Hage"),
    resultPair("hage-3", 1200, 1018, "Hage og kind i profil", "Hage"),
  ],
};

// Lip filler (2026-12-02). The "efter" photos are taken right after treatment (glossy, swollen
// lips), so the intro says so, with the page's own "cirka en uge" (FAQ "Hvornår kan jeg se
// resultatet?" on the filler pages, the lip filler articles in content/blog.ts). The alt texts
// differ by the angle, so a screen reader tells the pairs apart.
// TODO: copy review (alt texts, captions and the intro)
const lipResults: Results = {
  resultsTitle: "Før og efter",
  resultsIntro: `${RESULTS_INTRO} Efter-billederne er taget lige efter behandlingen, hvor læberne kan være hævede. Det endelige resultat ses efter cirka en uge.`,
  results: [
    resultPair("laeber-4", 1124, 554, "Læber og overskæg set forfra", "Læber"),
    resultPair("laeber-2", 548, 232, "Læber set skråt forfra", "Læber"),
    resultPair("laeber-3", 1160, 490, "Læber set forfra", "Læber"),
    // 2026-12-03 (Alberte: "Jeg har uploadet nye billeder på drev - læber"): "Filler - Læber" ›
    // "Billede 28.jpg", labelled BEFORE / AFTER, re-uploaded that day. It carries Apple Photos'
    // "Clean Up" marker, as laeber-4's "efter": used on the same word of the owner (the exception in
    // "still never" above).
    resultPair("laeber-5", 1044, 450, "Læber og hage set skråt forfra", "Læber"),
  ],
};

// PRF hår and Hårtab for mænd (2026-12-03, Alberte: "Jeg har uploadet nye billeder på drev - … PRF
// hår"; the owner: "de billeder er god nok … du må gerne smide dem live"): "PRF - Hår" › IMG_2116.jpg,
// the clinic's composite as a screenshot, one minute before ChatGPT made IMG_2117.PNG from it (not
// used: drawn by ChatGPT). No labels; the order by the visible change: the bottom half (sparse,
// the scalp showing at the crown) is før, the top half (dense, many short new hairs at the crown)
// efter. Fillox to confirm it in the journal (README). The hair is styled differently in the two
// photos (curly and dry, combed and damp), which the intro does not hide.
// Background blurred since 2026-12-04 (the owner: "Kan man eventuelt fjerne/slører baggrundene på
// PRF hår før/efter billederne"; files prf-har-1b-*, the crop-only prf-har-1-* are in git before
// that day): the same crops of IMG_2116, but the room behind the head (a plant and a wall in the før
// half, cabinets and a chair in the efter half) is blurred. The subject (head, hair, shoulders) keeps
// its original pixels: Apple Vision's subject mask (macOS, on this machine), every pixel the mask
// covers at ≥ 24/255 grown by 4px is untouched, a 10px feather outside it, then a 28px Gaussian blur
// of the background alone (normalised, so no hair colour bleeds into it). Checked: no pixel inside
// the mask changed before the JPEG; the hair differs from the crop-only files by encoding only
// (mean 0.1/255). Recipe: scratchpad prfblur/tools (mask.swift, blur.py, encode.mjs, q82 as before).
// TODO: copy review (alt texts, caption and the intro)
const prfHairResults: Results = {
  resultsTitle: "Før og efter",
  resultsIntro:
    "Billeder af en af vores egne klienter, vist med klientens samtykke. Billederne viser den samme person før og efter et forløb med PRF i hovedbunden; håret er sat forskelligt på de to billeder. Resultater varierer fra person til person.",
  results: [resultPair("prf-har-1b", 1206, 1053, "Hovedbund og hår set oppefra", "Hovedbund", " med PRF")],
};

// Kæbelinje and Kæbelinje for mænd: a jawline from the front (2026-12-02) and one in profile
// (2026-12-05), whose "efter" is red from the treatment: the intro's note and the page's "cirka en
// uge" (its FAQ), as on Hage. TODO: copy review (alt texts, caption and the intro)
const jawResults: Results = {
  resultsTitle: "Før og efter",
  resultsIntro: `${RESULTS_INTRO} Nogle efter-billeder er taget lige efter behandlingen, hvor huden kan være rød og hævet. Det endelige resultat ses efter cirka en uge.`,
  results: [
    resultPair("kaebelinje-1", 1254, 537, "Kæbelinje set forfra", "Kæbelinje"),
    // "50% 70%": the section's slot is wider than the photo, so it loses rows; keep the jaw and chin.
    resultPair("kaebelinje-2", 880, 530, "Kæbelinje og hage i profil", "Kæbelinje", undefined, "50% 70%"),
  ],
};

// Rynkebehandling (2026-12-02): two pairs of one client, the same movement in both halves of each
// pair, which the intro says (a frown beside a relaxed face would not be a comparison). No product
// name in the intro, the alt texts or the captions (rule 19); the captions are the price list's
// areas ("Bekymringsrynke", "Pande").
// TODO: copy review (alt texts, captions and the intro)
const wrinkleResults: Results = {
  resultsTitle: "Før og efter",
  resultsIntro:
    "Billeder af en af vores egne klienter, vist med klientens samtykke. Begge par viser den samme person før og efter behandling: Klienten rynker brynene på det første par og løfter dem på det andet. Resultater varierer fra person til person.",
  results: [
    resultPair("rynker-1", 840, 490, "Pande og øjne, mens klienten rynker brynene,", "Bekymringsrynken", ""),
    resultPair("rynker-2", 914, 571, "Pande og øjne, mens klienten løfter brynene,", "Panden", ""),
  ],
};

// Skinbooster (2026-12-02): one pair, the eye area after Sunekos (the page's "Sunekos" block and
// FAQ name the area: "omkring øjnene").
// TODO: copy review (alt texts, caption and the intro)
const sunekosResults: Results = {
  resultsTitle: "Før og efter",
  resultsIntro:
    "Billeder af en af vores egne klienter, vist med klientens samtykke. Billederne viser den samme person før og efter behandling med Sunekos omkring øjnene. Resultater varierer fra person til person.",
  results: [resultPair("sunekos-1", 900, 285, "Øjenparti set forfra", "Omkring øjnene", " med skinbooster")],
};

// Tear trough (2026-12-05): two clients from the front. No marks of the treatment in the "efter"
// halves, so the plain intro. The alt texts differ by the framing. tear-trough-1's "efter" half is
// lit much brighter and warmer (forehead and nose ≈ +30/255; brighter light alone lightens dark
// circles) and the lashes are made up more heavily: shown as sent, the owner asked (README).
// TODO: copy review (alt texts, captions and the intro)
const tearTroughResults: Results = {
  resultsTitle: "Før og efter",
  resultsIntro: RESULTS_INTRO,
  results: [
    resultPair("tear-trough-1", 954, 433, "Øjne, bryn og næse set forfra", "Under øjnene"),
    resultPair("tear-trough-2", 1226, 424, "Øjne set forfra tæt på", "Under øjnene"),
  ],
};

// Næsekorrektion (2026-12-05): four profiles. The "efter" halves show red injection marks, so the
// intro says they are taken right after treatment, with the page's FAQ "cirka 2 uger". The alt
// texts differ by what else is in the frame (naese-2's lips are outside the box at most widths, so
// its alt names the bridge and tip). naese-2…4 are taller (aspect ≈ 0.49) than the card's box
// (0.55–0.76), so the box cuts the top and bottom: `position` keeps the bridge, tip and nostril in
// view where the tip sits low (naese-2 81% down, naese-4 72%). naese-1 (0.66) is wider than the box
// at 768–1100px, where "30%" keeps its tip (11–13% from the left edge) in view.
// TODO: copy review (alt texts, captions and the intro)
// Fillox Signatur (2026-12-05, the owner in chat: "Her har vi en signatur behandling af fillox"): one
// frontal pair, cut from two screenshots (scratch recipe: both the same 1080 x 1280 window, eyes at
// the same place, no scaling). The owner sent the "efter" first; the order follows the visible
// change (flat cheeks and deeper hollows before; volume over the cheekbones and the red marks of
// the injections after). The "efter" is taken right after treatment: the page's "cirka en uge" (its
// FAQ). TODO: copy review (alt texts, caption; the order and consent in the journal, README)
const signaturResults: Results = {
  resultsTitle: "Før og efter",
  resultsIntro: `${RESULTS_INTRO_SINGLE} Efter-billedet er taget lige efter behandlingen, hvor huden kan være rød og hævet. Det endelige resultat ses efter cirka en uge.`,
  results: [resultPair("ansigtskonturering-1", 1080, 1280, "Ansigt set forfra", "Ansigtskonturering")],
};

const noseResults: Results = {
  resultsTitle: "Før og efter",
  resultsIntro: `${RESULTS_INTRO} Efter-billederne er taget lige efter behandlingen, hvor huden kan være rød og hævet. Det endelige resultat ses efter cirka 2 uger.`,
  results: [
    resultPair("naese-1", 596, 898, "Næse i profil tæt på", "Næse", undefined, "30% 50%"),
    resultPair("naese-2", 474, 977, "Næseryg og næsespids i profil", "Næse", undefined, "50% 75%"),
    resultPair("naese-3", 476, 978, "Næse og kind i profil", "Næse"),
    resultPair("naese-4", 477, 977, "Næse og øjenvipper i profil", "Næse", undefined, "50% 65%"),
  ],
};

// TODO: copy review — the posts are signed "Fillox-holdet" (content/pages/blog.ts → teamAuthor), not
// by a practitioner.
const relatedPostsIntro = "Det, du gerne vil vide før og efter din behandling, skrevet af Fillox-holdet.";

/* ------------------------------------------------- facts and FAQ shared by pages */

/** Price card ids in content/prices.ts. */
const FILLERS = "fillers";
const WRINKLES = "rynkebehandling";

/** Fillers: fillox.dk/fillers/* and /fillers/faq-om-fillers-behandling. */
const fillerFaq = {
  // "indeholder lidocain": Alberte 2026-12-03 (forwarded by the owner), "Erstat formuleringen 'er
  // tilsat lokalbedøvende middel' med 'indeholder lidocain'". From 2026-11-26 to 2026-12-03 the
  // site named no active substance here (the owner: "ret det hele som du har skrevet til mig. alt
  // fra punkt 1-9"; lægemiddelloven § 66, https://www.retsinformation.dk/eli/lta/2023/339); her
  // wording is back, as her hyaluronidase sentence on lip filler (an accepted § 66 risk, README).
  // check:market rule 18 allows "indeholder lidocain" in the "Gør det ondt?" answer of a filler
  // treatment or its "for mænd" variant, and in the men's page's. The same wording on every filler
  // page with this question (lip filler and næsekorrektion have their own answers with it). TODO: copy review (2026-12-03, Alberte)
  pain: {
    question: "Gør det ondt?",
    answer:
      "Vores fillers indeholder lidocain, der virker under behandlingen og i den første tid bagefter. Har du brug for det, kan du også få bedøvende creme før behandlingen.",
  },
  /** "Hvornår kan jeg se resultatet?" with the page's own timing. */
  results: (finalResult: string): FaqItem => ({
    question: "Hvornår kan jeg se resultatet?",
    answer: `Resultatet ses med det samme, men der vil være lidt hævelse. ${finalResult}`,
  }),
  // "injiceret" (was "sprøjtet ind"; Alberte 2026-12-02: "HUSK - skriv injektion og ikke sprøjte").
  // TODO: copy review (2026-12-02, Alberte)
  sideEffects: {
    question: "Er der bivirkninger?",
    answer:
      "Rødme, hævelse, kløe, ømhed, ujævnheder og blå mærker er almindelige reaktioner, hvor filleren er injiceret. De kan komme med det samme eller lidt senere og varer op til en uge. Som ved alle injektioner er der en lille risiko for infektion, så kontakt en læge hurtigst muligt, hvis en betændelsesreaktion varer mere end en uge.",
  },
  aftercare: {
    question: "Hvad skal jeg undgå bagefter?",
    answer:
      "Rør ikke ved området de første 6 timer. Derefter kan du vaske det forsigtigt med vand og sæbe. Undgå sol og solarium, indtil hævelse og rødme er forsvundet, begræns alkohol 24 timer før og efter, og undgå Aspirin, Ibux og Voltaren, som kan give mere blødning og blå mærker.",
  },
  /**
   * On every filler page: lip filler, kindben, tear trough, hage, kæbelinje (and kæbelinje for mænd),
   * næsekorrektion, tindinger, linjer og folder, ansigtskonturering. Alberte 2026-11-26 (forwarded by
   * the owner): "Fjern henvisninger til Infini, Juvéderm og Belotero i FAQ'erne på alle fillersider.
   * Brug Revanesse® som det eneste fillermærke." Her question and her answer, verbatim (2026-11-27,
   * the owner: "gør hvad hun skriver"; 26–27 November it began "Vi bruger Revanesse®, en serie …").
   * Her draft breaks off after the second sentence ("Revanesse® …"), so nothing more is added; no
   * FDA sentence (the owner 2026-11-27: "ja ikke fda godkendt det dropper vi.. skal du ikke skrive.
   * det noget usa noget"). Was "Hvilke fillers bruger I?" / "Vi bruger de velrenommerede
   * filler-mærker Infini, Belotero og Juvéderm." (lip filler: "Til læber bruger vi Revanesse."). A
   * medical device's brand may be named (not a prescription medicine).
   */
  // TODO: copy review (2026-11-27, Alberte)
  products: {
    question: "Hvad er Revanesse®, og hvilken filler bruger I?",
    answer:
      "Revanesse® er en serie ikke-permanente fillers fra den canadiske producent Prollenium Medical Technologies. Produkterne i serien er baseret på hyaluronsyre og har forskellige anvendelser.",
  },
  /**
   * "Hvor længe holder filler?" with the page's interval. Alberte 2026-11-26 (forwarded by the
   * owner): "I læberne holder resultatet typisk 6–9 måneder. I områder som kindben og kæbelinje
   * holder det ofte 9–12 måneder. Holdbarheden varierer fra person til person. Brug de vejledende
   * intervaller, du har angivet, på de relevante behandlingssider." Her sentence for the area, then
   * her last sentence; tear trough and næsekorrektion (no interval from her) use their facts'
   * "ca. 6–12 mdr".
   */
  // TODO: copy review (2026-11-26, Alberte)
  longevity: (interval: string): FaqItem => ({
    question: "Hvor længe holder filler?",
    answer: `${interval} Holdbarheden varierer fra person til person.`,
  }),
} satisfies Record<string, FaqItem | ((text: string) => FaqItem)>;

/** Alberte's intervals (see `fillerFaq.longevity`). */
const LIPS_LAST = "I læberne holder resultatet typisk 6–9 måneder.";
const CHEEKS_JAW_LAST = "I områder som kindben og kæbelinje holder det ofte 9–12 måneder.";

/**
 * Hero facts of the filler pages that had none until 2026-12-03 (hage, tindinger, linjer og folder,
 * Fillox Signatur), so every treatment page shows price, duration, longevity and recovery (the
 * owner: "måske tid det tager osv ligesom med lip filler osv? det vigtigt at den constency er
 * der"; their fallback facts ended in "Finansiering: Via Sundhed+" and the credit warning, which
 * "giver ikke mening" there). Labels as on kindben and kæbelinje. Sources, per page:
 * - linjer og folder: the live fillox.dk/fillers/nasolabiale-linjer and /marionettelinjer
 *   (fetched 2026-12-03): "behandlingstid Ca. 20 minutter", "Restitutionstid Ingen reel
 *   restitutionstid", "Varighed Cirka 4-6 måneder" (both pages alike);
 * - Fillox Signatur: the live fillox.dk/fillers/ansigtskonturering (the 4 ml package): "Ca. 50
 *   minutter", "Hævelse er almindelig i ca. 3-5 dage" ("3–5 dage": a range without "ca.", as the
 *   other recovery values), "Cirka 6-12 måneder";
 * - hage and tindinger: no live page and no interval from Alberte: kæbelinje's duration ("ca. 30
 *   min", from the live kæbelinje page) and Alberte's interval for "områder som kindben og
 *   kæbelinje" (9–12 months), both deep, structural areas like these; proposals until the owner
 *   approved them with the SEO fase 2 drafts (2026-12-05).
 * "Ingen reel restitutionstid" is "Stort set ingen" here, as on kindben and kæbelinje, whose live
 * pages said the same. TODO: copy review (2026-12-03)
 */
const fillerFacts = (slug: string, duration: string, longevity: string, recovery: string) => [
  { label: "Pris", value: from(lowestListPrice(slug)) },
  { label: "Varighed", value: duration },
  { label: "Holdbarhed", value: longevity },
  { label: "Restitution", value: recovery },
];


/**
 * The template's "Sådan foregår det" list (Alberte's "Der tilbydes altid kontrol efter
 * behandlingen" included) on a page with an "Om behandlingen" of its own, which would otherwise show
 * an empty "Godt til" box: hage, tindinger, linjer og folder, Fillox Signatur (SEO fase 2).
 */
const howItGoesList = {
  goodForLabel: treatmentPage.fallbackAbout.listLabel,
  goodFor: treatmentPage.fallbackAbout.items,
} satisfies Pick<Detail, "goodForLabel" | "goodFor">;

/** PRF (skin and hair): fillox.dk/prf-hudbehandling and /prf-mod-hartab. */
const prfFaq = {
  // "injiceres derefter i området" (was "sprøjtes derefter ind i området"; Alberte 2026-12-02: "HUSK -
  // skriv injektion og ikke sprøjte"). TODO: copy review (2026-12-02, Alberte)
  how: {
    question: "Hvordan foregår behandlingen?",
    answer:
      "Vi tager en lille mængde blod (15 ml) fra en vene i armen og adskiller plasmaet fra resten af blodet i en centrifuge. Plasmaet beriges og injiceres derefter i området med en meget tynd nål eller med mikroinjektioner.",
  },
  before: {
    question: "Hvordan forbereder jeg mig?",
    answer:
      "Drik rigeligt med vand i dagene op til behandlingen. Undgå smertestillende medicin som Aspirin og Ibuprofen (fx Ipren) og andre antiinflammatoriske præparater to dage før og to dage efter, da det kan påvirke blodpladerne.",
  },
  after: {
    question: "Hvad skal jeg undgå bagefter?",
    answer:
      "Undgå hård træning og kosmetiske produkter i 24–48 timer, varme bade og sauna de første dage og direkte sollys. Rygning og alkohol bør du også undgå i tiden efter behandlingen, og det samme gælder Ipren og andre antiinflammatoriske præparater.",
  },
  sideEffects: {
    question: "Er der bivirkninger?",
    answer:
      "PRF er generelt en sikker behandling, og bivirkninger er sjældne. Der kan komme blå mærker, hævelse, rødme eller let ømhed, som normalt forsvinder af sig selv. Kontakt os, hvis du er i tvivl.",
  },
  /*
   * SEO fase 2 (plan item 2.5): PRF hud and PRF hår gave the same four answers. PRF hud keeps
   * `how` and `after` and gets its own result, maintenance and side-effects answers (Alberte's,
   * 2026-12-06); PRF hår (and Hårtab for mænd, which shows its FAQ) keeps `before` and
   * `sideEffects` and gets hair versions of `how` and `after`. Facts: fillox.dk/prf-hudbehandling
   * ("30-40 minutter") and Alberte's answers. Her "Ipren og andre antiinflammatoriske præparater"
   * is in PRF hud's `after` and in PRF hår's `before` (which already named Ibuprofen).
   */
  // Alberte 2026-12-06 (forwarded by the owner), "Formulere: Hvornår kan jeg se resultatet af PRF?",
  // her question and answer verbatim.
  skinResult: {
    question: "Hvornår kan jeg se resultatet af PRF?",
    answer:
      "Eventuelle forbedringer i hudens struktur viser sig gradvist. Hvornår du kan se en forskel, varierer fra person til person, og det kan tage flere måneder at vurdere effekten af forløbet. Hos Fillox anbefaler vi ofte at starte med tre PRF-behandlinger med cirka fire ugers mellemrum. Undervejs følger vi, hvordan din hud reagerer, og tilpasser forløbet efter behov.",
  },
  // Alberte 2026-12-06: "Ik skriv holdbarhed 6-12 mdr. men det er langvarigt resultat, og man oftest
  // vedligeholder med 1-2 behandlinger hvert år efter endt forløb og selvfølgelig individuelt ønske
  // og behov til resultat." (was "Hvor mange behandlinger skal jeg have?" with "cirka 6–12 måneder").
  skinMaintenance: {
    question: "Hvor længe holder resultatet?",
    answer:
      "Resultatet er langvarigt. Efter endt forløb vedligeholder man oftest med 1–\u20602 behandlinger om året, alt efter dine ønsker og behov.",
  },
  skinSideEffects: {
    question: "Er der bivirkninger?",
    answer:
      "Huden kan blive let rød, hævet eller øm, og der kan komme blå mærker, hvor plasmaet er injiceret. Det går normalt over af sig selv inden for kort tid. Som ved alle injektioner er der en lille risiko for infektion, så kontakt os, hvis du er i tvivl.",
  },
  hairHow: {
    question: "Hvordan foregår behandlingen?",
    answer:
      "Vi tager 15 ml blod fra en vene i armen og skiller plasmaet fra i en centrifuge. Plasmaet injiceres derefter i hovedbunden med en meget tynd nål, og vi kombinerer det med mesoterapi. Behandlingen tager 30–\u206040\u00a0minutter.",
  },
  hairAfter: {
    question: "Hvad skal jeg undgå bagefter?",
    answer:
      "Du kan gå direkte tilbage til hverdagen, men undgå hård træning og kosmetiske produkter i 24–\u206048 timer, varme bade og sauna de første dage og direkte sol på hovedbunden. Undgå også rygning og alkohol i tiden efter behandlingen.",
  },
} satisfies Record<string, FaqItem>;

/* ---------------------------------------------------- template pages (6c) */

/** Alberte's "Om behandlingen" for kæbelinje (see `kaebelinjeAbout`): first and last paragraph. */
const KAEBELINJE_INTRO =
  "Med ikke-permanent filler baseret på hyaluronsyre kan vi tilføre volumen på udvalgte steder langs kæben. Det kan fremhæve kæbelinjens kontur og give en tydeligere overgang mellem kæbe og hals.";
const KAEBELINJE_CONSULTATION =
  "Ved konsultationen vurderer din behandler kæbelinjen i forhold til hagen og resten af ansigtet, både forfra og i profil. Hvis filler er egnet til dig, tilpasser vi teknik, placering og mængde til din anatomi og det udtryk, du ønsker. Målet er at fremhæve kæbelinjen på en måde, der harmonerer med dine naturlige træk.";

// fillox.dk/fillers/kaebelinje (facts, list, FAQ) and Alberte's text (2026-11-26). "Kæbelinje for
// mænd" shows the same facts, list and FAQ with the text without her sentence about a feminine
// expression (`kaebelinjeAboutMen` below).
const kaebelinjeAbout: Pick<Detail, "facts" | "about" | "goodFor" | "faq"> = {
  facts: [
    { label: "Pris", value: from(lowestListPrice("kaebelinje")) },
    { label: "Varighed", value: "ca. 30 min" },
    // Alberte 2026-11-26 (forwarded by the owner): "I områder som kindben og kæbelinje holder det
    // ofte 9–12 måneder" (the FAQ below). Was "ca. 12–18 mdr" (the live page). TODO: copy review
    // (2026-11-26, Alberte)
    { label: "Holdbarhed", value: "ca. 9–12 mdr" },
    { label: "Restitution", value: "Stort set ingen" },
  ],
  // Alberte 2026-11-26 (forwarded by the owner), "Kæbelinje › Om behandlingen", her three paragraphs
  // verbatim. Was: "Kæbelinjen definerer maskulinitet hos mænd og giver mere karakter hos kvinder. Med
  // hyaluronsyre konturerer vi kæben, …" and "Vi tilpasser behandlingen efter dine ønsker, …". No
  // result promised ("kan"; VEJ 9319/2013 pkt. 6.2, https://www.retsinformation.dk/eli/retsinfo/2013/9319).
  // TODO: copy review (2026-11-26, Alberte)
  about: [
    KAEBELINJE_INTRO,
    "Ønsker du et mere feminint udtryk, kan vi lægge vægt på en let defineret kæbelinje med bløde overgange. Ønsker du et mere maskulint udtryk, kan vi lægge vægt på en tydeligere kæbevinkel og en mere markeret kontur.",
    KAEBELINJE_CONSULTATION,
  ],
  // From her "Om behandlingen" above (2026-11-27): the transition between kæbe and hals, and her
  // feminine and masculine expression. Was "En mere markant kæbelinje", "En skarpere profil", "En mere
  // lige kæbelinje", "Slap hud langs kæben" (the live page's paragraph about uneven or slack skin,
  // which her text replaced). TODO: copy review (2026-11-27, Alberte)
  goodFor: [
    "En tydeligere overgang mellem kæbe og hals",
    "En let defineret kæbelinje med bløde overgange",
    "En tydeligere kæbevinkel og en mere markeret kontur",
  ],
  faq: [
    {
      question: "Hvor meget filler skal der til?",
      answer:
        "Kæbelinjen kræver ofte mere filler end andre områder, og 3–8 ml kan være nødvendigt. Én behandling er normalt nok, men nogle gange er der brug for to, og nogle gange giver det mening også at behandle kinder og hage. Prisen pr. område gælder op til 1 ml. Skal du bruge mere, er Face Contouring, vores ansigtskonturering med 4\u00a0ml filler, ofte det bedste valg.",
    },
    fillerFaq.results("Det endelige resultat ses efter cirka en uge, når hævelsen har lagt sig."),
    fillerFaq.longevity(CHEEKS_JAW_LAST),
    fillerFaq.pain,
    fillerFaq.sideEffects,
    fillerFaq.products,
  ],
};

/**
 * The page for men: Alberte's text above without her sentence about a feminine expression (as the
 * earlier text left out "… hos kvinder" and "… eller feminine træk"). TODO: copy review (2026-11-26,
 * Alberte)
 */
const kaebelinjeAboutMen: typeof kaebelinjeAbout = {
  ...kaebelinjeAbout,
  // Her masculine sentence ("en tydeligere kæbevinkel og en mere markeret kontur") in place of the
  // feminine item. TODO: copy review (2026-11-27, Alberte)
  goodFor: ["En tydeligere overgang mellem kæbe og hals", "En tydeligere kæbevinkel", "En mere markeret kontur"],
  about: [
    KAEBELINJE_INTRO,
    "Ønsker du et mere maskulint udtryk, kan vi lægge vægt på en tydeligere kæbevinkel og en mere markeret kontur.",
    KAEBELINJE_CONSULTATION,
  ],
};

const prfHarAbout: Pick<Detail, "facts" | "about" | "goodFor" | "faq"> = {
  facts: [
    { label: "Pris", value: from(lowestListPrice("prf-har")) },
    { label: "Varighed", value: "30–40 min" },
    { label: "Holdbarhed", value: "ca. 6–12 mdr" },
    { label: "Restitution", value: "Stort set ingen" },
  ],
  // No result promised (before: "Det nærer hårsækkene, øger blodcirkulationen og styrker det hår, du
  // har."). Owner 2026-11-26: "ret det hele som du har skrevet til mig. alt fra punkt 1-9"; VEJ
  // 9319/2013 pkt. 6.2, https://www.retsinformation.dk/eli/retsinfo/2013/9319. TODO: copy review
  // "injiceres direkte i hovedbunden" (was "sprøjtes direkte ind i …"; Alberte 2026-12-02: "HUSK -
  // skriv injektion og ikke sprøjte"). TODO: copy review (2026-12-02, Alberte)
  about: [
    "Vi kombinerer PRF (platelet-rich fibrin) fra dit eget blod med mesoterapi, hvor næringsstoffer, vitaminer og mineraler injiceres direkte i hovedbunden. Det kan nære hårsækkene, øge blodcirkulationen og styrke det hår, du har.",
    "Målet er både at stimulere ny hårvækst og at give håret mere glans og styrke. Behandlingen bruger kroppens egne ressourcer, kræver ingen kirurgi og tilpasses dine behov, og du kan gå direkte tilbage til hverdagen.",
  ],
  goodFor: ["Hårtab", "Tyndere hår", "Mere glans og styrke", "Både mænd og kvinder"],
  faq: [
    {
      question: "Hvornår kan jeg se resultatet?",
      answer:
        "Det er forskelligt. Nogle oplever mindre hårtab inden for de første måneder, men for mange går der 3–6 måneder, før håret bliver tydeligt fyldigere, og de største resultater kan tage 6 måneder eller mere. Vedligeholdelse er ofte nødvendig for at bevare resultatet.",
    },
    prfFaq.hairHow,
    prfFaq.before,
    prfFaq.hairAfter,
    prfFaq.sideEffects,
  ],
};

/**
 * Laser hårfjerning's last FAQ item; not on "Laser for mænd" (`laserAboutMen`). Before 2026-11-26:
 * "Til mænd har vi også faste priser på kombinerede områder …". The packages are for everyone now,
 * one price per combination (the owner 2026-11-26, "ret det med priser osv osv.. det ikke mening";
 * ligestillingsloven § 2, https://www.retsinformation.dk/eli/lta/2025/5; content/prices.ts →
 * laser-overkrop). TODO: copy review
 */
const laserForMenFaq: FaqItem = {
  question: "Kan mænd også få laserhårfjerning?",
  answer:
    "Ja. Laserhårfjerning er for både kvinder og mænd, og priserne er de samme for alle. Vi har også faste priser på kombinerede områder som ryg, skuldre og bryst.",
};

/**
 * Laser FAQ items of SEO fase 2 (plan item 2.7; see the header). Pain and cooling from the page's
 * own text; the prices from the price list ("Armhuler", "Ryg (inkl. lænd)", "Hele ben (inkl.
 * fødder)" and the package "Hel krop"), per treatment as Danish laser clinics quote them.
 * Preparation and suitability since 2026-12-05 from sources (the owner: "det med laser mm kan vi
 * selv undersøge online"; checked twice): shave the day before (most clinics and NHS leaflets;
 * sundhed.dk says a week), no waxing, epilating or tweezing for at least 4 weeks (clinics 4,
 * sundhed.dk 6), no sun or sunbed for about 4 weeks and no self-tanner on the skin; little or no
 * effect on white, grey and very light hair and often little on red hair (sundhed.dk: "ingen
 * effekt … på lyse eller grå hår"); no treatment in pregnancy, while breastfeeding (Aalborg
 * Universitetshospital's leaflet: "Du må ikke være gravid eller ammende") or with tanned skin.
 * https://www.sundhed.dk/borger/patienthaandbogen/hud/sygdomme/haar-og-hovedbund/haarfjerning-med-laser/
 * TODO: copy review
 */
const LASER_AREAS = "laser-harfjerning";
const laserFaq = {
  pain: {
    question: "Gør laserhårfjerning ondt?",
    answer:
      "Det er forskelligt fra person til person, men vi gør det så behageligt som muligt. Laseren har indbygget køling, der beskytter huden under behandlingen og kan mindske ubehag og rødme.",
  },
  // Alberte 2026-12-06 (forwarded by the owner), "Hvordan forbereder jeg mig til laserhårfjerning?
  // Formulere hellere således: …", verbatim.
  preparation: {
    question: "Hvordan forbereder jeg mig til laserhårfjerning?",
    answer:
      "Barbér området dagen før behandlingen, og mød op med ren hud uden creme, deodorant, makeup eller selvbruner på området. Undgå voks, epilator og pincet i mindst fire uger inden behandlingen. De trækker hårene ud, mens barbering efterlader den del af håret i hårsækken, som laserlyset kan optages i. Undgå også solbadning og solarium i de fire uger op til behandlingen.",
  },
  // Alberte 2026-12-06, her question and answer, verbatim.
  aftercare: {
    question: "Hvordan plejer jeg huden efter behandlingen?",
    answer:
      "Lad det behandlede område få ro lige efter behandlingen, og undlad at påføre produkter, før din behandler har sagt, at du kan genoptage din hudpleje. Hold området ude af direkte sol, og følg den efterplejevejledning, du får af din behandler.",
  },
  // Alberte 2026-12-06: her answer verbatim, then her answers to our questions ("virker slet ikke,
  // håret skal have et mørk pigment for at have sin virkning"; "vi behandler på ingen måde gravide
  // eller ammende"), calmly worded.
  suits: {
    question: "Passer laserhårfjerning til alle?",
    answer:
      "Alle skal til en konsultation, før et behandlingsforløb kan begynde. Her vurderer vi, om laserhårfjerning er egnet til dig, og hvilket resultat du realistisk kan forvente. Vi ser blandt andet på din hudtype, hårfarve og hårstruktur og gennemgår din medicin, eventuelle hudsygdomme og andre forhold, der kan have betydning for behandlingen. Laseren virker ikke på lyst, gråt, hvidt eller rødt hår, fordi håret skal have et mørkt pigment. Vi behandler ikke gravide eller ammende.",
  },
  /** The same answer on "Laser for mænd", without pregnancy and breastfeeding. */
  suitsMen: {
    question: "Passer laserhårfjerning til alle?",
    answer:
      "Alle skal til en konsultation, før et behandlingsforløb kan begynde. Her vurderer vi, om laserhårfjerning er egnet til dig, og hvilket resultat du realistisk kan forvente. Vi ser blandt andet på din hudtype, hårfarve og hårstruktur og gennemgår din medicin, eventuelle hudsygdomme og andre forhold, der kan have betydning for behandlingen. Laseren virker ikke på lyst, gråt, hvidt eller rødt hår, fordi håret skal have et mørkt pigment.",
  },
  howMany: {
    question: "Hvor mange behandlinger skal jeg have?",
    answer:
      "Typisk 6–8 behandlinger med 4–8 ugers mellemrum. Laseren virker bedst på hår i vækstfasen, og ikke alle hår er i den fase på samme tid.",
  },
  durability: {
    question: "Hvor længe holder resultatet?",
    answer:
      "Laseren beskadiger hårsækkene, så hårvæksten reduceres eller stopper. Det kan ikke garanteres, at alle hår forsvinder: resultatet afhænger blandt andet af hårfarve, hårtæthed, område og hormoner. Hår, der vokser tilbage, er ofte tyndere og lysere, og nogle har brug for en vedligeholdelsesbehandling med tiden.",
  },
  sideEffects: {
    question: "Er der bivirkninger?",
    answer:
      "Området kan føles let ujævnt og følsomt og være lyserødt i nogle timer, lidt som en mild solskoldning. Forbrændinger og blærer kan forekomme, men er sjældne. Beskyt huden med solcreme efter behandlingen.",
  },
  prices: {
    question: "Hvad koster laserhårfjerning?",
    answer: `Prisen pr. behandling afhænger af området: armhuler koster ${priceInText(listPrice(LASER_AREAS, "Armhuler"))}, ryg inkl. lænd ${priceInText(listPrice(LASER_AREAS, "Ryg (inkl. lænd)"))}, hele ben inkl. fødder ${priceInText(listPrice(LASER_AREAS, "Hele ben (inkl. fødder)"))} og hel krop ${priceInText(listPrice("laser-pakker", "Hel krop"))}. Ved konsultationen får du den endelige pris, også på et helt forløb.`,
  },
} satisfies Record<string, FaqItem>;

const laserAbout: Pick<Detail, "about" | "goodForLabel" | "goodFor" | "faq"> = {
  about: [
    // 2026-11-28 content check: without the course (6–8 behandlinger med 4–8 ugers mellemrum: the fact
    // tile and the FAQ) and "på hele kroppen, også i ansigtet og på halsen" (the lead and the list).
    // "AI-genkendelse hjælper os med at tilpasse laserens indstillinger til din hudtype og
    // hårstruktur" in Alberte's words (2026-12-06; was "… tilpasse indstillingerne …").
    "Vores diodelaser behandler hårsækkene målrettet. AI-genkendelse hjælper os med at tilpasse laserens indstillinger til din hudtype og hårstruktur, og den indbyggede køling beskytter huden og gør behandlingen behagelig.",
    "Alle laserbehandlinger udføres af personale, der er særligt uddannet gennem Fillox Academy.",
  ],
  // Alberte 2026-12-06: "Fire grunde til at overveje laserhårfjerning (i stedet for god til…)", her
  // four points ("irritereret" → "irriteret"). Was "Godt til": "Ansigt og hals", "Armhuler, arme og
  // ben", "Bikinilinje og Brazilian", "Ryg, skuldre og bryst". TODO: copy review ("hårfri hud")
  goodForLabel: "Fire grunde til at overveje laserhårfjerning",
  goodFor: [
    "Mindre uønsket hårvækst i de behandlede områder",
    "Længere tid mellem barberingerne, hvis hårvæksten reduceres",
    "Mindre risiko for røde knopper, indgroet hår og irriteret område",
    "Mere glat og hårfri hud",
  ],
  // SEO fase 2 (2.7): the four new questions around the page's own; "Hvor længe holder resultatet?"
  // was "Er resultatet permanent?" (the owner's OK to the drafts: never "permanent" on the laser
  // pages; the answer is unchanged). Laser for mænd shows the shared answers (`laserAboutMen`).
  faq: [
    laserFaq.pain,
    laserFaq.preparation,
    laserFaq.aftercare,
    laserFaq.howMany,
    laserFaq.durability,
    laserFaq.sideEffects,
    laserFaq.suits,
    laserFaq.prices,
    laserForMenFaq,
  ],
};

/**
 * "Laser for mænd": the same text without "Bikinilinje og Brazilian"; its FAQ is three of Laser
 * hårfjerning's answers and `laserFaq.suitsMen` (SEO fase 2), without the question whether men can
 * have it. The list names the areas of the body-area packages
 * (content/prices.ts → laser-overkrop, for everyone) and the general list's "Armhuler, arme og
 * ben". TODO: copy review
 */
const laserAboutMen: typeof laserAbout = {
  ...laserAbout,
  // Its own list of areas under the template's label, not Laser hårfjerning's "Fire grunde …".
  goodForLabel: undefined,
  goodFor: ["Ryg og skuldre", "Bryst og mave", "Nakke og skæglinje", "Armhuler, arme og ben"],
  // SEO fase 2 (2.7): the general page's answers about courses, how long it lasts and side effects,
  // and "Passer laser hårfjerning til alle?" without pregnancy; the other new questions only on
  // Laser hårfjerning (the drafts). The shared answers are not marked up here (`faqShared` on the page).
  faq: [
    laserFaq.howMany,
    laserFaq.durability,
    laserFaq.sideEffects,
    laserFaq.suitsMen,
  ],
};

/**
 * The body-area package card (content/prices.ts): the laser-for-maend page's price list, under the
 * card's own title. Packages for everyone since 2026-11-26 (see the card), so the list is no
 * longer called "Priser for mænd".
 */
const LASER_BODY_CARD = "laser-overkrop";

const laserFacts = (price: number) => [
  { label: "Pris", value: from(price) },
  { label: "Varighed", value: "20–30 min" },
  { label: "Behandlinger", value: "6–8" },
  // Was "Ingen, men husk solcreme" (two lines in the fact box, 2026-11-28); the sunscreen advice
  // stands in the FAQ. TODO: copy review
  { label: "Restitution", value: "Ingen" },
];

/* --------------------------------------- rynkebehandling: the areas of the two pages */

/** The rynkebehandling category's second page, for the areas the hub does not cover. */
const OTHER_OPTIONS = "andre-behandlingsmuligheder";

/**
 * Andre behandlingsmuligheder's two sections of areas (the agency's text, verbatim; see the header).
 * Item ids are linked from the price list (content/prices.ts → treatmentAnchor), the legacy
 * redirects (content/redirects.ts) and the hub's cards (`wrinkleAreaCards`): keep them stable.
 */
const otherAreaSections: TreatmentSection[] = [
  {
    id: "kosmetiske-problemstillinger",
    title: "Kosmetiske problemstillinger",
    items: [
      {
        id: "lip-flip",
        title: "Lip flip – overlæbens form",
        navLabel: "Lip flip",
        paragraphs: [
          "En lip flip er betegnelsen for en behandling, der har til formål at påvirke overlæbens stilling.",
          // Internal link on the existing word (SEO audit 2026-12-05; no wording changed).
          ["Den adskiller sig fra en ", { text: "fillerbehandling", href: treatmentHref("lip-filler") }, ", hvor der tilføres volumen."],
          "Hvilken løsning der eventuelt er relevant, afhænger blandt andet af læbernes anatomi og dine ønsker.",
        ],
      },
      {
        id: "gummy-smile",
        title: "Gummy smile – synligt tandkød",
        navLabel: "Gummy smile",
        paragraphs: [
          "Når en stor del af tandkødet bliver synligt ved smil, kaldes det ofte gummy smile.",
          "Det kan skyldes flere forskellige forhold, blandt andet læbens bevægelse og placering, tandstilling eller tandkødets udformning.",
          "En faglig vurdering er nødvendig for at afgøre årsagen og mulige behandlingsformer.",
        ],
      },
      {
        id: "nedadgaaende-mundvige",
        title: "Nedadgående mundvige",
        navLabel: "Mundvige",
        paragraphs: [
          "Mundvigenes placering påvirkes blandt andet af musklernes aktivitet, ansigtets anatomi og ændringer i huden over tid.",
          "Der findes forskellige muligheder afhængigt af årsagen, men ikke alle er egnede til injektionsbehandling.",
        ],
      },
      {
        id: "tyggemuskler",
        title: "Kraftige tyggemuskler og ansigtskontur",
        navLabel: "Tyggemuskler",
        paragraphs: [
          "Tyggemusklernes størrelse kan påvirke ansigtets form og kæbens kontur.",
          "Hvis du ønsker en vurdering af dette område, ser vi på både anatomi, muskelfunktion og eventuelle gener, før der tages stilling til relevante muligheder.",
        ],
      },
      {
        id: "platysma",
        title: "Platysma – synlige halsbånd",
        navLabel: "Platysma",
        paragraphs: [
          "Platysma er en overfladisk muskel på halsen, som hos nogle bliver tydeligere ved bevægelse eller med alderen.",
          "Synlige halsbånd kan have forskellige årsager, og valg af behandling kræver en individuel vurdering.",
        ],
      },
    ],
  },
  {
    id: "medicinske-problemstillinger",
    title: "Medicinske problemstillinger",
    items: [
      {
        id: "svedtendens",
        title: "Overdreven svedtendens",
        navLabel: "Svedtendens",
        paragraphs: [
          "Kraftig svedtendens, også kaldet hyperhidrose, kan påvirke hverdagen betydeligt.",
          "Svedtendens kan have forskellige årsager, og det er vigtigt at vurdere, om der er behov for yderligere undersøgelse eller behandling.",
          "Vi kan vejlede om, hvilke muligheder der eventuelt er relevante, og om der er behov for en lægelig vurdering.",
        ],
      },
      {
        id: "taenderskaeren",
        title: "Tænderskæren og spændinger i kæben",
        navLabel: "Tænderskæren",
        paragraphs: [
          "Tænderskæren, også kaldet bruksisme, kan være forbundet med slid på tænderne, spændinger eller ubehag i kæben.",
          "Der findes forskellige mulige årsager og behandlingsformer. Ved symptomer fra tænder eller kæbeled kan en tandlægelig vurdering være nødvendig.",
        ],
      },
    ],
  },
];

/** An area of Andre behandlingsmuligheder as a hub card: its heading and first paragraph, linking to it there. */
function otherAreaCard(item: TreatmentSectionItem): TreatmentSectionCard {
  const [first] = item.paragraphs;
  if (!item.id || typeof first !== "string") {
    throw new Error(`treatments: "${item.title}" needs an id and a plain first paragraph to be a card on the hub`);
  }
  return { title: item.title, text: first, href: `${treatmentHref(OTHER_OPTIONS)}#${item.id}` };
}

/**
 * The rynkebehandling hub's "Behandlingsområder" (Alberte 2026-12-02, forwarded by the owner: "Samme
 * opbygning på filler- og botoxsiderne — Kan vi bruge samme enkle opbygning på siderne om filler og
 * botox? Øverst får kunden en kort forklaring på, hvad behandlingen går ud på, og hvordan den
 * virker. Derefter ser kunden, hvilke behandlinger og behandlingsområder vi tilbyder hos Fillox.";
 * her example screenshot was missing from the e-mail): the fillers page's grid
 * (components/treatment/TreatmentCardsSection), every area the two pages describe, no new text.
 *
 * - The hub's own areas first: the agency's items of "Hvilke typer rynker kan behandles?" (that
 *   section until 2026-12-02; its intro opens the "vaelg-behandling" band, and its closing "Ved en
 *   konsultation vurderer vi, hvilke muligheder der er relevante for netop det område, du ønsker
 *   rådgivning om." is left out: "Vi forbedrer …" and "Hvad sker der ved en konsultation?" say it).
 *   The first three are text only: the hub has no more about them than the card, so there is
 *   nothing to link to. "Andre linjer og rynker" links to Andre behandlingsmuligheder (the section's
 *   link until 2026-12-02, "Andre behandlingsmuligheder →"; ours, not the agency's). Ids kept.
 * - Then every area of Andre behandlingsmuligheder, in its order: its heading and first paragraph,
 *   linking to its section there (`otherAreaCard`).
 * - Not here, as neither page has a section on it: Traptox (a price-list row without a link,
 *   content/prices.ts) and "Botox for mænd" (its old URL redirects to the hub itself). The price
 *   list's other areas (nefertiti lift, rygerynker, nose slimming, bunny lines, brynløft) have no
 *   text on the site either.
 * No prices: the rynkebehandling pages show none (see the header); "Se alle priser" beside the
 * heading opens the /priser card.
 */
// TODO: copy review (2026-12-02, Alberte) — the order and the cards; the texts are the pages' own.
const wrinkleAreaCards: TreatmentSectionCard[] = [
  {
    id: "rynker-i-panden",
    title: "Rynker i panden",
    text: "Vandrette linjer i panden opstår ofte, når vi løfter øjenbrynene. Med tiden kan linjerne også være synlige, når ansigtet er afslappet.",
  },
  {
    id: "bekymringsrynken",
    title: "Bekymringsrynken",
    text: "De lodrette linjer mellem øjenbrynene opstår gennem musklernes bevægelser, blandt andet når vi koncentrerer os eller kniber øjnene sammen.",
  },
  {
    id: "smilerynker",
    title: "Smilerynker omkring øjnene",
    text: "Smilerynker, også kaldet kragetæer, viser sig typisk, når vi smiler. De kan med tiden blive mere fremtrædende.",
  },
  {
    id: "andre-linjer-og-rynker",
    title: "Andre linjer og rynker",
    text: "Linjer omkring munden, nedadgående mundvige og forandringer i hudens struktur kan have andre årsager og kræve en anden tilgang.",
    href: treatmentHref(OTHER_OPTIONS),
  },
  ...otherAreaSections.flatMap((section) => section.items ?? []).map(otherAreaCard),
];

/* --------------------------------------------------------------- treatments */

export const treatments: Treatment[] = [
  // Fillers
  {
    slug: "lip-filler",
    name: "Lip filler",
    metaTitle: "Lip filler i København",
    categorySlug: "fillers",
    priceFrom: lowestListPrice("lip-filler"),
    short: "Naturlig volumen og symmetri, formet efter din læbeform og anatomi.",
    detail: {
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["hage", "kindben", "linjer-og-folder"],
      // No `title`: the page, its breadcrumb, book bar, booking card and blog cards use the name
      // ("Lip filler", as in the menus, on /priser and in the posts); the design's "Lip Filler" was
      // the only capital F on the site.
      //
      // Intro and "Om behandlingen": Alberte 2026-11-26 (forwarded by the owner), "Læbefiller hos
      // Fillox": "Erstat den nuværende intro med teksten nedenfor. Vis 30 minutter som behandlingstid
      // og kosmetisk sygeplejerske under Behandlingen udføres af." Her four texts, verbatim: the
      // heading "Vi forbedrer, vi forandrer ikke" is the H1's second line (lower-case after the
      // dash, as the rynkebehandling H1) and its paragraph the lead; "Hvad er filler?", "Vi bruger
      // Revanesse®" and "Vi starter med at lytte" are the blocks of the "Om behandlingen" band
      // (`aboutBlocks`). Left out: her second sentence under "Vi bruger Revanesse®", "Den amerikanske
      // lægemiddelmyndighed FDA har godkendt." (the owner 2026-11-27: "ja ikke fda godkendt det dropper
      // vi.. skal du ikke skrive. det noget usa noget"). Was: lead "Naturlig
      // volumen og symmetri, formet efter din læbeform og anatomi. Vi doserer konservativt, så du
      // altid kan bygge på senere.", two "Om behandlingen" paragraphs and shorter mobile texts.
      // TODO: copy review (2026-11-26, Alberte)
      headingAccent: "vi forbedrer, vi forandrer ikke",
      lead: "Hos Fillox i København arbejder vi med diskrete forbedringer, der fremhæver dine naturlige træk. Måske ønsker du lidt mere fylde, en tydeligere læbekontur eller bedre balance mellem over- og underlæben. Vi tager udgangspunkt i din egen læbeform og ser på, hvordan læberne passer til resten af dit ansigt.",
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `Lip filler hos Fillox i København: diskrete forbedringer, fx lidt mere fylde eller en tydeligere læbekontur. Pris ${from(lowestListPrice("lip-filler"))}. Gratis konsultation.`,
      // A woman looking into a hand mirror right after her lip filler treatment (content/photos.ts
      // → klientSpejl), the owner's choice on 2026-12-03 ("Og lip filler … billeder vi kan bruge på
      // de sider fremfor billeder af Alberte kun"). No team member in it, so nothing reads as "Din
      // behandler: Annika" further down. Until then the mirror photo seen from behind (`spejl`): the
      // single "after" shots were held back because they read as results; this one has no caption,
      // and the page's "Før og efter" intro says what an "efter" taken right after treatment shows.
      // Also the page's share image.
      // TODO: copy review (image choice + alt text)
      heroImage: photos.klientSpejl,
      // Varighed (the treatment time) and "Udføres af": Alberte 2026-11-26 ("Vis 30 minutter som
      // behandlingstid og kosmetisk sygeplejerske under Behandlingen udføres af"); the labels stay the
      // site's ("Varighed", "Udføres af"; "BEHANDLINGSTID" does not fit a tile at 320px). Was "ca. 20
      // min" and "Læge / sygeplejerske" (fillox.dk/fillers/lip-filler). Holdbarhed: the live page's
      // 6–9 måneder, as her FAQ answer. TODO: copy review (2026-11-26, Alberte)
      facts: [
        { label: "Pris", value: from(lowestListPrice("lip-filler")) },
        { label: "Varighed", value: "ca. 30 min" },
        { label: "Holdbarhed", value: "ca. 6–9 mdr" },
        { label: "Udføres af", value: "Kosmetisk sygeplejerske" },
      ],
      secondaryCta: { label: "Gratis konsultation", href: site.booking.href },
      // Alberte's three blocks (see the comment at `headingAccent`). TODO: copy review (2026-11-26, Alberte)
      aboutBlocks: [
        {
          title: "Hvad er filler?",
          paragraphs: [
            "Filler er en gel, der injiceres for at tilføre volumen eller fremhæve konturer. Hos Fillox bruger vi filler baseret på hyaluronsyre, som findes naturligt i kroppen. I læberne kan filleren tilføre midlertidig fylde og fremhæve læbernes form.",
          ],
        },
        {
          title: "Vi bruger Revanesse®",
          paragraphs: [
            "Revanesse® er en serie hyaluronsyrefillers fra den canadiske producent Prollenium Medical Technologies.",
          ],
        },
        {
          title: "Vi starter med at lytte",
          paragraphs: [
            "Når vi møder dig første gang, tager vi os tid til at høre, hvad du ønsker dig, og svare på dine spørgsmål. Din behandler vurderer, om læbefiller er egnet til dig, og hvilken mængde der passer til dine læber ud fra dine ønsker, din læbeform og ansigtets proportioner. Du får en ærlig vurdering af, hvad du kan forvente, så du kan tage stilling i ro og mag.",
          ],
        },
      ],
      goodFor: [
        "Diskret, naturlig volumen",
        "Symmetri og balance",
        "Definition af læbekant",
        "Fugt og friskhed",
      ],
      // Maria has left Fillox (the owner, 2026-11-25). Annika offers lip filler (content/team.ts)
      // and is named in lip filler reviews; heading, text, mobile title and "Book hos Annika" come
      // from her team entry, and the quote is her own (her team card, from fillox.dk/om-os). The
      // live site does not say who performs lip filler, so no "udføres af".
      practitionerSlug: "annika",
      practitionerQuote: "Jeg er først tilfreds, når du er glad og tilfreds.",
      // "Før og efter": the clinic's four lips pairs (since 2026-12-02; laeber-4, a man's lips,
      // replaced laeber-1 on 2026-12-03; see "Before/after results" above and the README). The design's three pairs were one stock photo with invented captions.
      ...lipResults,
      pricesTitle: "Vælg din mængde",
      pricesIntro:
        "Din behandler anbefaler mængden ved konsultationen. Mange starter med 0,5 ml og bygger på senere.",
      prices: [
        // "Revanesse®" as in Alberte's texts and on /priser (2026-11-27). TODO: copy review (2026-11-27, Alberte)
        row("Revanesse® 0,3 ml", listPrice(FILLERS, "Lip filler · Revanesse® 0,3 ml")),
        row("Revanesse® 0,5 ml", listPrice(FILLERS, "Lip filler · Revanesse® 0,5 ml")),
        row("Revanesse® 0,7 ml", listPrice(FILLERS, "Lip filler · Revanesse® 0,7 ml")),
        row("Revanesse® 1,0 ml", listPrice(FILLERS, "Lip filler · Revanesse® 1,0 ml")),
        // The price list's label without the product name (content/prices.ts; owner 2026-11-26), so
        // no shorter mobile label is needed any more.
        row("Opløsning af filler", listPrice(FILLERS, "Opløsning af filler")),
      ],
      faq: [
        {
          question: "Gør behandlingen ondt?",
          // "indeholder lidocain" (Alberte 2026-12-03), as `fillerFaq.pain`; was "er tilsat et
          // lokalbedøvende middel" (owner 2026-11-26). TODO: copy review (2026-12-03, Alberte)
          answer:
            "Læberne er følsomme, så de fleste mærker noget ubehag, men tåler det godt. Filleren indeholder lidocain, og du kan også få bedøvende creme før behandlingen.",
        },
        // Alberte's question and interval (was "Hvor længe holder resultatet?" / "Typisk 6–9 måneder,
        // men det varierer fra person til person. Kroppen nedbryder hyaluronsyren gradvist, …").
        fillerFaq.longevity(LIPS_LAST),
        {
          question: "Er der bivirkninger?",
          answer:
            "Hævelse, ømhed, rødme, kløe og blå mærker er almindelige og varer op til en uge. Læberne hæver ofte lidt mere end andre områder, typisk 1–3 dage. Kontakt en læge hurtigst muligt, hvis en betændelsesreaktion varer mere end en uge.",
        },
        fillerFaq.aftercare,
        {
          question: "Kan filler opløses igen?",
          // No product name (before: "… kan opløses med Hyalase. Opløsning koster …"): Hyalase is a
          // prescription medicine (owner 2026-11-26: "ret det hele som du har skrevet til mig. alt fra
          // punkt 1-9"; lægemiddelloven § 66, https://www.retsinformation.dk/eli/lta/2023/339). Also
          // the FAQPage JSON-LD answer. TODO: copy review
          answer: `Ja. Filler af hyaluronsyre kan opløses igen. Opløsning af filler koster ${formatPrice(listPrice(FILLERS, "Opløsning af filler"))} pr. område pr. gang.`,
        },
        {
          // Alberte 2026-11-26 (forwarded by the owner), verbatim, her last sentence included: "Efter
          // en faglig vurdering kan hyaluronidase bruges til at nedbryde filleren hurtigere ved ønske
          // om opløsning." Hyaluronidase is a prescription medicine (lægemiddelloven § 66,
          // https://www.retsinformation.dk/eli/lta/2023/339). The owner, told about § 66: "gør hvad
          // hun skriver og det samme gælder botox", an accepted risk (README "Før lancering");
          // check:market rule 18 allows the name in this answer only (`HYALURONIDASE_SENTENCE`).
          // 2026-11-26 to 27 it said "et enzym, der nedbryder hyaluronsyre" instead. Also the
          // FAQPage JSON-LD answer. TODO: copy review (2026-11-27, Alberte)
          question: "Hvorfor vælger nogle at få opløst læbefiller?",
          answer:
            "Det kan være relevant at opløse filler, hvis den har flyttet sig uden for det ønskede område, hvis resultatet er ujævnt, eller hvis man ønsker mindre fylde. Opløsning kan også være nødvendig ved visse komplikationer. Hos Fillox bruger vi ikke-permanent filler baseret på hyaluronsyre, som gradvist nedbrydes i kroppen. Efter en faglig vurdering kan hyaluronidase bruges til at nedbryde filleren hurtigere ved ønske om opløsning.",
        },
        fillerFaq.products,
      ],
      relatedPostsTitle: "Læs mere om lip filler",
      relatedPostsIntro,
      relatedPostsLink: { label: "Alle artikler om lip filler", href: blogPage.filterHref("filler") },
      relatedPostSlugs: [
        "lip-filler-for-foerste-gang",
        "lip-filler-0-5-eller-1-ml",
        "haevelse-og-blaa-maerker",
      ],
      bookingText: "Eller book en gratis konsultation, hvis du er i tvivl.",
      // No mobile lead or "Om behandlingen" of its own since 2026-11-26: Alberte's texts at every width.
      mobile: {
        pricesIntro: "Mange starter med 0,5 ml. Din behandler anbefaler mængden ved konsultationen.",
      },
    },
  },
  {
    slug: "kindben",
    name: "Kindben",
    metaTitle: "Filler i kindben i København",
    categorySlug: "fillers",
    priceFrom: lowestListPrice("kindben"),
    // No result promised (before: "Filler, der giver markerede kindben og genopretter …"; lead
    // "… genopretter også tabt volumen og strammer huden op"; about "… fylden strammer huden op, så du
    // fremstår slankere i ansigtet …"). Owner 2026-11-26: "ret det hele som du har skrevet til mig.
    // alt fra punkt 1-9"; VEJ 9319/2013 pkt. 6.2, https://www.retsinformation.dk/eli/retsinfo/2013/9319.
    // TODO: copy review
    short: "Filler, der kan give markerede kindben og genoprette tabt volumen.",
    detail: {
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `Filler i kindben hos Fillox i København kan fremhæve kindbenenes naturlige kontur og genskabe tabt volumen. Pris ${from(lowestListPrice("kindben"))}. Gratis konsultation.`,
      // SEO fase 2 (header): the H1's second line.
      headingAccent: "filler i kindbenene",
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["kaebelinje", "tear-trough", "tindinger"],
      // Lead, behandlingstid, "Om behandlingen" and "Godt til dig, der ønsker": Alberte 2026-11-26
      // (forwarded by the owner), "Kindben", verbatim (the list items without her full stops, as every
      // list on the site). Was: lead "Markerede kindben kan give en flot profil og løfte ansigtet. …",
      // Varighed "ca. 20 min", two paragraphs ("Med hyaluronsyre genskaber vi volumen og blødhed …")
      // and "Godt til": "Tabt volumen i kinderne", "Mere markerede kindben", "Et slankere ansigt",
      // "Opstramning af huden". TODO: copy review (2026-11-26, Alberte)
      lead: "Hos Fillox i København kan vi med filler fremhæve kindbenenes naturlige kontur og genskabe tabt volumen. Målet er et diskret løft i kindområdet, der passer til dine ansigtstræk.",
      heroImage: categoryImage("fillers"),
      facts: [
        { label: "Pris", value: from(lowestListPrice("kindben")) },
        // "Behandlingstid · 35 minutter" (Alberte); the site's label, as on lip filler.
        { label: "Varighed", value: "ca. 35 min" },
        // Her FAQ interval for kindben and kæbelinje (was "ca. 6–12 mdr", the live page).
        { label: "Holdbarhed", value: "ca. 9–12 mdr" },
        { label: "Restitution", value: "Stort set ingen" },
      ],
      about: [
        "Med filler baseret på hyaluronsyre kan vi genskabe tabt volumen i kinderne eller fremhæve kindbenenes naturlige kontur. Målet er at give kindområdet et diskret løft og skabe balance i ansigtet. Ændringen i volumen kan ofte ses med det samme, men hævelse efter behandlingen kan påvirke det første indtryk. Derfor vurderes resultatet bedst, når hævelsen har lagt sig.",
        "Behandlingen kan være relevant, hvis du med tiden har mistet fylde i kinderne, eller hvis du ønsker lidt mere definition omkring kindbenene. Ved konsultationen vurderer din behandler, hvor filleren skal placeres, og hvilken mængde der passer til dine ønsker og ansigtets anatomi. Ønsker du at få behandlet flere områder, for eksempel kindben og kæbelinje, lægger vi en samlet plan og vurderer mængden for hvert område.",
      ],
      goodForLabel: "Godt til dig, der ønsker",
      goodFor: [
        "At genskabe tabt volumen i kinderne",
        "At fremhæve kindbenenes naturlige kontur og understrege feminine eller maskuline træk",
        "Et diskret løft i kindområdet",
      ],
      faq: [
        {
          // "injiceres" (was "sprøjtes ind"; Alberte 2026-12-02: "HUSK - skriv injektion og ikke sprøjte").
          // TODO: copy review (2026-12-02, Alberte)
          question: "Hvordan foregår behandlingen?",
          answer:
            "Vi starter med en analyse af dit ansigt, og sammen aftaler vi det ønskede resultat. Filleren injiceres med en meget tynd nål, og i kinderne placeres den normalt dybere i huden end i andre områder.",
        },
        fillerFaq.results("Det endelige resultat ses efter cirka en uge, når hævelsen har lagt sig."),
        fillerFaq.longevity(CHEEKS_JAW_LAST),
        fillerFaq.pain,
        fillerFaq.sideEffects,
        fillerFaq.aftercare,
        fillerFaq.products,
      ],
    },
  },
  {
    slug: "kaebelinje",
    name: "Kæbelinje",
    metaTitle: "Filler i kæbelinjen i København",
    categorySlug: "fillers",
    priceFrom: lowestListPrice("kaebelinje"),
    // No result promised (before: "Filler, der giver …"; lead "Filler i kæbelinjen giver … og du
    // fremstår slankere i ansigtet."). Owner 2026-11-26: "ret det hele som du har skrevet til mig. alt
    // fra punkt 1-9"; VEJ 9319/2013 pkt. 6.2, https://www.retsinformation.dk/eli/retsinfo/2013/9319.
    // TODO: copy review
    // Alberte's first paragraph (2026-11-27; was "… en tydeligere kæbelinje og en mere markant
    // profil."). TODO: copy review (2026-11-27, Alberte)
    short: "Filler, der kan fremhæve kæbelinjens kontur og give en tydeligere overgang mellem kæbe og hals.",
    detail: {
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `Filler i kæbelinjen hos Fillox i København kan fremhæve kæbens kontur og give en tydeligere overgang til halsen. Pris ${from(lowestListPrice("kaebelinje"))}. Gratis konsultation.`,
      // SEO fase 2 (header): the H1's second line.
      headingAccent: "filler i kæbelinjen",
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["hage", "kindben", "kaebelinje-for-maend"],
      // Also the meta description (≤ 160 characters). From Alberte's "Om behandlingen" (2026-11-26):
      // her first paragraph's "fremhæve kæbelinjens kontur og give en tydeligere overgang mellem kæbe
      // og hals" and her last sentence's goal ("… harmonerer med dine naturlige træk"), in the shape of
      // her kindben lead. Was "Filler i kæbelinjen kan give en tydeligere overgang mellem hoved og hals
      // og en mere markant profil, så du kan fremstå slankere i ansigtet." (no slimming claim in her
      // text). TODO: copy review (2026-11-27, Alberte)
      lead: "Med filler kan vi fremhæve kæbelinjens kontur og give en tydeligere overgang mellem kæbe og hals. Målet er en kæbelinje, der harmonerer med dine naturlige træk.",
      // The fillers category photo (the empty room since 2026-12-03; no person named on the page).
      // Its first before/after pair moved to Hage (Alberte 2026-11-26: it is a chin; see
      // "Before/after results" above); the jawline pair from "Filler kæbe" is here since 2026-12-02.
      // TODO: copy review (2026-11-26, Alberte)
      heroImage: categoryImage("fillers"),
      ...kaebelinjeAbout,
      ...jawResults,
    },
  },
  {
    slug: "hage",
    name: "Hage",
    metaTitle: "Filler i hagen i København",
    categorySlug: "fillers",
    priceFrom: lowestListPrice("hage"),
    short: "Filler, der kan give hagen mere form og balance i profilen.", // TODO: copy review (no live page)
    // The before/after pairs (the first from Kæbelinje, Alberte 2026-11-26: "før/efter billede af
    // hage"; the second from "Filler Hage", 2026-12-02). Lead, "Om behandlingen" and FAQ of its own
    // since SEO fase 2 (header; the lead is her card text after "Med filler kan vi"), with the
    // template's "Sådan foregår det" list and the Revanesse® question; prices stay the template's.
    // Facts since 2026-12-03 (`fillerFacts`), "ca. 9–12 mdr" approved with the drafts.
    // TODO: copy review (2026-11-26, Alberte)
    detail: {
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `Filler i hagen hos Fillox i København kan fremhæve hagens kontur og skabe balance i profilen. Pris ${from(lowestListPrice("hage"))}. Gratis konsultation.`,
      // SEO fase 2 (header): the H1's second line.
      headingAccent: "filler i hagen",
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["kaebelinje", "naesekorrektion", "lip-filler"],
      lead: "Med filler kan vi tilføre volumen for at fremhæve hagens kontur og skabe balance mellem hage, kæbelinje og profil.",
      facts: fillerFacts("hage", "ca. 30 min", "ca. 9–12 mdr", "Stort set ingen"),
      about: [
        "Med ikke-permanent filler baseret på hyaluronsyre kan vi give hagen mere form. Behandlingen kan være relevant, hvis du ønsker en tydeligere kontur på hagen eller mere balance i profilen.",
        "Ved konsultationen vurderer din behandler hagen i forhold til kæbelinjen og resten af ansigtet, både forfra og i profil. Hvis filler er egnet til dig, tilpasser vi placering og mængde til din anatomi. Målet er en hage, der harmonerer med dine naturlige træk.",
      ],
      ...howItGoesList,
      ...chinResults,
      faq: [
        {
          question: "Kan filler i hagen give mere balance i profilen?",
          answer: "Ja, det kan det. Filler kan give hagen mere form og fremhæve dens kontur.",
        },
        {
          question: "Hvor meget filler skal der til i hagen?",
          answer: `Det vurderer din behandler ved konsultationen ud fra din anatomi og dine ønsker. Prisen er ${priceInText(lowestListPrice("hage"))} for op til 1\u00a0ml. Skal du bruge mere, eller vil du også have behandlet kæbelinjen, kan Face Contouring, vores ansigtskonturering med 4\u00a0ml filler, være en mulighed.`,
        },
        fillerFaq.longevity("I hagen holder resultatet ofte 9–\u206012 måneder."),
        {
          // Alberte 2026-12-06 (forwarded by the owner), "Jeg ville formulere svaret om Tom sådan:",
          // verbatim (the price list's "Specialist-tillæg (behandling v. læge) · valgfrit · efter aftale").
          question: "Kan jeg blive behandlet af en læge?",
          answer:
            "Ja, du kan vælge at få din hagebehandling udført af Tom, vores ansvarlige læge. Hvis Tom udfører behandlingen, opkræves et specialisttillæg efter aftale.",
        },
        fillerFaq.products,
      ],
    },
  },
  {
    slug: "tear-trough",
    name: "Tear trough",
    metaTitle: "Tear trough – filler under øjnene i København",
    categorySlug: "fillers",
    priceFrom: lowestListPrice("tear-trough"),
    // The /behandlinger card: her "genskaber tabt volumen under øjnene" and who performs it, as
    // næsekorrektion's card (was "Filler under øjnene, der kan mindske hulhed og mørke rande.": her
    // text says filler is not the answer to every dark circle). TODO: copy review (2026-12-03, Alberte)
    short: "Filler under øjnene, der kan genskabe tabt volumen, udført af Tom, vores ansvarlige læge.",
    detail: {
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["kindben", "naesekorrektion", "skinbooster"],
      // Alberte 2026-12-03 (forwarded by the owner), "Tear trough": "Det skal fremgå, at denne
      // behandling udelukkende udføres af Tom. Jeg vil gerne have følgende behandlingstekst", all of
      // it verbatim. Her title is the H1 ("Tear trough – filler under øjnene", heading + accent line,
      // as lip filler's), her subtitle the lead with the sentence about Tom after it, her first two
      // paragraphs "Om behandlingen", her two headings its titled blocks. Was: lead "Filler under
      // øjnene, der kan give volumen, mindske mørke rande og udglatte overgangen til kinden.", two
      // paragraphs ("Med alderen mister ansigtet volumen …", "Vi fylder de hule områder ud …"), "Godt
      // til" "Mørke rande under øjnene", "Hulhed under øjnene", "Et træt udtryk", "Restitution · Stort
      // set ingen" (her last paragraph names swelling, tenderness and bruises). TODO: copy review
      // (2026-12-03, Alberte)
      heading: "Tear trough",
      headingAccent: "filler under øjnene",
      lead: "Et friskere og mere veludhvilet udtryk. Hos Fillox i København udføres behandlingen udelukkende af Tom, vores ansvarlige læge.",
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `Tear trough hos Fillox i København: filler under øjnene, der kan genskabe tabt volumen. Udføres kun af Tom, vores ansvarlige læge. Pris ${from(lowestListPrice("tear-trough"))}.`,
      // The empty treatment room, as on næsekorrektion: never a photo of a practitioner, which
      // would sit above "Din behandler: Tom" (the fillers category photo is the same room since
      // 2026-12-03; set here so a later category photo of a practitioner never lands on this page).
      // TODO: copy review
      heroImage: photos.behandlingsrum,
      facts: [
        { label: "Pris", value: from(lowestListPrice("tear-trough")) },
        { label: "Varighed", value: "ca. 20 min" },
        { label: "Holdbarhed", value: "ca. 6–12 mdr" },
        // As næsekorrektion's (Alberte: "udelukkende udføres af Tom").
        { label: "Udføres af", value: "Tom (læge)" },
      ],
      // "Din behandler: Tom" (his entry, content/team.ts), since 2026-12-03.
      practitionerSlug: "tom",
      about: [
        "Området omkring øjnene har stor betydning for ansigtets samlede udtryk. Med alderen mister vi naturligt volumen, hvilket kan resultere i fordybninger og mørke skygger under øjnene. Hos nogle er disse forandringer genetisk betingede og kan få ansigtet til at fremstå mere træt, end man føler sig.",
        "Tear trough er en specialiseret fillerbehandling, hvor vi ved hjælp af hyaluronsyre genskaber tabt volumen under øjnene og skaber en blødere overgang mellem øjenområdet og kinderne. Behandlingen kan reducere synligheden af dybe rande og skygger, der skyldes volumentab, og bidrage til et friskere og mere harmonisk udtryk.",
      ],
      aboutBlocks: [
        {
          title: "Naturlige resultater med fokus på æstetik",
          paragraphs: [
            "Huden under øjnene er særligt tynd og sensitiv, hvilket stiller høje krav til behandlerens anatomiske forståelse, erfaring og præcision. Behandlingen tilpasses derfor altid individuelt med respekt for dine naturlige ansigtstræk og proportioner.",
            "Vores fokus er ikke at ændre dit udseende, men at skabe balance og diskrete forbedringer, der understøtter din naturlige skønhed.",
          ],
        },
        {
          title: "Er tear trough den rette behandling for dig?",
          paragraphs: [
            "Mørke rande under øjnene kan have flere årsager, herunder genetik, pigmentering, tynd hud og tab af volumen. Filler er derfor ikke nødvendigvis den rette løsning for alle.",
            "Ved en indledende konsultation foretager vi en individuel vurdering af din anatomi, hudkvalitet og dine ønsker, så vi sammen kan finde den mest velegnede behandling til dig.",
            "Som ved øvrige fillerbehandlinger kan der forekomme hævelse, ømhed og blå mærker samt i sjældne tilfælde alvorlige komplikationer. Du vil blive informeret om behandlingens muligheder og risici ved din konsultation.",
          ],
        },
      ],
      // From her text (her words: "fordybninger og mørke skygger under øjnene", "skygger, der
      // skyldes volumentab", "en blødere overgang mellem øjenområdet og kinderne").
      goodFor: [
        "Fordybninger under øjnene",
        "Skygger, der skyldes volumentab",
        "En blødere overgang mellem øjenområdet og kinderne",
      ],
      // Before/after since 2026-12-05 (see "Before/after results").
      ...tearTroughResults,
      faq: [
        {
          question: "Hvorfor er placeringen så vigtig?",
          // "Tom, vores ansvarlige læge" (was "Vores behandlere", 2026-12-03: he alone performs it).
          answer:
            "Placeres filleren for overfladisk, kan det give problemer efter få uger: ujævnheder bliver synlige, området kan hæve, fordi lymfedrænagen blokeres, og huden kan få et hvidligt skær (Tyndall-effekt). Tom, vores ansvarlige læge, er grundigt uddannet i at placere filleren rigtigt, så risikoen for det bliver så lille som muligt.", // TODO: copy review (no guarantee: "så du undgår det")
        },
        fillerFaq.results("Det bedste resultat ses efter 2–4 uger."),
        // No interval from Alberte for this area: the page's own "ca. 6–12 mdr" (facts above).
        // TODO: copy review (2026-11-26, Alberte)
        fillerFaq.longevity("Under øjnene holder resultatet cirka 6–12 måneder."),
        fillerFaq.pain,
        fillerFaq.sideEffects,
        fillerFaq.products,
      ],
    },
  },
  {
    slug: "naesekorrektion",
    name: "Næsekorrektion",
    metaTitle: "Næsekorrektion med filler i København",
    categorySlug: "fillers",
    priceFrom: lowestListPrice("naesekorrektion"),
    // "Tom, vores ansvarlige læge" (the owner, 2026-11-30: "drop dr. tom. Tom så tittlen som
    // ansvarlig læge"; was "Næsekorrektion uden kirurgi med filler, udført af Dr. Tom."), also in
    // the lead. Without the leading "Næsekorrektion" (the /behandlinger card's title right above
    // it), so the card text stays two lines at every width, as before (measured 320–1600px).
    short: "Uden kirurgi med filler, udført af Tom, vores ansvarlige læge.",
    detail: {
      // SEO fase 2 (header): the H1's second line.
      headingAccent: "filler uden operation",
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["hage", "tear-trough", "ansigtskonturering"],
      // Also the meta description. "kan rette", as the page's own about text ("Filler kan rette
      // ujævnheder …"; before: "… retter ujævnheder langs næseryggen og kan ændre …"). Owner
      // 2026-11-26: "ret det hele som du har skrevet til mig. alt fra punkt 1-9"; VEJ 9319/2013
      // pkt. 6.2, https://www.retsinformation.dk/eli/retsinfo/2013/9319. TODO: copy review
      lead: "Næsekorrektion med filler, et ikke-kirurgisk næsejob, kan rette ujævnheder langs næseryggen og ændre formen på næsespidsen. Hos Fillox i København udføres behandlingen af Tom, vores ansvarlige læge.",
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `Næsekorrektion med filler hos Fillox i København: et ikke-kirurgisk næsejob, udført af Tom, vores ansvarlige læge. Pris ${from(lowestListPrice("naesekorrektion"))}.`,
      // The empty treatment room, no person: never a photo of a practitioner, which would sit above
      // "Din behandler: Tom", who performs the treatment (the fillers category photo is the same room
      // since 2026-12-03; set here so a later category photo of a practitioner never lands on this
      // page). TODO: copy review (image choice)
      heroImage: photos.behandlingsrum,
      facts: [
        { label: "Pris", value: from(lowestListPrice("naesekorrektion")) },
        { label: "Varighed", value: "ca. 20 min" },
        { label: "Holdbarhed", value: "ca. 6–12 mdr" },
        // "Tom (læge)", was "Dr. Tom (læge)": "Tom, ansvarlig læge" took two lines in the fact box
        // at 1024px (and 320px), 2026-11-30.
        { label: "Udføres af", value: "Tom (læge)" },
      ],
      about: [
        "Filler kan rette ujævnheder langs næseryggen, så næsen ser mindre og mere strømlinet ud. Den kan også bruges til at ændre formen på næsespidsen, så en bred næse ser smallere ud, eller en flad næse løftes.",
        // No result promised (before: "Der skal kun en lille mængde filler til for at gøre en markant
        // forskel"). Owner 2026-11-26: "ret det hele som du har skrevet til mig. alt fra punkt 1-9";
        // VEJ 9319/2013 pkt. 6.2, https://www.retsinformation.dk/eli/retsinfo/2013/9319. TODO: copy review
        "Ofte kan en lille mængde filler gøre en tydelig forskel, og vi stræber altid efter et naturligt og medicinsk sikkert resultat. Næsekorrektion med filler kan være et godt alternativ til en kirurgisk operation.",
      ],
      goodFor: ["Ujævnheder på næseryggen", "Formen på næsespidsen", "Et alternativ til kirurgi"],
      // Before/after since 2026-12-05 (see "Before/after results").
      ...noseResults,
      faq: [
        {
          // "injiceres" (was "sprøjtes ind"; Alberte 2026-12-02: "HUSK - skriv injektion og ikke sprøjte").
          // TODO: copy review (2026-12-02, Alberte)
          question: "Hvordan foregår behandlingen?",
          answer:
            "Vi starter med en analyse af din næse, og sammen med lægen aftaler du det ønskede resultat. Filleren injiceres med en tynd nål under huden og over næsebenet.",
        },
        fillerFaq.results("Det endelige resultat ses efter cirka 2 uger, når hævelsen har lagt sig."),
        // No interval from Alberte for this area: the page's own "ca. 6–12 mdr" (facts above).
        // TODO: copy review (2026-11-26, Alberte)
        fillerFaq.longevity("Ved næsekorrektion holder resultatet cirka 6–12 måneder."),
        {
          question: "Gør det ondt?",
          // "indeholder lidocain" (Alberte 2026-12-03), as `fillerFaq.pain`; was "er tilsat et
          // lokalbedøvende middel" (owner 2026-11-26). TODO: copy review (2026-12-03, Alberte)
          answer:
            "Vores fillers indeholder lidocain, der virker under behandlingen og i den første tid bagefter, så de fleste oplever ikke behandlingen som særlig smertefuld.",
        },
        fillerFaq.sideEffects,
        fillerFaq.products,
      ],
    },
  },
  /*
   * The areas without a page until 2026-11-26. Alberte (forwarded by the owner): "Gør de manglende
   * områder synlige i oversigten. Jeg har samlet marionetlinjer og nasolabiale folder under Linjer og
   * folder og lagt ansigtskonturering under Fillox Signatur, så oversigten fortsat har ni kort."
   * Each `short` is her card text, verbatim (Fillox Signatur's shortened, with "filler", since SEO
   * fase 2): the fillers page's card (content/pages/fillers.ts) and tindinger's hero lead; linjer og
   * folder and Fillox Signatur have a lead of their own since SEO fase 2 (until 2026-11-28 the card
   * text was also the first sentence of "Om behandlingen", right under the hero that had just said it). The hero facts (`fillerFacts`, since 2026-12-03: the
   * live pages' figures for linjer og folder and Fillox Signatur, kindben's for tindinger) and,
   * since SEO fase 2 (header), an "Om behandlingen" and FAQ of their own (the old pages' facts:
   * fillox.dk/fillers/nasolabiale-linjer, /marionettelinjer, /ansigtskonturering), with the
   * template's "Sådan foregår det" list and the Revanesse® question. Linjer og folder's and Fillox
   * Signatur's leads add "Med filler kan vi" / "med filler og" to her card text. Prices:
   * the price-list rows tagged with the slug (content/prices.ts), never typed here.
   * TODO: copy review (2026-11-26, Alberte)
   */
  {
    slug: "tindinger",
    name: "Tindinger",
    metaTitle: "Filler i tindingerne i København",
    categorySlug: "fillers",
    priceFrom: lowestListPrice("tindinger"),
    short: "Genskab fylde ved tindingerne, og blødgør overgangen mellem pande og kindben.",
    detail: {
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `Filler i tindingerne hos Fillox i København kan genskabe fylde og blødgøre overgangen mellem pande og kindben. Pris ${from(lowestListPrice("tindinger"))}. Gratis konsultation.`,
      // SEO fase 2 (header): the H1's second line.
      headingAccent: "filler i tindingerne",
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["kindben", "tear-trough", "ansigtskonturering"],
      // Kindben's and kæbelinje's figures (`fillerFacts`), approved with the drafts (SEO fase 2).
      // TODO: copy review (2026-12-03)
      facts: fillerFacts("tindinger", "ca. 30 min", "ca. 9–12 mdr", "Stort set ingen"),
      about: [
        "Med alderen mister vi naturligt volumen, og hos nogle kan det ses som fordybninger ved tindingerne. Med ikke-permanent filler baseret på hyaluronsyre kan vi genskabe tabt volumen i området.",
        "Ved konsultationen vurderer din behandler tindingerne i forhold til pande, kindben og resten af ansigtet. Hvis filler er egnet til dig, tilpasser vi placering og mængde til din anatomi. Målet er et naturligt resultat, der passer til dine ansigtstræk.",
      ],
      ...howItGoesList,
      faq: [
        {
          question: "Hvornår giver filler i tindingerne mening?",
          answer:
            "Det kan være relevant, hvis du med tiden har mistet fylde ved tindingerne, eller hvis du ønsker en blødere overgang mellem pande og kindben. Ved konsultationen vurderer din behandler, om filler er egnet til dig.",
        },
        {
          question: "Hvor meget filler skal der til i tindingerne?",
          answer: `Det afhænger af, hvor meget fylde du har mistet ved tindingerne, og det vurderer din behandler ved konsultationen. Prisen er ${priceInText(lowestListPrice("tindinger"))} for op til 1\u00a0ml.`,
        },
        {
          question: "Kan tindinger behandles sammen med kindben?",
          answer:
            "Ja. Ønsker du at få behandlet flere områder, for eksempel tindinger og kindben, lægger vi en samlet plan og vurderer mængden for hvert område.",
        },
        fillerFaq.longevity("I tindingerne holder resultatet ofte 9–\u206012 måneder."),
        fillerFaq.products,
      ],
    },
  },
  {
    // Marionetlinjer and nasolabiale folder (the price list's "Marionetlinjer" and "Nasolabiale
    // folder", both tagged with this page).
    slug: "linjer-og-folder",
    name: "Linjer og folder",
    metaTitle: "Nasolabiale folder og marionetlinjer i København",
    categorySlug: "fillers",
    priceFrom: lowestListPrice("linjer-og-folder"),
    short: "Blødgør nasolabiale folder fra næsen til mundvigene eller marionetlinjer fra mundvigene ned mod hagen.",
    detail: {
      lead: "Med filler kan vi blødgøre nasolabiale folder fra næsen til mundvigene eller marionetlinjer fra mundvigene ned mod hagen.",
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `Filler i nasolabiale folder og marionetlinjer hos Fillox i København kan blødgøre linjerne omkring munden. Pris ${from(lowestListPrice("linjer-og-folder"))}. Gratis konsultation.`,
      // SEO fase 2 (header): the H1's second line.
      headingAccent: "filler omkring munden",
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["lip-filler", "hage", "rynkebehandling"],
      // Fillox Frederiksberg's second treatment room (since 2026-12-01; the fillers category's
      // syringe photo before). No person, and no practitioner is named on the page. The other filler
      // pages show the clinic's other empty room since 2026-12-03 (categoryImages). TODO: copy
      // review (image choice)
      heroImage: photos.behandlingsrum3,
      // The live nasolabiale-linjer and marionettelinjer pages (`fillerFacts`).
      // "ca. 6–9 mdr" since 2026-12-06 (Alberte: "Ret den forventede holdbarhed til 6–9 måneder";
      // the old pages said 4–6).
      facts: fillerFacts("linjer-og-folder", "ca. 20 min", "ca. 6–9 mdr", "Stort set ingen"),
      about: [
        "Nasolabiale folder og marionetlinjer opstår ofte, når ansigtet mister volumen med alderen. Arvelige anlæg og et hurtigt vægttab kan også spille ind. Vi injicerer filler baseret på hyaluronsyre langs linjerne, og målet er et blødere udtryk.",
        "Ved konsultationen ser din behandler på hele ansigtet. Nogle gange giver det også mening at genskabe volumen i kinderne eller langs kæbelinjen, fordi tabt volumen dér kan være en del af årsagen.",
      ],
      ...howItGoesList,
      faq: [
        {
          question: "Kan alle linjer behandles med filler?",
          answer:
            "Ikke alle. Det afhænger af, hvorfor de er opstået. Linjer, der skyldes tab af volumen, kan i nogle tilfælde behandles med filler. Mimiske rynker skyldes gentagne bevægelser i ansigtets muskler, og her kan en læge vurdere, om rynkebehandling er relevant.",
        },
        {
          question: "Kan jeg få behandlet både nasolabiale folder og marionetlinjer?",
          answer: `Ja, hvis din behandler vurderer, at det passer til dig. Hvert område koster ${priceInText(lowestListPrice("linjer-og-folder"))} for op til 1\u00a0ml. Skal flere områder behandles på samme tid, fx også kinderne, kan Face Contouring, vores ansigtskonturering med 4\u00a0ml filler, være en mulighed.`,
        },
        {
          question: "Hvor lang tid tager det, og hvornår kan jeg se resultatet?",
          answer:
            "Behandlingen tager cirka 20 minutter. Resultatet ses med det samme, men der vil være lidt hævelse. Det endelige resultat ses efter cirka en uge, når hævelsen har lagt sig.",
        },
        fillerFaq.longevity("I nasolabiale folder og marionetlinjer holder resultatet cirka 6–\u20609 måneder."),
        fillerFaq.products,
      ],
    },
  },
  {
    // Ansigtskonturering with 4 ml filler (the price list's "Face Contouring · 4 ml"). "Face Contouring
    // med filler" since 2026-12-06 (Alberte, forwarded by the owner: "Jeg foreslår, at vi bruger dette
    // navn til den konkrete 4 ml-behandling"; "Fillox Signatur" is kept for an individual plan that
    // combines several treatments, which has no page yet, README). Named "Fillox Signatur" from
    // 2026-11-26 to 2026-12-06 (her name then; the H1 "Fillox Signatur – ansigtskonturering"). The
    // slug stays "ansigtskonturering", the Danish search word. Not the facial "Dr. Dennis Gross
    // Signaturbehandling" (hudforbedring).
    slug: "ansigtskonturering",
    name: "Face Contouring med filler",
    // The mobile book bar: "… med / filler" wrapped at 320px.
    bookBarName: "Face Contouring",
    metaTitle: "Face Contouring med filler i København",
    categorySlug: "fillers",
    priceFrom: lowestListPrice("ansigtskonturering"),
    // From her description (2026-12-06: "En injektionsbehandling med 4 ml filler med fokus på at
    // fremhæve ansigtets konturer og skabe balance mellem ansigtstrækkene"), shortened for the cards.
    // TODO: copy review (Alberte)
    short: "4\u00a0ml filler med fokus på ansigtets konturer og balance mellem ansigtstrækkene.",
    detail: {
      // Her description, verbatim.
      lead: "En injektionsbehandling med 4\u00a0ml filler med fokus på at fremhæve ansigtets konturer og skabe balance mellem ansigtstrækkene.",
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `Face Contouring med filler hos Fillox i København: ansigtskonturering med 4 ml filler fordelt på udvalgte områder i ansigtet. Pris ${from(lowestListPrice("ansigtskonturering"))}.`,
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["kindben", "kaebelinje", "tindinger"],
      // H1 "Face Contouring – ansigtskonturering med filler": her name and the Danish search word.
      heading: "Face Contouring",
      headingAccent: "ansigtskonturering med filler",
      // The live ansigtskonturering page's time and swelling (`fillerFacts`: "i ca. 3-5 dage"); no
      // longevity since 2026-12-06 (Alberte: "Holdbarheden afhænger af, hvilke områder der behandles,
      // så jeg ville undlade at angive et fast interval"): the amount in its place.
      facts: [
        { label: "Pris", value: from(lowestListPrice("ansigtskonturering")) },
        { label: "Varighed", value: "ca. 50 min" },
        { label: "Mængde", value: "4\u00a0ml" },
        { label: "Restitution", value: "3–5 dage" },
      ],
      // Before/after since 2026-12-05 (see "Before/after results").
      ...signaturResults,
      about: [
        // Alberte 2026-12-06, "Teksten kan lyde:", verbatim.
        "Ved Face Contouring med filler fordeles 4\u00a0ml filler på udvalgte områder i ansigtet. Holdbarheden afhænger af, hvilke områder vi behandler. Behandlingen omfatter ikke filler i læberne, næsekorrektion, behandling af tindingerne eller tear trough (området under øjnene).",
        "Vi starter med en analyse af dit ansigt. Derefter lægger din behandler en plan sammen med dig og vurderer mængden for hvert område. Målet er et harmonisk resultat, der passer til dine naturlige træk.",
      ],
      ...howItGoesList,
      // No "Hvor længe holder filler?" since 2026-12-06 (Alberte: no fixed interval; the text above
      // says it depends on the areas).
      faq: [
        {
          question: "Hvem passer Face Contouring til?",
          answer:
            "Face Contouring kan passe, hvis du ønsker at få behandlet flere områder på samme tid, eller hvis ét område, fx kæbelinjen, kræver mere filler. Prisen pr. område gælder op til 1\u00a0ml, mens Face Contouring omfatter 4\u00a0ml. Din behandler vurderer det sammen med dig.",
        },
        {
          question: "Hvor lang tid tager det, og hvornår kan jeg se resultatet?",
          answer:
            "Behandlingen tager cirka 50 minutter. Resultatet ses med det samme, men hævelse er almindelig i 3–\u20605 dage. Det endelige resultat ses efter cirka en uge.",
        },
        fillerFaq.products,
      ],
    },
  },
  // Rynkebehandling: long-form pages, the owner's copy verbatim (see the header).
  {
    slug: "rynkebehandling",
    name: "Rynkebehandling",
    categorySlug: "rynkebehandling",
    // The lowest row of the price list's Rynkebehandling card: menus, the /behandlinger card and
    // the home bestseller show it; the page itself shows none (its "Priser" section links to /priser).
    priceFrom: lowestListPrice("rynkebehandling"),
    short: "Mimiklinjer og udvalgte kosmetiske behandlingsområder.",
    // Search title with the city (the owner, 2026-12-03); until then "Rynkebehandling – find den
    // rette behandling". Never a product name (check:market rule 19).
    metaTitle: "Rynkebehandling i København",
    detail: {
      // The source's H1, "Rynkebehandling – find den rette behandling hos Fillox", in two lines.
      headingAccent: "find den rette behandling hos Fillox",
      // The hero's one intro (Alberte 2026-12-02: the fillers page's structure, see `wrinkleAreaCards`).
      // The source's two paragraphs after it are not on the page since: "Der findes forskellige
      // muligheder for at behandle rynker, men hvilken behandling der er relevant, afhænger af både
      // årsagen til rynkerne, hudens tilstand og dine ønsker." (the "vaelg-behandling" band says it,
      // and `metaDescription` keeps it) and "Hos Fillox møder du behandlere med sundhedsfaglig
      // baggrund, som arbejder efter fælles faglige standarder og får løbende undervisning gennem
      // Fillox Academy. Vi hjælper dig med at forstå mulighederne og finde frem til, hvad der giver
      // mening for dig." ("Faglig kompetence hos Fillox" and the closing band say it). README →
      // "Rettet 2/12-2026 (Albertes rettelser)".
      lead: "Rynker og fine linjer er en naturlig del af livet. Nogle opstår, når vi smiler eller rynker panden, mens andre bliver mere synlige i takt med, at huden ændrer sig.",
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        "Rynkebehandling hos Fillox i København: hvilken behandling der er relevant, afhænger af årsagen til rynkerne, hudens tilstand og dine ønsker.",
      primaryCta: { label: "Book en konsultation", href: site.booking.href },
      // As on the fillers page: a link to the cards. TODO: copy review (2026-12-02, Alberte)
      secondaryCta: treatmentPage.areas.heroLink,
      // Before/after after the long-form sections (the owner, 2026-12-02; see "Before/after results").
      ...wrinkleResults,
      // Order since 2026-12-02 (Alberte: "Samme opbygning på filler- og botoxsiderne"), as
      // /behandlinger/fillers: hero → what it is and how it works ("Hvad er Botox?") → the areas
      // ("Behandlingsområder") → the rest in its earlier order.
      sections: [
        // Alberte 2026-11-26 (forwarded by the owner), under "Botox": "Hvad er Botox" (her heading
        // with a question mark, as the page's other question headings), her paragraph verbatim. The
        // page's short "what it is and how it works" right under the hero since 2026-12-02, as "Hvad
        // er filler?" on the fillers page (until then after the "vaelg-behandling" band).
        // It names the product and its active substance (botulinumtoksin type A), a prescription
        // medicine: lægemiddelloven § 66 forbids advertising it to the public, also on the clinic's
        // own site (https://www.retsinformation.dk/eli/lta/2023/339). The owner was told and answered
        // "gør hvad hun skriver og det samme gælder botox" (2026-11-26): an accepted § 66 risk (README
        // "Før lancering" → "Botox og markedsføring"). Until 2026-11-27 it was held back.
        // TODO: copy review (2026-11-27, Alberte)
        {
          id: "hvad-er-botox",
          title: "Hvad er Botox?",
          paragraphs: [
            "Botulinumtoksin type A er det aktive stof i en række lægemidler. Stoffet dæmper midlertidigt aktiviteten i udvalgte muskler, så de linjer, der opstår, når du for eksempel smiler eller rynker panden, kan blive mindre synlige. Behandlingen bruges blandt andet til pandelinjer, bekymringsrynken mellem brynene og smilerynker ved øjenkrogene.",
          ],
        },
        // The fillers page's grid (Alberte 2026-12-02), see `wrinkleAreaCards`. No prices on the
        // cards (the rynkebehandling pages show none); the link beside the heading is the fillers
        // grid's, to this page's /priser card. TODO: copy review (2026-12-02, Alberte)
        {
          id: treatmentPage.areas.id,
          title: treatmentPage.areas.title,
          cta: { label: treatmentPage.prices.allPricesLink.label, href: `${routes.prices}#${WRINKLES}` },
          cards: wrinkleAreaCards,
        },
        {
          id: "vaelg-behandling",
          title: "Hvilken behandling passer til dine rynker?",
          surface: "band",
          paragraphs: [
            // The intro of the source's "Hvilke typer rynker kan behandles?" (its four areas are the
            // first cards of "Behandlingsområder" since 2026-12-02, `wrinkleAreaCards`).
            "Det er ikke alle rynker, der opstår på samme måde. Derfor findes der heller ikke én behandling, som passer til alle.",
            "Valget afhænger først og fremmest af, hvorfor rynkerne er opstået.",
            [
              { text: "Mimiske rynker", strong: true },
              " skyldes gentagne bevægelser i ansigtets muskler. Her kan en læge vurdere, om muskelafslappende injektionsbehandling er relevant.",
            ],
            [
              { text: "Linjer, der skyldes tab af volumen", strong: true },
              // Links on the existing words (SEO audit 2026-12-05; no wording changed).
              ", kan i nogle tilfælde vurderes med henblik på ",
              { text: "fillerbehandling", href: treatmentHref("linjer-og-folder") },
              ".",
            ],
            [
              { text: "Fine linjer og ændringer i hudens kvalitet", strong: true },
              " kan også være relevante at vurdere i forhold til hudforbedrende behandlinger som ",
              { text: "microneedling", href: treatmentHref("microneedling") },
              " eller peeling.",
            ],
            "Behandlingerne har forskellige formål, effekter og risici. Det er derfor vigtigt at vælge ud fra en individuel vurdering frem for blot at vælge en behandling ud fra navnet.",
          ],
        },
        // Alberte 2026-11-26 (forwarded by the owner), under "Botox", after "Hvad er Botox": "Vi
        // forbedrer, vi forandrer ikke", her paragraphs verbatim, not the agency's text. After the band
        // that introduces the muscle-relaxing treatment for mimic wrinkles, which "Behandlingen" and
        // "dosis til din mimik" refer to (and "Hvad er Botox?" at the top), and before the agency's
        // "Hvad sker der ved en konsultation?".
        // Her second paragraph is the closing sentence she offered: "Hvis Fillox tilbyder gratis
        // opfølgning efter 14 dage, kan teksten afsluttes sådan." The price list already has "Kontrol
        // efter behandling – valgfri, ca. 14 dage efter – gratis" (content/prices.ts → konsultation),
        // and the blog's aftercare posts say "Cirka 14 dage efter behandlingen kan du komme til en
        // gratis kontrol … skal ligge inden for 21 dage" (14 days typical, 21 the deadline: no
        // contradiction). Added 2026-11-27 (the owner: "gør hvad hun skriver"). A free offer right under
        // "Hvad er Botox?" is part of the accepted § 66 risk, with its own bullet in README "Kendt § 66-
        // risiko" (and how to lower it: no "gratis" here). TODO: copy review (2026-11-27, Alberte)
        {
          id: "vi-forbedrer",
          title: "Vi forbedrer, vi forandrer ikke",
          paragraphs: [
            "Når vi møder dig første gang hos Fillox, tager vi os tid til at høre, hvilke linjer du gerne vil blødgøre, og se, hvordan dit ansigt bevæger sig. Ved konsultationen vurderer vi, om behandlingen passer til dig. Hvis den er egnet, tilpasses placering og dosis til din mimik og dine ønsker. Målet er at blødgøre udvalgte linjer, så dit udtryk stadig føles som dit eget.",
            "Cirka 14 dage efter behandlingen tilbyder vi en gratis opfølgning, hvor vi sammen vurderer resultatet og tager stilling til, om der er behov for en justering.",
          ],
        },
        {
          id: "konsultation",
          title: "Hvad sker der ved en konsultation?",
          paragraphs: [
            "Du behøver ikke at vide på forhånd, hvilken behandling du ønsker.",
            "Under konsultationen gennemgår vi dine ønsker, relevante helbredsoplysninger og de muligheder, der kan være aktuelle for dig.",
            "Du får information om forventet resultat, begrænsninger, mulige bivirkninger og eventuelle alternativer.",
            "Hvis der er tale om en behandling med botulinumtoksin, foretages den nødvendige lægefaglige forundersøgelse, og de gældende regler om information, samtykke og betænkningstid følges.",
            "Du kan også vælge ikke at gå videre med behandling.",
          ],
        },
        {
          id: "faglig-kompetence",
          title: "Faglig kompetence hos Fillox",
          paragraphs: [
            "Hos Fillox er kompetence ikke kun noget, vi taler om. Det er en del af den måde, vi arbejder på.",
            "Gennem Fillox Academy sørger vi for løbende faglig udvikling, fælles behandlingsstandarder og opfølgning af vores behandlere.",
            "Vores ansvarlige læge er en aktiv del af det faglige arbejde og den løbende opfølgning.",
            "Det betyder, at du skal kunne forvente en grundig og professionel vurdering, uanset hvilken af vores klinikker du besøger.",
          ],
          cta: { label: "Læs mere om Fillox og vores faglige arbejde", href: routes.about },
        },
        {
          id: "priser",
          title: "Priser på rynkebehandling",
          surface: "card",
          paragraphs: [
            "Prisen afhænger af den konkrete behandling og det område, der skal vurderes.",
            "Du kan se vores aktuelle priser i prisoversigten. Det endelige behandlingsvalg afhænger af den faglige vurdering.",
          ],
          // The price list's Rynkebehandling card.
          cta: { label: "Se priser", href: `${routes.prices}#${WRINKLES}` },
        },
        {
          id: "find-klinik",
          title: "Find din Fillox-klinik",
          surface: "card",
          paragraphs: [
            "Du kan besøge Fillox på Amager, Frederiksberg, Østerbro og i City2 Taastrup.",
            // What /klinikker shows, in its own intro's words (content/pages/clinics.ts). The agency's
            // "Se den enkelte kliniks behandlere, behandlingstilbud og muligheder for konsultation."
            // (until 2026-11-30) promised practitioners and offers per clinic, which the page has not.
            "Se adresser og åbningstider, og book tid i klinikken.",
          ],
          cta: { label: "Find din klinik", href: routes.clinics },
        },
      ],
      faq: [
        {
          question: "Kan jeg få hjælp, hvis jeg aldrig har fået rynkebehandling før?",
          answer:
            "Ja. Du kan bestille en konsultation, selv om du ikke ved, hvilken behandling der kan være relevant. Vi gennemgår dine ønsker og muligheder sammen med dig.",
        },
        {
          question: "Hvad er forskellen på Botox og filler?",
          answer:
            "Botox er et handelsnavn for et lægemiddel med botulinumtoksin, der påvirker aktiviteten i bestemte muskler. Fillers anvendes blandt andet til at tilføre volumen eller korrigere konturer. Det er forskellige behandlingsformer med forskellige risici og anvendelsesområder.",
        },
        {
          question: "Hvor længe holder en rynkebehandling?",
          answer:
            "Det afhænger af behandlingsformen og individuelle forhold. Ved konsultationen kan du få en mere præcis forventning til den behandling, der vurderes relevant.",
        },
        {
          question: "Er der risici ved rynkebehandling?",
          answer:
            "Ja. Alle kosmetiske injektionsbehandlinger indebærer risici. Det kan blandt andet være lokale reaktioner, asymmetri eller andre komplikationer afhængigt af behandlingen. Du får information om de relevante risici, før du beslutter dig.",
        },
        {
          question: "Skal jeg til konsultation, før jeg kan blive behandlet?",
          answer:
            "Ved kosmetisk behandling med botulinumtoksin kræves en lægefaglig forundersøgelse. Ved første behandling gælder som udgangspunkt mindst to dages betænkningstid, før der kan gives samtykke.",
        },
      ],
      // "Læs mere om rynkebehandling" (owner, 2026-11-25): the three rynkebehandling articles, written
      // without the product name (content/blog.ts). Its link: "Alle artikler om rynkebehandling".
      relatedPostSlugs: [
        "rynkebehandling-for-foerste-gang",
        "hvornaar-giver-rynkebehandling-mening",
        "de-foerste-24-timer-efter-rynkebehandling",
      ],
      closing: {
        title: "Er du i tvivl om, hvor du skal begynde?",
        paragraphs: [
          "Du behøver ikke selv finde alle svarene.",
          "Vi hjælper dig med at forstå dine muligheder, så du kan tage stilling på et oplyst grundlag.",
        ],
        cta: { label: "Book en konsultation", href: site.booking.href },
      },
    },
  },
  {
    slug: "andre-behandlingsmuligheder",
    // TODO: copy review — the desktop mega menu's name: its columns are ≈ 132px wide at 1024px and
    // set on one line, so "Andre behandlingsmuligheder" (≈ 187px) ran into the next column. The
    // page's own short name (`detail.title`) is used everywhere else; the mobile menu has room.
    name: "Andre behandlinger",
    mobileMenuName: "Andre behandlingsmuligheder",
    categorySlug: "rynkebehandling",
    // No "fra" price: the page has none, and the price list's rows for these areas link to it.
    // TODO: copy review — one-liner for cards (/behandlinger), from the page's intro wording.
    short: "Vurdering af fx læbernes form, kraftig svedtendens eller spændinger i kæbemusklerne.",
    // Search title with the city (the owner, 2026-12-03: "skriv nye titler med København"); until
    // then the H1, "Andre kosmetiske og medicinske behandlingsmuligheder" (61 characters with " · Fillox").
    metaTitle: "Andre behandlingsmuligheder i København",
    detail: {
      // Breadcrumb, book bar, /behandlinger card; the H1 is the source's full title.
      title: "Andre behandlingsmuligheder",
      // The source's title with a soft hyphen (invisible; it reads the same): at the page H1 size
      // "behandlingsmuligheder" alone filled the column, so the hero shrank the whole H1 below the
      // page's H2s. It may now break as "behandlings-/muligheder", at the compact H1 size.
      heading: "Andre kosmetiske og medicinske behandlings­muligheder",
      headingSize: "compact",
      // Under the rynkebehandling hub in the breadcrumb (Behandlinger → Rynkebehandling → …).
      parentSlug: "rynkebehandling",
      lead: "Ikke alle problemstillinger handler om rynker i panden eller omkring øjnene.",
      intro: [
        "Nogle ønsker en vurdering af læbernes form eller ansigtets konturer. Andre søger hjælp til gener som kraftig svedtendens eller spændinger i kæbemusklerne.",
        "Hos Fillox tager vi udgangspunkt i den konkrete problemstilling. Der kan være forskellige årsager til det, du oplever, og det er ikke alle behandlinger, der er relevante for alle.",
      ],
      metaDescription:
        "Andre behandlingsmuligheder hos Fillox i København: fx lip flip, gummy smile, kraftige tyggemuskler og svedtendens. Vi starter med en individuel vurdering.",
      // TODO: copy review (image choice + alt text; the design has no photo for this page). A page
      // under the rynkebehandling hub: a mood photo without product, syringe or device
      // (content/photos.ts): Fillox Frederiksberg's treatment room with the laser cut out of the
      // file (since 2026-12-01; the mirror photo before). The hub shows the practitioner with the
      // pencil. 60%: the long-form hero is a tall, narrow slot from 1024px (≈ 488 × 970), which
      // shows about four fifths of the photo's width; this keeps the whole chair in it.
      heroImage: { ...photos.behandlingsrum2, position: "60% 50%" },
      // TODO: copy review — accessible name of the hero's jump links, and their short labels
      // (`navLabel`, the items' own words).
      jumpLabel: "Problemstillinger på siden",
      // The two sections of areas are `otherAreaSections` (above the array; the hub's cards link to
      // their items): keep the item ids stable.
      sections: [
        ...otherAreaSections,
        {
          id: "individuel-vurdering",
          title: "En individuel vurdering kommer først",
          surface: "band",
          paragraphs: [
            "Det er ikke altid den behandling, man på forhånd har hørt om, der er den rette.",
            "Hos Fillox lægger vi vægt på at forstå problemet, gennemgå mulighederne og afklare, hvad der er fagligt relevant.",
            "Vi fortæller også, når en anden behandlingsform, yderligere undersøgelse eller henvisning er mere hensigtsmæssig.",
          ],
          cta: { label: "Kontakt os om konsultation", href: routes.contact, style: "button" },
        },
        {
          id: "faglighed-og-ansvar",
          title: "Faglighed og ansvar",
          paragraphs: [
            "Vores behandlere arbejder efter fælles faglige standarder med løbende undervisning og opfølgning gennem Fillox Academy.",
            "Undersøgelse, behandlingsvalg og eventuel udførelse sker inden for de enkelte behandleres kompetencer og registreringer.",
          ],
        },
      ],
      faq: [
        {
          question: "Er lip flip det samme som lip filler?",
          answer:
            "Nej. Det er to forskellige behandlingsprincipper. Lip filler tilfører volumen, mens lip flip har et andet formål og kræver en særskilt faglig vurdering.",
        },
        {
          question: "Kan kraftige tyggemuskler behandles?",
          answer:
            "Det afhænger af årsagen, muskelaktiviteten og eventuelle gener. En vurdering skal afklare, om behandling er relevant.",
        },
        {
          question: "Hvornår bør jeg søge læge ved overdreven svedtendens?",
          answer:
            "Hvis svedtendensen er nyopstået, uforklarlig eller ledsages af andre symptomer, bør du kontakte din læge for at undersøge mulige årsager.",
        },
        {
          question: "Kan jeg bestille en konsultation, hvis jeg er usikker på behandlingen?",
          answer: "Ja. Du kan kontakte os for at få afklaret, hvilke muligheder for vurdering der findes hos Fillox.",
        },
      ],
      // "Fra bloggen" (SEO audit 2026-12-05: the page showed no article, though "Hvornår giver
      // rynkebehandling mening?" links here): the hub's three articles, that one first.
      relatedPostSlugs: [
        "hvornaar-giver-rynkebehandling-mening",
        "rynkebehandling-for-foerste-gang",
        "de-foerste-24-timer-efter-rynkebehandling",
      ],
      closing: {
        title: "Kontakt Fillox",
        paragraphs: [
          "Har du spørgsmål om en af problemstillingerne, hjælper vi dig gerne videre med information om relevante konsultationsmuligheder.",
        ],
        cta: { label: "Kontakt os", href: routes.contact },
      },
    },
  },
  // Hudforbedring
  {
    slug: "skinbooster",
    name: "Skinbooster",
    metaTitle: "Skinbooster i København: Ejal40, Sunekos m.fl.",
    categorySlug: "hudforbedring",
    // Ejal40 · 1 behandling (the price list; also "fra 1.499 kr" on Alberte's profile). The
    // design's home bestseller row (6a/mf) said "fra 999 kr"; the live list confirms 1.499 kr.
    priceFrom: lowestListPrice("skinbooster"),
    short: "Fugt, glød og forbedring af hudens kvalitet.",
    detail: {
      // SEO fase 2 (header): the H1's second line.
      headingAccent: "for hudens fugt og kvalitet",
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["profhilo", "microneedling", "prf-hud"],
      // Alberte 2026-11-26 (forwarded by the owner), "Skinbooster hos Fillox (forslag)": her heading is
      // the H1 (as "Filler hos Fillox", content/pages/fillers.ts) and her intro the lead, verbatim
      // except one fix: "bred valg af skinbooster" → "et bredt udvalg af skinboostere". "Ejal40" is her
      // spelling and the maker's (Medixa srl, https://www.medixasrl.com/ejal40/), on the whole site
      // since 2026-11-27 (the live price list says "Ejal 40"). Her other four texts are the "Om
      // behandlingen" blocks below. Was: lead "Skinboosters med hyaluronsyre, der kan fugte, stramme
      // slap hud op og forbedre hudens kvalitet. Vi bruger Ejal 40 og Sunekos." and two paragraphs
      // (Ejal 40 "… stimulerer dannelsen af nyt kollagen og elastin. Den kan stramme slap hud op,
      // mindske rynker …"; Sunekos "… bruges særligt til svære områder som mørke rande og poser under
      // øjnene …"). No product of another brand was on this page (Belotero only in the legacy redirect
      // /hudforbedring/belotero-revive, content/redirects.ts). Skinboosters are medical devices, so the
      // products may be named; no result is promised ("kan", "Målet er …"; VEJ 9319/2013 pkt. 6.2 and
      // 12, https://www.retsinformation.dk/eli/retsinfo/2013/9319).
      // TODO: copy review (2026-11-26, Alberte)
      heading: "Skinbooster hos Fillox",
      lead: "Når du ønsker mere fugt, en glattere hudstruktur eller mindre synlige fine linjer, kan en skinbooster være en mulighed. Hos Fillox i København tilbyder vi et bredt udvalg af skinboostere: Ejal40, Sunekos og polynukleotider. Ved konsultationen ser vi på din hud og taler om, hvad du gerne vil forbedre, og hvad du kan forvente af de forskellige behandlinger.",
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `Skinbooster hos Fillox i København: Ejal40, Sunekos og polynukleotider, når du ønsker mere fugt og en glattere hudstruktur. Pris ${from(lowestListPrice("skinbooster"))}.`,
      // A skinbooster treatment in progress (content/photos.ts → behandlingSkinbooster), the
      // owner's choice on 2026-12-03 ("Skinbooster … billeder vi kan bruge på de sider"); the skin
      // pages' shelves photo until then. This page only (check:market rule 23). Also the page's
      // share image. TODO: copy review (image choice + alt text)
      heroImage: photos.behandlingSkinbooster,
      // The practitioner in that photo is Annika (the owner, 2026-12-03: "Det Annika som behandler
      // på det billede"), so she is "Din behandler" here: a team member's photo never sits above a
      // different named practitioner (content/photos.ts → "People"). She offers skinbooster
      // (content/team.ts; her reviews name skinbooster and Sunekos). Until then Alberte, the first
      // member in team order who offers it; heading, text and "Book hos Annika" come from her team
      // entry, with no quote, as on the other skin pages.
      practitionerSlug: "annika",
      // Ejal40: ca. 20 min, omtrent 12 mdr, 12–24 timer; Sunekos: ca. 30 min, cirka 6 mdr, ingen.
      // Restitution "Op til 3 dage" since 2026-12-04: the page's FAQ (and two posts) say "Efter
      // Sunekos omkring øjnene kan der være hævelse i 24–72 timer"; "Op til 24 timer" contradicted it.
      facts: [
        { label: "Pris", value: from(lowestListPrice("skinbooster")) },
        { label: "Varighed", value: "20–30 min" },
        { label: "Holdbarhed", value: "ca. 6–12 mdr" },
        { label: "Restitution", value: "Op til 3 dage" },
      ],
      // Alberte 2026-11-26 (forwarded by the owner): "Hvad er forskellen på skinbooster og filler?" and
      // "Hvilken behandling passer til din hud?", verbatim except one sentence (below). Alberte
      // 2026-12-02 (e-mail "Hjemmeside", "Skinboostere og Profhilo"): "Hvad er en skinbooster, og
      // hvordan adskiller Profhilo sig?" (first: what the treatment is, as she asks of the filler and
      // botox pages too) and "Hvilke behandlinger tilbyder vi hos Fillox?" (her list, bold names as she
      // wrote them), verbatim; her third text is the FAQ's "Hvor mange behandlinger skal jeg have?".
      // Her list replaces the group "Vores skinboostere" (2026-11-26/27: h4s "Ejal40 · Fokus på fugt",
      // "Sunekos · Fokus på hudstruktur og fine linjer", "Polynukleotider · Fokus på struktur og
      // spændstighed", with "40 mg hyaluronsyre pr. 2 ml", "seks aminosyrer", "oprenset DNA fra fisk"
      // and a "Målet er …" sentence each), which said the same at greater length; it adds Profhilo
      // (linked to its page). Kept from the group: "Vi tilbyder behandlingen i ansigtet, under øjnene og
      // i hårbunden." (her 2026-11-26 fix of "Tilbyder til ansigt, urner øjnen og hår"; the price
      // list's PolyPhil classic / med HA, eye and Hair rows), which the new list does not say. "Ejal40",
      // not her "Ejal 40": the site's spelling and the maker's (Medixa srl) since 2026-11-27. Left out
      // of "Hvad er forskellen …": "Afhængigt af produktet kan målet være at øge hudens fugtindhold,
      // gøre hudstrukturen mere jævn eller blødgøre fine linjer.", which the new first block says
      // ("for eksempel dens fugt, elasticitet eller struktur"). The list items keep the group's
      // anchors (#ejal-40, #sunekos, #polynukleotider). Polynukleotider: the agency's draft (Drive)
      // asks for the product documentation to be checked before a categorical text (README).
      // TODO: copy review (2026-12-02, Alberte)
      aboutBlocks: [
        {
          title: "Hvad er en skinbooster, og hvordan adskiller Profhilo sig?",
          paragraphs: [
            "Skinbooster er en samlebetegnelse for behandlinger, der har til formål at forbedre hudens kvalitet, for eksempel dens fugt, elasticitet eller struktur. Produkterne har forskelligt indhold og bruges efter forskellige behandlingsplaner. Profhilo er et specifikt produkt i denne gruppe. Det kombinerer hyaluronsyre med to forskellige molekylvægte og bruges blandt andet, når målet er at forbedre hudens fugt og elasticitet.",
          ],
        },
        {
          title: "Hvad er forskellen på skinbooster og filler?",
          paragraphs: [
            // Links on the existing words (SEO audit 2026-12-05; no wording changed).
            [
              "En skinbooster er en injektionsbehandling med fokus på hudens kvalitet. Filler bruges primært til at tilføre volumen eller fremhæve konturer, for eksempel i ",
              { text: "læberne", href: treatmentHref("lip-filler") },
              ", ved ",
              { text: "kindbenene", href: treatmentHref("kindben") },
              " eller langs ",
              { text: "kæbelinjen", href: treatmentHref("kaebelinje") },
              ". Begge typer behandling kan indeholde hyaluronsyre, og valget afhænger af, hvad du ønsker at opnå.",
            ],
          ],
        },
        {
          title: "Hvilke behandlinger tilbyder vi hos Fillox?",
          paragraphs: [],
          list: [
            {
              id: "sunekos",
              text: [
                { text: "Sunekos", strong: true },
                " kombinerer hyaluronsyre og aminosyrer. Behandlingen bruges med fokus på hudens fugt og elasticitet og på fine linjer.",
              ],
            },
            {
              id: "ejal-40",
              text: [
                { text: "Ejal40", strong: true },
                " er en hyaluronsyrebaseret skinbooster, der bruges med fokus på hudens fugt og smidighed.",
              ],
            },
            {
              id: "polynukleotider",
              text: [
                { text: "Polynukleotider", strong: true },
                " er DNA-fragmenter, der bruges i injektionsbehandlinger med fokus på hudens kvalitet og struktur. Vi tilbyder behandlingen i ansigtet, under øjnene og i ",
                { text: "hårbunden", href: treatmentHref("polyphil-hair") },
                ".",
              ],
            },
            {
              text: [
                { text: "Profhilo", strong: true, href: treatmentHref("profhilo") },
                " er en hyaluronsyrebaseret behandling med fokus på hudens fugt og elasticitet.",
              ],
            },
          ],
        },
        {
          title: "Hvilken behandling passer til din hud?",
          paragraphs: [
            "Vi starter med at lytte til dine ønsker og vurdere din hud. Sammen taler vi om, hvilken behandling der eventuelt passer til dig, hvor mange behandlinger der kan være relevante, og hvilke resultater du realistisk kan forvente.",
          ],
        },
      ],
      // In Alberte's words (her intro, and her 2026-11-26 polynukleotider heading "Fokus på struktur og
      // spændstighed"; her 2026-12-02 list says "hudens kvalitet og struktur", "fugt og elasticitet").
      // Was "Slap hud og rynker", "Mørke rande og poser under øjnene", "Hudtone og elasticitet", "Fugt
      // og spændstighed": the old Ejal40 and Sunekos texts' claims, which her texts no longer make.
      // TODO: copy review (2026-11-26, Alberte)
      goodFor: ["Mere fugt i huden", "En glattere hudstruktur", "Mindre synlige fine linjer", "Hudens struktur og spændstighed"],
      // Before/after of the eye area after Sunekos (2026-12-02; see "Before/after results").
      ...sunekosResults,
      faq: [
        {
          // Alberte 2026-12-02 ("Skinboostere og Profhilo"), verbatim. Was the live site's schedules: "Med
          // Ejal40 gentager du behandlingen 2–3 uger efter den første og vedligeholder derefter 1–2 gange
          // om året. Sunekos gives som et forløb på 3–4 behandlinger med 1–2 ugers mellemrum og derefter en
          // opfølgning cirka hver 6. måned." (still in the blog article "Skinbooster eller Profhilo").
          // TODO: copy review (2026-12-02, Alberte)
          question: "Hvor mange behandlinger skal jeg have?",
          answer:
            "Hudens respons udvikler sig gradvist. Når målet er at forbedre hudens kvalitet, planlægger vi derfor ofte flere behandlinger med mellemrum. Det giver tid til at vurdere, hvordan huden reagerer, og om behandlingsplanen skal justeres. Ved konsultationen vurderer vi, hvor mange behandlinger der passer til din hud og det, du gerne vil opnå.",
        },
        {
          question: "Hvornår kan jeg se resultatet?",
          // "Resultater varierer …" added 2026-11-26 with Alberte's texts (her Sunekos block says it
          // too): the answer states times, which no client is promised (VEJ 9319/2013 pkt. 6.2). Ejal40
          // and Sunekos only: no times for polynukleotider yet. TODO: copy review (2026-11-26, Alberte)
          answer:
            "Resultatet af Ejal40 viser sig efter cirka 1–2 uger og holder omtrent 12 måneder. Sunekos holder cirka 6 måneder. Effekten aftager gradvist, fordi hyaluronsyre nedbrydes med tiden. Resultater varierer fra person til person.",
        },
        {
          question: "Gør det ondt?",
          answer:
            "Ikke meget. Ejal40 ligger på cirka 2 ud af 10 på smerteskalaen, så bedøvelse er ikke nødvendig. Vil du have bedøvende creme, så sig det til klinikken, da cremen skal virke i cirka 30 minutter.",
        },
        // fillox.dk/skinbooster/ejal-40 and /profhilo: "De første 12 timer … ikke gnide eller massere
        // området … Man bør også undgå … makeup/hudcreme, … sauna, træne samt … ekstra kolde eller varme
        // temperaturer". TODO: fagligt tjek (læge): do the 12 hours cover the second half too?
        // Word joiners (⁠) after the dashes: "24–" / "72 timer" broke at 320 and 390px
        // (ARCHITECTURE → "Line breaks"); the FAQPage structured data drops them (faqQuestion).
        {
          question: "Kan jeg gå på arbejde dagen efter?",
          answer:
            "Ja. Stikkene kan ligne myggestik, men de forsvinder som regel inden for 12–⁠24 timer, og der kan komme et par blå mærker. De første 12 timer skal du lade være med at gnide eller massere området og undgå makeup og hudcreme, sauna, træning og stærk kulde eller varme. Efter Sunekos omkring øjnene kan der være hævelse i 24–⁠72 timer.",
        },
      ],
    },
  },
  {
    slug: "profhilo",
    name: "Profhilo",
    metaTitle: "Profhilo og Profhilo Structura i København",
    categorySlug: "hudforbedring",
    priceFrom: lowestListPrice("profhilo"),
    // The /behandlinger card. From Alberte's lead (2026-12-02: "Profhilo er en injektionsbehandling med
    // hyaluronsyre. Den bruges til at forbedre hudens fugt og elasticitet og til at behandle let
    // hudslaphed og kreppet væv."); was "Hyaluronsyre, der stimulerer kollagen og elastin, til løs hud
    // i ansigtet og på halsen.", the old page's claim her text dropped.
    // TODO: copy review (2026-12-02, Alberte)
    short: "Injektionsbehandling med hyaluronsyre til hudens fugt og elasticitet og til let hudslaphed.",
    detail: {
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["skinbooster", "microneedling", "signatur-ansigtsbehandling"],
      // Alberte 2026-12-02 (e-mail "Hjemmeside", "Profhilo og Profhilo Structura"): her heading is the
      // H1 and her first paragraph the lead (as the skinbooster page, 2026-11-26), "Hvad er forskellen?"
      // the "Om behandlingen" block, verbatim except: her note "(HUSK - skriv injektion og ikke
      // sprøjte)" (done on the whole site, README), "injekceres i ansigtet, hals delcotte.," → "injiceres
      // i ansigtet, på halsen og i décolletéen.", "kontur - subtil løft og vævsstøtte" → "kontur med et
      // subtilt løft og støtte til vævet", her bold "to behandlinger med 30 dages mellemrum" set as
      // plain text (bold on the site only leads a paragraph, as "Profhilo Structura" here). Her text
      // replaces: the lead "Profhilo er en type hyaluronsyre til løs hud i ansigtet og på halsen. Den
      // stimulerer hudens eget kollagen og elastin for et naturligt resultat.", the two "Om
      // behandlingen" paragraphs ("Profhilo er fremstillet i Schweiz med en patenteret teknologi. Takket
      // være termisk tværbinding …", "Profhilo stimulerer produktionen af flere typer kollagen og
      // elastin. Vi sprøjter produktet ind i 5 punkter på hver side af ansigtet, 1 ml på hver side.")
      // and the block "Profhilo Structura og polynukleotider" (2026-11-27: Structura "beregnet til at
      // blive injiceret i fedtvævet i siden af ansigtet", from IBSA's own sources, and "Læs om
      // polynukleotider" → the skinbooster page, which now lists Profhilo too). The Structura prices are
      // the price list's "Profhilo Structura 2 ml" rows (tagged "profhilo" in content/prices.ts).
      // Her first paragraph is split: its first two sentences are the lead, the other two ("Det
      // særlige ved Profhilo …") open "Om behandlingen" (`about`). As one lead it made the tallest
      // hero on the site (7 lines at 1440px, 10 at 1024; "Book tid" below a 900px-high window) and
      // repeated the "Godt til" box. "en høj og lav koncentration af hyaluronsyre" is hers, verbatim:
      // a question to her (README → "Rettet 2/12-2026", Profhilo).
      // TODO: copy review (2026-12-02, Alberte)
      heading: "Profhilo og Profhilo Structura",
      // Compact size: at the page H1 size it broke into three lines with one word alone from 1024px.
      headingSize: "compact",
      lead: "Profhilo er en injektionsbehandling med hyaluronsyre. Hos Fillox i København bruges den til at forbedre hudens fugt og elasticitet og til at behandle let hudslaphed og kreppet væv.",
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `Profhilo og Profhilo Structura hos Fillox i København: hyaluronsyre til hudens fugt og elasticitet og til kindernes fylde og kontur. Pris ${from(lowestListPrice("profhilo"))}.`,
      heroImage: categoryImage("hudforbedring"),
      facts: [
        { label: "Pris", value: from(lowestListPrice("profhilo")) },
        { label: "Varighed", value: "ca. 20 min" },
        { label: "Holdbarhed", value: "ca. 12 mdr" },
        { label: "Restitution", value: "12–24 timer" },
      ],
      // The rest of her first paragraph (see `lead`). TODO: copy review (2026-12-02, Alberte)
      about: [
        "Det særlige ved Profhilo er dens patenterede teknologi, der med varme stabiliserer to typer hyaluronsyre med forskellig molekylvægt. Det gør det muligt at samle en høj og lav koncentration af hyaluronsyre i et produkt, der fordeler sig i vævet.",
      ],
      aboutBlocks: [
        {
          title: "Hvad er forskellen?",
          paragraphs: [
            [
              { text: "Profhilo", strong: true },
              " har fokus på hudens fugt, smidighed og elasticitet og kan injiceres i ansigtet, på halsen og i décolletéen.",
            ],
            [
              { text: "Profhilo Structura", strong: true },
              " er udviklet til det overfladiske fedtvæv under huden i ansigtet. Med alderen kan fedtvævet ændre fylde og placering, så kinderne bliver fladere eller mere indsunkne. Structura kan være relevant, hvis du ønsker at understøtte kindernes fylde og kontur med et subtilt løft og støtte til vævet.",
            ],
            "Begge forløb starter som udgangspunkt med to behandlinger med 30\u00a0dages mellemrum. Ved en konsultation taler vi om, hvad du gerne vil opnå, og vurderer, hvilken behandling der passer bedst til dig, og om der er behov for vedligeholdelse.",
          ],
        },
      ],
      // In Alberte's words (2026-12-02), as on the skinbooster page. Was "Løs hud i ansigtet", "Løs hud
      // på halsen", "Naturlige anti-age-resultater". A no-break space in "kreppet væv": "væv"
      // stood alone on the second line at 320px. TODO: copy review (2026-12-02, Alberte)
      goodFor: ["Hudens fugt og elasticitet", "Let hudslaphed og kreppet væv", "Ansigt, hals og décolleté", "Kindernes fylde og kontur"],
      // "Hvor mange behandlinger skal jeg have?" is gone (2026-12-02): its "Gentag behandlingen 4–6 uger
      // efter den første …, selvom mange ser en tydelig forbedring efter én. Derefter er det en fordel at
      // vedligeholde 1–2 gange om året." contradicted Alberte's "to behandlinger med 30 dages
      // mellemrum", which "Om behandlingen" now says.
      faq: [
        {
          question: "Hvornår kan jeg se resultatet?",
          answer:
            "Mange ser en effekt med det samme, og resultatet holder cirka 12 måneder. Effekten aftager gradvist over de sidste måneder.",
        },
        {
          question: "Gør det ondt?",
          answer:
            "Ikke meget. Profhilo ligger på cirka 2 ud af 10 på smerteskalaen, så bedøvelse er ikke nødvendig. Vil du have bedøvende creme, så sig det til klinikken, da cremen skal virke i cirka 30 minutter.",
        },
        // fillox.dk/skinbooster/ejal-40 and /profhilo: "De første 12 timer … ikke gnide eller massere
        // området … Man bør også undgå … makeup/hudcreme, … sauna, træne samt … ekstra kolde eller varme
        // temperaturer". TODO: fagligt tjek (læge): do the 12 hours cover the second half too?
        // A word joiner (⁠) after the dash: "12–" / "24 timer" broke at 768, 1024 and 1440px.
        {
          question: "Kan jeg gå på arbejde dagen efter?",
          answer:
            "Ja. Stikkene kan ligne myggestik, men de forsvinder normalt inden for 12–⁠24 timer, og der kan komme et par blå mærker. De første 12 timer skal du lade være med at gnide eller massere området og undgå makeup og hudcreme, sauna, træning og stærk kulde eller varme.",
        },
      ],
    },
  },
  {
    slug: "microneedling",
    name: "Microneedling",
    metaTitle: "Microneedling i København",
    categorySlug: "hudforbedring",
    priceFrom: lowestListPrice("microneedling"),
    // On /behandlinger and Alberte's offers (content/team.ts). "kan give" (before: "… egen kollagen
    // for jævnere tekstur og glød."; "eget": kollagen is neuter). Owner 2026-11-26: "ret det hele som
    // du har skrevet til mig. alt fra punkt 1-9"; VEJ 9319/2013 pkt. 6.2,
    // https://www.retsinformation.dk/eli/retsinfo/2013/9319. TODO: copy review
    short: "Stimulerer hudens eget kollagen og kan give jævnere tekstur og glød.",
    detail: {
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["skinbooster", "prf-hud", "signatur-ansigtsbehandling"],
      // Alberte 2026-12-02 (e-mail "Hjemmeside", "Microneedling med Dr. Pen"): her heading is the H1 and
      // her first paragraph the lead (as the skinbooster and Profhilo pages), "Godt til" the box,
      // "Microneedling alene, med NCTF eller med exosomer" the "Om behandlingen" block (her bullets as
      // a list), and "Første gang med microneedling?" and "Hvordan ser huden ud bagefter?" FAQ
      // questions (how many treatments and the days after, as on the other pages). Verbatim except:
      // "Behandlingen tager ca. 45 minutter." is the Varighed fact (was "ca. 30 min") rather than a
      // sentence right above it; her bold "Dr. Pen" and that sentence are plain text (bold on the
      // site only leads a paragraph or list item); "Forbedre hudstruktur" → "Bedre hudstruktur" and
      // "Hydering." → "Hydrering", like the other points; "om hvilket supplement der passer til din
      // hud, dens behov og her din ønsker til resultat." → "hvilket supplement der passer til din hud,
      // dens behov og dine ønsker til resultatet."; "hvilke områder og din hud behov" → "hvilke områder
      // og behov i din hud"; "forbedring i hudens struktur/væv" → "forbedringen i hudens struktur";
      // "Oftes anbefaler vi et forløb af 3 behandlinger m 4-6 uger mellem" → "Oftest anbefaler vi et
      // forløb på 3 behandlinger med 4–6 ugers mellemrum." (a word joiner after the dash: "4–" / "6
      // ugers" broke at 320–1440px). Restitution "Nogle dage" (was "1–3 dage") after her "Reaktionen aftager som
      // regel i løbet af nogle dage". Her text replaces: the lead "Microneedling med Infini kan give en
      // sund hudkvalitet med naturlige ingredienser. Behandlingen kan stramme huden op, fugte og berolige
      // den.", the "Om behandlingen" paragraphs (Infini-mesoterapi, NCTF 135 HA, "Vi behandler oftest
      // ansigt og nakke, men også bagsiden af hænderne, indersiden af armene, ben og mave."), "Godt til"
      // ("Fine linjer og rynker", "Dehydreret hud", "Grå og blød hud", "Tynd og løs hud") and the FAQ
      // "Er der bivirkninger?" ("Rødme og ømhed i området er normalt i 24–72 timer efter
      // behandlingen.", which her "kan vare op til en uge" contradicts) and "Hvornår kan jeg se
      // resultatet?" ("Mange ser en effekt med det samme, men den bedste effekt ses typisk 1–2 uger
      // senere. Vi anbefaler mindst tre behandlinger for et langtidsholdbart resultat."), which her
      // "gradvist" and "3 behandlinger med 4–6 ugers mellemrum" contradict; "Første gang med
      // microneedling?" says how and when. The price list has microneedling alone and with
      // NCTF 135 HA, no exosomer row (README). TODO: copy review (2026-12-02, Alberte)
      // A no-break space in "Dr. Pen" (H1 and lead): "Dr." ended a line of the lead at 360, 375 and
      // 1024px. The meta description keeps the plain space (meta text never carries joiners).
      heading: "Microneedling med Dr. Pen",
      lead: "Hos Fillox udfører vi microneedling med Dr. Pen. De fine nåle laver små, kontrollerede mikrokanaler i huden og sætter gang i hudens naturlige helingsproces, hvor der blandt andet dannes nyt kollagen. Det kan gradvist forbedre hudens struktur.",
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `Microneedling med Dr. Pen hos Fillox i København sætter gang i hudens naturlige helingsproces og kan gradvist forbedre hudens struktur. Pris ${from(lowestListPrice("microneedling"))}.`,
      heroImage: categoryImage("hudforbedring"),
      facts: [
        { label: "Pris", value: from(lowestListPrice("microneedling")) },
        { label: "Varighed", value: "ca. 45 min" },
        { label: "Holdbarhed", value: "ca. 12 mdr" },
        { label: "Restitution", value: "Nogle dage" },
      ],
      aboutBlocks: [
        {
          title: "Microneedling alene, med NCTF eller med exosomer",
          paragraphs: [
            "Ved konsultationen vurderer vi sammen med dig, hvilket supplement der passer til din hud, dens behov og dine ønsker til resultatet.",
          ],
          list: [
            {
              id: "nctf",
              text: [
                { text: "NCTF", strong: true },
                " indeholder blandt andet hyaluronsyre, som binder vand, og aminosyrer. Det kan være relevant, hvis du ønsker at have ekstra fokus på hudens fugt og glød.",
              ],
            },
            {
              id: "exosomer",
              text: [
                { text: "Exosomer", strong: true },
                " er små partikler, der indgår i cellernes kommunikation. Sammen med din behandler kan du vælge, hvilke områder og behov i din hud forløbet skal fokusere på, fx ujævn pigmentering, fine linjer, manglende glød eller fugt.",
              ],
            },
          ],
        },
      ],
      goodFor: ["Akne-ar og ujævn hudstruktur", "Fine linjer", "Synlige, forstørrede porer", "Bedre hudstruktur", "Hydrering"],
      faq: [
        {
          question: "Første gang med microneedling?",
          answer:
            "Hvis det er første gang, anbefaler vi typisk et forløb med flere behandlinger. Huden har brug for tid til at hele mellem behandlingerne, og forbedringen i hudens struktur udvikler sig gradvist. Din behandler vurderer, hvor mange behandlinger der passer til din hud og det, du gerne vil opnå. Oftest anbefaler vi et forløb på 3\u00a0behandlinger med 4–\u20606\u00a0ugers mellemrum.",
        },
        {
          question: "Gør det ondt?",
          answer:
            "Vi lægger bedøvende creme på området før behandlingen, så de fleste beskriver det som ubehag snarere end smerte.",
        },
        {
          question: "Hvordan ser huden ud bagefter?",
          answer:
            "Lige efter behandlingen kan huden være rød, varm, øm eller let hævet, lidt som ved en mild solskoldning. Reaktionen aftager som regel i løbet af nogle dage, men kan vare op til en uge. Du får vejledning i, hvordan du plejer huden efter behandlingen.",
        },
        {
          question: "Hvad skal jeg undgå bagefter?",
          answer:
            "Undgå makeup i 24 timer, fordi huden er åben. Brug meget rene produkter de næste 2 dage og en høj solfaktor de første dage.",
        },
      ],
    },
  },
  {
    slug: "prf-hud",
    name: "PRF hud",
    metaTitle: "PRF hud – hudbehandling med eget blod i København",
    categorySlug: "hudforbedring",
    priceFrom: lowestListPrice("prf-hud"),
    short: "Kroppens egne vækstfaktorer til naturlig hudforbedring.",
    detail: {
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `PRF hud hos Fillox i København: en hudbehandling med dit eget blodplasma, der kan give bedre tekstur og færre fine linjer. Pris ${from(lowestListPrice("prf-hud"))}.`,
      // SEO fase 2 (header): the H1's second line.
      headingAccent: "hudbehandling med eget blod",
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["microneedling", "skinbooster", "prf-har"],
      // No result promised (before: "…, for bedre tekstur, færre fine linjer og et friskere udseende."
      // and "… og giver en naturlig hudforbedring …"). Owner 2026-11-26: "ret det hele som du har
      // skrevet til mig. alt fra punkt 1-9"; VEJ 9319/2013 pkt. 6.2,
      // https://www.retsinformation.dk/eli/retsinfo/2013/9319. Two sentences (one sentence with
      // "… og øge kollagenproduktionen og kan give …" read heavily). TODO: copy review
      lead: "PRF bruger kroppens egne ressourcer til at forny huden og øge kollagenproduktionen. Det kan give bedre tekstur, færre fine linjer og et friskere udseende.",
      heroImage: categoryImage("hudforbedring"),
      // "Behandlinger 3" in place of "Holdbarhed ca. 6–12 mdr" (Alberte 2026-12-06: "Ik skriv
      // holdbarhed 6-12 mdr."; "tre PRF-behandlinger"), as the laser and PolyPhil Hair tiles.
      facts: [
        { label: "Pris", value: from(lowestListPrice("prf-hud")) },
        { label: "Varighed", value: "30–40 min" },
        { label: "Behandlinger", value: "3" },
        { label: "Restitution", value: "Stort set ingen" },
      ],
      about: [
        "PRF (platelet-rich fibrin) er plasma fra dit eget blod. Det indeholder vækstfaktorer, der stimulerer hudens fornyelse, og kan give en naturlig hudforbedring uden kunstige fyldstoffer.",
        // The course sentence ("Vi anbefaler et forløb på tre behandlinger …") left out on
        // 2026-12-06: Alberte's FAQ answer "Hvornår kan jeg se resultatet af PRF?" says it.
      ],
      goodFor: ["Fine linjer og rynker", "Hudtekstur og store porer", "Akne-ar og pigmentering", "Tør eller solskadet hud"],
      // SEO fase 2 (2.5): its own result, maintenance and side-effects answers in place of PRF hår's
      // "Hvordan forbereder jeg mig?" and side effects (`prfFaq`; Alberte's since 2026-12-06).
      faq: [
        prfFaq.how,
        // Alberte's (2026-12-06) in place of "Hvornår kan jeg se resultatet?" ("Det er forskelligt.
        // Nogle ser en bedre hudtekstur … efter en uge eller to, …").
        prfFaq.skinResult,
        prfFaq.skinMaintenance,
        prfFaq.after,
        prfFaq.skinSideEffects,
      ],
    },
  },
  {
    slug: "signatur-ansigtsbehandling",
    // "Dr. Dennis Gross Signaturbehandling" since 2026-12-06 (Alberte, forwarded by the owner: "Dr.
    // Dennis Gross Signaturbehandling – En ansigtsbehandling med hudplejeprodukter fra Dr. Dennis
    // Gross og peeling. Behandlingen udføres uden nåle eller injektioner."; was "Signatur
    // ansigtsbehandling"). The slug stays.
    name: "Dr. Dennis Gross Signaturbehandling",
    // The mobile book bar: the full name took two lines beside "Book tid" at 320–390px.
    bookBarName: "Signaturbehandling",
    metaTitle: "Dr. Dennis Gross Signaturbehandling i København",
    categorySlug: "hudforbedring",
    priceFrom: lowestListPrice("signatur-ansigtsbehandling"),
    // "Ansigtsbehandling uden nåle" first, so it is not mistaken for the filler package "Fillox
    // Signatur" (SEO fase 2, plan item 2.9, as approved; was "Peeling, maske og LED med Dr. Dennis
    // Gross."). "uden nåle": the page's own steps (peeling, gel-maske, LED) and the Dr. Dennis Gross
    // protocol have no needles (checked 2026-12-05; it was held back for a day). TODO: copy review
    short: "Ansigtsbehandling med peeling og hudpleje fra Dr.\u00a0Dennis\u00a0Gross, uden nåle eller injektioner.",
    detail: {
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `Dr. Dennis Gross Signaturbehandling hos Fillox i København: ansigtsbehandling med peeling, gel-maske og LED-lys, uden nåle. Pris ${from(lowestListPrice("signatur-ansigtsbehandling"))}.`,
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["microneedling", "skinbooster", "profhilo"],
      // No result promised (before: "Synlige resultater fra første gang." and the FAQ "Du ser resultater
      // allerede efter første behandling: …"). Owner 2026-11-26: "ret det hele som du har skrevet til
      // mig. alt fra punkt 1-9"; VEJ 9319/2013 pkt. 6.2 ("Det vil normalt være sjældent, at man kan
      // garantere samme resultat"), https://www.retsinformation.dk/eli/retsinfo/2013/9319.
      // TODO: copy review
      // Alberte's description (2026-12-06), verbatim; was "Klinisk ansigtsbehandling uden nåle med Dr.
      // Dennis Gross: peeling, gel-maske og LED-lys for glød, bedre hudstruktur og fugt."
      lead: "En ansigtsbehandling med hudplejeprodukter fra Dr. Dennis Gross og peeling. Behandlingen udføres uden nåle eller injektioner.",
      // The skincare shelves at Fillox Frederiksberg (since 2026-12-01; the hudforbedring window
      // photo before). Since 2026-12-02 the photo of every skin page but Skinbooster, which has its
      // own since 2026-12-03 (the window photo is deleted,
      // content/pages/treatments.ts → categoryImages.hudforbedring). No person: "Din behandler:
      // Alberte" below. TODO: copy review (image choice)
      heroImage: categoryImage("hudforbedring"),
      // fillox.dk/hudforbedring/infini-microneedling-copy: ca. 60 min, no stated longevity. Its FAQ
      // and its "restitution 1–3 dage" were the microneedling page's (pen, numbing cream), so they are
      // not used: "Stort set ingen" since 2026-12-05, as the other pages say it (an acid peel and LED
      // without needles; the Dr. Dennis Gross protocol and LED therapy have no downtime).
      facts: [
        { label: "Pris", value: from(lowestListPrice("signatur-ansigtsbehandling")) },
        { label: "Varighed", value: "ca. 60 min" },
        { label: "Restitution", value: "Stort set ingen" },
        { label: "Produkter", value: "Dr. Dennis Gross" },
      ],
      about: [
        "Vi starter med en professionel peeling med Dr. Dennis Gross' AHA/BHA-formulering, der eksfolierer døde hudceller og forbereder huden. Derefter følger en intensiv gel-maske, der genopbygger hudbarrieren og tilfører fugt.",
        "Mens masken virker, får du LED-lysterapi med DRx SpectraLite FaceWare Pro, en LED-maske med rødt og blåt lys. Som afslutning kan du tilkøbe et finish-produkt fra serien, fx et serum til hjemmebrug.",
      ],
      goodFor: ["Glød og udstråling", "Rødme og irritation", "Urenheder", "En jævnere hudstruktur"],
      faq: [
        {
          question: "Hvornår kan jeg se resultatet?",
          answer: "Mange oplever en forskel allerede efter første behandling: mere glød, en jævnere hud og intens fugt.",
        },
        {
          question: "Kan jeg fortsætte behandlingen derhjemme?",
          answer:
            "Ja. Vi forhandler hele hudplejeserien fra Dr. Dennis Gross, og din behandler kan sammensætte et personligt program til hjemmebrug ud fra din hudtype, dine mål og dine behandlinger i klinikken.",
        },
      ],
    },
  },
  // Laser hårfjerning
  {
    slug: "laser-harfjerning",
    name: "Laser hårfjerning",
    metaTitle: "Laser hårfjerning i København",
    categorySlug: "laser-harfjerning",
    priceFrom: lowestListPrice("laser-harfjerning"),
    // The design's "Permanent hårfjerning …" (6alb) is an overstated claim: the page's own FAQ says it
    // cannot be guaranteed that every hair goes. "Langvarig" as in the lead. TODO: copy review
    short: "Langvarig hårfjerning til alle hudtyper, fra overlæbe til hel krop.",
    detail: {
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `Laser hårfjerning hos Fillox i København: langvarig hårfjerning med diodelaser, for kvinder og mænd. Typisk 6–8 behandlinger. Pris ${from(lowestListPrice("laser-harfjerning"))}.`,
      // SEO fase 2 (header): the H1's second line.
      headingAccent: "diodelaser til hele kroppen",
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["laser-for-maend"],
      lead: "Effektiv og langvarig hårfjerning med diodelaser hos Fillox i København. Indbygget køling gør behandlingen behagelig, og den kan udføres på hele kroppen, for både kvinder og mænd.",
      heroImage: categoryImage("laser-harfjerning"),
      facts: laserFacts(lowestListPrice("laser-harfjerning")),
      ...laserAbout,
      // The fallback intro + Alberte's laser line (content/prices.ts, until the registration is in place).
      pricesIntro: withLaserBookingNote(treatmentPage.prices.fallbackIntro),
      // The same line in a box under the lead while `bookingClosed` (since 2026-12-06; under the
      // hero's buttons from 2026-12-04). Gone with the constant.
      heroNote: laserOnlineBookingNote,
      // No "Book" on the page until Fillox is registered for laser (Alberte 2026-12-06; see
      // content/prices.ts → laserOnlineBookingNote).
      bookingClosed: true,
    },
  },
  // Hårtab & hovedbund
  {
    slug: "prf-har",
    name: "PRF hår",
    metaTitle: "PRF hår – behandling ved hårtab i København",
    categorySlug: "hartab",
    priceFrom: lowestListPrice("prf-har"),
    // On /behandlinger and in the team's offers. "kan", as `prfHarAbout` (before: "…, der styrker
    // håret."). Owner 2026-11-26: "ret det hele som du har skrevet til mig. alt fra punkt 1-9"; VEJ
    // 9319/2013 pkt. 6.2, https://www.retsinformation.dk/eli/retsinfo/2013/9319. TODO: copy review
    short: "PRF fra dit eget blod og mesoterapi i hovedbunden, der kan styrke håret.",
    detail: {
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `PRF hår hos Fillox i København: dit eget blodplasma kombineret med mesoterapi i hovedbunden ved hårtab, for kvinder og mænd. Pris ${from(lowestListPrice("prf-har"))}.`,
      // SEO fase 2 (header): the H1's second line.
      headingAccent: "behandling ved hårtab",
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["polyphil-hair", "hartab-for-maend", "prf-hud"],
      lead: "PRF fra dit eget blodplasma kombineret med mesoterapi i hovedbunden. En skræddersyet behandling, der skal styrke og genoplive dit hår.",
      // A PRF treatment in the scalp (content/photos.ts → behandlingPrfHar), since 2026-12-03
      // (Alberte's photos in "PRF - Hår"); the empty treatment room before. The practitioner is seen
      // from behind, so the photo reads as no one in particular above "Din behandler".
      heroImage: photos.behandlingPrfHar,
      ...prfHarAbout,
      ...prfHairResults,
    },
  },
  {
    slug: "polyphil-hair",
    name: "PolyPhil Hair",
    metaTitle: "PolyPhil Hair – kur ved tyndt hår i København",
    categorySlug: "hartab",
    priceFrom: lowestListPrice("polyphil-hair"),
    short: "Behandlingskur med polynukleotider til hovedbunden ved tyndt hår.", // TODO: copy review (no live page)
    detail: {
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `PolyPhil Hair hos Fillox i København: en kur med polynukleotider til hovedbunden ved tyndt hår. Pris ${from(lowestListPrice("polyphil-hair"))}. Gratis konsultation.`,
      // SEO fase 2 (header): the H1's second line.
      headingAccent: "kur ved tyndt hår",
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["prf-har", "hartab-for-maend", "skinbooster"],
      // Since 2026-12-03 its own facts, as every treatment page (the fallback ended in "Finansiering:
      // Via Sundhed+" and the credit warning; the owner: "giver ikke mening"). A course, so the laser
      // pages' "Behandlinger" in place of longevity: the price list's package, "PolyPhil Hair · 4
      // behandlinger" (content/prices.ts). Duration and recovery are PROPOSALS, PRF hår's (the other
      // injection treatment of the scalp: "30–40 min", "Stort set ingen"; PRF also draws blood, so
      // PolyPhil may be shorter), for Fillox to replace with PolyPhil's own (README).
      // TODO: copy review (2026-12-03)
      facts: [
        { label: "Pris", value: from(lowestListPrice("polyphil-hair")) },
        { label: "Varighed", value: "30–40 min" },
        { label: "Behandlinger", value: "4" },
        { label: "Restitution", value: "Stort set ingen" },
      ],
    },
  },
  // For mænd: the live site has no pages of their own; facts from the treatment they are a variant of.
  // (The men's wrinkle treatment is the rynkebehandling hub: content/navigation.ts, content/pages/men.ts.)
  {
    slug: "kaebelinje-for-maend",
    name: "Kæbelinje for mænd",
    metaTitle: "Kæbelinje for mænd i København",
    categorySlug: "for-maend",
    priceFrom: lowestListPrice("kaebelinje"),
    // "kan", as on Kæbelinje (before: "Filler, der giver …"; lead "Filler giver en tydeligere …").
    // Owner 2026-11-26: "ret det hele som du har skrevet til mig. alt fra punkt 1-9"; VEJ 9319/2013
    // pkt. 6.2, https://www.retsinformation.dk/eli/retsinfo/2013/9319. TODO: copy review
    // Alberte's masculine expression (2026-11-27; was "… en mere markant kæbelinje og en skarpere
    // profil."). TODO: copy review (2026-11-27, Alberte)
    short: "Filler, der kan give en tydeligere kæbevinkel og en mere markeret kontur.",
    detail: {
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `Kæbelinje for mænd hos Fillox i København: filler kan give en tydeligere kæbevinkel og en mere markeret kontur. Pris ${from(lowestListPrice("kaebelinje"))}. Gratis konsultation.`,
      // SEO fase 2 (header): the H1's second line.
      headingAccent: "filler i kæbelinjen",
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["kaebelinje", "hartab-for-maend", "laser-for-maend"],
      // Also the meta description. Alberte's masculine expression ("en tydeligere kæbevinkel og en mere
      // markeret kontur") and the goal of her last sentence, as on Kæbelinje. Was "Kæbelinjen definerer
      // maskulinitet. Filler kan give en tydeligere overgang mellem hoved og hals, en mere markant
      // profil og et slankere ansigt." TODO: copy review (2026-11-27, Alberte)
      lead: "Med filler kan vi fremhæve kæbelinjen med en tydeligere kæbevinkel og en mere markeret kontur. Målet er et udtryk, der harmonerer med dine naturlige træk.",
      // "for mænd" stays on one line in the H1 (no-break space), as on the two sister pages.
      heading: "Kæbelinje for\u00a0mænd",
      heroImage: categoryImage("for-maend"),
      ...kaebelinjeAboutMen,
      // SEO fase 2 (2.6): a block only for men after "Om behandlingen" (the rest is Kæbelinje's).
      aboutBlocks: [
        {
          // Alberte 2026-12-06: "Hellere skriv, at vi har fokus på dine individuelle træk, ønsker og mål
          // til resultat, her altid fokus på at få de maskuline træk til syne. Skriv også gerne noget med
          // ønsker du bredde, rettelse af asymmetri eller skarpere kæbelinje, så hjælper vi dig gerne."
          title: "Kæbelinjen hos mænd\u00a0– med fokus på dine træk",
          paragraphs: [
            "Vi tager udgangspunkt i dine individuelle træk og dine ønsker og mål for resultatet, og vi har altid fokus på at fremhæve de maskuline træk. Ønsker du mere bredde, en skarpere kæbelinje eller at få rettet en asymmetri, hjælper vi dig gerne.",
          ],
        },
      ],
      // Kæbelinje's FAQ word for word: shown, marked up as FAQPage on Kæbelinje only.
      faqShared: true,
      // The jawline pair of Kæbelinje (2026-12-02; the same treatment, and the pair fits this page).
      ...jawResults,
    },
  },
  {
    slug: "hartab-for-maend",
    name: "Hårtab for mænd",
    metaTitle: "Hårtab for mænd i København",
    categorySlug: "for-maend",
    priceFrom: lowestListPrice("prf-har"),
    mobileMenuName: "Hårtab for mænd (PRF)",
    short: "PRF og mesoterapi i hovedbunden ved hårtab og tyndere hår.",
    detail: {
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `Hårtab for mænd hos Fillox i København: PRF fra dit eget blodplasma og mesoterapi i hovedbunden ved tyndere hår. Pris ${from(lowestListPrice("prf-har"))}. Gratis konsultation.`,
      // SEO fase 2 (header): the H1's second line.
      headingAccent: "PRF i hovedbunden",
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["prf-har", "polyphil-hair", "laser-for-maend"],
      lead: "PRF fra dit eget blodplasma og mesoterapi i hovedbunden, til dig med hårtab eller tyndere hår.",
      // "for mænd" stays on one line in the H1 (no-break space; was "Hårtab for / mænd").
      heading: "Hårtab for\u00a0mænd",
      heroImage: categoryImage("for-maend"),
      ...prfHarAbout,
      // The PRF pair of PRF hår (a man's crown), as Kæbelinje for mænd shows Kæbelinje's pair.
      ...prfHairResults,
      // Without the shared list's last point, "Både mænd og kvinder": this is the men's page.
      goodFor: ["Hårtab", "Tyndere hår", "Mere glans og styrke"],
      // SEO fase 2 (2.6): a block only for men after "Om behandlingen" (the rest is PRF hår's).
      // "fx på issen": the page's before/after pair (a man's crown). TODO: copy review (Alberte)
      aboutBlocks: [
        {
          title: "Hårtab hos mænd\u00a0– sådan griber vi det an",
          paragraphs: [
            "Ved konsultationen ser vi på, hvor håret er blevet tyndere, fx på issen, og om PRF giver mening for dig. PRF er til tyndere hår og begyndende hårtab, og det gives typisk som en kur over flere behandlinger. Du kender planen og prisen, før vi går i gang.",
          ],
        },
      ],
      // PRF hår's FAQ word for word: shown, marked up as FAQPage on PRF hår only.
      faqShared: true,
    },
  },
  {
    slug: "laser-for-maend",
    name: "Laser for mænd",
    metaTitle: "Laser hårfjerning for mænd i København",
    categorySlug: "for-maend",
    priceFrom: lowestListPrice("laser-harfjerning"),
    mobileMenuName: "Laser hårfjerning",
    short: "Laser hårfjerning på ryg, skuldre, bryst og resten af kroppen, med faste priser på kombinerede områder.", // TODO: copy review
    detail: {
      // SEO fase 2 (header): the search result text, 120–155 characters.
      metaDescription:
        `Laser hårfjerning for mænd hos Fillox i København: diodelaser på ryg, skuldre, bryst og resten af kroppen. Typisk 6–8 behandlinger. Pris ${from(lowestListPrice("laser-harfjerning"))}.`,
      // SEO fase 2 (header): the H1's second line.
      headingAccent: "ryg, skuldre og bryst",
      // "Relaterede behandlinger" (SEO audit 2026-12-05; check:market rule 26).
      relatedTreatmentSlugs: ["laser-harfjerning", "hartab-for-maend", "kaebelinje-for-maend"],
      lead: "Hårfjerning med diodelaser på ryg, skuldre, bryst og resten af kroppen. Indstillingerne tilpasses din hudtype og hårstruktur.", // TODO: copy review
      // The diode laser room, as on laser hårfjerning (since 2026-12-01; brand plate removed). The
      // for-maend category image (kæbelinje and hårtab for mænd, the men's page share image) stays
      // the round-mirror room. The practitioner section shows Alberte. TODO: copy review (image choice)
      heroImage: categoryImage("laser-harfjerning"),
      // "for mænd" stays on one line in the H1 (no-break space; was "Laser for / mænd"). "Laser
      // hårfjerning for mænd" since SEO fase 2 (the title's words; the menus keep "Laser for mænd").
      // Compact size: at the page H1 size the name filled three lines (four with the accent line)
      // from 768px, as Profhilo's did.
      heading: "Laser hårfjerning for\u00a0mænd",
      headingSize: "compact",
      facts: laserFacts(lowestListPrice("laser-harfjerning")),
      ...laserAboutMen,
      // Three of Laser hårfjerning's answers word for word: shown, marked up as FAQPage there only.
      faqShared: true,
      // Was "Priser for mænd" / "Faste priser på kombinerede områder." (2026-11-26: the packages are
      // for everyone, see LASER_BODY_CARD). TODO: copy review ("de samme for alle")
      pricesTitle: priceCards.find((c) => c.id === LASER_BODY_CARD)?.title,
      // + Alberte's laser line (content/prices.ts, until the registration is in place).
      pricesIntro: withLaserBookingNote(
        `Faste priser på kombinerede områder, de samme for alle. Enkeltområder koster ${from(lowestListPrice("laser-harfjerning"))} og står på prislisten.`,
      ),
      // In the hero too, as on laser hårfjerning (a box under the lead while `bookingClosed`).
      heroNote: laserOnlineBookingNote,
      // No "Book" on the page until Fillox is registered for laser (Alberte 2026-12-06; see
      // content/prices.ts → laserOnlineBookingNote).
      bookingClosed: true,
      // Cheapest first, as the same list on /behandlinger/for-maend (cardRows returns a new array).
      prices: cardRows(LASER_BODY_CARD).sort((a, b) => (a.amount ?? 0) - (b.amount ?? 0)),
    },
  },
];

/* -------------------------------------------------------------- bestsellers */

/**
 * Price + link of a bestseller row, read from the treatment itself so the home page can
 * never show a different "fra" price than the treatment page it links to.
 */
function bestsellerTreatment(slug: string): Pick<Bestseller, "priceFrom" | "href"> {
  const priceFrom = treatments.find((t) => t.slug === slug)?.priceFrom;
  if (priceFrom === undefined) throw new Error(`bestsellers: no priceFrom for treatment "${slug}"`);
  return { priceFrom, href: treatmentHref(slug) };
}

/**
 * Same for a row that links to a whole category: its lowest "fra" price, and its own page when it
 * has one (Fillers → /behandlinger/fillers since 2026-11-26), else its section on /behandlinger.
 */
function bestsellerCategory(categorySlug: string): Pick<Bestseller, "priceFrom" | "href"> {
  const prices = treatments
    .filter((t) => t.categorySlug === categorySlug)
    .flatMap((t) => (t.priceFrom === undefined ? [] : [t.priceFrom]));
  if (!prices.length) throw new Error(`bestsellers: empty category "${categorySlug}"`);
  return { priceFrom: Math.min(...prices), href: treatmentCategoryHref(categorySlug) };
}

/** Home page "Vores bestsellers" (design 6a desktop, mf mobile). */
export const bestsellers: Bestseller[] = [
  {
    number: "01",
    // The hub's name, not the product's (the design said "Botox", a prescription medicine). Its
    // "fra" price is the hub's: the lowest row of the price list's Rynkebehandling card.
    name: "Rynkebehandling",
    description: "Mimiklinjer og udvalgte kosmetiske behandlingsområder.",
    mobileDescription: "Mimiklinjer og udvalgte behandlingsområder.",
    ...bestsellerTreatment("rynkebehandling"),
  },
  {
    number: "02",
    name: "Filler",
    description: "Kontur, volumen og harmonisering af ansigtets proportioner.",
    // No-break space: at 16px (phones, since 2026-12-01) the line breaks "Kontur, volumen / og harmonisering.",
    // never with "harmonisering." alone.
    mobileDescription: "Kontur, volumen og\u00a0harmonisering.",
    ...bestsellerCategory("fillers"),
  },
  {
    number: "03",
    name: "Skinbooster",
    description: "Fugt, glød og forbedring af hudens kvalitet.",
    // Breaks "Fugt, glød og / bedre hudkvalitet." on phones (no-break space), never with one word alone.
    mobileDescription: "Fugt, glød og bedre\u00a0hudkvalitet.",
    // 6a/mf show "fra 999 kr" here; the live price list starts skinboosters at 1.499 kr (Ejal40).
    ...bestsellerTreatment("skinbooster"),
  },
  {
    number: "04",
    name: "Laser",
    // The design's text ("Målrettede behandlinger til hudens struktur og udtryk") described a skin
    // laser; Fillox's laser is hair removal (fillox.dk/harfjerning).
    description: "Hårfjerning med diodelaser, fra ansigtet til hele kroppen.",
    mobileDescription: "Hårfjerning med diodelaser.",
    ...bestsellerTreatment("laser-harfjerning"),
  },
  {
    number: "05",
    name: "PRF",
    description: "En regenerativ behandling baseret på kroppens egne ressourcer.",
    // Was "Kroppens egne ressourcer.": cut down so far that it no longer said what PRF is. TODO: copy review
    mobileDescription: "Regenerativ behandling med kroppens egne ressourcer.",
    ...bestsellerTreatment("prf-hud"),
  },
];

/* ------------------------------------------------------------------ lookups */

export function getTreatment(slug: string): Treatment | undefined {
  return treatments.find((t) => t.slug === slug);
}

export function treatmentHref(slug: string): string {
  return `${routes.treatments}/${slug}`;
}
