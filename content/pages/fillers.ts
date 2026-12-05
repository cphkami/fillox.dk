import type { ImageRef, Link, Treatment, TreatmentSection } from "../types";
import { site } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { mainNav, treatmentCategories } from "../navigation";
import { priceCards } from "../prices";
import { routes } from "../routes";
import { getTreatment } from "../treatments";
import { treatmentPage } from "./treatments";

/**
 * /behandlinger/fillers — "Filler hos Fillox", the fillers category's own page (no design: built
 * from the treatment page's hero, a long-form "plain" section, the /behandlinger cards and the
 * closing rose band).
 *
 * Source: Alberte (kosmetisk sygeplejerske at Fillox), 2026-11-26, forwarded by the owner:
 * "Opret Filler som underside under Behandlinger. Vis en kort introduktion øverst og de ni
 * behandlingskort nedenunder. Hvert kort får en pris og en Læs mere-knap. Afslut oversigten med
 * Book en konsultation." Her texts are used verbatim: "Filler hos Fillox" (the H1), "Vi forbedrer,
 * vi forandrer ikke" (the H1's second line, lower-case after the dash as on the treatment pages)
 * and its paragraph (the lead), "Hvad er filler?" (two paragraphs) and "Behandlingsområder" (nine
 * cards: her names and card texts, in her order). The site added (each `TODO: copy review`): the
 * meta title and description, the breadcrumb, the hero's link to the cards, "Se alle priser" and
 * the closing band's heading and line (the treatment pages' own).
 *
 * Structure (Alberte 2026-12-02, "Samme opbygning på filler- og botoxsiderne … Øverst får kunden en
 * kort forklaring på, hvad behandlingen går ud på, og hvordan den virker. Derefter ser kunden,
 * hvilke behandlinger og behandlingsområder vi tilbyder hos Fillox."): this page already had it,
 * and the rynkebehandling hub now has the same order (hero with one intro → "Hvad er Botox?" →
 * "Behandlingsområder" in the same TreatmentCardsSection → the rest); the grid's id, heading and
 * the hero's link to it are shared (content/pages/treatments.ts → treatmentPage.areas).
 *
 * Prices: each card's "fra" price is its treatment's `priceFrom`, the lowest price-list row tagged
 * with it (content/prices.ts), never typed here. Every card links to its treatment page ("Læs
 * mere"). Three areas got a page for this (content/treatments.ts): "Tindinger", "Linjer og folder"
 * (marionet- and nasolabiale linjer) and "Fillox Signatur" (ansigtskonturering).
 *
 * Fillers are medical devices: the brand (Revanesse®) may be named, but no claim the source does
 * not document; no results are promised (the cards say what a treatment aims at). No before/after
 * photo and no rynkebehandling photo on this page: the hero is the fillers category photo, the
 * cards have none.
 */

/** Slug of the fillers category (content/navigation.ts) and of its price card's category. */
const FILLERS = "fillers";

/** A treatment of the fillers category, by slug. Throws on an unknown slug or a missing price. */
function fillerTreatment(slug: string): Treatment & { priceFrom: number } {
  const treatment = getTreatment(slug);
  if (!treatment) throw new Error(`fillers page: no treatment "${slug}"`);
  if (treatment.categorySlug !== FILLERS) throw new Error(`fillers page: "${slug}" is not in the fillers category`);
  if (treatment.priceFrom === undefined) throw new Error(`fillers page: no "fra" price for "${slug}"`);
  return treatment as Treatment & { priceFrom: number };
}

const category = treatmentCategories.find((c) => c.slug === FILLERS);
if (!category) throw new Error(`fillers page: no treatment category "${FILLERS}"`);

const priceCard = priceCards.find((c) => c.categorySlug === FILLERS);
if (!priceCard) throw new Error(`fillers page: no price card for "${FILLERS}"`);

const overviewLabel = mainNav.find((item) => item.kind === "treatments")?.label;
if (!overviewLabel) throw new Error("fillers page: no treatments item in mainNav");

const heroImage: ImageRef | undefined = treatmentPage.categoryImages[FILLERS];
if (!heroImage) throw new Error(`fillers page: no category image "${FILLERS}"`);

/** "fra 999 kr": the lowest "fra" price of the category's treatments (the meta description). */
const fillersFrom = `fra ${formatPrice(
  Math.min(...category.treatments.map((slug) => fillerTreatment(slug).priceFrom)),
)}`;

