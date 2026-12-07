import type { ImageRef } from "../types";
import { ui } from "../ui";
import { routes } from "../routes";

/**
 * Copy for /klinikker — "Find klinik" (design 6kl desktop, mk mobile). The clinics
 * themselves (names, addresses, hours, transport notes, booking + directions links)
 * come from content/clinics.ts.
 *
 * Where the mobile design words a text differently, the mobile version is in `*Short`.
 */

/** A pin on the clinic map (mobile overview, desktop card crops). x/y are percentages of the map artwork (350 × 220). */
export type ClinicMapPin = {
  slug: string;
  x: number;
  y: number;
  /** Which side of the pin the name label sits on. */
  labelSide: "left" | "right";
};

export const clinicsPage = {
  meta: {
    // Names the brand, so no " · Fillox" after it (absoluteTitle; the owner, 2026-12-03: titles with København).
    title: "Fillox' 4 klinikker i København og omegn",
    absoluteTitle: true,
    // TODO: copy review (meta description is not in the design; built from the hero text).
    // Present tense since 25/11-2026: the owner says Østerbro is open.
    description:
      "Find din Fillox-klinik i City2, Amager Centret, på Frederiksberg eller på Østerbro. Se adresser og åbningstider, og book tid i klinikken.",
  },

  hero: {
    eyebrow: "Find klinik",
    // Fillox® (registered; the owner, 2026-12-08); the cards name each clinic as its Google profile
    // does ("Fillox® City2", content/clinics.ts → markedName).
    title: "Her finder du Fillox®",
    // 6kl / mk say "Samme behandlere, …", but each practitioner works at one or two given clinics
    // (the owner's list of 2026-11-25, content/team.ts → clinicSlugs), so the line only promises
    // prices and standard.
    intro: "Fire klinikker i og omkring København. Samme priser og samme standard, uanset hvor du booker.",
    introShort: "Fire klinikker i København og omegn. Samme priser, samme kvalitet.",
  },

  /** Mobile map above the clinic cards (mk: "Kort øverst"). Hidden on desktop (6kl has none). */
  map: {
    // TODO: copy review (accessible name; not in the design)
    label: "Kort over vores klinikker",
    /** Stylised map artwork (decorative; the pins carry the information). */
    image: { src: "/images/clinics/kort.svg", alt: "" } satisfies ImageRef,
    // Østerbro and Amager Centret sit ~46px (at 350px wide) from Frederiksberg, whose label
    // they overlap horizontally, so the pins' 44px tap areas don't overlap. Each pin stays
    // on its road in the artwork.
    pins: [
      { slug: "city2", x: 13.1, y: 53.6, labelSide: "right" },
      { slug: "frederiksberg", x: 56, y: 46.4, labelSide: "right" },
      { slug: "osterbro", x: 70.6, y: 25.4, labelSide: "right" },
      { slug: "amager-centret", x: 77.2, y: 68.6, labelSide: "left" },
    ] satisfies ClinicMapPin[],
  },

  /** Accessible name of the clinic list. */
  // TODO: copy review (accessible name; not in the design)
  listLabel: "Vores klinikker",

  card: {
    // Desktop cards show a crop of the clinic map (components/clinics/ClinicLocationMap, the owner
    // 2026-12-07) instead of a photo; until then three cards repeated one treatment-room photo and
    // Frederiksberg showed its waiting room (still the clinic's seoImage, content/clinics.ts).
    /**
     * Desktop booking button with the clinic's full name: "Book i Fillox Frederiksberg" (the design's
     * "Book i Frederiksberg" / "Book i Østerbro" took the wrong preposition: "på Frederiksberg").
     * TODO: copy review
     */
    bookLabel: (clinicFullName: string) => `${ui.bookAt} ${clinicFullName}`,
    /** Mobile booking button (mk). */
    bookShort: "Book her",
    /** Visually hidden context after "Book her", so the link names the clinic. */
    bookShortContext: (clinicName: string) => ` i ${clinicName}`,
    directions: ui.directions,
    // TODO: copy review (screen-reader-only text; not in the design)
    directionsContext: (clinicName: string) => ` til ${clinicName} (åbner Google Maps i en ny fane)`,
    // TODO: copy review (screen-reader-only heading; not in the design)
    hoursLabel: "Åbningstider",
    /**
     * "Behandlere: Annika, Simone og Tom (læge)" on each open clinic's card, the names linked to the
     * profiles, from content/team.ts (`worksAt` → `clinicSlugs`, the profiles' own source). SEO fase
     * 2, plan item 2.8 (docs/SEO-FASE2-UDKAST.md, approved 2026-12-05; the label "Behandlere" as the
     * final read proposed). A member with a note (the doctor, at every clinic) comes last, as in the
     * drafts. TODO: copy review
     */
    practitioners: {
      label: "Behandlere",
      notes: { tom: "læge" } as Partial<Record<string, string>>,
    },
    /** Mobile writes the days out in full (mk). Keyed by `Clinic.hours[].days`. */
    daysLong: {
      "Man–fre": "Mandag–fredag",
      "Lør–søn": "Lørdag–søndag",
      "Man–tir": "Mandag–tirsdag",
      "Ons–fre": "Onsdag–fredag",
      "Lør": "Lørdag",
      "Søn": "Søndag",
    } as Record<string, string>,
  },

  /**
   * Mobile wording for coming-soon clinics (mk), keyed by clinic slug: the badge next to the name
   * (desktop shows `Clinic.openingNote` on the photo) and a shorter note. Every clinic is open
   * since 25/11-2026 (Østerbro), so it is empty; a new clinic that is announced before it opens
   * gets an entry here and `status: "coming-soon"` in content/clinics.ts.
   */
  comingSoon: {} as Record<string, { openingNoteShort?: string; noteShort?: string }>,

  /**
   * Plum USP strip under the cards (6kl; not in the mobile design). Each title links to the page
   * that says more (SEO audit 2026-12-05: /klinikker, one of the most linked pages, linked on only
   * to /booking): prices, the on-call line on /kontakt, and what a first consultation is.
   */
  usps: [
    { title: "Samme priser", text: "Du betaler det samme i alle klinikker.", href: routes.prices },
    { title: "Vagtlæge 24/7", text: "Du kan altid ringe, også efter lukketid.", href: routes.contact },
    { title: "Gratis konsultation", text: "I alle klinikker, uden forpligtelse.", href: routes.newHere },
  ],
  // TODO: copy review (accessible name; not in the design)
  uspsLabel: "Det får du i alle klinikker",
};

export type ClinicsPageCopy = typeof clinicsPage;
