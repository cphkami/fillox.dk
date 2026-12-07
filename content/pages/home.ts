import type { ImageRef, Link } from "../types";
import { site } from "@/config/site";
import { formatDecimal } from "@/lib/format";
import { reviewsFor } from "../reviews";
import { ui } from "../ui";
import { routes } from "../routes";
import { getTreatment, treatmentHref } from "../treatments";
import { photos } from "../photos";

/**
 * Front page copy (design 6a desktop, mf mobile). Copy is verbatim from the design.
 * `*Short` fields are the mobile (mf) wording, shown below the md breakpoint.
 *
 * Data shown on the page but owned elsewhere:
 * - bestseller rows → content/treatments.ts `bestsellers`
 * - practitioners   → content/team.ts `team`
 * - clinic cards    → content/clinics.ts `clinics` (`hoursSummary`, `openingNote`)
 * - testimonial     → content/reviews.ts (verified Trustpilot reviews, set "home")
 */

type Stat = { value: string; label: string };
type Usp = { title: string; text: string };
type TreatmentPhoto = { image: ImageRef; caption: string; href: string };

/** A treatment's name for a caption (content/treatments.ts), e.g. "Lip filler". */
function treatmentName(slug: string): string {
  const treatment = getTreatment(slug);
  if (!treatment) throw new Error(`home: no treatment "${slug}"`);
  return treatment.name;
}

