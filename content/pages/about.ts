import type { ImageRef, Link, RichText } from "../types";
import { site } from "@/config/site";
import { aboutTeamAnchor, routes } from "../routes";
import { getTeamMember, teamMemberHref } from "../team";
import { photos } from "../photos";

/**
 * Anchor id of the team section on /om-os (content/routes.ts): the hero's "Mød vores team" link
 * is derived from it; other pages link to /behandlere (routes.practitioners) since 2026-12-04.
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
 * that text, split into the page's fields. It was VERBATIM until 2026-11-28, when
 * the running text of every section was shortened by 13–16% (the owner: "føler tekst på om os er
 * for langt. i alle sektioner.. måske kan vi minimere det med 10-20%?"): repetition, filler and
 * sentences that restate the heading went, short paragraphs were joined; every fact, promise and
 * the order of the argument stayed. Running text in characters, source → now: hero 539 → 467,
 * academy 929 → 790, doctor 615 → 526, consistency 578 → 496, methods 669 → 571, value 634 → 548,
 * team intro 186 → 157, welcome 106 → 92. Headings, eyebrows and buttons are still the source's
 * words. The team CARDS under the intro are not part of this: they come from content/team.ts
 * (only Tom's long bio was shortened; the others are 115–154 characters of facts), so the
 * team section as a whole is about 3% shorter. Each text shortened then is marked
 * "TODO: copy review (2026-11-28, shortened)"; the previous wording (the source verbatim) is in
 * git at b29c5df.
 * On 2026-12-01 the page was cut by about 40% (the owner: "Om os side har ALT for meget tekst. Kan
 * vi fjerne noget af det?"): the section "Høj kvalitet behøver ikke komme med en høj pris"
 * (`value`) went, and every other section was trimmed too (that wording is in git at 1e2e0c2).
 * On 2026-12-02 the owner preferred whole sections gone to a little cut from each ("Fremfor fjerne
 * lidt fra hver sektion så fjern måske en sektion. Det vil være bedre"), and Fillox Academy last.
 * So every section that stays has its full 2026-11-28 text back (git 4414923), and two whole
 * sections are gone: `value` (it restated the hero) and the rose band "Den rigtige behandling
 * kræver mere end ét værktøj" (`methods`: choosing the right treatment is what the Academy
 * section's statement and first paragraph say; its skin-quality example is on /ny-hos-fillox). The
 * one point of `value` said nowhere else, where the money goes, stays in the hero (the last
 * sentence of `hero.paragraphs[0]`, from 2026-12-01). The page's order since then (app/om-os):
 * hero · doctor · consistency · team · academy · welcome. One exception to "full text": the
 * welcome band keeps only its first half, because with the Academy section right above it its
 * second half repeated the Academy section's last sentence (`welcome.text`). Words as rendered:
 * 539 → 668 at 1440px, 492 → 621 on a phone (with the team cards, which are the same; 840 / 799
 * before 2026-12-01). On 2026-12-03 the "Samme kompetence" section's last sentence went (the
 * owner: it stood in the wrong place; see `consistency.statement`): 12 words fewer.
 * The fields:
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
    // Names the brand, so no " · Fillox" after it (absoluteTitle; the owner, 2026-12-03: titles with København).
    // Fillox® (registered; the owner, 2026-12-08): the page title and the hero's first mention.
    title: "Om Fillox® – æstetisk medicin i København",
    absoluteTitle: true,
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
     * First paragraph of the hero's intro. Without the source's "fra begyndelsen" ("… tankerne
     * bag Fillox fra begyndelsen"): with it the lead stayed four lines from 768px, with only "til
     * at betale." on the fourth, so the shortening did not show in the hero.
     */
    // TODO: copy review (2026-11-28, shortened)
    lead: "Det var en af tankerne bag Fillox®: avancerede æstetiske behandlinger til flere\u00A0– med høj medicinsk kvalitet, kompetente behandlere og priser, der er til at betale.",
    paragraphs: [
      // The 2026-11-28 text, and after it the one point of the dropped quality-and-price section
      // said nowhere else on the page (since 2026-12-01; new words for the source's "Vi bruger
      // vores ressourcer på … uddannelse, medicinsk udstyr og gode produkter"): where the money
      // goes, as the reason the reader may "stille høje krav til fagligheden".
      // TODO: copy review (2026-11-28, shortened; the last sentence 2026-12-01)
      "Vi mener ikke, at en æstetisk klinik behøver at være eksklusiv eller dyr for at være blandt de bedste. Til gengæld skal du kunne stille høje krav til fagligheden. Vi bruger pengene på uddannelse, medicinsk udstyr og gode produkter.",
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

  /**
   * "En læge, der er en del af hverdagen": the medically responsible doctor. On /om-os this takes
   * the place of the old "Fagligt ansvarlig" band (`responsible` below stays for /behandlere);
   * right after the hero since 2026-12-02. Portrait and profile link come from content/team.ts
   * (`slug`).
   */
  doctor: {
    id: "laegen",
    slug: doctorSlug,
    /**
     * His portrait (content/team.ts, 1024 × 1128, Alberte's new photo of 2026-12-02), which is
     * also his team-card portrait further down the page (the owner's choice of 2026-11-25: one
     * photo of him). Until 2026-12-02 it was a photo of him in the clinic, shown here at full
     * height (plant, panelled wall) and so clearly different from the card's close-up; the new
     * one is a half-length portrait on a plain backdrop, shown unzoomed. From 768px the photo cell
     * is as tall as the text column (2/5 of the panel wide), so it shows the photo's whole height
     * and the middle of its width (measured 2026-12-02 with the restored text: 44% at 768px, 67%
     * at 1024, 89–97% from 1280; his face and shoulders always, his arms cut at the sides below
     * 1280); on phones the card's squarer top, 94% of the height. That is still close to the team
     * card's crop. Another cut of the same photo would not tell them apart: a tighter crop would be
     * drawn 1.5–2× larger than the 1024px-wide file on a retina screen, and his arms reach the
     * photo's sides, so the backdrop cannot be widened. A second photo of him (in the clinic, or
     * from the professional photos in January) would make the two differ again (README).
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
    // Shortened 2026-11-28 (owner: "føler tekst på om os er for langt … minimere det med 10-20%");
    // previous wording in git at b29c5df. His roles and what he does are all still there.
    paragraphs: [
      // TODO: copy review (2026-11-28, shortened)
      [
        { text: "Tom Haugland", strong: true, href: teamMemberHref(doctorSlug) },
        " er grundlægger af Fillox og har en central rolle i den faglige udvikling af behandlere og klinikker.",
      ],
      // "samarbejder tæt med" (2026-12-04; "arbejder tæt med" until then, an anglicism) and "underviser internt" (the source: "tæt sammen med vores behandlere, står for
      // intern undervisning"): the same things he does, in fewer words. The list is the source's
      // with "udvikling af behandlingsmetoder" first: as the last item it left the long word
      // "behandlingsmetoder." alone on the last line at 768 and 1024px.
      // TODO: copy review (2026-11-28, shortened)
      "Han samarbejder tæt med behandlerne, underviser internt og bidrager med udvikling af behandlingsmetoder, medicinsk sparring og vurderinger.",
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
    /**
     * The clinic's promise, in the source's words (unchanged). The section's last line since
     * 2026-12-03: the source's sentence after it, "Det er ambitionen bag Fillox Academy og måden,
     * vi bygger klinikker på.", went (the owner: "står helt forkert sted på om os siden, giver
     * ingen mening"; the Academy section comes two sections later). Wording in git at 3cc29cb.
     */
    statement:
      "Du skal kunne forvente den samme høje faglige standard, uanset hvilken Fillox-klinik du besøger.",
  },

  /** "Mød menneskene bag Fillox": the team section's heading and intro, above the grid. */
  team: {
    /** Anchor id of the team section (the hero's jump link; the nav's "Vores behandlere" goes to /behandlere since 2026-12-04). */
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

  /**
   * "Vi uddanner vores egne specialister" (Fillox Academy). Last before the closing band since
   * 2026-12-02 (the owner: "rykke academy del til sidst"); before that right after the hero.
   * Since the rose band "mere end ét værktøj" went (2026-12-02), its statement and first paragraph
   * are where the page says that choosing the right treatment takes skill.
   */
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
      // "laser" is the source's: other clinics' offer, not a Fillox skin laser. Shortened
      // 2026-11-28, the list of treatments untouched; previous wording in git at b29c5df.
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

  /** Closing band "Velkommen til Fillox" with the source's two buttons. */
  welcome: {
    id: "velkommen",
    title: "Velkommen til Fillox",
    // The source's first half ("Vi glæder os til at vise dig, hvad vi kan"), since 2026-12-02.
    // Its second half ("– og hjælpe dig med at finde den behandling, der passer til dig"; "den rette
    // behandling" 2026-11-28 to 2026-12-02) went when Fillox Academy moved right above the band:
    // the Academy section ends "… hvilken behandling du har brug for. Det hjælper vi dig med." and
    // its statement opens "Et godt resultat kræver den rette behandling", so the band said the same
    // promise again, a few lines lower ("hjælpe dig med" twice in a row). From 2026-12-01 to
    // 2026-12-02 the band read "Uanset hvem du er, glæder vi os til at hjælpe dig med at finde den
    // rette behandling." ("Uanset hvem du er" is back in the hero since then).
    // TODO: copy review (2026-12-02, shortened)
    text: "Vi glæder os til at vise dig, hvad vi kan.",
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