/**
 * Alberte's nine cards: her name for the area, her text, and the treatment page it opens. In her
 * order of 2026-12-03 (content/navigation.ts → treatmentCategories, the same list).
 */
const areaCards: { slug: string; title: string; text: string }[] = [
  {
    slug: "lip-filler",
    title: "Læber",
    text: "Lidt mere fylde, en tydeligere læbekontur eller bedre balance mellem over- og underlæben.",
  },
  {
    slug: "hage",
    title: "Hage",
    text: "Tilfør volumen for at fremhæve hagens kontur og skabe balance mellem hage, kæbelinje og profil.",
  },
  {
    slug: "kindben",
    title: "Kindben og kinder",
    text: "Genskab tabt fylde, eller fremhæv kindbenenes naturlige kontur med et diskret løft i kindområdet.",
  },
  {
    slug: "kaebelinje",
    title: "Kæbelinje",
    text: "Fremhæv kæbelinjen med bløde overgange eller en tydeligere kæbevinkel og en mere markeret kontur.",
  },
  {
    slug: "linjer-og-folder",
    title: "Linjer og folder",
    text: "Blødgør nasolabiale folder fra næsen til mundvigene eller marionetlinjer fra mundvigene ned mod hagen.",
  },
  {
    slug: "tear-trough",
    title: "Under øjnene (tear trough)",
    text: "Filler kan blødgøre overgangen mellem det nedre øjenlåg og kinden, når en fordybning bidrager til skyggen under øjet.",
  },
  {
    slug: "tindinger",
    title: "Tindinger",
    text: "Genskab fylde ved tindingerne, og blødgør overgangen mellem pande og kindben.",
  },
  {
    slug: "naesekorrektion",
    title: "Næsekorrektion med filler",
    text: "Små justeringer kan i udvalgte tilfælde få næsens profil til at fremstå mere jævn.",
  },
  {
    slug: "ansigtskonturering",
    // "Face Contouring med filler" and Alberte's description since 2026-12-06 (was "Fillox Signatur",
    // "Ansigtskonturering med en individuel plan, …"; content/treatments.ts).
    title: "Face Contouring med filler",
    text: "En injektionsbehandling med 4\u00a0ml filler med fokus på at fremhæve ansigtets konturer og skabe balance mellem ansigtstrækkene.",
  },
];

// The page lists every page of the category once (the menus list the same, content/navigation.ts):
// a new filler page needs its card here.
{
  const onPage = areaCards.map((card) => card.slug);
  const missing = category.treatments.filter((slug) => !onPage.includes(slug));
  const twice = onPage.filter((slug, i) => onPage.indexOf(slug) !== i);
  if (missing.length || twice.length) {
    throw new Error(`fillers page: cards missing for ${missing.join(", ") || "none"}; listed twice: ${twice.join(", ") || "none"}`);
  }
}

