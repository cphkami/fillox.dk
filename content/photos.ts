import type { ImageRef } from "./types";

/**
 * The clinic's own photos (Google Drive › Fillox.dk › "Profesionelle billeder"; since 2026-12-01
 * also the "KLINIKKEN" folder and `behandlerBlyant` from the "BOTOX" folder), used as mood images
 * in place of stock photos. The owner approved this on 2026-11-24: the people shown gave consent,
 * and the clinic may use all its content on its own website.
 *
 * Every entry is one file in public/images/fillox/ with its intrinsic size, a default alt text and
 * a default crop (`position`, the face or subject). A placement spreads the entry and changes
 * `position` (or `alt`) where its slot needs it: `{ ...photos.sproejte, position: "55% 12%" }`.
 * `share` is the photo's link-preview crop (og-<file>.jpg, ≈ 1.91 : 1 at the file's own width, at
 * most 1200px), for every photo that is a page's share image (lib/metadata.ts → `shareImage`).
 *
 * Rules (README → "Før lancering" → photos):
 * - People (the owner, 2026-11-25): the photos of Tom (grey-beige uniform), Alberte (black,
 *   arms crossed), Annika (black, smiling) and Mike are now their team portraits
 *   (public/images/team/<slug>-2026.jpg; Tom's is tom-2026-12.jpg since 2026-12-02, a new photo
 *   from Alberte that replaced his; content/team.ts), so they are no longer mood photos here
 *   ("så kan vi bruge andre billeder andre steder"); their mood copies are gone.
 *   `behandlerVindue` is Alberte too (in white). Every entry here stays UNNAMED (alt texts,
 *   captions, file names), and a photo of a team member never sits right above or beside a
 *   different named practitioner, where it would read as that person; nor does an unnamed
 *   practitioner's face sit next to a named author. Nobody else in these photos is identified:
 *   never name a person in any other photo. `behandlerBlyant` shows a practitioner nobody has
 *   named: only on a page that names no practitioner.
 * - Rynkebehandling pages and Botox posts (Botox is a prescription medicine): only photos without
 *   a product, syringe, needle or vial, and no treatment in progress — `behandlingsrum`, `spejl`,
 *   `behandlerVindue`. `behandlerFolder` qualifies too (checked 2026-11-25: the leaflet's print is
 *   unreadable, no product shown), and so do `behandlerBlyant` (a white marking pencil and a hand
 *   mirror, only Fillox's own logo) and `behandlingsrum2` (the laser is cut out of the file; both
 *   checked 2026-12-01). A mood photo is never captioned as a result; before/after pairs
 *   (content/treatments.ts) may be shown on the site since 2026-12-01, Botox ones included (the
 *   owner: "de må gerne vises på egne hjemmesider … bare ikke på sociale medier"). `sproejte` and
 *   `behandlerSproejte` show a syringe: fillers and skin pages only. Not on the Botox pages or
 *   /ny-hos-fillox either: `behandlingsrum3` (boxes on a shelf), `behandlingsrumLaser` (a device),
 *   `hudplejeHylder` and `ventevaerelse` (products in frame). Check the image itself, not a
 *   description of it, before a photo goes on a Botox page.
 * - Drive's "KLINIKKEN" photos (`behandlingsrum2`, `behandlingsrum3`, `behandlingsrumLaser`,
 *   `ventevaerelse`, `hudplejeHylder`, and the Frederiksberg card in public/images/clinics/) are all
 *   Fillox Frederiksberg (the owner, 2026-12-01; the neighbours' signs in the street view are fine).
 *   The laser is the clinic's diode laser (the owner: "Diode laser"); its brand plate is removed
 *   from the file. `behandlingsrum2` and `behandlingsrumLaser` are one photo cut two ways: never
 *   both on one page.
 * - Not used on purpose: Drive 382DC544 (a practitioner injecting a client at the brow, a typical
 *   Botox site: it reads as a Botox treatment wherever it is shown); both Academy training photos
 *   (the safety glasses carry the "croma" filler brand, next to the face: no crop removes it); the
 *   photo with a Profhilo box (device advertising with a practitioner's endorsement); the single
 *   "after" shots of clients right after treatment (they read as results, and one shows a filler
 *   brand on a mirror); a team member's portrait (IMG_2005: a new photo is coming) and two
 *   portraits whose people are not named yet (IMG_1780, D49354D3). The before/after pairs are in
 *   content/treatments.ts.
 * - Files are 781–1548px wide: none is wide enough for a full-bleed slot (see `sizes` notes in
 *   the components and the README).
 */
type Photo = Required<Pick<ImageRef, "src" | "alt" | "position" | "width" | "height">> &
  Pick<ImageRef, "share">;