export const homePage = {
  meta: {
    // TODO: copy review (the design has no SEO title for the front page)
    // Fillox® (registered; the owner, 2026-12-08): the page title and the hero's first mention.
    title: "Fillox® · Æstetisk medicin i København og omegn",
    description:
      "Hos Fillox får du trygge, professionelle behandlinger, udført af læger og sygeplejersker og tilpasset din egen anatomi.",
  },

  hero: {
    eyebrow: "Æstetisk medicin",
    /** H1 part 1 (ink). Desktop keeps it on one line. */
    title: "Fremhæv din",
    /** H1 part 2 (the emphasis colour). Desktop puts each entry on its own line; mobile runs them together. */
    titleAccent: ["naturlige", "skønhed"],
    lead: "Hos Fillox® får du trygge, professionelle behandlinger, udført af læger og sygeplejersker og tilpasset din egen anatomi.",
    leadShort: "Trygge, professionelle behandlinger, udført af læger og sygeplejersker og tilpasset din egen anatomi.",
    primaryCta: { label: ui.bookCta, href: site.booking.href } satisfies Link,
    secondaryCta: { label: ui.seePrices, href: routes.prices } satisfies Link,
    // The group photo (content/photos.ts → team), since 2026-12-03: Alberte, forwarded by the owner,
    // "Billedet af mig på forsiden er desværre i lidt dårlig kvalitet. Kunne vi eventuelt bruge
    // gruppebilledet i stedet?" (it was `behandlingKlient`, her retouched treatment photo). Four
    // practitioners, unnamed; the team section further down names everyone. Its default 15% keeps
    // all four faces in the landscape crops below 1024px; from 1024px the portrait column shows the
    // photo's full width (both 0.8 : 1). Also on /om-os (its hero), never twice on one page.
    // TODO: copy review (alt text)
    image: photos.team satisfies ImageRef,
    /**
     * One quiet line under the Trustpilot rating, read as a sentence: "10.000+ behandlinger · 4
     * klinikker · 4,7 på Trustpilot" (the owner, 2026-12-03: "kan godt lide forslag B og måske gør
     * det lidt mindre. husk det sekundær"). The value is bold, the label follows it in lower case.
     */
    stats: [
      // Owner, 2026-11-25: "10.000+ behandlinger er det vi har lavet indtil videre" (treatments done so far).
      { value: "10.000+", label: "behandlinger" },
      { value: "4", label: "klinikker" },
      { value: formatDecimal(site.trustpilot.score), label: "på Trustpilot" },
    ] satisfies Stat[],
  },

  /** Rose band under the hero. Mobile (mf) shows the titles only. */
  usps: [
    { title: "Erfarne behandlere", text: "Kun læger og sygeplejersker" },
    { title: "Naturlige resultater", text: "Din egen anatomi som udgangspunkt" },
    { title: "Vagtlæge 24/7", text: "Du er altid i trygge hænder" },
    { title: "4 klinikker", text: "København og omegn" },
  ] satisfies Usp[],

  /**
   * The treatment rows (content/treatments.ts → `bestsellers`) under a heading about the first
   * consultation. Alberte 2026-11-26 (forwarded by the owner): "Erstat overskriften Bestseller med I
   * trygge hænder fra første møde, og indsæt denne tekst (forslag)". Heading and `intro` are her
   * words, in full at every width: "indsæt denne tekst" (until 2026-11-27 the mobile intro was her
   * first and last sentence only). Was "Vores bestsellers" / "Du starter altid med en konsultation.
   * Din behandler vurderer din anatomi og lægger en plan sammen med dig, og vi behandler kun, når det
   * giver mening."
   */
  // TODO: copy review (2026-11-27, Alberte)
  bestsellers: {
    title: "I trygge hænder fra første møde",
    intro:
      "Når vi møder dig første gang, starter vi med en konsultation. Vi tager os tid til at lytte til dine ønsker, svare på dine spørgsmål og vurdere, hvilke behandlinger der kan passe til dig. Hvis din behandler vurderer, at en behandling er egnet, lægger I sammen en plan, når du føler dig klar. Vi følger dig fra start til slut.",
    cta: { label: ui.seeAllTreatments, href: routes.treatments } satisfies Link,
  },

  /**
   * Alberte 2026-11-26 (forwarded by the owner): "Skift overskriften Vi fremkalder og ikke forandrer
   * til Vi forbedrer, vi forandrer ikke, og indsæt denne tekst (forslag)". Heading and `intro` are
   * her words (her approach on her profile is "Forbedre, ikke forandre" too), in full at every width
   * ("indsæt denne tekst"; until 2026-11-27 the mobile intro was her first and last sentence). Was
   * "Vi fremkalder, vi forandrer ikke" / "Det bedste resultat er det, ingen bemærker, …". Her "Vis eventuelt billeder af Fillox’
   * signaturbehandlinger lige under afsnittet" waits for the new photos: the three cards below stay
   * until then.
   */
  // TODO: copy review (2026-11-27, Alberte)
  results: {
    title: "Vi forbedrer, vi forandrer ikke",
    intro:
      "Vi arbejder med diskrete forbedringer, der fremhæver dine naturlige træk. Når vi møder dig første gang, tager vi os tid til at lytte til dine ønsker og tale om, hvilke små justeringer der kan passe til dig. Vi giver dig vores ærlige vurdering og anbefaler kun en behandling, når den giver mening for dig.",
    /**
     * Mood photos of the clinic, each linking to a treatment; the caption is the treatment's name.
     * Not results: no client's result and no before/after here, no year or amount in the caption.
     * The clinic's before/after pairs are on the treatment pages (content/treatments.ts →
     * `results`; ARCHITECTURE → "Before/after"). No rynkebehandling card: Botox is a prescription
     * medicine.
     * `alt: ""`: the visible caption names the link, so the photo is decorative there (as on the
     * team cards and blog cards); its description would only lengthen the link's name.
     */
    // TODO: copy review (accessible name of the mobile scroll row, not in the design; the cards
    // were "Resultater" while they showed stock photos captioned as results)
    listLabel: "Behandlinger",
    items: [
      {
        // A client in the treatment chair looking into a hand mirror right after her lip filler
        // (content/photos.ts → klientSpejl, also the lip filler hero), since 2026-12-03: Alberte,
        // forwarded by the owner, "vil gerne have udskiftet billedet ved lip filler med det vedhæftede
        // billede" (it was `behandlerSproejte`, Alberte with a syringe). Not a result: no caption but
        // the treatment's name, no before/after. Zoomed 1.35 from the top so her eyes sit near the
        // other cards' eye line, with the mirror's rim in the top corner.
        image: { ...photos.klientSpejl, alt: "", position: "44% 0%", zoom: 1.35 },
        caption: treatmentName("lip-filler"),
        href: treatmentHref("lip-filler"),
      },
      {
        // A filler treatment in progress (content/photos.ts → behandlingLaeber; the fillers category
        // photo and the kæbelinje page's hero only for a few hours on 2026-12-03), since 2026-12-03: Alberte, "finde et andet
        // billede til kæbelinje" (it was `behandlerFolder`, a practitioner reading a leaflet). No
        // photo shows a jawline treatment yet (README asks), and the whole photo shows a syringe at a
        // client's lips, which would read as lip filler under "Kæbelinje": zoomed 1.45 from the top
        // on the practitioner at work (her face, the FILLOX logo, a gloved hand at the bottom edge),
        // the client and the syringe below the card's edge (1.4 left ≈ 13px of the barrel at 1440).
        // Her eyes sit lower in the card than the other two cards' (≈ 55%): with the top at 0% the
        // face cannot move up without zooming past the file's resolution.
        image: { ...photos.behandlingLaeber, alt: "", position: "72% 0%", zoom: 1.45 },
        caption: treatmentName("kaebelinje"),
        href: treatmentHref("kaebelinje"),
      },
      {
        // A skinbooster treatment of a client's neck, from the side (content/photos.ts →
        // behandlingSkinboosterSide, Alberte's "SKINBOOST" › IMG_2162), since 2026-12-04: the owner
        // found the front view (IMG_2161, 2026-12-03) "meget mørkt" and chose "det andet". Before
        // that `spejl`, a woman seen from behind with a hand mirror (2026-12-02 to 2026-12-03; the
        // owner: "vi kan bruge 1 af de billeder på forsiden på skinbooster, istedet for alberte med
        // spejl"). Not a result: no caption but the treatment's name. Its default 85% 50% keeps both
        // faces and the hands at the neck in the 5 : 6 card.
        image: { ...photos.behandlingSkinboosterSide, alt: "" },
        caption: treatmentName("skinbooster"),
        href: treatmentHref("skinbooster"),
      },
    ] satisfies TreatmentPhoto[],
  },

  team: {
    title: "Mød dem, der behandler dig",
    link: { label: "Mød hele teamet", href: routes.practitioners } satisfies Link,
    // TODO: copy review (accessible name of the mobile scroll row, not in the design)
    listLabel: "Vores behandlere",
  },

  testimonial: {
    // TODO: copy review (accessible name, not in the design)
    /** Accessible name of the review carousel (the section has no visible heading). */
    label: "Kundeanmeldelser",
    /** Verified Trustpilot reviews, rotated (content/reviews.ts → reviewSets.home). */
    reviews: reviewsFor({ set: "home" }).reviews,
    /**
     * Desktop only (the mobile card has no photo). Decorative next to the quote (alt=""): the
     * waiting room at Fillox Frederiksberg, no person (content/photos.ts; the empty treatment room
     * until 2026-12-01). Not the mirror photo: a woman looking at her face next to a client's
     * review reads as that reviewer's result.
     */
    image: { ...photos.ventevaerelse, alt: "" } satisfies ImageRef,
  },

  clinics: {
    title: "Her finder du Fillox",
  },
};

export type HomePage = typeof homePage;