// TODO: copy review (2026-11-26, Alberte) — the page is new; her texts verbatim, the site's
// additions listed in the header.
export const fillersPage = {
  path: routes.fillers,

  meta: {
    // Search title with the city (the owner, 2026-12-03: "skriv nye titler med København"); until
    // then the H1 and its second line, "Filler hos Fillox – vi forbedrer, vi forandrer ikke".
    title: "Filler i København – læber, kindben og kæbelinje",
    // SEO fase 2 (docs/SEO-FASE2-UDKAST.md, approved 2026-12-05): 120–155 characters, the city, the
    // lowest filler price (lip filler's) and the free consultation. TODO: copy review
    description: `Filler hos Fillox i København: diskrete forbedringer af læber, kindben, kæbelinje og flere områder med Revanesse®. Pris ${fillersFrom}. Gratis konsultation.`,
  },

  /** Share image: the hero photo (its link-preview crop, content/photos.ts → behandlingsrum). */
  shareImage: heroImage,

  /** The category's name: the breadcrumb's last crumb (this page), as on the filler pages. */
  name: category.name,
  /** The breadcrumb's first crumb (the overview), as on the treatment pages. */
  overviewLink: { label: overviewLabel, href: routes.treatments } satisfies Link,
  /** Breadcrumb for the BreadcrumbList structured data (the hero shows the same crumbs). */
  breadcrumb: [
    { label: overviewLabel, href: routes.treatments },
    { label: category.name, href: routes.fillers },
  ] satisfies Link[],

  hero: {
    title: "Filler hos Fillox",
    titleAccent: "vi forbedrer, vi forandrer ikke",
    // "i København" since SEO fase 2 (approved 2026-12-05). TODO: copy review (Alberte)
    lead: "Hos Fillox i København arbejder vi med diskrete forbedringer, der fremhæver dine naturlige træk. Måske ønsker du at genskabe lidt fylde, fremhæve en kontur eller skabe mere balance mellem ansigtets forskellige områder. Vi tager udgangspunkt i dit ansigt og det, du ønsker at opnå.",
    /**
     * The fillers category photo, as on the filler pages (the empty treatment room since
     * 2026-12-03; content/pages/treatments.ts → categoryImages).
     */
    image: heroImage,
    // Alberte's CTA ("Book en konsultation") and a link to the cards (shared with the rynkebehandling
    // hub, which has the same structure since 2026-12-02). TODO: copy review
    primaryCta: { label: "Book en konsultation", href: site.booking.href } satisfies Link,
    secondaryCta: treatmentPage.areas.heroLink,
  },

  /** "Hvad er filler?": a long-form plain section (components/treatment/LongformSections). */
  sections: [
    {
      id: "hvad-er-filler",
      title: "Hvad er filler?",
      // "Filler er en gel" (was "Filleren er en gel"): Alberte 2026-12-03, "Ret 'filleren' til
      // 'filler'". TODO: copy review (2026-12-03, Alberte)
      paragraphs: [
        "Hos Fillox bruger vi Revanesse®, en serie af ikke-permanente fillers baseret på hyaluronsyre. Filler er en gel, der injiceres i udvalgte områder for at tilføre volumen eller fremhæve konturer.",
        "Når vi møder dig første gang, tager vi os tid til at lytte til dine ønsker og svare på dine spørgsmål. Din behandler vurderer, om filler er egnet til dig, og tilpasser teknik, placering og mængde til din anatomi og det udtryk, du ønsker.",
      ],
    },
  ] satisfies TreatmentSection[],

  /** Alberte's heading and cards; id and heading shared with the rynkebehandling hub's grid. */
  areas: {
    id: treatmentPage.areas.id,
    title: treatmentPage.areas.title,
    /** To the fillers card on /priser (every row of the nine pages). */
    pricesLink: { label: treatmentPage.prices.allPricesLink.label, href: `${routes.prices}#${priceCard.id}` } satisfies Link,
    cards: areaCards.map((card) => ({ ...card, treatment: fillerTreatment(card.slug) })),
  },

  /**
   * "Fra bloggen" after the cards (SEO audit 2026-12-05: the page for "filler København" linked to
   * no article): the treatment pages' block and words (content/pages/treatments.ts → posts, "Læs
   * mere om fillers") with the three filler articles, and "Alle artikler om filler" (the blog's
   * filter, which takes the aftercare article too: it is tagged filler).
   */
  posts: {
    eyebrow: treatmentPage.posts.eyebrow,
    title: treatmentPage.posts.title(category.name.toLocaleLowerCase(site.locale)),
    intro: treatmentPage.posts.intro,
    // "fillers", as the heading above it (the blog's chip is called "Filler"; its slug stays "filler").
    link: treatmentPage.posts.categoryPostsLink("Fillers", "filler"),
    slugs: ["lip-filler-for-foerste-gang", "lip-filler-0-5-eller-1-ml", "haevelse-og-blaa-maerker"],
  },

  /** Closing band: the treatment pages' heading and line, with Alberte's "Book en konsultation". */
  cta: {
    id: "book",
    title: treatmentPage.booking.title,
    text: treatmentPage.booking.fallbackText,
    cta: { label: "Book en konsultation", href: site.booking.href } satisfies Link,
  },

  /**
   * Fixed book bar below 768px (components/treatment/MobileBookBar), as on the rynkebehandling hub,
   * every treatment page and /ny-hos-fillox (2026-12-04): the category's name + the band's button.
   */
  bookBar: {
    name: category.name,
    cta: { label: "Book en konsultation", href: site.booking.href } satisfies Link,
  },
};

export type FillersPage = typeof fillersPage;
