import type { AboutBlock, FaqItem, ImageRef, Link } from "../types";
import { site } from "@/config/site";
import { routes } from "../routes";
import { ui } from "../ui";
import { blogPage } from "./blog";
import { photos } from "../photos";

/**
 * Page copy for the treatment pages:
 * - /behandlinger/[slug] (design 6c template, mb mobile Lip filler; the long-form pages rynkebehandling
 *   and andre-behandlingsmuligheder carry all their copy in content/treatments.ts)
 * - /behandlinger overview (no dedicated design; built from the same visual language)
 *
 * Per-treatment copy lives in content/treatments.ts (`detail`). Everything here is
 * shared by every treatment page, plus the fallbacks that give treatments WITHOUT
 * `detail` a complete page. Strings marked `// TODO: copy review` are not in the design.
 */

/** Section titles that include the treatment name, e.g. "Læs mere om Profhilo". */
const withName = (prefix: string) => (name: string) => `${prefix} ${name}`;

/** A group of rows in a treatment's price list (treatmentPage.prices.groups). */
export type PriceGroupCopy = { title: string; note?: string; labels: string[] };

export const treatmentPage = {
  /**
   * Ids of the section headings (aria-labelledby targets; linkable as /behandlinger/lip-filler#priser).
   * Market words, so they live here with the copy.
   */
  sectionIds: {
    about: "om-behandlingen",
    practitioner: "din-behandler",
    results: "resultater",
    prices: "priser",
    posts: "fra-bloggen",
    related: "relaterede-behandlinger",
    reviews: "anmeldelser",
  },

  /** Accessible name of the breadcrumb <nav>. */
  breadcrumbLabel: "Brødkrumme", // TODO: copy review (accessible name, not in the design)

  /**
   * Between an H1 and its second line (detail.headingAccent), as in the source's H1
   * ("Rynkebehandling – find den rette behandling hos Fillox"): the second line starts with the
   * dash (the leading space only separates the two parts in the H1's text).
   */
  headingSeparator: " – ",

  hero: {
    /** Hero secondary CTA when the treatment has no `detail.secondaryCta`. */
    secondaryCta: { label: "Gratis konsultation", href: site.booking.href } satisfies Link,
  },

  /**
   * The treatment-area grid of the two pages with one structure (Alberte 2026-12-02, "Samme
   * opbygning på filler- og botoxsiderne": hero, a short "what it is and how it works", then the
   * treatments and areas): /behandlinger/fillers (content/pages/fillers.ts) and the rynkebehandling
   * hub (content/treatments.ts). Its anchor, heading (Alberte's on the fillers page, 2026-11-26)
   * and the hero's link to it (the fillers page's since 2026-11-26).
   */
  areas: {
    id: "behandlingsomraader",
    title: "Behandlingsområder",
    // TODO: copy review (2026-11-26, Alberte: the site's label for her page)
    heroLink: { label: "Se behandlingsområder", href: "#behandlingsomraader" } satisfies Link,
  },

  about: {
    title: "Om behandlingen",
    goodForLabel: "Godt til",
  },

  practitioner: {
    eyebrow: "Din behandler",
    teamLink: { label: "Mød hele teamet", href: routes.practitioners } satisfies Link,
    /** Mobile CTA when `detail.mobile.practitionerCta` is missing, e.g. "Book hos Alberte". */
    bookWith: withName("Book hos"),
    /** Wraps the practitioner quote, e.g. “Jeg er først tilfreds …”. */
    quote: (text: string) => `“${text}”`,
    /**
     * Section heading when `detail.practitionerHeading` is missing, built from the team
     * member's name and title: "Alberte, kosmetisk sygeplejerske". A short last word (four
     * letters or fewer) is tied to the word before it with a no-break space, so it never stands
     * alone: "Tom, ansvarlig læge" broke as "Tom, ansvarlig / læge" at 768–815px once the H2 was
     * 40px there (2026-12-01); now "Tom, / ansvarlig læge".
     */
    heading: (name: string, title: string) =>
      `${name}, ${title.charAt(0).toLocaleLowerCase(site.locale)}${title.slice(1)}`.replace(/ (\S{1,4})$/u, " $1"),
  },

  results: {
    /** Heading when `detail.resultsTitle` is missing. */
    title: withName("Resultater med"),
    before: "Før",
    after: "Efter",
    /** Accessible name of the before/after row while it scrolls sideways (mobile). */
    // TODO: copy review (accessible name, not in the design)
    scrollLabel: "Resultater, rul vandret for at se flere",
  },

  /**
   * Rotating customer reviews (content/reviews.ts → reviewsFor({ treatment })), after the
   * results. The heading names the treatment only when every review shown is about it; when
   * general reviews fill the section up (fewer than 5 of its own), it says `generalTitle`.
   * The rynkebehandling pages have no reviews section (content/reviews.ts → treatmentsWithoutReviews).
   */
  // TODO: copy review (section not in the design)
  reviews: {
    eyebrow: "Anmeldelser",
    title: withName("Det siger kunderne om"),
    generalTitle: "Det siger vores kunder",
    intro: "Udvalgte anmeldelser fra vores kunder på Trustpilot.",
    /**
     * The Trustpilot score card next to the reviews (components/treatment/TrustpilotScore). Score,
     * count and profile link come from config/site.ts → trustpilot, the label ("Fremragende")
     * from ui.trustpilotLabel: update them together from the profile.
     */
    score: {
      /** Under the big score: "ud af 5". */
      outOf: `${ui.outOf} 5`,
      /** Next to the stars: "Fremragende på Trustpilot". */
      label: (label: string) => `${label} på ${ui.trustpilot}`,
      /** "Baseret på 172 anmeldelser". */
      count: (count: string) => `Baseret på ${count} anmeldelser`,
      /** Read by screen readers instead of the visual block: one sentence. */
      accessible: (label: string, score: string, count: string) =>
        `${label} på ${ui.trustpilot}: ${score} ${ui.outOf} 5, baseret på ${count} anmeldelser.`,
    },
  },

  prices: {
    eyebrow: "Priser",
    // TODO: copy review — title + intro for treatments without their own price section.
    fallbackTitle: "Vejledende priser",
    // The price card states `note` under the "fra" price, so the intro no longer repeats it.
    fallbackIntro: "Den endelige pris fastlægges altid ved din konsultation.",
    /**
     * Link under every price list: to the /priser card its rows come from, else the card of the
     * treatment's category (components/treatment/treatmentView.ts).
     */
    allPricesLink: { label: "Se alle priser", href: routes.prices } satisfies Link,
    /**
     * Under the "fra" price in the price card (components/treatment/PriceSection), next to a check
     * mark. Fact from content/prices.ts: the "Konsultation & kontrol" card is "ALTID GRATIS" (as on
     * fillox.dk/priser). Left out when the price intro already mentions kontrol (`noteCoveredBy`)
     * or the list has the free konsultation / kontrol rows (`extraRows`): never said twice.
     */
    // TODO: copy review (not in the design)
    note: "Konsultation og kontrol er altid gratis.",
    /**
     * The note by category where it differs. Skin treatments (Alberte 2026-12-06, forwarded by the
     * owner: "generelt ved hudbehandlinger: microneedling, skinbooster, PRF tilbyder vi oftes ikke
     * kontroller medmindre andet er aftalt mellem kunden og behandleren"): no kontrol.
     */
    noteByCategory: { hudforbedring: "Konsultationen er altid gratis." } as Record<string, string>,
    /** True when a text already tells that konsultation and kontrol are included / free. */
    noteCoveredBy: (text: string) => /\bkontrol\b/i.test(text),
    /**
     * Rows from the /priser "Konsultation & kontrol" card shown under the fallback price list
     * (full width, after both columns of a long list), by treatment slug, then category slug
     * (`default` for the rest).
     * Labels must match content/prices.ts.
     */
    extraRowsCardId: "konsultation",
    extraRows: {
      fillers: ["Fillerkonsultation", "Kontrol efter behandling"],
      // Treatments only Tom performs: not the nurse's consultation row (2026-12-04, until the clinic
      // says who holds their consultation; README). Looked up by slug before the category.
      "tear-trough": ["Kontrol efter behandling"],
      naesekorrektion: ["Kontrol efter behandling"],
      // Skin treatments: no kontrol unless agreed (Alberte 2026-12-06, see `noteByCategory`).
      hudforbedring: [],
      default: ["Kontrol efter behandling"],
    } as Record<string, string[]>,
    /**
     * Groups in a treatment's own price list, by the slug of the treatment whose `detail.prices`
     * it is (a variant in `priceAliases` shows its target's list). `labels` are row labels of that list
     * (content/treatments.ts), in display order; rows in no group come first, without a heading.
     * `title` is a small heading over the group; `note` is said once under it and replaces the
     * rows' own notes. Long lists (> 6 rows) run in two columns, split between two groups, never
     * inside one (components/treatment/PriceSection). A label missing from the list fails the build.
     */
    // TODO: copy review (group headings not in the design; /priser has them as one list)
    groups: {
      // Dissolving filler is a service of its own, not an amount of lip filler (not tagged
      // "lip-filler" in content/prices.ts, so it never sets the "fra" price, the 0,3 ml row). The
      // label without the product name (Hyalase, a prescription medicine; owner 2026-11-26).
      "lip-filler": [{ title: "Andre ydelser", labels: ["Opløsning af filler"] }],
    } as Record<string, PriceGroupCopy[]>,
  },

  /**
   * "Relaterede behandlinger" (content/treatments.ts → detail.relatedTreatmentSlugs; SEO audit
   * 2026-12-05): three /behandlinger cards after the prices, with the header of "Fra bloggen"
   * (eyebrow, heading, outline button to the overview). Not in the design; only these words are new.
   */
  // TODO: copy review (2026-12-05)
  related: {
    eyebrow: "Se også",
    title: "Relaterede behandlinger",
    link: { label: ui.seeAllTreatments, href: routes.treatments } satisfies Link,
  },

  posts: {
    eyebrow: "Fra bloggen",
    /** Heading when `detail.relatedPostsTitle` is missing. */
    title: withName("Læs mere om"),
    /**
     * Heading when every related post is in one blog category listed here (by category slug), in
     * place of `title`. 2026-11-28 content check: nine filler pages show only the aftercare article
     * ("Hævelse og blå mærker"), which is not about the chin or the temples ("Læs mere om hage").
     */
    // TODO: copy review
    categoryTitles: { efterpleje: "Godt at vide efter behandlingen" } as Record<string, string>,
    // TODO: copy review — the posts are signed "Fillox-holdet" (content/pages/blog.ts → teamAuthor).
    intro: "Det, du gerne vil vide før og efter din behandling, skrevet af Fillox-holdet.",
    /**
     * Intro under a `categoryTitles` heading, in place of `intro`: "Godt at vide efter behandlingen"
     * right above "… før og efter din behandling …" said two different things.
     */
    // TODO: copy review
    categoryIntros: { efterpleje: "Skrevet af Fillox-holdet." } as Record<string, string>,
    readArticle: "Læs artiklen",
    /** Short reading time on mobile cards: "Guide · 4 min". */
    minutes: "min",
    // TODO: copy review — links for treatments without `detail.relatedPostsLink`.
    allPostsLink: { label: "Alle artikler", href: blogPage.path } satisfies Link,
    /**
     * Used instead of `allPostsLink` when every related post shares a blog category:
     * "Alle artikler om hudpleje" → /blog?kategori=hudpleje.
     */
    categoryPostsLink: (categoryName: string, filterSlug: string): Link => ({
      label: `Alle artikler om ${categoryName.toLocaleLowerCase(site.locale)}`,
      href: blogPage.filterHref(filterSlug),
    }),
  },

  /**
   * Treatments whose name keeps its capital letter inside a sentence (brand names).
   * Other names are lower-cased there: "Læs mere om skinbooster", as in the design
   * ("Læs mere om lip filler", "Læs mere om botox"). Acronyms (PRF) are never lower-cased.
   * "ansigtskonturering" is "Face Contouring med filler" (Alberte 2026-12-06; "Fillox Signatur" until
   * then) and "signatur-ansigtsbehandling" "Dr. Dennis Gross Signaturbehandling" (since 2026-12-06):
   * "Læs mere om Face Contouring med filler", not "… face Contouring …".
   */
  brandNames: ["profhilo", "polyphil-hair", "ansigtskonturering", "signatur-ansigtsbehandling"] as string[],

  faq: {
    title: "Ofte stillede spørgsmål",
    /**
     * FAQ for treatments without their own. Facts from the live fillox.dk: free consultation,
     * the optional free check-up ~14 days after (fillox.dk/om-os/kontrol-eftertjek), the doctor
     * on call 24/7 (fillox.dk front page). No question about instalments (2026-12-01; the owner
     * agreed): a closed accordion question advertises credit while the credit warning it needs
     * (content/prices.ts → creditWarning) is hidden in the closed answer. Financing is on /priser
     * (`pricesPage.financing`), on /finansiering and in the footer strip, each with the warning
     * shown (the hero's financing fact is gone since 2026-12-03).
     */
    fallback: [
      {
        question: "Er konsultationen gratis?",
        answer:
          "Ja. Konsultation og kontrol er altid gratis hos Fillox. Vi gennemgår dine ønsker og behandler kun, når det giver mening for dig.",
      },
      {
        question: "Hvad hvis jeg har spørgsmål efter behandlingen?",
        answer:
          "Du kan booke en gratis kontrol cirka 14 dage efter behandlingen, og vi har altid en vagtlæge, hvis du er i tvivl om noget.",
      },
    ] satisfies FaqItem[],
  },

  booking: {
    title: "Klar til at booke?",
    /** Text when `detail.bookingText` is missing. */
    fallbackText: "Første konsultation er altid gratis.",
    /**
     * "Book Lip filler · fra 999 kr" (price part omitted when unknown). No-break spaces before the
     * dot and inside the price, so a wrapped pill breaks as "Book Skinbooster · / fra 1.499 kr",
     * never between "fra", the amount and "kr".
     */
    cta: (name: string, price?: string) =>
      price ? `Book ${name}\u00a0· ${price.replace(/ /g, "\u00a0")}` : `Book ${name}`,
  },

  /**
   * Meta description for treatments without a `detail.lead` or `detail.metaDescription`: one-liner +
   * price + consultation note, without the consultation note when that would pass 160 characters
   * (search results cut it). Used by no treatment since SEO fase 2 (2026-12-05: every treatment has
   * its own `metaDescription`); kept for a new one.
   */
  // TODO: copy review
  metaDescription: (text: string, price?: string) => {
    const priced = price ? `${text} Pris ${price}.` : text;
    const full = `${priced} Konsultation og kontrol er altid gratis.`;
    return full.length <= 160 ? full : priced;
  },

  /**
   * "Om behandlingen" band for treatments without `detail.about`. The first paragraph is
   * `categoryText` for its category (for a variant in `priceAliases`: the category of the
   * treatment it is a variant of), after the treatment's one-liner when the hero does not show
   * that already (a page with a `detail.lead`); `paragraphs` follow. A category with
   * `categoryBlocks` (fillers, since 2026-12-03) shows those titled blocks instead of the one-liner
   * and its `categoryText`.
   */
  // TODO: copy review
  fallbackAbout: {
    // Owner 2026-11-26 ("ret det hele som du har skrevet til mig. alt fra punkt 1-9"): laser without
    // a promise (before: "… og giver en varig reduktion af hårvæksten"; VEJ 9319/2013 pkt. 6.2,
    // https://www.retsinformation.dk/eli/retsinfo/2013/9319). Fillers have a titled text of their own
    // since 2026-12-03 (`categoryBlocks` below). TODO: copy review
    categoryText: {
      hudforbedring:
        "Mange får det bedste resultat med et forløb over flere behandlinger, og din behandler anbefaler, hvad der passer til netop din hud.",
      "laser-harfjerning":
        "Laseren virker på hårsækkene og kan give en varig reduktion af hårvæksten. Du betaler pr. område eller en samlet pris for hele kroppen.",
      hartab:
        "Behandlingen virker direkte i hovedbunden og gives typisk som en kur over flere behandlinger, som du kan købe samlet til en lavere pris.",
      "for-maend":
        "Mænds hud, muskulatur og ansigtsform er anderledes end kvinders, så vi doserer og planlægger behandlingen efter det. Målet er et naturligt resultat, der passer til dit udtryk.",
    } as Record<string, string>,
    /**
     * A category whose band is a titled text of its own, in place of `categoryText` and
     * `paragraphs`: fillers (Alberte 2026-12-03, forwarded by the owner, "Jeg vil gerne have en lidt
     * kortere tekst om filler, gerne i stil med nedenstående", her heading and three paragraphs
     * verbatim). It replaced "Filleren er lavet af hyaluronsyre, et stof, der findes naturligt i
     * huden, og er tilsat et lokalbedøvende middel. Resultatet ses med det samme, …" and the
     * consultation sentence below (her "Ret 'filleren' til 'filler'" and "indeholder lidocain" were
     * about that text; the anaesthetic is in the filler FAQ's "Gør det ondt?"). Shown on a filler
     * page without an "Om behandlingen" of its own: none since SEO fase 2 (2026-12-05; hage, linjer
     * og folder, tindinger and Fillox Signatur showed it until then); kept for a new filler page.
     * TODO: copy review (2026-12-03, Alberte)
     */
    categoryBlocks: {
      fillers: [
        {
          title: "Filler – naturlig balance og harmoni",
          paragraphs: [
            "Filler er en gel baseret på hyaluronsyre – et stof, der findes naturligt i kroppen, og som binder fugt og bidrager til hudens fylde.",
            "Med filler kan vi genskabe tabt volumen, definere ansigtets konturer og blødgøre linjer. Behandlingen tilpasses individuelt med respekt for din anatomi og dine naturlige ansigtstræk.",
            "Målet er et harmonisk og naturligt resultat, der fremhæver din egen skønhed.",
          ],
        },
      ],
    } as Record<string, AboutBlock[]>,
    // 2026-11-28 content check: shortened (was 258 characters). The free consultation and the free
    // check about 14 days after stand in the list beside it, the fact tiles, the price rows and the FAQ.
    paragraphs: [
      "Ved konsultationen vurderer din behandler dine ønsker og lægger en plan sammen med dig. Er du i tvivl om noget efter behandlingen, kan du kontakte vores vagtlæge døgnet rundt.",
    ],
    listLabel: "Sådan foregår det",
    // The last item: Alberte 2026-12-03 (forwarded by the owner), "Jeg vil dog gerne have, at
    // formuleringen 'gratis kontrol' ændres til: 'Der tilbydes altid kontrol efter behandlingen.'"
    // (without the full stop, as every list on the site). Was "Gratis kontrol bagefter". On every
    // page with this band, not only the filler pages. TODO: copy review (2026-12-03, Alberte)
    items: ["Gratis konsultation", "En plan tilpasset dig", "Behandling i en af vores klinikker", "Der tilbydes altid kontrol efter behandlingen"],
  },

  /**
   * Hero photo for treatments without `detail.heroImage`, by category slug
   * (content/navigation.ts). The design has no photos for these treatments: the clinic's own mood
   * photos (content/photos.ts). The hero crops a portrait photo to a 728 × 420 strip at 768–1023px,
   * so `position` keeps the face in it.
   */
  // TODO: copy review (image choice + alt texts)
  categoryImages: {
    // The empty treatment room (no person, no product), as on tear trough and næsekorrektion, since
    // the evening of 2026-12-03 (the owner: "på mange af de sider er det stadig billede af alberte..
    // fx.. Kæbelinje Kindben Hage … kan vi ikke bruge nogle andre billeder eller andre medarbejdere
    // måske?"). The clinic's Drive has no treatment photo of another practitioner (checked the same
    // day: every photo of a treatment shows the same practitioner, except Annika's skinbooster photo,
    // which shows a needle by the eye and stays on the skinbooster page). So every filler page
    // without its own photo (kindben, kæbelinje, hage, tindinger, Fillox Signatur) and the fillers
    // page show the same room as tear trough and næsekorrektion; lip filler and linjer og folder keep
    // their own. Before: `behandlingLaeber` (a lip filler treatment, earlier that day) and `sproejte`
    // (deleted: Alberte holds Botox in it). The treatment photos of the other practitioners from the
    // photo shoot in January can replace it (README).
    fillers: photos.behandlingsrum,
    // Botox is a prescription medicine: only photos without product, syringe or treatment
    // (content/photos.ts → rules). The hub shows the practitioner with a marking pencil and a hand
    // mirror (since 2026-12-01; the leaflet photo before): its "Læs mere" cards show the room, the
    // mirror and the room without the laser (content/blog.ts), and a photo is never twice on one page. Nobody has
    // named her, and the hub names no practitioner. 90%: from 1024px the long-form hero is a tall,
    // narrow slot that shows about three fifths of the photo's width at 1024px; this keeps her
    // whole face in it. 26%: the 768–1023px strip ends above the hand mirror's rim (30% left a
    // sliver of it at the bottom edge at 768px). Checked at 320–430, 768–1023 and 1024–1600.
    rynkebehandling: { ...photos.behandlerBlyant, position: "90% 26%" },
    // The lit skincare shelves at Fillox Frederiksberg, no person (the Signatur ansigtsbehandling
    // hero since 2026-12-01, every skin page's since 2026-12-02, except Skinbooster, which has its
    // own treatment photo since 2026-12-03, content/treatments.ts): the window photo these pages
    // showed is deleted (Annika, fagligt ansvarlig: "Alle billeder af Alberte i ikke-fillox tøj
    // skal fjernes"). Products in frame, brands unreadable: fine on the skin pages, never on the
    // rynkebehandling pages.
    hudforbedring: photos.hudplejeHylder,
    // Fillox Frederiksberg's room with the diode laser (the owner, 2026-12-01: "Diode laser"; brand
    // plate removed). Also the laser for mænd hero (content/treatments.ts). 88%: the chair and the
    // laser both stay in the narrow crop from 1024px.
    "laser-harfjerning": { ...photos.behandlingsrumLaser, position: "88% 55%" },
    // The empty treatment room, as on hårtab for mænd below (PRF hår and its men's page are one
    // treatment), since 2026-12-02: the photo of a treatment in a white coat is deleted (not Fillox
    // clothing; content/photos.ts → "Fillox clothing only").
    hartab: photos.behandlingsrum,
    // The empty treatment room on the "for mænd" pages (kæbelinje and hårtab for mænd), also the
    // /behandlinger/for-maend share image. It was Mike's photo until that became his team portrait
    // (the owner, 2026-11-25); no other photo shows a man, and these pages name no practitioner.
    "for-maend": photos.behandlingsrum,
  } as Record<string, ImageRef>,

  /** Used when a category has no image above: the empty treatment room (no person, no product). */
  defaultImage: photos.behandlingsrum satisfies ImageRef,

  /**
   * Practitioner shown on pages without `detail.practitionerSlug`, by treatment slug.
   * Treatments listed in a team member's `profile.offers` pick that member automatically.
   * Næsekorrektion is done by Tom (6b: "Næsekorrektion v. Dr. Tom"; "Tom" since 2026-11-30).
   */
  practitionerBySlug: {
    naesekorrektion: "tom",
  } as Record<string, string>,

  /**
   * Price-list rows for treatments without `detail.prices` come from content/prices.ts:
   * rows tagged with the treatment's slug, or untagged rows in the treatment's category
   * card whose label names the treatment. "For mænd" treatments borrow the rows of the
   * treatment they are a variant of.
   */
  priceAliases: {
    "kaebelinje-for-maend": "kaebelinje",
    "hartab-for-maend": "prf-har",
    "laser-for-maend": "laser-harfjerning",
  } as Record<string, string>,

  /**
   * Optional explicit list of price-list rows (labels in content/prices.ts, searched in the cards
   * of the treatment's category) for a treatment, when not every matched row applies to it. The
   * "Se alle priser" link under the list leads to the full card.
   */
  priceRowLabels: {
    // A filler area costs the "op til 1 ml" price; larger amounts are the 4 ml package
    // (fillox.dk/fillers/ansigtskonturering: kindben, hage, kæbelinje …). Listed in the order
    // to show: the treatment's own row (its "fra" price) first.
    kindben: ["Kindben", "Face Contouring · 4 ml"],
    kaebelinje: ["Kæbelinje", "Face Contouring · 4 ml"],
    "kaebelinje-for-maend": ["Kæbelinje", "Face Contouring · 4 ml"],
    hage: ["Hage", "Face Contouring · 4 ml"],
    // The most booked areas; the full list (25 areas, the two package cards) is on /priser.
    "laser-harfjerning": [
      "Helt ansigt",
      "Overlæbe",
      "Armhuler",
      "Hele arme (inkl. hænder)",
      "Hele ben (inkl. fødder)",
      "Ryg (inkl. lænd)",
      "Bikinilinje",
      "Brazilian",
    ],
  } as Record<string, string[]>,
};

