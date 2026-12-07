/**
 * Content types shared by every page. All visible copy lives in /content and is
 * typed here, so the NO repo can swap the content without touching components.
 *
 * Owners may ADD optional fields when a page needs more data; never rename or
 * remove fields other pages rely on.
 *
 * Convention: link labels are stored WITHOUT trailing arrows ("Se hvad Alberte
 * tilbyder", not "… →"); components add the arrow glyph.
 */

export type ImageRef = {
  src: string; // path under /public, e.g. "/images/team/annika-2026.jpg"
  alt: string;
  /** CSS object-position, e.g. "50% 30%" — reproduces the crop from the design. */
  position?: string;
  /**
   * Optional zoom (>= 1) from the design's image-slot crop. `position` is already
   * computed for the zoomed size, so rendering `object-position: position` alone is
   * a good approximation; for an exact crop also apply
   * `transform: scale(zoom); transform-origin: position` on the <img>.
   */
  zoom?: number;
  /**
   * Intrinsic pixel size of the file. Give it for every photo: components compute `sizes` (and
   * the before/after layout) from the aspect, and og:image publishes it.
   */
  width?: number;
  height?: number;
  /**
   * Link-preview crop of this photo (≈ 1.91 : 1, cut at its subject, never wider than the file).
   * Previews (Facebook, LinkedIn, X) centre-crop og:image to 1.91 : 1, which cuts the faces off a
   * portrait photo, so `shareImage()` (lib/metadata.ts) publishes this file instead.
   */
  share?: { src: string; width: number; height: number };
};

/** An image whose intrinsic size is known (where a layout is computed from it). */
export type SizedImageRef = ImageRef & { width: number; height: number };

export type Link = { label: string; href: string };

/**
 * A price in the market currency, or a special non-numeric value.
 * Render with `formatPriceValue()` from lib/content.ts (numbers go through formatPrice).
 */
export type PriceValue =
  /** A number in the market currency. `from: true` renders "fra 999 kr". */
  | { kind: "amount"; amount: number; from?: boolean }
  /** Free of charge. `label` is the lowercase display text ("gratis"); uppercase via CSS where the design does. */
  | { kind: "free"; label: string }
  /** Price agreed individually. `label` e.g. "efter aftale". */
  | { kind: "on-request"; label: string };

/* ------------------------------------------------------------------ Clinics */

/**
 * One line of a clinic's opening hours: `days` is a label of content/seo.ts → openingDays, `hours`
 * a range ("10–19", "9.30–18"), or the closed text with `closed: true` ({ days: "Søn", hours:
 * "lukket", closed: true }): shown like the other lines, left out of the structured data.
 */
export type OpeningHours = { days: string; hours: string; closed?: true };

/**
 * A clinic's ids at the booking provider (config/site.ts → booking.provider). Set the one
 * for the market's provider; lib/booking.ts builds the links from it.
 */
export type ClinicBookingIds = {
  /** Gecko calendar id, "12" or "12.13" (Gecko admin). Preselects the clinic in the Gecko calendar. */
  geckoCalendarId?: string;
  /** TIMMA reservation id, e.g. "filloxstortingsgata" (→ https://bestill.timma.no/reservation/filloxstortingsgata). */
  timmaId?: string;
};

export type Clinic = {
  slug: string;
  /** Short name used in menus and footer, e.g. "City2". */
  name: string;
  /** Full name used on the Find klinik page, e.g. "Fillox City2". */
  fullName: string;
  /**
   * The clinic's name with the registered-trademark sign, as on its Google Business Profile, e.g.
   * "Fillox® City2": the /klinikker card's title and the clinic's name in the structured data
   * (OrganizationJsonLd), so the site and the profile name the clinic the same way. Running text,
   * buttons and menus keep `fullName`. Omit it in a market where the brand is not registered.
   */
  markedName?: string;
  /** Address lines, e.g. ["Cityringen 2, Plan 3", "2630 Taastrup"]. */
  address: string[];
  hours: OpeningHours[];
  /**
   * One-line hours summary on the home page clinic cards (6a / mf), e.g.
   * "Hverdage 10–19 · Weekend 10–17". Other places list `hours` (components/ui/HoursSummary).
   */
  hoursSummary?: string;
  /** Transport / parking note. */
  note?: string;
  /** Ids at the booking provider (Gecko calendar id / TIMMA reservation id). */
  booking?: ClinicBookingIds;
  /**
   * Booking link for this clinic (defaults to site.booking.href). Build it with
   * clinicBookingHref() from lib/booking.ts: "/booking?klinik=city2", or
   * "/booking?geckoCalendarId=12" once the Gecko calendar id is known.
   */
  bookingHref?: string;
  /** Google Maps / directions URL. */
  directionsHref?: string;
  status: "open" | "coming-soon";
  /** Shown when status is "coming-soon" in place of the address, e.g. "Åbner 1. december" or "Ny klinik". */
  openingNote?: string;
  /**
   * Structured data (JSON-LD) only: a photo of this clinic (path under /public) and its
   * coordinates. Without a photo the clinic node uses content/seo.ts `clinicImage`.
   */
  seoImage?: string;
  geo?: { latitude: number; longitude: number };
};