// TODO: copy review (alt texts): written from what each photo shows.
export const photos = {
  /** A practitioner in a white coat treating a client who lies in the chair (no product shown). */
  behandlingKlient: {
    src: "/images/fillox/behandling-klient.jpg",
    alt: "Behandler i hvid kittel og handsker behandler en klient, der ligger i behandlingsstolen",
    position: "45% 62%",
    width: 972,
    height: 1183,
    share: { src: "/images/fillox/og-behandling-klient.jpg", width: 972, height: 510 },
  },
  /** An empty treatment room: white chair, plant, round mirror, rose-beige walls. */
  behandlingsrum: {
    src: "/images/fillox/behandlingsrum.jpg",
    alt: "Behandlingsrum med hvid behandlingsstol, en grøn plante og et rundt spejl på en rosabeige væg",
    position: "60% 60%",
    width: 1086,
    height: 1448,
    share: { src: "/images/fillox/og-behandlingsrum.jpg", width: 1086, height: 570 },
  },
  /**
   * Fillox Frederiksberg's treatment room without the laser (the left 870px of the photo
   * `behandlingsrumLaser` is cut from): chair, stool, plant, cabinets. No device, and nothing on
   * the counter is readable, so it may go on the Botox pages. The andre behandlingsmuligheder hero.
   */
  behandlingsrum2: {
    src: "/images/fillox/behandlingsrum-2.jpg",
    alt: "Lyst behandlingsrum med en hvid behandlingsstol med engangsbetræk, en grøn plante og hvide skabe med lys under",
    position: "60% 50%",
    width: 870,
    height: 1364,
    share: { src: "/images/fillox/og-behandlingsrum-2.jpg", width: 870, height: 457 },
  },
  /**
   * Fillox Frederiksberg's second treatment room. The top shelf holds product boxes (unreadable):
   * not on the Botox pages or /ny-hos-fillox. The linjer og folder hero.
   */
  behandlingsrum3: {
    src: "/images/fillox/behandlingsrum-3.jpg",
    alt: "Behandlingsrum med en hvid behandlingsstol med engangsbetræk, en grøn plante, hylder og en håndvask",
    // 50%: the 728 × 420 strip at 768–1023px keeps air above the chair's back (60% cut it).
    position: "55% 50%",
    width: 781,
    height: 1280,
    share: { src: "/images/fillox/og-behandlingsrum-3.jpg", width: 781, height: 410 },
  },
  /**
   * Fillox Frederiksberg's treatment room with the diode laser (the owner, 2026-12-01: "Diode
   * laser"; its brand plate is removed from the file). The laser pages' hero. The same photo as
   * `behandlingsrum2`: never both on one page.
   */
  behandlingsrumLaser: {
    src: "/images/fillox/behandlingsrum-laser.jpg",
    alt: "Behandlingsrum med en hvid behandlingsstol og en hvid diodelaser på hjul",
    position: "88% 55%",
    width: 1078,
    height: 1364,
    share: { src: "/images/fillox/og-behandlingsrum-laser.jpg", width: 1078, height: 566 },
  },
  /**
   * Fillox Frederiksberg's waiting room: armchair, flowers, lit shelves with skincare products
   * (not on the Botox pages or /ny-hos-fillox). The home testimonial (decorative); no share crop,
   * as no page shares it. 50% 80%: the landscape slot (1024–1600px) shows the whole bouquet, its
   * vase and the table top with the shelves and doorway above; at 55% the bouquet was cut in half
   * at the bottom edge (checked 2026-12-01).
   */
  ventevaerelse: {
    src: "/images/fillox/ventevaerelse.jpg",
    alt: "Venteværelse med en lys lænestol, en buket blomster og hylder med hudplejeprodukter",
    position: "50% 80%",
    width: 1062,
    height: 1448,
  },
  /**
   * Lit skincare shelves at Fillox Frederiksberg (no person; the brands on the boxes are not
   * readable). Products in frame: not on the Botox pages or /ny-hos-fillox. The Signatur
   * ansigtsbehandling hero.
   */
  hudplejeHylder: {
    src: "/images/fillox/hudpleje-hylder.jpg",
    alt: "Oplyste hylder med hudplejeprodukter på en rosabeige rillet væg med grønne hængeplanter",
    // 60%: the 728 × 420 strip at 768–1023px shows both shelves down to the lower shelf board.
    position: "50% 60%",
    width: 1072,
    height: 1080,
    share: { src: "/images/fillox/og-hudpleje-hylder.jpg", width: 1072, height: 563 },
  },
  /** A woman, seen from behind, looking at herself in a white hand mirror. */
  spejl: {
    src: "/images/fillox/spejl.jpg",
    alt: "Kvinde ser sig selv i et hvidt håndspejl foran en rosabeige væg",
    // The mirror spans ≈ 60–84% of the width: keep all of it in the narrow crops.
    position: "75% 45%",
    width: 1548,
    height: 1016,
    share: { src: "/images/fillox/og-spejl.jpg", width: 1200, height: 630 },
  },
  /** Share crop (1200 × 630) of `spejl`. */
  ogSpejl: {
    src: "/images/fillox/og-spejl.jpg",
    alt: "Kvinde ser sig selv i et hvidt håndspejl foran en rosabeige væg",
    position: "50% 50%",
    width: 1200,
    height: 630,
  },
  /**
   * A practitioner preparing a syringe (fillers only): Alberte (the owner, 2026-11-25: "den billede
   * af alberte lip filler"), unnamed here as every photo. Her bun touches the top edge, so it is
   * not used where faces line up in a row (the home cards). Small file (782px): soft where it is
   * drawn wider, as in the blog article header (up to 1.84× on the 1600 canvas; README asks for a
   * larger original).
   */
  sproejte: {
    src: "/images/fillox/sproejte.jpg",
    alt: "Behandler i sort trøje og sorte handsker gør en sprøjte klar foran et rundt spejl",
    position: "55% 25%",
    width: 782,
    height: 998,
    share: { src: "/images/fillox/og-sproejte.jpg", width: 782, height: 410 },
  },
  /**
   * A practitioner holding a syringe, arms crossed (fillers and skin only). Looks like Alberte's
   * portrait (same shoot, pose, gloves and backdrop; the owner named `sproejte` as her): never above
   * or beside another named practitioner (it was the lip filler hero over "Din behandler: Annika"
   * until 2026-11-25). Unnamed, as every photo here. The home "Lip filler" card (zoomed 1.35).
   */
  behandlerSproejte: {
    src: "/images/fillox/behandler-sproejte.jpg",
    alt: "Behandler med langt lyst hår i sort Fillox-trøje og sorte handsker holder en sprøjte",
    position: "50% 25%",
    width: 1135,
    height: 1080,
    share: { src: "/images/fillox/og-behandler-sproejte.jpg", width: 1135, height: 596 },
  },
  /**
   * A practitioner seated in profile, smiling at a leaflet. Small file (854px): drawn up to 1.69×
   * in the blog article header (README asks for a larger original).
   */
  behandlerFolder: {
    src: "/images/fillox/behandler-folder.jpg",
    alt: "Smilende behandler i sort Fillox-trøje sidder og kigger på en folder",
    position: "55% 40%",
    width: 854,
    height: 782,
    share: { src: "/images/fillox/og-behandler-folder.jpg", width: 854, height: 448 },
  },
  /**
   * A smiling practitioner holding a white marking pencil by a hand mirror (checked 2026-12-01: no
   * product, syringe, needle, vial or treatment; the pencil's print is unreadable, the only logo is
   * Fillox's own). Nobody has named her: only on a page that names no practitioner (see "People").
   * The video frame's left edge showed part of a client (hair, a white top) that the pencil points
   * at: both files leave it out (the photo from x 144, the share crop from x 50 and above the
   * client's head), so no client and no treatment is in frame. A soft video frame (1062px): fine at
   * 1x, never in a wide slot such as the blog article header. The rynkebehandling hub's hero.
   */
  behandlerBlyant: {
    src: "/images/fillox/behandler-blyant.jpg",
    alt: "Smilende behandler i sort Fillox-trøje holder en hvid blyant ved et håndspejl",
    position: "90% 26%",
    width: 1062,
    height: 1149,
    share: { src: "/images/fillox/og-behandler-blyant.jpg", width: 1156, height: 607 },
  },
  /**
   * A practitioner by a bright window (no product). Small file (830px): no wide slots. Alberte (the
   * owner), unnamed here: only beside her own name or no practitioner's (see "People" above).
   */
  behandlerVindue: {
    src: "/images/fillox/behandler-vindue.jpg",
    alt: "Behandler med langt lyst hår i en lys slå-om-trøje ved et vindue",
    position: "45% 30%",
    width: 830,
    height: 1010,
    share: { src: "/images/fillox/og-behandler-vindue.jpg", width: 830, height: 436 },
  },
  /**
   * Four practitioners on and around a white sofa (unnamed). 15%: the wide phone and tablet crops
   * (≈ 1.3–1.9 : 1) keep all four faces, the two standing ones clear of the top edge.
   */
  team: {
    src: "/images/fillox/team.jpg",
    alt: "Fire behandlere i sort Fillox-uniform i og omkring en hvid sofa",
    position: "50% 15%",
    width: 1206,
    height: 1468,
  },
} satisfies Record<string, Photo>;
