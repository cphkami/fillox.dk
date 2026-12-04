import type { ImageRef } from "./types";

/**
 * The clinic's own photos (Google Drive › Fillox.dk › "Profesionelle billeder"; since 2026-12-01
 * also the "KLINIKKEN" folder and `behandlerBlyant` from the "BOTOX" folder; since 2026-12-03 two
 * treatment photos the owner sent in the chat, `behandlingSkinbooster` and `klientSpejl`), used as
 * mood images in place of stock photos. The owner approved this on 2026-11-24: the people shown
 * gave consent, and the clinic may use all its content on its own website (README asks the same
 * for the two clients in the photos of 2026-12-03).
 *
 * Every entry is one file in public/images/fillox/ with its intrinsic size, a default alt text and
 * a default crop (`position`, the face or subject). A placement spreads the entry and changes
 * `position` (or `alt`) where its slot needs it: `{ ...photos.spejl, position: "60% 45%" }`.
 * `share` is the photo's link-preview crop (og-<file>.jpg, ≈ 1.91 : 1 at the file's own width, at
 * most 1200px), for every photo that is a page's share image (lib/metadata.ts → `shareImage`).
 *
 * Rules (README → "Før lancering" → photos):
 * - People (the owner, 2026-11-25): the photos of Tom (grey-beige uniform), Alberte (black,
 *   arms crossed), Annika (black, smiling) and Mike are now their team portraits
 *   (public/images/team/<slug>-2026.jpg; Tom's is tom-2026-12.jpg since 2026-12-02, a new photo
 *   from Alberte that replaced his; content/team.ts), so they are no longer mood photos here
 *   ("så kan vi bruge andre billeder andre steder"); their mood copies are gone.
 *   Every entry here stays UNNAMED (alt texts, captions, file names), and a photo of a team
 *   member never sits right above or beside a different named practitioner, where it would read
 *   as that person; nor does an unnamed practitioner's face sit next to a named author. Nobody
 *   else in these photos is identified: never name or guess a person in any other photo.
 *   `behandlerBlyant` shows a practitioner nobody has named: only on a page that names no
 *   practitioner.
 * - Fillox clothing only (Annika, fagligt ansvarlig, 2026-12-02, forwarded by the owner: "Alle
 *   billeder af Alberte i ikke-fillox tøj skal fjernes"): `behandlerVindue` (behandler-vindue.jpg:
 *   Alberte by a window in a light wrap top) is deleted with its og- crop and never comes back.
 *   `behandlingKlient` (behandling-klient.jpg: Alberte in a white coat treating a client, the home
 *   hero) is RETOUCHED at the owner's request the same day ("kan du evt prøve at lave det billede
 *   på forsiden om således at det ligner at Alberte har Fillox tøj på"; then "lad os smide det
 *   live"): the white coat is recoloured to black with its folds kept, and a FILLOX logo is drawn
 *   on the chest panel as embroidery, clear of the lapel seam and the sleeve (the owner moved it
 *   there in four rounds). Nothing else in the photo is changed: her face, hair and the client are
 *   the original's pixels (fixed 2026-12-03, see the entry). The original, in white, is in git
 *   before 2026-12-02 and must not come back. The owner wants to look for another hero photo later
 *   (professional photos are due in January). Since 2026-12-03 it is no longer the home hero
 *   (Alberte: "Billedet af mig på forsiden er desværre i lidt dårlig kvalitet. Kunne vi eventuelt
 *   bruge gruppebilledet i stedet?"): `team` is, and this photo is not placed anywhere. Every
 *   practitioner in a photo here wears black, and the Fillox logo shows in all but
 *   `behandlingPrfHar` (seen from behind). A new photo of a practitioner in other clothes is not
 *   added.
 * - Rynkebehandling pages and Botox posts (Botox is a prescription medicine): only photos without
 *   a product, syringe, needle or vial, and no treatment in progress — `behandlingsrum`, `spejl`.
 *   `behandlerFolder` qualifies too (checked 2026-11-25: the leaflet's print is
 *   unreadable, no product shown), and so do `behandlerBlyant` (a white marking pencil and a hand
 *   mirror, only Fillox's own logo) and `behandlingsrum2` (the laser is cut out of the file; both
 *   checked 2026-12-01). A mood photo is never captioned as a result; before/after pairs
 *   (content/treatments.ts) may be shown on the site since 2026-12-01, Botox ones included (the
 *   owner: "de må gerne vises på egne hjemmesider … bare ikke på sociale medier").
 *   `behandlerSproejte` shows a syringe: fillers and skin pages only. `behandlingLaeber` shows a
 *   lip filler treatment in progress (a syringe at a client's lips): filler pages, filler posts and
 *   the home "Kæbelinje" card only (the fillers category photo for a few hours on 2026-12-03, until
 *   the owner asked for photos without Alberte on the filler pages: `behandlingsrum` since). `behandlingPrfHar`
 *   shows a PRF injection in a client's scalp: the PRF hair page only. `behandlingSkinboosterSide`
 *   shows a skinbooster treatment of a client's neck: the home "Skinbooster" card (skin pages too,
 *   if asked). `behandlingSkinbooster`
 *   shows a needle in a client's skin by the eye: the skinbooster page only. `klientSpejl` shows a
 *   client right after lip filler: the lip filler page and the home "Lip filler" card only. Not
 *   on the Botox pages or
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
 *   Botox site: it reads as a Botox treatment wherever it is shown); `sproejte` (Alberte preparing a
 *   syringe, the fillers category photo until 2026-12-03: the syringe is Botox, Alberte: "jeg på det
 *   nuværende billede står med Botox og ikke filler"; deleted with its share crop, in git before
 *   2026-12-03, never on a filler page again); both Academy training photos
 *   (the safety glasses carry the "croma" filler brand, next to the face: no crop removes it); the
 *   photo with a Profhilo box (device advertising with a practitioner's endorsement); the single
 *   "after" shots of clients right after treatment (they read as results; the one with a filler
 *   brand on a mirror is `klientSpejl` since 2026-12-03, at the owner's request, cut below the
 *   brand); a team member's portrait (IMG_2005: a new photo is coming) and a photo
 *   whose person is not named yet (D49354D3). IMG_1780, held back with it until 2026-12-02, is
 *   `behandlingLaeber` now, unnamed. The before/after pairs are in content/treatments.ts.
 * - Files are 781–1548px wide (`klientSpejl` 1920px): none is wide enough for a full-bleed slot
 *   at 2x (see `sizes` notes in the components and the README).
 */