/* --------------------------------------------------------------- Treatments */

export type TreatmentCategory = {
  slug: string; // used as anchor on /behandlinger (#slug)
  name: string; // "Fillers"
  /** Label used in the mobile menu when it differs from `name`. */
  mobileName?: string;
  /** Treatment slugs, in menu order. */
  treatments: string[];
};

export type PriceRow = {
  label: string;
  /** Display price, already formatted, e.g. "1.199 kr". */
  price: string;
  /** Numeric price in the market currency (when numeric), e.g. 1199. */
  amount?: number;
  /** Small secondary text after the label, e.g. "pr. område". */
  note?: string;
  /** Shorter label used on mobile when the design differs, e.g. "Opløsning af filler". */
  mobileLabel?: string;
  /** Treatment this row belongs to (for linking). */
  treatmentSlug?: string;
};

export type FaqItem = { question: string; answer: string };

export type BeforeAfter = {
  /**
   * Both halves need their size: ResultsSection picks its layout and the slot shape from the
   * aspects (content/treatments.ts → "Before/after results").
   */
  before: SizedImageRef;
  after: SizedImageRef;
  caption: string; // "Hage og læber": the treated area only (no amount or year)
  /** Shorter caption on mobile when the design differs. */
  mobileCaption?: string;
};

/** Mobile (390px) copy that differs from desktop on a treatment page (design `mb`). */
export type TreatmentDetailMobile = {
  lead?: string;
  about?: string[];
  /** Practitioner card: title line, e.g. "Sygeplejerske · Fillers & botox". */
  practitionerTitle?: string;
  practitionerText?: string;
  /** Practitioner card CTA, e.g. { label: "Book hos Annika", href: "/booking?behandler=annika" }. */
  practitionerCta?: Link;
  pricesIntro?: string;
};

/** A titled block of a treatment page's "Om behandlingen" band (`detail.aboutBlocks`). */
export type AboutBlock = {
  /**
   * Anchor id on the block (ASCII, stable), as `list[].id` on an item. No block has one today: the
   * skinbooster page's #polynukleotider is a list item's id since 2026-12-02.
   */
  id?: string;
  title: string;
  /**
   * May be empty when the block is its title and `list` (the skinbooster page's "Hvilke behandlinger
   * tilbyder vi hos Fillox?"). Bold runs (`{ text, strong: true }`): only a name that leads its
   * paragraph ("Profhilo Structura er …"), as on the rynkebehandling band.
   */
  paragraphs: RichText[];
  /**
   * Bullet list after the paragraphs, e.g. the skinbooster page's products ("Sunekos kombinerer …"):
   * each item a name in bold and its text. `id`: a stable anchor on the item ("polynukleotider").
   */
  list?: { id?: string; text: RichText }[];
};

/**
 * A titled sub-item of a long-form section (TreatmentSection.items): an h3 with its paragraphs,
 * set as a card. `id` makes it linkable (/behandlinger/andre-behandlingsmuligheder#lip-flip):
 * keep it stable, the price list and redirects point to it (npm run check:market checks them).
 */
export type TreatmentSectionItem = {
  /** Anchor id (ASCII, e.g. "nedadgaaende-mundvige"). */
  id?: string;
  title: string;
  /** Short label for the page's jump links (detail.jumpLabel), e.g. "Lip flip"; defaults to `title`. */
  navLabel?: string;
  paragraphs: RichText[];
};

/**
 * A card of a long-form section's card grid (TreatmentSection.cards): the /behandlinger card
 * (components/treatment/TreatmentCard: name, text, "Læs mere →") without a price, as on the
 * fillers page's "Behandlingsområder". With `href` the whole card is the link; without it the card
 * is text only (an area the page itself covers, e.g. the rynkebehandling hub's "Rynker i panden").
 */
