import type { ImageRef, Link, RichText } from "../types";
import { site } from "@/config/site";
import { aboutTeamAnchor, routes } from "../routes";
import { getTeamMember, teamMemberHref } from "../team";
import { photos } from "../photos";

/**
 * Anchor id of the team section on /om-os (content/routes.ts): the hero's "Mød vores team" link
 * is derived from it; other pages link to `routes.aboutTeam`.
 */
export { aboutTeamAnchor };

/** Slug of the medically responsible doctor (content/team.ts): his portrait and profile link. */
const doctorSlug = "tom";

const doctorPhoto = getTeamMember(doctorSlug)?.image;
if (!doctorPhoto) throw new Error(`about: no team member "${doctorSlug}"`);

/**
 * Copy for /om-os.
 *
 * Source (October 2026): the owner's new "Om Fillox" text from their content agency (Google Drive
 * › Fillox › Fillox.dk › "Om Fillox og klinikker", tab "Om Fillox"). Every visible text below is
 * that text, in its order, split into the page's fields. It was VERBATIM until 2026-11-28, when
 * the running text of every section was shortened by 13–16% (the owner: "føler tekst på om os er
 * for langt. i alle sektioner.. måske kan vi minimere det med 10-20%?"): repetition, filler and
 * sentences that restate the heading went, short paragraphs were joined; every fact, promise and
 * the order of the argument stayed. Running text in characters, source → now: hero 539 → 467,
 * academy 929 → 790, doctor 615 → 526, consistency 578 → 496, methods 669 → 571, value 634 → 548,
 * team intro 186 → 157, welcome 106 → 92. Headings, eyebrows and buttons are still the source's
 * words. The team CARDS under the intro are not part of this: they come from content/team.ts
 * (only Tom's long bio was shortened; the others are 115–154 characters of facts), so the
 * team section as a whole is about 3% shorter. The previous wording (the source verbatim) is in
 * git at b29c5df.
 * On 2026-12-01 the page was cut again, by about 40% (the owner: "Om os side har ALT for meget
 * tekst. Kan vi fjerne noget af det?"): 840 → 517 words as rendered at 1440px (799 → 476 on a
 * phone), 638 → 315 without the team cards, which are untouched (the same cards as on / and
 * /behandlere). The section "Høj kvalitet behøver ikke komme med en høj pris" (`value`) is gone:
 * it restated the hero; its one new point (where the money goes) moved into the hero's
 * paragraph, its welcome ("uanset hvem du er") into `welcome.text`. In the other sections the
 * repetition went (choosing the right treatment was said six times, the same standard in every
 * clinic three times) and so did the skin-quality example (/ny-hos-fillox walks through it).
 * Every fact said only here stayed: Tom as founder and medically responsible doctor who works
 * with the practitioners day to day, Fillox Academy and what it covers, the chain in Norway and
 * Denmark with shared standards, affordable prices, the whole team. Headings, eyebrows, buttons
 * and meta are unchanged, and so are two of the three bold statements (the Academy one is now one
 * sentence). Each text shortened then is marked "TODO: copy review (2026-12-01, shortened)"; the
 * previous wording is in git at 4414923. The fields:
 * - `title` = the source's headings; `statement` = the sentences the source sets in bold (shown as
 *   pull statements); `lead` = the hero's opening paragraph and the doctor section's opening
 *   sentence (each the first paragraph of its text, the same size and colour as the rest since
 *   2026-12-01);
 * - inline bold in a paragraph is a `{ strong: true }` run ("Fillox Academy", "Tom Haugland",
 *   the latter also linked to his profile);
 * - the author's button placeholders ("[Mød vores team]", "[Find din klinik]",
 *   "[Book en konsultation]") are the links and buttons.
 * - typography only: "\u00A0– " is the source's " – " with a no-break space before the dash, so
 *   a line never starts with a dash.
 * Copy that is not in the source is marked "TODO: copy review".
 *
 * The practitioners themselves (names, titles, bios, portraits, links) come from content/team.ts.
 * Link labels are stored without arrows; components add the glyph.
 */
