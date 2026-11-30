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
 * team section as a whole is about 3% shorter. Each shortened text is marked
 * "TODO: copy review (2026-11-28, shortened)"; the previous wording (the source verbatim) is in
 * git at b29c5df. The fields:
 * - `title` = the source's headings; `statement` = the sentences the source sets in bold (shown as
 *   pull statements); `lead` = a section's opening paragraph where the page sets it larger;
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
     * First paragraph, set as the hero's lead. Without the source's "fra begyndelsen" ("… tankerne
     * bag Fillox fra begyndelsen"): with it the lead stayed four lines from 768px, with only "til
     * at betale." on the fourth, so the shortening did not show in the hero.
     */
    // TODO: copy review (2026-11-28, shortened)
    lead: "Det var en af tankerne bag Fillox: avancerede æstetiske behandlinger til flere\u00A0– med høj medicinsk kvalitet, kompetente behandlere og priser, der er til at betale.",
    paragraphs: [
      // TODO: copy review (2026-11-28, shortened)
      "Vi mener ikke, at en æstetisk klinik behøver at være eksklusiv eller dyr for at være blandt de bedste. Til gengæld skal du kunne stille høje krav til fagligheden.",
      // The source's words (unchanged).
      "Hos Fillox skal du møde dygtige mennesker, få ærlig rådgivning og føle dig velkommen. Uanset hvem du er, og hvilken behandling du overvejer.",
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
    // Updated in the agency's Drive doc on 2026-10-15. Shortened 2026-11-28 (owner: "føler tekst
    // på om os er for langt … minimere det med 10-20%"); previous wording in git at b29c5df.
    // TODO: copy review (2026-11-28, shortened)
    statement:
      "Et godt resultat kræver den rette behandling. Endnu vigtigere er en behandler, der kan vælge og udføre den korrekt.",
    paragraphs: [
      // The source's sentence with "rynkebehandling" in place of "botox": the owner's Botox rule
      // (2026-11-25: no prescription-medicine name in visible copy, also on the clinic's own
      // site) and their answer of 2026-11-26 ("ret det hele som du har skrevet til mig. alt fra
      // punkt 1-9"); lægemiddelloven § 66, https://www.retsinformation.dk/eli/lta/2023/339.
      // Shortened 2026-11-28 (owner: "føler tekst på om os er for langt … minimere det med
      // 10-20%"), the list of treatments untouched; previous wording in git at b29c5df.
      // TODO: copy review (2026-11-28, shortened)
      "Det er let at finde en klinik, der tilbyder rynkebehandling, filler, laser eller hudforbedrende behandlinger. Men det kræver erfaring og faglig forståelse at vide, hvilken der er den rigtige\u00A0– og hvornår en anden løsning giver et bedre resultat.",
      // Two of the source's paragraphs in one ("Derfor investerer vi målrettet i vores behandleres
      // kompetencer." + "Gennem vores eget uddannelsesprogram, Fillox Academy, arbejder vi …"): the
      // programme is the investment, and the heading says the rest. The list of subjects is the
      // source's.
      // TODO: copy review (2026-11-28, shortened)
      [
        "Derfor har vi vores eget uddannelsesprogram, ",
        { text: "Fillox Academy", strong: true },
        ", hvor vi arbejder systematisk med faglig udvikling, anatomi, behandlingsmetoder, produktforståelse, risikovurdering og praktiske færdigheder.",
      ],
      // TODO: copy review (2026-11-28, shortened)
      "Vores behandlere lærer ikke kun at udføre behandlinger, men også at vurdere, sammenligne og vælge mellem dem.",
      // Two of the source's paragraphs in one.
      // TODO: copy review (2026-11-28, shortened)
      "For når du kommer til Fillox, behøver du ikke selv vide, hvilken behandling du har brug for. Det hjælper vi dig med.",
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
     * His photo in the clinic (content/team.ts, 1223 × 1286), which is also his team-card portrait
     * further down the page (the owner's choice of 2026-11-25; there is no second photo of him in
     * the clinic's photos, and the old portrait is gone). So it is shown in a clearly
     * different crop here: unzoomed, the whole photo's height (him from head to hands, the plant
     * and the panelled wall), where the team card is a head-and-shoulders close-up. 60%: his face
     * sits at 58% of the width, so the narrow column at 768px keeps it in the middle. The alt
     * text may name him. Optional: without the key, DoctorSection shows his team-card crop, which
     * would then be on the page twice.
     */
    // TODO: copy review (alt text)
    image: {
      ...doctorPhoto,
      alt: "Tom Haugland i beige uniform i klinikken",
      position: "60% 25%",
      zoom: undefined,
    } satisfies ImageRef,
    title: "En læge, der er en del af hverdagen",
    /** The source's words (unchanged, 77 characters). */
    lead: "Hos Fillox er den medicinsk ansvarlige læge ikke blot et navn på hjemmesiden.",
    // Shortened 2026-11-28 (owner: "føler tekst på om os er for langt … minimere det med 10-20%");
    // previous wording in git at b29c5df. His roles and what he does are all still there.
    paragraphs: [
      // TODO: copy review (2026-11-28, shortened)
      [
        { text: "Tom Haugland", strong: true, href: teamMemberHref(doctorSlug) },
        " er grundlægger af Fillox og har en central rolle i den faglige udvikling af behandlere og klinikker.",
      ],
      // "tæt med" and "underviser internt" (the source: "tæt sammen med vores behandlere, står for
      // intern undervisning"): the same things he does, in fewer words. The list is the source's
      // with "udvikling af behandlingsmetoder" first: as the last item it left the long word
      // "behandlingsmetoder." alone on the last line at 768 and 1024px.
      // TODO: copy review (2026-11-28, shortened)
      "Han arbejder tæt med behandlerne, underviser internt og bidrager med udvikling af behandlingsmetoder, medicinsk sparring og vurderinger.",
      // Two of the source's paragraphs in one.
      // TODO: copy review (2026-11-28, shortened)
      "Tom har stor erfaring med medicinsk æstetik, både som behandler og international underviser. Det giver medarbejderne adgang til medicinsk ekspertise i det daglige\u00A0– ikke kun på eksterne kurser.",
    ] satisfies RichText[],
  },

  /** "Samme kompetence. Uanset hvilken Fillox du besøger." */
  consistency: {
    id: "samme-kompetence",
    title: "Samme kompetence. Uanset hvilken Fillox du besøger.",
    // Shortened 2026-11-28 (owner: "føler tekst på om os er for langt … minimere det med 10-20%");
    // previous wording in git at b29c5df.
    paragraphs: [
      // Two of the source's paragraphs in one.
      // TODO: copy review (2026-11-28, shortened)
      "Fillox er en kæde med klinikker i Norge og Danmark. Kvaliteten må ikke afhænge af, hvilken klinik du vælger.",
      // TODO: copy review (2026-11-28, shortened)
      "Derfor har vi fælles faglige standarder, struktureret oplæring og løbende kompetenceudvikling på tværs af klinikkerne.",
      // TODO: copy review (2026-11-28, shortened)
      "Vores behandlere lærer af hinanden, deler erfaringer og udvikler sig fagligt i et større fællesskab.",
    ],
    /** The clinic's promise, in the source's words (unchanged). */
    statement:
      "Du skal kunne forvente den samme høje faglige standard, uanset hvilken Fillox-klinik du besøger.",
    /**
     * The paragraph after the bold sentence. Without the source's "vores" ("… vi bygger vores
     * klinikker på") it is one line from 768px; with it, "klinikker på." sat alone on a second.
     */
    // TODO: copy review (2026-11-28, shortened)
    closing: "Det er ambitionen bag Fillox Academy og måden, vi bygger klinikker på.",
  },

  /** "Den rigtige behandling kræver mere end ét værktøj" (a rose band). */
  methods: {
    id: "mere-end-et-vaerktoej",
    title: "Den rigtige behandling kræver mere end ét værktøj",
    // Shortened 2026-11-28 (owner: "føler tekst på om os er for langt … minimere det med 10-20%");
    // previous wording in git at b29c5df. The "måske" keeps every example a possibility.
    paragraphs: [
      // Two of the source's paragraphs in one. Without the source's "laser" (2026-11-30): Fillox's
      // only laser is the diode laser for hair removal, not a skin treatment (the same fix as on
      // /ny-hos-fillox, owner 2026-11-26: "ret det hele som du har skrevet til mig").
      // TODO: copy review (2026-11-28, shortened)
      "Forestil dig, at du vil forbedre din hudkvalitet. Måske er en professionel peeling den bedste løsning. Måske er microneedling eller en injektionsbehandling mere relevant. Og måske giver en kombination det bedste resultat over tid.",
      // The source's words (unchanged).
      "Det afhænger af din hud, dine ønsker og en faglig vurdering.",
      // TODO: copy review (2026-11-28, shortened)
      "Derfor arbejder vi med et bredt udvalg af dokumenterede behandlingsmetoder og moderne teknologi. Ikke fordi alle skal tilbydes det hele, men fordi vores behandlere skal kunne vælge.",
    ],
    // TODO: copy review (2026-11-28, shortened)
    statement: "Vi vil hellere være eksperter i at vælge den rigtige behandling end i at sælge én bestemt.",
  },

  /** "Høj kvalitet behøver ikke komme med en høj pris". */
  value: {
    id: "kvalitet-og-pris",
    title: "Høj kvalitet behøver ikke komme med en høj pris",
    // Shortened 2026-11-28 (owner: "føler tekst på om os er for langt … minimere det med 10-20%");
    // previous wording in git at b29c5df.
    paragraphs: [
      // TODO: copy review (2026-11-28, shortened)
      "Vi bruger vores ressourcer på det, vi mener betyder mest for resultatet: dygtige behandlere, uddannelse, medicinsk udstyr og gode produkter.",
      // Two of the source's paragraphs in one (the second, "Det betyder ikke … Tværtimod.", in
      // the source's words).
      // TODO: copy review (2026-11-28, shortened)
      "Vi vil tilbyde avancerede behandlinger til en pris, hvor flere kan være med. Det betyder ikke, at vi går på kompromis med kvaliteten. Tværtimod.",
      // The source's three parts as a plain list ("at kombinere høj faglig standard med fornuftige
      // priser og en god kundeoplevelse").
      // TODO: copy review (2026-11-28, shortened)
      "Vores ambition er høj faglig standard, fornuftige priser og en god kundeoplevelse.",
      // Two of the source's paragraphs in one.
      // TODO: copy review (2026-11-28, shortened)
      "Og du behøver ikke føle dig hjemme i en luksusklinik for at føle dig hjemme hos os. Vi ønsker en afslappet og venlig atmosfære, hvor både nye og erfarne kunder føler sig velkomne.",
    ],
  },

  /** "Mød menneskene bag Fillox": the team section's heading and intro, above the grid. */
  team: {
    /** Anchor id of the team section (nav "Vores behandlere" → /om-os#behandlere). */
    id: aboutTeamAnchor,
    title: "Mød menneskene bag Fillox",
    paragraphs: [
      // The source's words (unchanged).
      "Bag hver behandling står et menneske med sin egen erfaring, faglige interesse og personlighed.",
      // Without the source's "lær dem lidt bedre at kende" (the cards under it do that).
      // TODO: copy review (2026-11-28, shortened)
      "Mød vores behandlere, og find den, du gerne vil booke tid hos.",
    ],
  },

  /** Closing band "Velkommen til Fillox" with the source's two buttons. */
  welcome: {
    id: "velkommen",
    title: "Velkommen til Fillox",
    // "den rette behandling" for the source's "den behandling, der passer til dig".
    // TODO: copy review (2026-11-28, shortened)
    text: "Vi glæder os til at vise dig, hvad vi kan\u00A0– og hjælpe dig med at finde den rette behandling.",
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