export type TreatmentSectionCard = {
  title: string;
  text: string;
  /** The page or #section it opens (/behandlinger/andre-behandlingsmuligheder#lip-flip). */
  href?: string;
  /** Anchor id (ASCII, stable; npm run check:market checks links to it), e.g. "rynker-i-panden". */
  id?: string;
};

/**
 * A section of a long-form treatment page (Treatment.detail.sections): an h2 with paragraphs,
 * optional h3 items (cards), closing paragraphs and an optional link. Rendered by
 * components/treatment/LongformSections in the order given.
 */
export type TreatmentSection = {
  /** Anchor id of the section (ASCII, stable: /behandlinger/rynkebehandling#priser). */
  id: string;
  title: string;
  /** Paragraphs under the heading (before the items). Bold runs: `{ text, strong: true }`. */
  paragraphs?: RichText[];
  /** Titled sub-items (h3), set as cards under the text. */
  items?: TreatmentSectionItem[];
  /**
   * The section as a grid of treatment cards (components/treatment/TreatmentCardsSection, the
   * fillers page's "Behandlingsområder"): its heading, these cards and `cta` as the arrow link
   * beside the heading. Such a section has no paragraphs, items or closing (LongformSections
   * throws). The rynkebehandling hub's areas (Alberte 2026-12-02: "Samme opbygning på filler- og
   * botoxsiderne").
   */
  cards?: TreatmentSectionCard[];
  /** Paragraphs after the items. */
  closing?: RichText[];
  /**
   * Link at the end of the section. `style`: "button" (a primary pill: the author's bold
   * placeholders, "Book en konsultation") or "link" (default: an arrow link, "Se priser →").
   */
  cta?: Link & { style?: "button" | "link" };
  /**
   * Surface: "plain" (default, on the page; the text beside the heading from 1024px), "band" (a
   * rose band, as "Om behandlingen") or "card" (a sand card; consecutive cards sit side by side).
   */
  surface?: "plain" | "band" | "card";
};