export const aboutPage = {
  meta: {
    title: "Om os",
    // TODO: copy review (not in the source as one sentence): the hero's H1 and first paragraph,
    // joined. Keep it at 155 characters or fewer so search results don't truncate it.
    description:
      "Ekspertbehandling skal være for alle: avancerede æstetiske behandlinger med høj medicinsk kvalitet, kompetente behandlere og priser, der er til at betale.",
  },

  hero: {
    /** The source's page title ("# Om Fillox"). */
    eyebrow: "Om Fillox",
    /**
     * The source's bold opening line. "­" is an invisible soft hyphen: the visible text is
     * unchanged, but if "Ekspertbehandling" ever outgrows the hero column (fallback font before
     * Poppins loads, a narrower layout, a copy change) it breaks as "Ekspert-" / "behandling"
     * instead of overflowing into the photo.
     */
    title: "Ekspert­behandling skal være for alle.",
    /**
     * First paragraph of the hero's intro. Without "Det var en af tankerne bag Fillox" and "til
     * flere" (2026-12-01): the H1 says it, and "Derfor" ties the lead to the H1. Every fact stays;
     * `meta.description` still matches it.
     */
    // TODO: copy review (2026-12-01, shortened)
    lead: "Derfor tilbyder vi avancerede æstetiske behandlinger med høj medicinsk kvalitet, kompetente behandlere og priser, der er til at betale.",
    paragraphs: [
      // The first sentence tightened, and "Til gengæld skal du kunne stille høje krav til
      // fagligheden" gone (the Academy, doctor and "Samme kompetence" sections say it). The second
      // sentence is the one point of the dropped quality-and-price section said nowhere else, in
      // new words (the source: "Vi bruger vores ressourcer på … uddannelse, medicinsk udstyr og gode
      // produkter"). The source's second paragraph ("Hos Fillox skal du møde dygtige mennesker …")
      // went too: its "Uanset hvem du er" is in `welcome.text`.
      // TODO: copy review (2026-12-01, shortened)
      "En klinik behøver ikke være eksklusiv eller dyr for at være blandt de bedste. Vi bruger pengene på uddannelse, medicinsk udstyr og gode produkter.",
    ],
    /**
     * The clinic's group photo (content/photos.ts, 1206 × 1468): four practitioners in Fillox
     * uniforms, unnamed (the alt text names no one). It suits the hero's "Mød vores team" link.
     * Phones and tablets: a landscape crop of the portrait photo (366 × 280 at 390, 720 × 440 at
     * 768); the photo's default 15% keeps the two standing faces clear of the top edge and the two
     * seated ones in the frame.
     */
    // TODO: copy review (image choice + alt text)
    image: photos.team satisfies ImageRef,
    /**
     * Crop from 1024px (`lg`), where the photo is a portrait cell next to the text (≈ 435–715px
     * wide, 760–850px tall): the photo's full width fits, so only the vertical position counts.
     */
    imagePositionDesktop: "50% 30%",
    /** The source's closing "[Book en konsultation]". */
    primaryCta: { label: "Book en konsultation", href: site.booking.href } satisfies Link,
    /**
     * The source's "[Mød vores team]" (after the team intro there): an in-page link to the team
     * section, in the hero next to the button (under it on phones), where it saves the scroll.
     */
    teamLink: { label: "Mød vores team", href: `#${aboutTeamAnchor}` } satisfies Link,
  },

  /** "Vi uddanner vores egne specialister" (Fillox Academy). */
  academy: {
    id: "fillox-academy",
    title: "Vi uddanner vores egne specialister",
    // Updated in the agency's Drive doc on 2026-10-15; shortened 2026-11-28 and 2026-12-01. The
    // source's two sentences in one: it now also says what the dropped paragraph "lærer … at
    // vurdere, sammenligne og vælge" said.
    // TODO: copy review (2026-12-01, shortened)
    statement: "Et godt resultat kræver en behandler, der kan vælge den rette behandling\u00A0– og udføre den korrekt.",
    paragraphs: [
      // Two of the source's paragraphs in one ("Derfor investerer vi målrettet i vores behandleres
      // kompetencer." + "Gennem vores eget uddannelsesprogram, Fillox Academy, arbejder vi …"): the
      // programme is the investment, and the heading says the rest. The list of subjects is the
      // source's, without the umbrella "faglig udvikling" (2026-12-01). The paragraph before it
      // ("Det er let at finde en klinik, der tilbyder rynkebehandling, filler, laser …") went on
      // 2026-12-01: the statement above and the "mere end ét værktøj" band say it.
      // TODO: copy review (2026-12-01, shortened)
      [
        "I vores eget uddannelsesprogram, ",
        { text: "Fillox Academy", strong: true },
        ", arbejder vi systematisk med anatomi, behandlingsmetoder, produktforståelse, risikovurdering og praktiske færdigheder.",
      ],
      // Two of the source's paragraphs in one: the customer promise, as the payoff of the training.
      // TODO: copy review (2026-12-01, shortened)
      "Du behøver derfor ikke selv vide, hvilken behandling du har brug for. Det hjælper vi dig med.",
    ] satisfies RichText[],
  },

  /**
   * "En læge, der er en del af hverdagen": the medically responsible doctor. On /om-os this takes
   * the place of the old "Fagligt ansvarlig" band (`responsible` below stays for /behandlere).
   * Portrait and profile link come from content/team.ts (`slug`).
   */
  doctor: {
    id: "laegen",
    slug: doctorSlug,
    /**
     * His portrait (content/team.ts, 1024 × 1128, Alberte's new photo of 2026-12-02), which is
     * also his team-card portrait further down the page (the owner's choice of 2026-11-25: one
     * photo of him). Until 2026-12-02 it was a photo of him in the clinic, shown here at full
     * height (plant, panelled wall) and so clearly different from the card's close-up; the new
     * one is a half-length portrait on a plain backdrop, shown unzoomed (measured 2026-12-02: its
     * whole height at 768–1279px, 91–94% of it at 390px and from 1280px, and about two thirds,
     * head to chest, in the 480px-high cell at 560–767px), which is close to the team card's crop.
     * Another cut of the same photo would not tell them apart: from 1280px the cell is about
     * square, where the 2:3 original shows the same top part; a tighter crop would be drawn 1.5–2×
     * larger than the 1024px-wide file on a retina screen; and his arms reach the photo's sides,
     * so the backdrop cannot be widened. A second photo of him (in the
     * clinic, or from the professional photos in January) would make the two differ again (README).
     * "50% 0%": his face is in the middle of the photo, and the top of the photo stays at the top,
     * so his head is never cut. The alt text may name him. Optional: without the key,
     * DoctorSection shows his team-card crop.
     */
    // TODO: copy review (alt text)
    image: {
      ...doctorPhoto,
      alt: "Tom Haugland i beige uniform",
      position: "50% 0%",
      zoom: undefined,
    } satisfies ImageRef,
    title: "En læge, der er en del af hverdagen",
    /** The source's words (unchanged, 77 characters); a no-break space keeps "på hjemmesiden." together at 320px. */
    lead: "Hos Fillox er den medicinsk ansvarlige læge ikke blot et navn på\u00a0hjemmesiden.",
    // Shortened 2026-11-28 and 2026-12-01 (three paragraphs in two). His roles and what he does are
    // all still there: founder, practitioner and international teacher, day to day with the team.
    paragraphs: [
      // "har en central rolle i den faglige udvikling" (generic) gave way to his experience, from
      // the dropped third paragraph.
      // TODO: copy review (2026-12-01, shortened)
      [
        { text: "Tom Haugland", strong: true, href: teamMemberHref(doctorSlug) },
        " er grundlægger af Fillox og har stor erfaring som behandler og international underviser.",
      ],
      // "tæt med" and "underviser internt" (the source: "tæt sammen med vores behandlere, står for
      // intern undervisning"): the same things he does, in fewer words. The list is the source's
      // with "udvikling af behandlingsmetoder" first: as the last item it left the long word
      // "behandlingsmetoder." alone on the last line at 768 and 1024px. "i det daglige" (2026-12-01)
      // comes from the dropped third paragraph ("Tom har stor erfaring … ikke kun på eksterne
      // kurser") and supports the heading.
      // TODO: copy review (2026-12-01, shortened)
      "Han arbejder tæt med behandlerne i det daglige, underviser internt og bidrager med udvikling af behandlingsmetoder, medicinsk sparring og vurderinger.",
    ] satisfies RichText[],
  },

  /** "Samme kompetence. Uanset hvilken Fillox du besøger." */
  consistency: {
    id: "samme-kompetence",
    title: "Samme kompetence. Uanset hvilken Fillox du besøger.",
    // Shortened 2026-11-28 and 2026-12-01: "Kvaliteten må ikke afhænge af, hvilken klinik du
    // vælger" went (the heading and the statement say it), and so did "Vores behandlere lærer af
    // hinanden … i et større fællesskab" (generic). The chain, the shared standards, the training
    // and the continuous development are all still here.
    paragraphs: [
      // TODO: copy review (2026-12-01, shortened)
      "Fillox er en kæde med klinikker i Norge og Danmark. Derfor har vi fælles faglige standarder, struktureret oplæring og løbende kompetenceudvikling på tværs af klinikkerne.",
    ],
    /** The clinic's promise, in the source's words (unchanged). */
    statement:
      "Du skal kunne forvente den samme høje faglige standard, uanset hvilken Fillox-klinik du besøger.",
    /**
     * The paragraph after the bold sentence (CenteredSection always renders it), without "og
     * måden, vi bygger klinikker på" since 2026-12-01.
     */
    // TODO: copy review (2026-12-01, shortened)
    closing: "Det er ambitionen bag Fillox Academy.",
  },

  /** "Den rigtige behandling kræver mere end ét værktøj" (a rose band). */
  methods: {
    id: "mere-end-et-vaerktoej",
    title: "Den rigtige behandling kræver mere end ét værktøj",
    // Shortened 2026-11-28 and 2026-12-01: the skin-quality example ("Forestil dig, at du vil
    // forbedre din hudkvalitet. Måske er en professionel peeling …") went (/ny-hos-fillox walks
    // through needs and treatments), and so did "Ikke fordi alle skal tilbydes det hele, men fordi
    // vores behandlere skal kunne vælge" (the statement says it).
    paragraphs: [
      // The source's "Det afhænger af din hud, dine ønsker og en faglig vurdering." with its
      // subject, joined with the source's next sentence.
      // TODO: copy review (2026-12-01, shortened)
      "Hvad der virker bedst, afhænger af din hud, dine ønsker og en faglig vurdering. Derfor arbejder vi med et bredt udvalg af dokumenterede behandlingsmetoder og moderne teknologi.",
    ],
    // TODO: copy review (2026-11-28, shortened)
    statement: "Vi vil hellere være eksperter i at vælge den rigtige behandling end i at sælge én bestemt.",
  },

  /** "Mød menneskene bag Fillox": the team section's heading and intro, above the grid. */
  team: {
    /** Anchor id of the team section (nav "Vores behandlere" → /om-os#behandlere). */
    id: aboutTeamAnchor,
    title: "Mød menneskene bag Fillox",
    paragraphs: [
      // One sentence since 2026-12-01: "Bag hver behandling står et menneske med sin egen
      // erfaring, faglige interesse og personlighed." and "Mød vores behandlere" restated the
      // heading, and the cards under it show each person (the source's "lær dem lidt bedre at
      // kende" went on 2026-11-28).
      // TODO: copy review (2026-12-01, shortened)
      "Find den behandler, du gerne vil booke tid hos.",
    ],
  },

  /** Closing band "Velkommen til Fillox" with the source's two buttons. */
  welcome: {
    id: "velkommen",
    title: "Velkommen til Fillox",
    // "den rette behandling" for the source's "den behandling, der passer til dig". Since
    // 2026-12-01 without "at vise dig, hvad vi kan" and with the source's "Uanset hvem du er" (from
    // the hero paragraph that went), the welcome the dropped quality-and-price section ended on.
    // TODO: copy review (2026-12-01, shortened)
    text: "Uanset hvem du er, glæder vi os til at hjælpe dig med at finde den rette behandling.",
    clinicsCta: { label: "Find din klinik", href: routes.clinics } satisfies Link,
    bookingCta: { label: "Book en konsultation", href: site.booking.href } satisfies Link,
  },

  /**
   * The "Ansvarlig læge" band under the grid on /behandlere (app/behandlere/page.tsx renders
   * components/about/ResponsibleBand with it). Not on /om-os any more: the `doctor` section
   * introduces Tom there. The owner, 2026-11-30: "drop dr. tom. Tom så tittlen som ansvarlig
   * læge" (was "Fagligt ansvarlig" · "Æstetisk læge Tom Haugland").
   */
  responsible: {
    eyebrow: "Ansvarlig læge",
    name: "Tom Haugland",
    cta: { label: "Book en konsultation", href: site.booking.href } satisfies Link,
  },
};

export type AboutPageCopy = typeof aboutPage;