type Photo = Required<Pick<ImageRef, "src" | "alt" | "position" | "width" | "height">> &
  Pick<ImageRef, "share">;

// TODO: copy review (alt texts): written from what each photo shows.
export const photos = {
  /**
   * A lip filler treatment in progress: a practitioner in black Fillox scrubs and black gloves
   * holds a syringe at the lips of a client who lies in the chair (Drive › "Filler - Læber" ›
   * IMG_1780; Alberte, 2026-12-02: "billederne af behandlingerne som jeg har lagt i mapper").
   * Nobody in it is named or guessed: unnamed, as every photo here, and never right above or
   * beside a named practitioner. A syringe and a treatment: filler pages and filler posts only,
   * never the rynkebehandling pages, their posts or /ny-hos-fillox. Not a result: never captioned
   * as one. The client's face shows in profile (README: her consent covers the website). The
   * "0,5 eller 1 ml?" post and, since 2026-12-03, the home "Kæbelinje" card (in place of
   * `behandlerFolder`). The same day it was the fillers category photo for a few hours (in place of
   * `sproejte`, which shows Botox), until the owner asked for other photos than Alberte on the
   * filler pages ("kan vi ikke bruge nogle andre billeder eller andre medarbejdere måske?"):
   * the empty room `behandlingsrum` since (content/pages/treatments.ts → categoryImages).
   * Subjects: the practitioner's face ≈ 54% × 42%, the syringe at the client's lips ≈ 45% × 77%,
   * the client's head 15–46% of the width.
   */
  behandlingLaeber: {
    src: "/images/fillox/behandling-laeber.jpg",
    alt: "Behandler i sort Fillox-uniform og sorte handsker behandler en klients læber",
    position: "55% 50%",
    width: 1091,
    height: 1180,
    share: { src: "/images/fillox/og-behandling-laeber.jpg", width: 1091, height: 573 },
  },
  /**
   * A skinbooster treatment in progress, seen from above the client's head: a practitioner in
   * black Fillox clothes and black gloves holds a syringe with its needle in the skin beside the
   * eye of a client who lies with her eyes closed (the owner, 2026-12-03, sent in the chat:
   * "Skinbooster … billeder vi kan bruge på de sider fremfor billeder af Alberte kun … Velkommen
   * til optimere billedet lidt"). What treatment it is, is the owner's word: an injection by the
   * eye and brow is also a typical Botox site (the reason Drive 382DC544 is not used), so this
   * photo is on the skinbooster page ONLY, never a rynkebehandling page, a post or the home page
   * (check:market rule 23). Crop only: the whole 1512 × 2016 frame, Display P3 → sRGB, metadata
   * stripped, mozjpeg q90; no retouching (the syringe is a plain 1 ml one with no product name; the
   * Fillox emblem shows on her sleeve; a faint pink spot on the swab and the puncture dot by the
   * needle are the camera's). The practitioner is Annika (the owner, 2026-12-03: "Det Annika som
   * behandler på det billede"), unnamed here as every photo: the skinbooster page names her as
   * "Din behandler" since the same day (content/treatments.ts), so the photo never sits above a
   * different named practitioner. Her profile shows from 1024px; at 346–1023px it is out of frame,
   * and below 346px a strip of her chin shows at the top edge. The client's face shows (README: her
   * consent must cover the website). Subjects: the needle ≈ 73% × 63%, the client's eye and brow
   * ≈ 76% × 80%, the practitioner's face ≈ 60% × 13%. 60% 79%: the 768–1023px strip shows both
   * gloves, the syringe and the client's eye; the portrait slot from 1024px the practitioner's
   * face down to the client's brow. The alt text names no clothing: the share crop and the strips
   * below 1024px show only her gloves.
   */
  behandlingSkinbooster: {
    src: "/images/fillox/behandling-skinbooster.jpg",
    alt: "Behandler med sorte handsker giver en klient, der ligger ned, en skinbooster-behandling",
    position: "60% 79%",
    width: 1512,
    height: 2016,
    share: { src: "/images/fillox/og-behandling-skinbooster.jpg", width: 1200, height: 630 },
  },
  /**
   * A skinbooster treatment of a client's neck, seen from the side: a practitioner in black with
   * black gloves and a watch treats the neck of a client who lies in the chair, brown blinds behind
   * (Drive "SKINBOOST" › IMG_2162.jpg, Alberte 2026-12-03; a frame of a video, 1206 × 1383). The
   * home "Skinbooster" card since 2026-12-04 (the owner, sending this photo: "Kan du af billedet med
   * annika på forsiden - Skinbooster vælge det andet måske? Det fremstår meget mørkt på
   * hjemmesiden"; IMG_2161, the same treatment from the front, was the card from 2026-12-03 and is
   * deleted). The owner names the practitioner as Annika; unnamed here, as every photo, and the card
   * sits beside no named practitioner. Crop only: the whole frame, Display P3 → sRGB, metadata
   * stripped, mozjpeg q90 (alb4/scripts/make-hals.mjs); no colour or exposure change. A needle and a
   * treatment: never a rynkebehandling page or /ny-hos-fillox. The client's face shows (README: her
   * consent must cover the website). Subjects: the client's face ≈ 45% × 57%, the hands and the
   * needle at the neck ≈ 55% × 75%, the practitioner's face ≈ 75% × 40% (in profile). 85% 50%: the
   * 5 : 6 card cuts the frame's sides (≈ 4%) mostly from the blinds on the left, so the
   * practitioner's face stays whole at the right edge.
   */
  behandlingSkinboosterSide: {
    src: "/images/fillox/behandling-skinbooster-side.jpg",
    alt: "Behandler med sorte handsker giver en klient en skinbooster-behandling på halsen",
    position: "85% 50%",
    width: 1206,
    height: 1383,
  },
  /**
   * A PRF hair treatment in progress: a practitioner with long blond hair, seen from behind, injects
   * PRF into the scalp of a client who lies in the treatment chair (Drive "PRF - Hår" › IMG_2160.jpg,
   * Alberte 2026-12-03: "Jeg har uploadet nye billeder på drev - … PRF hår"; a screenshot,
   * 1206 × 1583). Crop only: the whole frame, Display P3 → sRGB, metadata stripped, mozjpeg q90.
   * The practitioner's face is not in view, so it reads as no named person; nobody in it is named or
   * guessed. The client's face shows in part (README: her consent must cover the website). A
   * needle in the scalp: the PRF hair page only (not Hårtab for mænd: the client is a woman).
   * Subjects: the syringe at the scalp ≈ 45% × 45%, the client's face ≈ 36% × 47%, the practitioner's
   * gloved hands ≈ 40–52% × 38–62%. 40% 45%: the hands, the syringe and the client's head in the
   * 768–1023px strip; from 1024px the portrait slot shows the whole frame.
   */
  behandlingPrfHar: {
    src: "/images/fillox/behandling-prf-har.jpg",
    alt: "Behandler med sorte handsker giver en klient i behandlingsstolen PRF-injektioner i hovedbunden",
    position: "40% 45%",
    width: 1206,
    height: 1583,
    share: { src: "/images/fillox/og-behandling-prf-har.jpg", width: 1200, height: 630 },
  },
  /**
   * A woman lying in the treatment chair in a black top, looking up into a white hand mirror she
   * holds: taken right after a lip filler treatment (the owner, 2026-12-03, sent in the chat with
   * the skinbooster photo above: "Og lip filler"). The lip filler hero, at the owner's request;
   * until then the single "after" shots were held back because they read as results. It is never
   * captioned as a result and never part of a before/after pair, and the page's "Før og efter"
   * intro says what an "efter" taken right after treatment shows. The lip filler page and, since
   * 2026-12-03, the home "Lip filler" card (Alberte: "udskiftet billedet ved lip filler med det
   * vedhæftede billede"), nowhere else (check:market rule 23). Crop only (x 12–1932, y 816–2480 of the upright 1932 × 2576 frame, on
   * the upload's 16px JPEG block grid; Display P3 → sRGB, metadata stripped, mozjpeg q90; no
   * retouching, no colour or exposure change, so her lips and skin are the camera's). Cut away on
   * purpose, and never to be shown: the filler brand printed on the back of the mirror (its last
   * grey trace at y ≈ 806 of the frame), the laser device in the top right corner (down to y ≈ 557)
   * and a tattoo on her forearm (first ink at y ≈ 2491). Nobody in it is named or guessed. Subjects:
   * her face ≈ 31–60% × 11–38% (hairline ≈ 9%, lips ≈ 55% × 31%), the mirror's rim across the top
   * right, her hand at the right edge. 47% 12%: the wide strips at 600–1023px keep her hairline
   * and chin (at 30% the top edge cut her forehead at 600–767 and 835–1023px); below 390px and
   * from 1024px the slot shows the photo's full height, so the value changes nothing there.
   */
  klientSpejl: {
    src: "/images/fillox/klient-spejl.jpg",
    alt: "Kvinde ligger i behandlingsstolen og ser sig selv i et hvidt håndspejl",
    position: "47% 12%",
    width: 1920,
    height: 1664,
    share: { src: "/images/fillox/og-klient-spejl.jpg", width: 1200, height: 630 },
  },
  /**
   * A practitioner treating a client who lies in the chair (no product shown): the home hero until
   * 2026-12-03 (Alberte: "i lidt dårlig kvalitet"; `team` since), placed nowhere now.
   * Retouched 2026-12-02 at the owner's request (see "Fillox clothing only" above): her coat is
   * black and carries a FILLOX logo. Unnamed, as every photo here. Redone 2026-12-03: the first
   * version (-2) painted the left edge of her lips and chin black (the owner: "hendes læber flækker
   * … du sku kun ændre farve på trøje + logo"); -3 left a thin white rim under the chin ("lille hvid
   * kant under hendes hage"). Now (-4) her face, the glove and the watch are outside the mask,
   * traced on the original, and every pixel inside her face is the original's; the outermost 1-3 px
   * of the chin, the glove's top and the watch's top, which mixed skin or metal with the WHITE coat,
   * are rebuilt as a mix with the black coat, so no light rim is left. A new file name each time: the image
   * optimizer and browsers cache by URL. Not the ChatGPT version the owner offered the same day:
   * it redraws her face (brows, lashes, lips, skin; half the face pixels differ from the original).
   */
  behandlingKlient: {
    src: "/images/fillox/behandling-klient-4.jpg",
    alt: "Behandler i sort Fillox-tøj og handsker behandler en klient, der ligger i behandlingsstolen",
    position: "45% 62%",
    width: 972,
    height: 1183,
    share: { src: "/images/fillox/og-behandling-klient-4.jpg", width: 972, height: 510 },
  },
  /**
   * An empty treatment room: white chair, plant, round mirror, rose-beige walls. No person, no
   * product: the default category photo and, since 2026-12-03, the fillers category photo (every
   * filler page without its own hero, the fillers page and its share image), also tear trough,
   * næsekorrektion, PRF hair's Polyphil page and the "for mænd" pages.
   */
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
   * (not on the Botox pages or /ny-hos-fillox). The home testimonial (decorative) and, since
   * 2026-12-02, the "Hævelse og blå mærker" post. No share crop: no 1.91 : 1 strip of the portrait
   * shows the armchair, the bouquet and the shelves the alt text names, so the post shares the
   * site's default image (lib/metadata.ts → pageShareImage). 50% 80%: the landscape slot
   * (1024–1600px) shows the whole bouquet, its vase and the table top with the shelves and doorway
   * above; at 55% the bouquet was cut in half at the bottom edge (checked 2026-12-01).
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
   * readable). Products in frame: not on the Botox pages or /ny-hos-fillox. The hero of every
   * skin page (Signatur ansigtsbehandling since 2026-12-01, the others since 2026-12-02) except
   * Skinbooster (`behandlingSkinbooster` since 2026-12-03).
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
  /**
   * A woman, seen from behind, looking at herself in a white hand mirror. /content-creator and a
   * rynkebehandling post; the lip filler hero until 2026-12-03 (`klientSpejl` now) and the home
   * "Skinbooster" card from 2026-12-02 to 2026-12-03 (`behandlingSkinboosterSide` now).
   */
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
   * A practitioner holding a syringe, arms crossed (fillers and skin only). Looks like Alberte's
   * portrait (same shoot, pose, gloves and backdrop; the owner named the deleted `sproejte` as her): never above
   * or beside another named practitioner (it was the lip filler hero over "Din behandler: Annika"
   * until 2026-11-25). Unnamed, as every photo here. The home "Lip filler" card until 2026-12-03
   * (`klientSpejl` since).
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
   * 1x, never in a wide slot such as the blog article header. The rynkebehandling hub's hero and,
   * since 2026-12-02, the /ny-hos-fillox hero (no practitioner is named on either page).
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
   * Four practitioners on and around a white sofa (unnamed). 15%: the wide phone and tablet crops
   * (≈ 1.3–1.9 : 1) keep all four faces, the two standing ones clear of the top edge. The /om-os
   * hero, /ledige-stillinger and, since 2026-12-03, the home hero (Alberte: "Kunne vi eventuelt
   * bruge gruppebilledet i stedet?").
   */
  team: {
    src: "/images/fillox/team.jpg",
    alt: "Fire behandlere i sort Fillox-uniform i og omkring en hvid sofa",
    position: "50% 15%",
    width: 1206,
    height: 1468,
  },
} satisfies Record<string, Photo>;