export type Treatment = {
  slug: string; // route: /behandlinger/[slug]
  name: string; // "Lip filler"
  categorySlug: string;
  /** Lowest price as a number in the market currency, used for "fra 799 kr". */
  priceFrom?: number;
  /** One-line description (menus, lists, cards). */
  short: string;
  /** Name in the mobile menu level 2 when it differs (design mm3), e.g. "Hårtab for mænd (PRF)". */
  mobileMenuName?: string;
  /**
   * A shorter name for the mobile book bar, where the long one would take two lines beside "Book
   * tid" (e.g. "Signaturbehandling" for "Dr. Dennis Gross Signaturbehandling").
   */
  bookBarName?: string;
  /**
   * Search/share title (before " · Fillox") when it should say more than the page title: since
   * 2026-12-03 every treatment has one with the city (the owner: "skriv nye titler med København"),
   * e.g. "Filler i hagen i København". Keep the full title ≤ 60 characters; never a product name
   * of a prescription medicine (check:market rule 19).
   */
  metaTitle?: string;
  /**
   * `metaTitle` names the brand ("Fillox Signatur – ansigtskonturering"), so it is the whole
   * <title>, without " · Fillox" after it (lib/metadata.ts → pageMetadata `absoluteTitle`).
   */
  metaTitleAbsolute?: true;
  /**
   * Detail-page content. Optional: treatments without it render the generic template with `short`.
   *
   * Long-form pages: a `detail` with `sections` shows ONLY what its content gives (hero, the
   * sections, FAQ, the closing band): no fallback facts, "Om behandlingen" band, practitioner,
   * price list, reviews fill-up or blog posts, and no "fra" price on the page (the treatment's
   * `priceFrom` still shows in menus, cards and on the home page).
   */
  detail?: {
    /** Page title (breadcrumb, book bar; the H1 unless `heading`) when it differs from `name`, e.g. "Andre behandlingsmuligheder". */
    title?: string;
    /**
     * H1 when it says more than `title`, e.g. "Andre kosmetiske og medicinske behandlingsmuligheder".
     * A very long word may carry a soft hyphen (`­`, invisible unless the line breaks there):
     * the hero then sizes the H1 to fit the word's longest part, not the whole word.
     */
    heading?: string;
    /**
     * "compact": the H1 at the article H1 size from 768px (48 → 56px, `text-h1-xs`) in place of the
     * page H1 (64 → 76px), for a long H1 that would otherwise fill the hero column, or be shrunk to
     * fit a long word, and end up no larger than the page's H2s.
     */
    headingSize?: "compact";
    /**
     * Second part of the H1, set on its own line (smaller, accent colour); the H1 reads
     * "<heading> – <headingAccent>", e.g. "Rynkebehandling" + "find den rette behandling hos Fillox".
     */
    headingAccent?: string;
    /**
     * Hero lead (also the meta description unless `metaDescription`). Omitted: the treatment's
     * `short`, and the shared meta description with the price (a `detail` that only adds, e.g.,
     * before/after results keeps the page as it was).
     */
    lead?: string;
    /** More hero paragraphs after `lead` (long-form pages). */
    intro?: string[];
    /** Hero photo; defaults to the category's (content/pages/treatments.ts → categoryImages). */
    heroImage?: ImageRef;
    /**
     * Four hero facts, the first two "Pris" and "Varighed" (then e.g. Holdbarhed / Behandlinger and
     * Restitution / Udføres af). Required on every template page (check:market rule 24; no fallback
     * since 2026-12-03); a long-form page has none.
     */
    facts?: { label: string; value: string }[];
    /**
     * Hero button. Template pages default to "Book tid" (booking); a long-form page shows one only
     * when this is set (e.g. "Book en konsultation").
     */
    primaryCta?: Link;
    /** Secondary hero CTA next to "Book tid", e.g. "Gratis konsultation" (on a long-form page only when set). */
    secondaryCta?: Link;
    /**
     * A line under the hero's buttons; on a page with `bookingClosed` a box under the lead instead
     * (the laser pages: "Fillox tilbyder endnu ikke laserhårfjerning …", content/prices.ts).
     */
    heroNote?: string;
    /** Accessible name of the hero's jump links to the section items that have an `id` (long-form pages). */
    jumpLabel?: string;
    /** Long-form body (see `detail` above). */
    sections?: TreatmentSection[];
    /** Closing band of a long-form page (replaces "Klar til at booke?"); its CTA is also the mobile book bar's. */
    closing?: { title: string; paragraphs: string[]; cta: Link };
    /**
     * Breadcrumb parent: the treatment page this page belongs under (e.g. the rynkebehandling hub),
     * in place of its category's section on /behandlinger.
     */
    parentSlug?: string;
    /** Meta description when it should not be `lead`. */
    metaDescription?: string;
    about?: string[]; // paragraphs
    /**
     * More of "Om behandlingen" as titled blocks (an h3 and its paragraphs each), after `about`'s
     * paragraphs, e.g. lip filler's "Hvad er filler?", "Vi bruger Revanesse®", "Vi starter med at lytte".
     * One level only: the group block (h4s under an h3, the skinbooster page's "Vores skinboostere")
     * and the block arrow link went on 2026-12-02 with their last content.
     */
    aboutBlocks?: AboutBlock[];
    goodFor?: string[];
    /** Label of the `goodFor` list when it is not "Godt til", e.g. "Godt til dig, der ønsker". */
    goodForLabel?: string;
    practitionerSlug?: string; // team member featured on the page
    /** Practitioner section heading, e.g. "Annika, kosmetisk sygeplejerske". */
    practitionerHeading?: string;
    practitionerQuote?: string;
    practitionerText?: string;
    /** Results section heading + intro, e.g. "Resultater med lip filler". */
    resultsTitle?: string;
    resultsIntro?: string;
    results?: BeforeAfter[];
    /** Price section heading, e.g. "Betal pr. område". */
    pricesTitle?: string;
    prices?: PriceRow[];
    pricesIntro?: string;
    faq?: FaqItem[];
    /**
     * `faq` repeats another page's word for word (the men's pages since SEO fase 2): shown, but not
     * marked up as FAQPage, which would be the same on each of them.
     */
    faqShared?: true;
    /** "Fra bloggen" section heading + intro + "Alle artikler om …" link. */
    relatedPostsTitle?: string;
    relatedPostsIntro?: string;
    relatedPostsLink?: Link;
    relatedPostSlugs?: string[];
    /**
     * "Relaterede behandlinger": treatment slugs shown as /behandlinger cards after the prices
     * (SEO audit 2026-12-05: the treatment pages did not link to each other). The cards' names,
     * texts and prices are the treatments' own. check:market rule 26 checks the sets.
     */
    relatedTreatmentSlugs?: string[];
    /**
     * No booking yet: the page shows no "Book" anywhere (hero buttons, the practitioner's and the
     * price card's buttons, the closing band, the mobile book bar) and no Offer in its structured
     * data; `heroNote` says why. Laser hårfjerning and Laser for mænd since 2026-12-06 (Alberte:
     * "Fillox tilbyder endnu ikke laserhårfjerning … Fjern derfor opfordringer til at booke
     * laserbehandling, indtil registreringen er på plads"). The practitioners' offer cards follow it
     * (content/team.ts → `treatmentOffer`).
     */
    bookingClosed?: true;
    /** Text under "Klar til at booke?" in the closing booking band. */
    bookingText?: string;
    /** Mobile copy overrides (design `mb`). */
    mobile?: TreatmentDetailMobile;
  };
};