/** /behandlinger overview. */
export const treatmentsOverview = {
  // TODO: copy review (meta, intro and category intros are not in the design)
  meta: {
    title: "Æstetiske behandlinger i København",
    description:
      // "rynkebehandling" in place of "botox" (a prescription medicine), 2026-10. The city since SEO
      // fase 2 (docs/SEO-FASE2-UDKAST.md, approved 2026-12-05).
      "Æstetiske behandlinger hos Fillox i København: fillers, rynkebehandling, hudforbedring, laser hårfjerning og behandling af hårtab. Gratis konsultation.",
  },
  title: "Behandlinger",
  intro:
    // Not "… og laser, udført af læger og sygeplejersker": live, laser is done by staff trained in
    // Fillox Academy (fillox.dk/harfjerning). Fillers and wrinkle treatment: fillox.dk/priser
    // (konsultation v. kosmetisk sygeplejerske, specialist-tillæg v. læge) and /rynkebehandling
    // (sygeplejerske/læge). TODO: copy review — "rynkebehandling" in place of "botox" (2026-10).
    "Fillers og rynkebehandling udføres af læger og sygeplejersker, og vi starter altid med en gratis konsultation.",
  /** Accessible name of the category jump links. */
  jumpLabel: "Hop til kategori",
  // The clinic's treatment room (content/photos.ts). TODO: copy review (image choice + alt text)
  heroImage: photos.behandlingsrum satisfies ImageRef,
  /** One-line intro per category (by slug). */
  categoryIntros: {
    fillers: "Kontur, volumen og harmonisering af ansigtets proportioner.",
    // TODO: copy review — new with the owner's two pages (2026-10); no product name.
    rynkebehandling:
      "Find den rette behandling af rynker og fine linjer, og læs om andre kosmetiske og medicinske behandlingsmuligheder.",
    // "kan" (before: "…, der styrker huden."): owner 2026-11-26, VEJ 9319/2013 pkt. 6.2,
    // https://www.retsinformation.dk/eli/retsinfo/2013/9319. TODO: copy review
    hudforbedring: "Skinboostere, microneedling, PRF og ansigtsbehandlinger, der kan styrke huden.",
    "laser-harfjerning": "Laser til kvinder og mænd, pr. område eller med en samlet pris for hele kroppen.",
    hartab: "Behandlinger af hovedbunden ved tyndt hår og begyndende hårtab.",
    "for-maend": "Behandlinger doseret efter mænds anatomi, mimik og udtryk.",
  } as Record<string, string>,
  /** Link from a category to its card on /priser. */
  seePrices: "Se priser",
  /**
   * Categories with a page of their own (content/navigation.ts → categoryPages) that keep their
   * section here, with this link to the page beside "Se priser". Fillers (Alberte 2026-11-26: "Opret
   * Filler som underside under Behandlinger"): the overview still lists every treatment. The label
   * is /ny-hos-fillox's link to the same page. Categories not listed (For mænd) get a teaser instead.
   */
  // TODO: copy review (2026-11-26, Alberte)
  categoryPageLinks: {
    fillers: "Læs om fillers",
  } as Record<string, string>,
  /**
   * Closing band. The button says what the line says ("Book en konsultation", the site's label;
   * "Book tid" until 2026-12-04), and the guide for first-time visitors is linked under it (no page
   * content linked it until then). TODO: copy review (2026-12-04, the link label)
   */
  cta: {
    title: "Usikker på, hvad du skal vælge?",
    text: "Book en gratis konsultation.",
    button: { label: "Book en konsultation", href: site.booking.href } satisfies Link,
    guide: { label: "Læs guiden: Ny hos Fillox?", href: routes.newHere } satisfies Link,
  },
};