/** Home page "Vores bestsellers" row (design 6a / mf). */
export type Bestseller = {
  number: string; // "01"
  name: string;
  description: string;
  /** Shorter description on mobile (design mf). */
  mobileDescription?: string;
  priceFrom: number;
  href: string;
};

/* --------------------------------------------------------------------- Team */

/**
 * @deprecated Not rendered any more. Customer reviews are verified Trustpilot reviews in
 * content/reviews.ts (`CustomerReview`, sets per practitioner and treatment).
 */
export type Review = {
  quote: string;
  /** Shorter quote on mobile when the design differs. */
  quoteShort?: string;
  author: string; // "Camilla"
  source: string; // "Trustpilot"
  rating: number; // 1–5
};

/** One treatment a practitioner offers, shown as a card with price + booking. */
export type TeamOffer = {
  name: string;
  description: string;
  price: PriceValue;
  /** Linked treatment (omit for e.g. "Gratis konsultation"). */
  treatmentSlug?: string;
  /**
   * A page the card's title links to WITHOUT `treatmentSlug`'s second effect (making this
   * practitioner "Din behandler" on that treatment page, content/team.ts → "Offers"): Tom's chin
   * card → /behandlinger/hage, "Fillers i ansigtet" → /behandlinger/fillers (SEO audit 2026-12-05:
   * internal links from the profiles). Ignored when `treatmentSlug` is set.
   */
  href?: string;
  /** The treatment takes no bookings yet (`detail.bookingClosed`): the card has no "Book" button. */
  bookingClosed?: true;
};

/** Full practitioner profile for /behandlere/[slug] (design 6alb / ma). */
export type TeamProfile = {
  /** Hero intro paragraph (desktop). */
  intro: string;
  /** Shorter hero intro on mobile. */
  introShort?: string;
  /** Hero image crop (falls back to member.image). */
  heroImage?: ImageRef;
  primaryCta: Link; // "Book tid hos Alberte"
  secondaryCta?: Link; // "Se behandlinger" → "#behandlinger"
  /** Fact cards under the hero, e.g. Klinikker / Tilgang / Fokus (6alb: three cards). */
  facts: { label: string; value: string }[];
  approach?: {
    eyebrow: string; // "Sådan arbejder jeg"
    title: string;
    items: { title: string; text: string; textShort?: string }[];
  };
  offers?: {
    eyebrow: string; // "Behandlinger"
    title: string; // "Det tilbyder Alberte dig"
    /** Button label on each offer card (desktop), e.g. "Book hos Alberte". */
    ctaLabel: string;
    /** Button label on mobile, e.g. "Book". */
    ctaLabelShort?: string;
    /** In place of the button on a card whose treatment takes no bookings yet (`TeamOffer.bookingClosed`). */
    closedLabel?: string;
    items: TeamOffer[];
    /**
     * A line under the cards, at every width, about all their prices (Tom: the doctor's
     * specialist surcharge on top of the "fra" prices).
     */
    note?: string;
  };
  experience?: {
    title: string; // "Erfaring & uddannelse"
    items: { period: string; periodShort?: string; text: string; textShort?: string }[];
  };
  /**
   * @deprecated Ignored: the profile shows the verified reviews of set
   * `practitioners.<slug>` in content/reviews.ts (filled up with general reviews).
   */
  reviews?: Review[];
  /** Closing booking band. */
  booking?: { title: string; text: string; cta: Link };
};

/**
 * A practitioner with a profile page (/behandlere/<slug>): a portrait (`image`) and `profile`.
 *
 * Everything outside the team grids works with this type (content/team.ts → `team`,
 * getTeamMember): the profile pages and their "other practitioners" row, the sitemap, "Din
 * behandler" on treatment pages, the men's page, blog authors and avatars, structured data. So
 * none of them can be handed a member without a photo or link to a page that does not exist.
 * Someone who is only a card in the team grids is a `TeamCardOnlyMember`.
 */
export type TeamMember = {
  slug: string; // route: /behandlere/[slug]
  name: string; // "Tom"
  role: string; // short role on the home cards, e.g. "Kosmetisk sygeplejerske"
  /** Portrait used on cards (home, mobile Om os, avatars). */
  image: ImageRef;
  /** Full name when it differs, e.g. "Tom Haugland" (Om os, profile). */
  fullName?: string;
  /** Longer title on Om os / profile, e.g. "Ansvarlig læge · Grundlægger & daglig leder". */
  title?: string;
  /**
   * A responsibility in Fillox, e.g. "Klinikansvarlig": the part of `title` after the role
   * (content/team.ts → nurseWith), shown as a second line under `role` on the home cards.
   */
  responsibility?: string;
  /** Title on mobile when the design differs (mo, mb), e.g. "Sygeplejerske · Fillers & botox". */
  titleShort?: string;
  /** Bio paragraph on Om os (desktop). */
  bio?: string;
  /** Shorter bio on Om os (mobile). */
  bioShort?: string;
  /**
   * Personal quote on the Om os card (6om spec note: "et personligt citat"). Not in the
   * mockups and no copy yet; rendered only when set. Include the market's quotation marks.
   */
  quote?: string;
  /** One-liner in the blog article author box, e.g. "Kosmetisk sygeplejerske, uddannet i Fillox af Tom." */
  authorBio?: string;
  /** Shown first / wide on Om os (fagligt ansvarlig). */
  featured?: boolean;
  /** Link on the Om os card, e.g. { label: "Se hvad Alberte tilbyder", href: "/behandlere/alberte" }. */
  link?: Link;
  /** Booking link that preselects this practitioner. */
  bookingHref?: string;
  /**
   * Clinics the practitioner works in (content/clinics.ts slugs, in the owner's order). The ONLY
   * source of where someone works: every text that names a practitioner's clinic is built from it
   * (content/team.ts → clinicNames, clinicShortList …), never written by hand. `npm run check:market`
   * checks the slugs (open clinics) and that everyone has at least one, except the members listed
   * in content/team.ts → clinicsUnknown.
   */
  clinicSlugs?: string[];
  /**
   * Work e-mail, lower case, e.g. "alberte@fillox.dk": a mailto: link in the profile hero, and on
   * the card of a member without a profile page (content/team.ts → contactLinks).
   */
  email?: string;
  /**
   * Work Instagram profile URL, e.g. "https://www.instagram.com/fillox.alberte/"; shown as its
   * handle ("@fillox.alberte") next to `email`. Leave it out until the account is live.
   */
  instagram?: string;
  /** Page-specific crops from the design (fall back to `image`). */
  crops?: {
    /** Om os card (6om). Tom uses the wide photo here. */
    about?: ImageRef;
    /** Practitioner block on a treatment page (6c / 6bx). */
    practitioner?: ImageRef;
  };
  /**
   * The profile page's content (/behandlere/[slug]; only Alberte has a full design). Having a
   * `profile` IS having a profile page: generateStaticParams, the sitemap and every link to a
   * profile are built from the members that have one.
   */
  profile: TeamProfile;
};

/**
 * A team member who is, for now, only a card in the team grids (home, /om-os, /behandlere): a new
 * practitioner whose photo and profile texts have not arrived. No `profile` = NO profile page (the
 * URL is a 404 and nothing links to it), so the card is not a link, and the member is never a blog
 * author, a "Din behandler" or a card on the men's page.
 *
 * `image` may be missing too: the grids then draw the placeholder in the photo's slot
 * (components/practitioner/PortraitPlaceholder), chosen by this field, never by slug. With an
 * `image` (the photo arrived before the texts) the card shows the photo and still links nowhere.
 * `npm run check:market` (rule 16) checks both states. A text that arrives first goes on the
 * cards as `bio` / `bioShort` / `quote`, and whole in `profileText`.
 */
export type TeamCardOnlyMember = Pick<
  TeamMember,
  | "slug"
  | "name"
  | "role"
  | "fullName"
  | "title"
  | "responsibility"
  | "titleShort"
  | "bio"
  | "bioShort"
  | "quote"
  | "clinicSlugs"
  | "email"
  | "instagram"
> & {
  /** Portrait; omitted until the photo arrives (the grids draw the placeholder). */
  image?: ImageRef;
  crops?: Pick<NonNullable<TeamMember["crops"]>, "about">;
  profile?: undefined;
  link?: undefined;
  bookingHref?: undefined;
  authorBio?: undefined;
  /**
   * The member's own text as the owner sent it, word for word, kept for the profile page they do
   * not have yet: `bio` (third person) and `quote` (first person, without quotation marks).
   * Rendered nowhere: the cards show `bio` / `bioShort` / `quote`, taken from it. When the profile
   * is added (content/team.ts → "A new member", step 3), write its texts from this and drop it.
   */
  profileText?: { bio: string; quote: string };
};

/** Anyone on the team: what the team grids take (content/team.ts → `teamRoster`). */
export type TeamRosterMember = TeamMember | TeamCardOnlyMember;

/* ------------------------------------------------------------------ Reviews */

/**
 * A verified customer review (content/reviews.ts), quoted VERBATIM from its source page.
 * Never edit `text`, `author`, `date` or `rating`; shorten only through `short`.
 */
export type CustomerReview = {
  /** Stable id: source prefix + the source's review id, e.g. "tp-6ab3d188b09e9f629f95ce8a". */
  id: string;
  /** The review text exactly as published (line breaks and emoji included). */
  text: string;
  /**
   * Excerpt for the rotators: whole sentences of `text`, word for word and in order, with
   * "…" wherever text is left out (start, middle or end). Omit when `text` is short enough.
   * `npm run check:market` verifies it against `text`.
   */
  short?: string;
  /** The reviewer's name exactly as the source displays it. */
  author: string;
  /** Publication date the source shows, ISO "2026-09-23" (local date of the market). */
  date: string;
  /** Star rating 1–5. */
  rating: number;
  /** Where it was published, e.g. "Trustpilot". */
  source: string;
  /** The review's own page (linked from the quote). */
  url: string;
  /** Team members the review names (content/team.ts slugs). */
  practitioners?: string[];
  /** Treatments the review is about (content/treatments.ts slugs). */
  treatments?: string[];
};

/** Which reviews are shown where: lists of CustomerReview ids, in display order. */
export type ReviewSets = {
  /** Home page testimonial. */
  home: string[];
  /** Reviews that name no practitioner or treatment: the fallback that fills up short sets. */
  general: string[];
  /** Per team member slug: only reviews that name that person. */
  practitioners: Record<string, string[]>;
  /** Per treatment slug: only reviews about that treatment. */
  treatments: Record<string, string[]>;
};

/* --------------------------------------------------------------------- Blog */

/** Filter chip on /blog. `slug` "alle" shows every post. */
export type BlogFilter = {
  slug: string;
  label: string;
  /** Hidden on mobile (the mobile design shows fewer chips). */
  desktopOnly?: boolean;
};

/** Structured article body. Headings carry an `id` so a table of contents can be derived. */
export type BlogBlock =
  /** Intro paragraph set larger (19px) under the hero image. */
  | { type: "lead"; text: string }
  | {
      type: "paragraph";
      text: string;
      /** Shorter text on mobile (design `mar`). */
      mobileText?: string;
      hideOnMobile?: boolean;
    }
  | { type: "h2"; id: string; text: string }
  | { type: "h3"; id: string; text: string }
  | { type: "list"; style: "bullet" | "number"; items: string[] }
  | { type: "quote"; text: string; cite?: string }
  | { type: "tip"; title?: string; text: string }
  | { type: "image"; image: ImageRef; caption?: string }
  /** Inline booking card for the treatment the article is about. */
  | {
      type: "booking";
      treatmentSlug: string;
      eyebrow: string; // "Behandlingen i artiklen"
      note?: string; // "Konsultation og kontrol er altid gratis"
      hideNoteOnMobile?: boolean;
    }
  /**
   * Arrow links under the closing paragraph ("Læs om lip filler →", "Book en gratis
   * konsultation →"). Site paths only; check:market verifies every href lands on a page.
   */
  | { type: "links"; items: Link[] };

export type BlogPost = {
  slug: string; // route: /blog/[slug]
  title: string;
  /** Primary category label shown on cards and in the breadcrumb, e.g. "Filler". */
  category: string;
  readingTime: string; // "4 min læsning"
  date: string; // ISO date
  excerpt: string;
  image: ImageRef;
  /**
   * A practitioner (content/team.ts) as the named author. Without it the post is signed by the
   * team, "Fillox-holdet" (content/pages/blog.ts → blogArticle.teamAuthor), shown by name only (no
   * portrait, no avatar). A published post never names a practitioner (check:market).
   */
  authorSlug?: string;
  /**
   * `false` puts the post on hold: no page (404), and it is left out of /blog (list, featured
   * card, filter chips), "Læs også", the treatment pages, the sitemap and the structured data.
   * Its data stays, so removing the flag re-enables it; say why in a comment next to the flag.
   * Default (undefined / true): published.
   */
  published?: boolean;
  /** Article body as structured blocks (rendered by the blog article page). */
  body?: BlogBlock[];
  /** Filter slug of `category` (see blogFilters), e.g. "filler". */
  categorySlug?: string;
  /** Article type shown on treatment-page cards and the article eyebrow, e.g. "Guide", "Efterpleje". */
  kind?: string;
  /** Every filter the post matches (besides "alle"), e.g. ["filler", "guides"]. */
  tags?: string[];
  /** Reading time in minutes (mobile shows "4 min"). */
  readingMinutes?: number;
  /** Shorter excerpt on mobile. */
  excerptShort?: string;
  /** Shown as the featured article on /blog. */
  featured?: boolean;
  /** Left out of the mobile /blog list (design mbl shows 5 posts; 6blog shows all). */
  hideInMobileList?: boolean;
  /** Treatments the article is about (content/treatments.ts slugs). */
  treatmentSlugs?: string[];
  /** "Læs også" (desktop shows 3). */
  relatedPostSlugs?: string[];
  /** "Læs også" on mobile when the design differs (shows 2). */
  relatedPostSlugsMobile?: string[];
};

/* --------------------------------------------------------------- Navigation */

export type NavItem =
  | { kind: "link"; label: string; href: string }
  | { kind: "treatments"; label: string; href: string }
  | { kind: "clinics"; label: string; href: string }
  /** Desktop: dropdown with the price categories (content/prices.ts). Mobile menu: a plain link. */
  | { kind: "prices"; label: string; href: string }
  | { kind: "menu"; label: string; href: string; items: Link[] };

/** Desktop "Behandlinger" mega menu (content/navigation.ts → megaMenu; design-reference/mega-menu-v2.webp). */
export type MegaMenuContent = {
  /** Treatment columns, left to right. */
  columns: {
    /** Column title, shown as an uppercase eyebrow (write it in normal case: screen readers read the text). */
    eyebrow: string;
    /** Treatments in menu order; names and links come from content/treatments.ts. */
    treatmentSlugs: string[];
    /** "Alle fillers →" under the list, e.g. to the category on /behandlinger. */
    allLink?: Link;
  }[];
  /** Outline pill under the columns (a category that doesn't get its own column), with a note beside it. */
  tag: Link & { text: string };
  /** Plum side panel: eyebrow, heading, text and a button pinned to the bottom. */
  promo: { eyebrow: string; title: string; text: string; cta: Link };
};

/* --------------------------------------------------------------- Text pages */

/**
 * Inline rich text: a plain string, or a list of runs. A run is a string, or a
 * `{ text, href?, strong? }` object for a link and/or bold text.
 */
export type RichSpan = string | { text: string; href?: string; strong?: boolean };
export type RichText = string | RichSpan[];

/**
 * Body block of a simple text page (/handelsbetingelser, /privatlivspolitik,
 * /ledige-stillinger, /content-creator), rendered by components/text-page.
 */
export type TextBlock =
  | { type: "h2"; text: string; id?: string }
  | { type: "h3"; text: string }
  | { type: "paragraph"; text: RichText }
  | { type: "list"; style?: "bullet" | "number"; items: RichText[] }
  /** Short lines kept on separate rows (addresses, contact details). `card` sets them on a white card. */
  | { type: "lines"; lines: RichText[]; card?: boolean };

/** Copy for a text page: hero, body blocks and an optional CTA card beside the text. */
export type TextPageContent = {
  meta: { title: string; description: string };
  hero: {
    eyebrow?: string;
    title: string;
    intro?: string;
    /** A line set apart under the intro (semibold, heading colour): the credit warning on /finansiering. */
    note?: string;
    image?: ImageRef;
  };
  body: TextBlock[];
  /** CTA card (desktop: sticky beside the text; mobile: after it). The first action is the primary button. */
  aside?: {
    eyebrow?: string;
    title: string;
    text?: string;
    /** A semibold line under the text (the credit warning next to /finansiering's application button). */
    note?: string;
    actions: Link[];
  };
};

/**
 * One line of the footer's registration / membership row (content/layout.ts → footer.credentials):
 * an icon drawn by components/layout/FooterCredentials, the text, and an optional external link.
 */
export type FooterCredential = {
  icon: "shield" | "seal";
  label: string;
  /** External page (opens in a new tab). Without it the line is plain text. */
  href?: string;
};
