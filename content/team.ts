import type { ImageRef, PriceValue, TeamMember, TeamOffer, TeamRosterMember } from "./types";
import { openClinics } from "./clinics";
import { routes } from "./routes";
import { priceCards } from "./prices";
import { getTreatment } from "./treatments";
import { practitionerBookingHref } from "@/lib/booking";
import { formatList } from "@/lib/format";

/**
 * The team in display order (home team grid, /om-os, /behandlere): Tom first (ansvarlig læge),
 * then the others. Every grid shows them as equal cards (the owner, 2026-10-03:
 * "alle ved siden af hinanden i 2 rækker, 3 i hver række"). They are six, so the 3-column grids
 * are two full rows and the 2-column ones three (a short last row would be centred,
 * components/practitioner/teamGrid.ts); no member is `featured` any more.
 *
 * Who is on the team (the owner, 2026-11-25):
 * - Maria and Kubra have left Fillox ("Maria er ikke længere i Fillox … hun er ude", "Kubra er
 *   også ude"): their entries, photos and profiles are gone, /behandlere/maria and
 *   /behandlere/kubra redirect to /behandlere (content/redirects.ts), and the reviews that
 *   named Maria are left out (content/reviews.ts; no review named Kubra).
 * - Simone and Frederikke are new ("vi har fået nye profiler, Simone & Frederikke & Tommy-
 *   afventer deres billeder. men så ved du at der skal være placeholders"; "Tommy = Tom", who is
 *   already here). All that is known about them is the first name, the title, the clinics,
 *   (Alberte, 2026-11-26) the work e-mail, the texts the owner sent (Frederikke's on 2026-12-02,
 *   Simone's on 2026-12-03, word for word in a comment at each entry), their portraits and the
 *   areas they perform (the owner, 2026-12-03), and that is all their entries say: no surname,
 *   education or reviews — do NOT invent any. Until 2026-12-03 they were card-only members
 *   (content/types.ts → TeamCardOnlyMember: a card in the three team grids, the placeholder in the
 *   photo's slot until the portrait arrives, no profile page); since then both have a profile
 *   page, so nobody is card-only now. See "A new member" at the end of this comment for the
 *   steps the next new member takes.
 * - Titles ("tom er self læge mm men de andre skriver vi bare kosmetiske sygeplejerske"): Tom
 *   is the doctor, and more than that ("tror også hans titel er lidt mere end bare læge":
 *   ansvarlig læge, grundlægger, daglig leder; sources at his entry); everyone else is
 *   `nurse` below: "Kosmetisk sygeplejerske" as `title` AND as the cards' `role` (Alberte
 *   2026-11-26, forwarded by the owner: "Skift titlen Sygeplejerske til Kosmetisk sygeplejerske";
 *   the role was "Sygeplejerske"). That also answered Alberte's profession, which the live site
 *   never gave. Alberte and Annika have a responsibility after it (`nurseWith`; Alberte
 *   2026-11-26: "Tilføj Klinikansvarlig på min profil og Faglig ansvarlig på Annikas profil").
 * - Clinics (the owner, 2026-11-25: "Frederikke = Østerbro / Simone = city2 og Amager / Mike = frb
 *   og Amager / Annika = Østerbro og city2 / Alberte = FRB"; Alberte's table of 2026-11-26 adds
 *   Frederiksberg for Frederikke): `worksAt` below → `clinicSlugs`. It is the ONLY source of where
 *   someone works: every text that names a practitioner's clinic is built from it, never written
 *   by hand (clinicNames, full names: the booking band; clinicShortList, short names as in the
 *   design: the clinics fact, "Klinik" / "Klinikker", and the clinics line on every team card,
 *   `cardClinics`). Tom
 *   works in every clinic ("Tom er på alle klinikker"): the texts say "alle vores klinikker" /
 *   "Alle klinikker" for him.
 * - Work contact (Alberte 2026-11-26: "Under vores proffer (behandlere) skriv gerne vores arbs.
 *   Mail samt arbs. Instgram"): `email` and `instagram` below, on the profile page (the hero) and,
 *   for a card-only member, on the card (`contactLinks`). Tom has none (none was given).
 *
 * Only Alberte has a full profile design (6alb / ma); the other profiles follow her template
 * (intro, facts, "Sådan arbejder jeg", offers, reviews, booking band) with their own facts.
 * Credentials that are not documented are left out on purpose — do not invent them.
 *
 * Sources (fetched 2026-10-03): the "Ansatte" pop-ups on https://fillox.dk/om-os/ (bio and a
 * personal quote per practitioner; "Fagansvarlig kompetence": Tom Haugland), the price list
 * (https://fillox.dk/priser/: "Næsekorrektion — Udføres af Dr. Tom", "Specialist tillæg —
 * Behandling udført af læge — Efter aftale"), the verified Trustpilot reviews in
 * content/reviews.ts and, for titles and clinics, the owner (above). No live treatment page says
 * who performs it (only the price list does, for næsekorrektion).
 * - Bios are lightly adapted; `quote` is a verbatim excerpt of the practitioner's own quote
 *   (whole sentences). "Sådan arbejder jeg" cards (first person) only rephrase that quote
 *   lightly. Where a card says more than the quote, the profile speaks in the third person
 *   ("Sådan arbejder Tom"): Tom has no quote, so his cards rephrase Fillox's own "Hvorfor vælge
 *   Fillox" on /om-os, which he answers for as ansvarlig læge.
 * - Offers are what each one is documented to perform: Tom his specialty on /om-os
 *   ("ansigtskonturering samt næse- og hagekorrektioner"; /om-os adds "og trådløft", which is not
 *   offered any more (content/redirects.ts), so his texts leave it out too); Annika and Mike their
 *   reviews (Annika: lip filler, Botox, fillers, skinbooster/Sunekos; Mike: lip filler, Botox,
 *   fillers incl. hage); Alberte her profile's skin treatments, kept on the owner's answer (asked
 *   about the treatments on her profile: "ved ikke tjek hvad vi har skrevet tidligere, nok det
 *   hele", 2026-11-25), the injectables her reviews name (lip filler: Qlr, Lisette Nielsen,
 *   Jessica; filler: Jh, who names no area) and rynkebehandling (the owner, 2026-11-25: "ja hun
 *   laver også rynkebehandling"). Names, short texts and prices come
 *   from content/treatments.ts and the price list (content/prices.ts), so they never drift from
 *   /priser; the wrinkle card is `wrinkleOffer` on every nurse's profile (never the product name).
 * - An offer's `treatmentSlug` also makes treatment pages without a practitioner of their own
 *   pick the first member who offers it as "Din behandler" (components/treatment/treatmentView.ts;
 *   a treatment nobody offers shows no practitioner block). So only treatments whose page already
 *   has its practitioner (lip filler → Annika, set on the page itself (content/treatments.ts →
 *   practitionerSlug; the owner, 2026-11-25: "ok"), so Alberte's lip filler offer, the first in
 *   team order, does not take it over; næsekorrektion and tear
 *   trough → Tom (tear trough set on the page since 2026-12-03); skinbooster → Annika, set on the
 *   page since 2026-12-03 (its hero photo shows her); Alberte's other skin offers → Alberte, who
 *   comes first; the rynkebehandling hub is a long-form page and shows no
 *   practitioner, content/types.ts, so the nurses' wrinkle offers pick nobody) carry one; Tom's
 *   chin and contouring offers and the nurses' "Fillers i ansigtet" carry no `treatmentSlug` (since
 *   2026-12-05 they link with `href`, which picks nobody), so kindben,
 *   kæbelinje and hage keep their pages as they are. A card-only member has no offers, so no
 *   treatment page can pick one. Simone's and Frederikke's offers (`newNurseOffers`, 2026-12-03)
 *   are areas: their linked cards (skinbooster, microneedling, the rynkebehandling hub) change no
 *   page, since each already has its practitioner or shows none.
 * - `experience` only where it is documented: Tom (education and roles on /om-os, and "Annika
 *   er uddannet … i Fillox af Dr. Tom"). The others have no dated education on the live site.
 *
 * Customer reviews are not kept here: every profile shows the verified Trustpilot reviews that
 * name the practitioner (content/reviews.ts → reviewSets.practitioners), filled up with general
 * reviews; a profile without a review of its own shows none (Simone and Frederikke today). `profile.reviews` is
 * deprecated and ignored.
 *
 * Card links: every member with a profile has `profile.offers`, so their cards say "Se hvad X
 * tilbyder". A card-only member's card is not a link.
 *
 * Photos (the owner, 2026-11-25: new portraits of Tom, Alberte, Annika and Mike, "fjern de
 * nuværende billeder"): public/images/team/<slug>-2026.jpg, re-encoded from the clinic's Drive
 * originals (sRGB, no metadata, never upscaled; new names so no CDN serves the old files; the
 * originals are no larger; mozjpeg q86, the share crops q84). They replaced their mood copies
 * (public/images/fillox/behandler-portraet-1.jpg = Alberte, -2.jpg = Annika, tom-klinik.jpg,
 * mike-klinik.jpg), so each photo is now only a portrait (content/photos.ts → People). Tom's was
 * replaced again on 2026-12-02 (Alberte): tom-2026-12.jpg (share crop og-tom-2026-12.jpg), new
 * names for the same reason; Alberte's, Annika's and Mike's are still <slug>-2026.jpg.
 * Each has a link-preview crop (`share`, og-<file>.jpg, ≈ 1.91 : 1 cut at the face) for the
 * profile's og:image. Nobody else in the clinic's photos is identified (content/photos.ts): a
 * photo of someone else is never a stand-in for a member whose photo has not arrived.
 *
 * Image crops: every slot frames the face from the face table at the bottom (framedPortrait), so
 * faces sit on one eye line and at one size: `image` (the default crop: avatars, the men's page
 * cards) and `crops.about` are the 4:5 team-card crop (teamSlots.portrait); the components ask for
 * the squarer one (teamSlots.square), the profile row (teamSlots.row), the "Din behandler" crops on
 * treatment pages and the profile hero's own. The design's stored crops (s6alb-hero, s6bx-annika)
 * were for the old photos and are gone.
 *
 * A new member (README → "Før lancering" → "Nye behandlere" has the same steps in Danish):
 * 1. Photo: put the file in public/images/team/ (a portrait, about 4:5 or squarer, sRGB, metadata
 *    stripped, at least 1000px wide; crop a landscape original first).
 * 2. Set `image` (src, alt "<Navn>, kosmetisk sygeplejerske hos Fillox", width, height) and add a
 *    row to `faces` (how to measure is described there). The cards then show the photo in place
 *    of the placeholder; the member is still card-only (no page, no link).
 * 3. When the texts arrive: add `profile` (intro, facts with worksInFact, offers, booking band),
 *    `link`, `bookingHref`, `bio` / `bioShort` / `quote` and `image.share` (og-<file>.jpg), as on
 *    the entries above. That creates /behandlere/<slug>, puts it in the sitemap and turns the
 *    cards into links. `npm run check:market` (rule 16) fails on a half-finished entry.
 *    A text can come before the rest (Frederikke, 2026-12-02; Simone, 2026-12-03): `bio` /
 *    `bioShort` / `quote` then go on the card-only member, whose cards on /om-os and /behandlere
 *    show them as the others', and the whole text waits in `profileText` for the profile page,
 *    which also needs the treatments the member performs (the facts and the "Sådan arbejder jeg"
 *    cards are written from the text, as the others' are from their quotes); write the profile
 *    from it, keep the text word for word in a comment at the entry, and drop the field (done
 *    for both on 2026-12-03).
 */

const profileHref = (slug: string) => `${routes.practitioners}/${slug}`;
/** Booking link that preselects a practitioner: /booking?behandler=<slug> (lib/booking.ts). */
const bookWith = practitionerBookingHref;

/**
 * Where each practitioner works: content/clinics.ts slugs (the owner, 2026-11-25: "Frederikke =
 * Østerbro / Simone = city2 og Amager / Mike = frb og Amager / Annika = Østerbro og city2 /
 * Alberte = FRB"). Alberte's table of 2026-11-26 (forwarded by the owner; "Behandler /
 * Afdelinger": "Mike: Frederiksberg og Amager", "Simone: Amager og City2", "Frederikke: Østerbro og
 * Frederiksberg", "Annika: Østerbro og City2", "Alberte: Frederiksberg") agrees, except that it
 * adds Frederiksberg for Frederikke. Order: the owner's where the two agree (Simone: City2
 * first), Alberte's for Frederikke. Each member's `clinicSlugs` is its row, and every text that
 * names a practitioner's clinic is built from `clinicSlugs` (clinicNames, clinicShortList), so a
 * change here changes them all.
 */
const worksAt = {
  // The owner, 2026-11-25: "Tom er på alle klinikker" — every open clinic, so a new clinic includes
  // him too.
  tom: openClinics.map((clinic) => clinic.slug),
  alberte: ["frederiksberg"],
  annika: ["osterbro", "city2"],
  mike: ["frederiksberg", "amager-centret"],
  simone: ["city2", "amager-centret"],
  // Frederiksberg: Alberte 2026-11-26 ("Frederikke: Østerbro og Frederiksberg").
  frederikke: ["osterbro", "frederiksberg"],
} satisfies Record<string, string[]>;

/**
 * Members whose clinics are not known, so they have no `clinicSlugs` and no text about where they
 * work. Everyone else must have at least one clinic (npm run check:market, rule 17).
 */
// Empty since the owner answered for Tom (2026-11-25: "Tom er på alle klinikker").
export const clinicsUnknown: readonly string[] = [];

/** An open clinic (content/clinics.ts). Throws on an unknown or closed clinic. */
function openClinic(slug: string) {
  const clinic = openClinics.find((c) => c.slug === slug);
  if (!clinic) throw new Error(`team: no open clinic "${slug}" (content/clinics.ts)`);
  return clinic;
}

/** Whether `clinicSlugs` is every open clinic (Tom): the texts then say so instead of a list. */
const worksEverywhere = (clinicSlugs: readonly string[]) =>
  openClinics.length > 1 && openClinics.every((clinic) => clinicSlugs.includes(clinic.slug));

/** Wording for a practitioner who works in every open clinic. */
// TODO: copy review
const everyClinic = { sentence: "alle vores klinikker", fact: "Alle klinikker" };

/**
 * Where a practitioner works, as a sentence's text, from `clinicSlugs`: "Fillox Østerbro og Fillox
 * City2" (the clinics' full names in the given order, joined the Danish way; "alle vores klinikker"
 * for someone in every open clinic). Every sentence that
 * states a practitioner's clinic goes through it (the booking band); the clinics fact and the
 * cards' clinics line use clinicShortList. Throws on an empty list or an unknown clinic.
 */
export function clinicNames(clinicSlugs: readonly string[]): string {
  if (!clinicSlugs.length) throw new Error("team: clinicNames() needs at least one clinic");
  clinicSlugs.forEach(openClinic);
  if (worksEverywhere(clinicSlugs)) return everyClinic.sentence;
  return formatList(clinicSlugs.map((slug) => openClinic(slug).fullName));
}

/**
 * The clinics fact's value ("Klinik" / "Klinikker"), from `clinicSlugs`: the clinics' short names joined with "&", as
 * in the design (6alb / ma: "City2 & Amager") and the other fact values ("Dine ønsker & behov"),
 * e.g. "Frederiksberg & Amager Centret" ("Alle klinikker" for someone in every open clinic). A name never breaks inside (no-break spaces), so a value
 * on two lines breaks between clinics. Throws on an empty list or an unknown clinic.
 */
export function clinicShortList(clinicSlugs: readonly string[]): string {
  if (!clinicSlugs.length) throw new Error("team: clinicShortList() needs at least one clinic");
  clinicSlugs.forEach(openClinic);
  if (worksEverywhere(clinicSlugs)) return everyClinic.fact;
  const names = clinicSlugs.map((slug) => openClinic(slug).name.replace(/ /g, " "));
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
}

/**
 * Label of where a practitioner works: the profile's fact card, and the cards' clinics line
 * (visually hidden there). "Klinik" for one clinic, "Klinikker" for several (2026-12-04; the
 * design's "Arbejder i" needs "på" before Frederiksberg and Østerbro but "i" before City2).
 */
const worksInLabel = (clinicSlugs: readonly string[]) => (clinicSlugs.length === 1 ? "Klinik" : "Klinikker");

/** The profile's clinics fact card (6alb's first fact), e.g. "Klinikker · Frederiksberg & Amager Centret". */
const worksInFact = (clinicSlugs: readonly string[]) => ({ label: worksInLabel(clinicSlugs), value: clinicShortList(clinicSlugs) });

/**
 * The clinics line of a team card (home, /om-os, /behandlere), from `clinicSlugs`: `label` "Klinik"
 * / "Klinikker" (worksInLabel; read by screen readers only: the line sits under the title) and
 * `value`, the clinics fact's text ("Frederiksberg & Amager Centret", "Alle klinikker"). Undefined for a member whose
 * clinics are not known (clinicsUnknown). Alberte 2026-11-26 (forwarded by the owner): "Vis også,
 * hvilke afdelinger hver behandler er tilknyttet."
 */
export function cardClinics(member: Pick<TeamRosterMember, "clinicSlugs">): { label: string; value: string } | undefined {
  return member.clinicSlugs?.length ? { label: worksInLabel(member.clinicSlugs), value: clinicShortList(member.clinicSlugs) } : undefined;
}

/** "@fillox.alberte" from "https://www.instagram.com/fillox.alberte/". */
export const instagramHandle = (url: string) => `@${new URL(url).pathname.replaceAll("/", "")}`;

/** One work contact of a practitioner: `kind` picks the label ("E-mail" / "Instagram"), `text` is shown. */
export type ContactLink = { kind: "email" | "instagram"; text: string; href: string };

/**
 * A practitioner's work contact (`email`, `instagram`) as links: the address (mailto:) and the
 * Instagram handle ("@fillox.mike", linking to the profile). Empty for a member without any
 * (Tom). Shown in the profile hero and on a card-only member's card.
 */
export function contactLinks(member: Pick<TeamRosterMember, "email" | "instagram">): ContactLink[] {
  return [
    ...(member.email ? [{ kind: "email" as const, text: member.email, href: `mailto:${member.email}` }] : []),
    ...(member.instagram ? [{ kind: "instagram" as const, text: instagramHandle(member.instagram), href: member.instagram }] : []),
  ];
}

/**
 * "Du møder Annika i Fillox Østerbro og Fillox City2.": the one sentence that says where to find
 * a practitioner. It opens the booking band of a profile.
 */
// TODO: copy review (the wording; the clinics are the owner's)
const meetAt = (name: string, clinicSlugs: readonly string[]) => `Du møder ${name} i ${clinicNames(clinicSlugs)}.`;

/** Booking band text of a profile: where the practitioner works, then the free consultation. */
// TODO: copy review
const bookingText = (name: string, clinicSlugs: readonly string[]) =>
  `${meetAt(name, clinicSlugs)} Første konsultation er altid gratis.`;

/**
 * Title of everyone but Tom (the owner, 2026-11-25: "de andre skriver vi bare kosmetiske
 * sygeplejerske"): `title` on /om-os, /behandlere and the profile (also the structured data's
 * jobTitle), `role` on the home cards. The role was "Sygeplejerske" until Alberte 2026-11-26
 * (forwarded by the owner): "Skift titlen Sygeplejerske til Kosmetisk sygeplejerske".
 */
// TODO: copy review (2026-11-26, Alberte)
const nurse = { role: "Kosmetisk sygeplejerske", title: "Kosmetisk sygeplejerske" } as const;

/**
 * A nurse with a responsibility in Fillox, after the title: "Kosmetisk sygeplejerske ·
 * Klinikansvarlig" (`title`: /om-os, /behandlere, the profile and its jobTitle, the men's page). The
 * home cards show the short `role` ("Kosmetisk sygeplejerske") with `responsibility` as a second
 * line under it (Alberte put "Tilføj Klinikansvarlig på min profil og Faglig ansvarlig på Annikas
 * profil" under "Forsiden › Mød dine behandlere"; until 2026-11-27 the home cards showed the role
 * only). Treatment pages' "Din behandler" heading takes the part before " · "
 * (components/treatment/treatmentView.ts).
 */
// TODO: copy review (2026-11-27, Alberte)
const nurseWith = (responsibility: string) => ({
  ...nurse,
  title: `${nurse.title} · ${responsibility}`,
  responsibility,
});

/** Amounts of the price-list rows (content/prices.ts) tagged with any of `slugs`. */
function listAmounts(slugs: string[]): number[] {
  const amounts = priceCards.flatMap((card) =>
    card.rows.flatMap((r) =>
      r.treatmentSlug && slugs.includes(r.treatmentSlug) && r.price.kind === "amount" ? [r.price.amount] : [],
    ),
  );
  if (!amounts.length) throw new Error(`team: no price-list row tagged ${slugs.join(", ")}`);
  return amounts;
}

/** "fra" the lowest list price of `slugs` (an area price, or a treatment with a surcharge on top). */
function fromPrice(...slugs: string[]): PriceValue {
  return { kind: "amount", amount: Math.min(...listAmounts(slugs)), from: true };
}

/**
 * An offer for a treatment with a page: its name and short text (content/treatments.ts) and its
 * list price, "fra" when the price list has more than one price for it. `name` and `description`
 * replace the treatment's own.
 */
function treatmentOffer(slug: string, overrides: Partial<Pick<TeamOffer, "name" | "description" | "price">> = {}): TeamOffer {
  const treatment = getTreatment(slug);
  if (!treatment?.priceFrom) throw new Error(`team: treatment "${slug}" has no "fra" price`);
  const amounts = listAmounts([slug]);
  return {
    name: treatment.name,
    description: treatment.short,
    price: { kind: "amount", amount: treatment.priceFrom, from: new Set(amounts).size > 1 },
    treatmentSlug: slug,
    ...(treatment.detail?.bookingClosed ? { bookingClosed: true as const } : {}),
    ...overrides,
  };
}

/** Price of a "gratis" / "efter aftale" row of the price list's konsultation card. */
function consultationPrice(label: string): PriceValue {
  const row = priceCards.find((c) => c.id === "konsultation")?.rows.find((r) => r.label === label);
  if (!row) throw new Error(`team: no price-list row "${label}"`);
  return row.price;
}

/**
 * Filler areas other than lips (kindben, kæbelinje, hage …), from the "op til 1 ml" price. No
 * `treatmentSlug`: see "Offers" above.
 */
const facialFillers: TeamOffer = {
  name: "Fillers i ansigtet",
  description: "Kindben, kæbelinje og hage formet med hyaluronsyre, pr. område op til 1\u00a0ml.",
  price: fromPrice("kindben", "kaebelinje", "hage"),
  // The title links to the fillers page (a link only: no "Din behandler" effect; TeamOffer → href).
  href: routes.fillers,
};

/**
 * Wrinkle treatment as a priced offer, under the hub's name ("Rynkebehandling"), not the brand
 * name. Botox is a prescription medicine, and a priced "Botox" card right above customer
 * testimonials can count as advertising it to the public (content/reviews.ts header,
 * `treatmentsWithoutReviews`). The card links to the rynkebehandling hub. Open legal question for
 * the owner: README → "Før lancering" → "Anmeldelser og Botox".
 */
const wrinkleOffer: TeamOffer = treatmentOffer("rynkebehandling");

/** "Gratis konsultation" card (price list: "Fillerkonsultation, 30 min, v. kosmetisk sygeplejerske"). */
const consultationOffer = (name: string): TeamOffer => ({
  name: "Gratis konsultation",
  description: `Usikker på, hvad du har brug for? ${name} hjælper dig med en plan.`,
  price: consultationPrice("Fillerkonsultation"),
});

/** "Gratis kontrol" card (price list: "Kontrol efter behandling, valgfri, ca. 14 dage efter"). */
const followUpOffer: TeamOffer = {
  name: "Gratis kontrol",
  description: "Valgfri kontrol cirka 14 dage efter din behandling.",
  price: consultationPrice("Kontrol efter behandling"),
};

/**
 * Fillers as an area, naming no part of the face: Simone and Frederikke perform fillers "undtaget
 * bestemt[e]" ones (the owner, 2026-12-03), and which ones is not known. The description is the
 * fillers page's own phrase ("diskrete forbedringer, der fremhæver dine naturlige træk",
 * content/pages/fillers.ts), the price the price list's lowest filler price (næsekorrektion, the
 * doctor's, and tear trough, also Tom's, left out): 999 kr is lip filler 0,3 ml, as "Fillers fra
 * 999 kr" elsewhere on the site.
 * If lip filler turns out to be one of the exceptions, the card's price must follow (README; the
 * same goes for the skinbooster card's 1.499 kr, Ejal40, and the wrinkle card's 799 kr). No
 * `treatmentSlug`: see "Offers" above.
 */
const fillersInGeneral: TeamOffer = {
  name: "Fillers",
  description: "Diskrete forbedringer, der fremhæver dine naturlige træk.",
  // The title links to the fillers page (a link only; TeamOffer → href).
  href: routes.fillers,
  // Not tear trough and næsekorrektion: Tom's alone (otherwise the price list's lowest filler price).
  price: fromPrice("lip-filler", "kindben", "kaebelinje", "hage", "linjer-og-folder", "tindinger", "ansigtskonturering"),
};

/**
 * What Simone and Frederikke offer (the owner, 2026-12-03: "De begge udfører filler/skinbooster,
 * botox, laser (når det kommer) og microneedling - så alle områder undtaget bestemt filler/botox og
 * skinboster behandlinger"): one card per AREA, since the exceptions are not known (README asks):
 * fillers without an area, rynkebehandling under the hub's name (`wrinkleOffer`, never the product
 * name), skinbooster and microneedling with their pages' own one-liners, then the free
 * consultation and follow-up. Six cards: two rows of three. Laser is not here until the owner
 * says it has come ("når det kommer"; laser takes no bookings until Fillox's registration for it is in place, README). The linked cards change no page's "Din behandler": skinbooster names Annika
 * on the page, Alberte comes first for microneedling, and the rynkebehandling hub shows nobody.
 */
const newNurseOffers = (name: string): TeamOffer[] => [
  fillersInGeneral,
  wrinkleOffer,
  treatmentOffer("skinbooster"),
  treatmentOffer("microneedling"),
  consultationOffer(name),
  followUpOffer,
];

/** Offers section heading and buttons, e.g. "Det tilbyder Annika dig" / "Book hos Annika". */
const offersCopy = (name: string) => ({
  eyebrow: "Behandlinger",
  title: `Det tilbyder ${name} dig`,
  ctaLabel: `Book hos ${name}`,
  ctaLabelShort: "Book",
  // On the laser card while laser takes no bookings (2026-12-06; content/prices.ts →
  // laserOnlineBookingNote). TODO: copy review
  closedLabel: "Kan ikke bookes endnu",
});

/** In-page link from the hero to the offers section (practitionerPage.offersId). */
const seeTreatments = { label: "Se behandlinger", href: "#behandlinger" };

/**
 * Where the face sits in a photo, as fractions of the photo's width / height, measured on the
 * file: `x` the nose line, `eyes` and `mouth` the eye and mouth lines.
 */
/**
 * `keep`: the share of the photo's height, from its top, that a face-sized slot must always show
 * (Annika: 0.7, so the FILLOX logo on her chest stays in the card; the owner, 2026-12-02: "prøv at
 * zoom ud af annikas billede på forsiden lidt for at se om logo bliver synlig"). It caps the zoom;
 * since 2026-12-03 her capped size is every face's size (teamSlots), and her eye line sits ≈ 1
 * point higher than the others' (27% of the slot's height vs 28%).
 */
type Face = { x: number; eyes: number; mouth: number; keep?: number };

/**
 * A photo slot to frame a face in: its shape (`aspect`, width / height), the eye line (`eyes`)
 * and, optionally, the eye-to-mouth distance (`face`), both as fractions of the slot height. With
 * `face` the photo is zoomed (never below 1) so every face in that slot is one size.
 */
export type FaceSlot = { aspect: number; eyes: number; face?: number };

/**
 * The same headroom and face size, relative to the slot's WIDTH, in a slot of another shape: the
 * eye line sits as far below the top edge and the face is as wide as in `slot`.
 */
const reshape = (slot: Required<FaceSlot>, aspect: number): Required<FaceSlot> => ({
  aspect,
  eyes: (slot.eyes * aspect) / slot.aspect,
  face: (slot.face * aspect) / slot.aspect,
});

/**
 * Team-card slots. Every card in a grid uses one of them for every member, so faces sit on one
 * line and at one size.
 * - `portrait` (4:5): the /om-os and /behandlere cards from 768px and the home scroll row below
 *   768px. Eye-to-mouth 12.5% of the height, the photos zoomed to that size: Annika's face size,
 *   since 2026-12-03 everyone's (Alberte, forwarded by the owner: "Jeg vil gerne have, at
 *   portrætterne fremstår mere ensartede, både i forhold til beskæring, placering og størrelse …
 *   Toms billede skal zoomes lidt ind … Mit billede … minimalt … Mikes billede skal zoomes lidt ind
 *   og centreres bedre … Simones og Frederikkes billeder skal zoomes ind"; she asked nothing of
 *   Annika's). Until then 10.9%, the face of a half-length portrait at zoom 1, and Annika's photo,
 *   cut just above her hair, was drawn ≈ 15% larger than the others to reach the eye line.
 * - `square` (33:34, the mo cards' 330 × 340): the home grid from 768px (a shorter section, see
 *   components/home/Team.tsx) and the /om-os and /behandlere cards below 768px. The same eye line
 *   and face size as `portrait`, relative to the slot's height (since 2026-12-03, see below).
 * - `row` (190:268): the profile page's "Mød resten af teamet" row from 768px
 *   (components/practitioner/TeamRow.tsx). Same headroom and face width as `portrait`.
 * The components draw the slots with `aspect-[4/5]` / `aspect-[33/34]` / `aspect-[190/268]`; keep
 * them in step. A member without a photo gets the placeholder in the same slots
 * (components/practitioner/PortraitPlaceholder), so nothing moves when the photo arrives.
 */
const PORTRAIT_SLOT: Required<FaceSlot> = { aspect: 4 / 5, eyes: 0.28, face: 0.125 };
export const teamSlots = {
  portrait: PORTRAIT_SLOT,
  // The portrait slot's numbers relative to the slot's HEIGHT (eye line 28%, face 12.5%), not
  // reshaped by width, since 2026-12-03: reshaped from the new 12.5%, the square would ask for a
  // 15.2% face that Annika's `keep` cap (≈ 12.5%) cannot reach (her face 18% smaller than the five
  // others' in the home grid; with the 10.9% portrait face until then, ≈ 6% smaller). Height-relative, all six are 12.5% on one line (Mike and Annika with ≈ 2% headroom).
  square: { ...PORTRAIT_SLOT, aspect: 33 / 34 },
  row: reshape(PORTRAIT_SLOT, 190 / 268),
} as const;

const pct = (n: number) => `${Math.round(n * 1000) / 10}%`;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * How many times wider than its slot `image` is drawn (object-fit: cover × zoom): 1 for a photo
 * narrower than the slot, more for a wider one. `sizes` multiplies the slot width by it, so a
 * cropped photo is still downloaded sharp.
 */
export function drawnWidthScale(image: ImageRef, aspect: number): number {
  const cover = image.width && image.height ? Math.max(1, image.width / image.height / aspect) : 1;
  return cover * (image.zoom ?? 1);
}

/**
 * The crop of `image` (object-position, and zoom when the slot sets a face size) that frames
 * `face` in `slot`: nose line at 50%, eye line at `slot.eyes`, whatever the photo's shape.
 *
 * object-fit: cover fits the photo to the slot along one axis (the "fitted" one: its width when
 * the photo is narrower than the slot, else its height) and overflows along the other by D (the
 * photo's size there, in slot units). object-position p is also the transform-origin of the zoom
 * z, so a point at fraction u of the photo lands at
 *   fitted axis:   z·u + p·(1 − z)
 *   other axis:    z·u·D + p·(1 − z·D)
 * of the slot. Solving for p places the nose and eye lines (clamped to the photo's edges).
 *
 * In a slot with a face size, the zoom also grows (a little past that size) when the photo's
 * edge keeps the eye line more than 1% off `slot.eyes` at p = 0 or 1: Annika's photo is cut just
 * above her hair, so her eyes sit high in it, and her portrait was drawn ≈ 15% larger than the
 * others to bring them down to the common eye line.
 */
function faceCrop(image: ImageRef & { width: number; height: number }, face: Face, slot: FaceSlot): ImageRef {
  const ratio = image.width / image.height;
  const byWidth = ratio < slot.aspect;
  const overflow = byWidth ? slot.aspect / ratio : ratio / slot.aspect;
  const photoHeight = byWidth ? overflow : 1; // the photo's height in slot heights, before zoom
  const ceil2 = (n: number) => Math.ceil(n * 100 - 1e-9) / 100;
  let zoom = slot.face ? Math.max(1, Math.round((slot.face / ((face.mouth - face.eyes) * photoHeight)) * 100) / 100) : 1;
  if (slot.face) {
    const tolerance = 0.01;
    // The eye line's lowest place (p = 0: the photo's top edge on the slot's) and highest (p = 1).
    if (zoom * face.eyes * photoHeight < slot.eyes - tolerance) {
      zoom = ceil2((slot.eyes - tolerance) / (face.eyes * photoHeight));
    }
    if (1 - zoom * photoHeight * (1 - face.eyes) > slot.eyes + tolerance) {
      zoom = ceil2((1 - slot.eyes - tolerance) / (photoHeight * (1 - face.eyes)));
    }
  }
  if (slot.face && face.keep) {
    // Never crop below `keep` of the photo's height (see Face.keep).
    zoom = Math.max(1, Math.min(zoom, Math.floor((1 / (face.keep * photoHeight)) * 100) / 100));
  }
  const place = (target: number, u: number, fitted: boolean, exact: number) => {
    const d = fitted ? 1 : overflow;
    const k = 1 - zoom * d;
    // Zoom 1 on an axis the photo fills exactly: the position doesn't matter in this slot (within
    // 1%, the photo can only move by that much). It does in a frame of another shape that draws
    // the same crop (the profile hero below 640px gets wider than tall): `exact` is the centre
    // horizontally and the photo's top vertically, so the head is never cut there.
    return Math.abs(k) < 0.01 ? exact : clamp01((target - zoom * u * d) / k);
  };
  const x = place(0.5, face.x, byWidth, 0.5);
  const y = place(slot.eyes, face.eyes, !byWidth, 0);
  return { ...image, position: `${pct(x)} ${pct(y)}`, zoom: zoom === 1 ? undefined : zoom };
}

/**
 * The price list's "Specialist-tillæg (behandling v. læge) · valgfrit · efter aftale"
 * (content/prices.ts → konsultation), said where Tom's "fra" prices are shown: under his
 * offers (every width). Not for næsekorrektion and (since 2026-12-03) tear
 * trough: their price-list rows are already the price with him ("Næsekorrektion · op til 1 ml, v. Tom (læge) · 3.999 kr";
 * live fillox.dk/priser: "Næsekorrektion — Udføres af Dr. Tom"). The owner (2026-11-26), asked whether
 * the surcharge also applies to næsekorrektion: "lad 9 bliv som det er medmindre det står i
 * priserne". Before: "Behandling hos læge har et specialist-tillæg efter aftale." (read as if it
 * applied to all three of his offers). "hos læge", not his name (until 2026-11-28 the booking
 * band said it too, right after its "Du møder …" sentence). TODO: copy review
 */
// Tear trough since 2026-12-03: its price is his (the owner: "bare skriv den pris du siger, så
// kigger vi på det").
const DOCTOR_SURCHARGE =
  "Prisen på næsekorrektion og tear trough gælder behandling hos læge. Ved de andre behandlinger har behandling hos læge et specialist-tillæg efter aftale.";

const members: TeamRosterMember[] = [
  {
    slug: "tom",
    name: "Tom",
    fullName: "Tom Haugland",
    // More than "læge" (the owner, 2026-11-25: "tror også hans titel er lidt mere end bare læge"):
    // "grundlægger af Fillox" (the owner's new Om Fillox text, content/pages/about.ts), "daglig
    // leder i Fillox-kæden" and "Fagligt ansvarlig er æstetisk læge Tom Haugland" (fillox.dk/om-os,
    // also fillox.no/om-oss). The cards show `role`; /om-os, /behandlere and his profile `title`.
    // "Ansvarlig læge", and "Tom" without "Dr." everywhere (the owner, 2026-11-30: "drop dr. tom.
    // Tom så tittlen som ansvarlig læge osv osv"; it was "Æstetisk læge" and "Dr. Tom").
    role: "Ansvarlig læge & grundlægger",
    title: "Ansvarlig læge · Grundlægger & daglig leder",
    // Below 768px (profile eyebrow, /om-os and /behandlere cards): the title on one line at 390px.
    titleShort: "Ansvarlig læge & grundlægger",
    clinicSlugs: worksAt.tom,
    // Grey-beige uniform against a plain backdrop: the new portrait from Alberte (2026-12-02,
    // Drive "Medarbejder - portræt billede": "Udskift portrættet af Tom med det nye billede, der
    // ligger i den delte mappe"). It replaced the photo of him in the clinic (tom-2026.jpg,
    // 2026-11-25), which is deleted. The first file, IMG_2123, had "Dr. Hegsiberg" embroidered
    // under the FILLOX logo; Alberte then supplied a corrected file of the same shot whose
    // embroidery reads "FILLOX® Dr. Haugland" (tom-dr-haugland.png, 1024 × 1536, the same framing
    // pixel for pixel), used as it is: no retouching. The embroidery is part of the photo, not
    // site text (his texts say "Tom", never "Dr. Tom"). Its C2PA data says it was made with
    // ChatGPT (gpt-image) on 2026-12-02 from that photo (README → "Toms portræt"). Cut to
    // 1024 × 1128 from the top (the original's lower 408px, his hands in his pockets, are left
    // out), so it is about as square as the others (0.91 : 1) and every slot frames it as theirs:
    // a 2:3 file was drawn whole in the tall "Din behandler" slots at 768–1279px, with a smaller
    // face higher up than the others'. sRGB (the file has no profile), metadata stripped, not
    // upscaled; the share crop is 1024 × 536 from row 60 of the full file.
    // Also the /om-os doctor section's photo, there unzoomed (content/pages/about.ts).
    image: {
      src: "/images/team/tom-2026-12.jpg",
      alt: "Tom Haugland, ansvarlig læge hos Fillox",
      width: 1024,
      height: 1128,
      share: { src: "/images/team/og-tom-2026-12.jpg", width: 1024, height: 536 },
    },
    // Also the "Din behandler" text on /behandlinger/naesekorrektion (no practitionerText there)
    // and his card on / and /behandlere. Shortened 2026-11-28 (owner: "føler tekst på om os er
    // for langt … minimere det med 10-20%"; his was the long card in the /om-os team grid): the
    // same six facts, "Fillox" once in place of three times; previous wording in git at b29c5df.
    // The other members' bio and bioShort are under 200 characters and unchanged.
    // TODO: copy review (2026-11-28, shortened)
    // "Næsekorrektion og tear trough udføres af ham." since 2026-12-03 (Alberte: tear trough
    // "udelukkende udføres af Tom"); was "Næsekorrektioner udføres af ham."
    bio: "Tom er uddannet læge i Oslo, grundlægger af Fillox, daglig leder i kæden og ansvarlig læge. Hans specialområde er ansigtskonturering samt næse- og hagekorrektioner med hyaluronsyrefillers. Næsekorrektion og tear trough udføres af ham.",
    // Below 768px. Shortened 2026-11-28 with the bio: it was four lines at 390px (the other cards
    // have two) with "hagekorrektioner." alone on the last; the specialty reads as his profile's
    // fact card did until 2026-11-30 ("Ansigtskonturering, næse & hage"). Previous wording in git at b29c5df.
    // TODO: copy review (2026-11-28, shortened)
    bioShort:
      "Uddannet læge i Oslo, grundlægger af Fillox og ansvarlig læge. Specialområde: ansigtskonturering, næse og hage.",
    link: { label: "Se hvad Tom tilbyder", href: profileHref("tom") },
    bookingHref: bookWith("tom"),
    profile: {
      intro:
        "Tom er uddannet læge i Oslo, grundlægger af Fillox og daglig leder i Fillox-kæden. Hans specialområde er ansigtskonturering samt næse- og hagekorrektioner med hyaluronsyrefillers.",
      introShort:
        "Tom er uddannet læge i Oslo, grundlægger og daglig leder af Fillox. Specialområde: ansigtskonturering samt næse- og hagekorrektioner.",
      primaryCta: { label: "Book tid hos Tom", href: bookWith("tom") },
      secondaryCta: seeTreatments,
      // The clinics fact first, as on the other profiles; "Uddannet: Læge i Oslo" gave it its place
      // (the intro and "Uddannelse & ansvar" still say it). "Fokus: Ansigtskonturering" was
      // "Specialområde: Ansigtskonturering, næse & hage" until 2026-11-30: two lines on phones and up
      // to 1430px, where every other fact takes one; næse and hage stay in the intro and his offer
      // cards (README proposal, 29/11). "Fokus" as on the other profiles: "Specialområde" with only
      // part of it sat right under the intro's "Hans specialområde er …" (introShort: "Specialområde:").
      facts: [
        worksInFact(worksAt.tom),
        { label: "Fokus", value: "Ansigtskonturering" },
        { label: "Rolle", value: "Ansvarlig læge" },
      ],
      // TODO: copy review (owner): Tom has no quote of his own on the live site. These rephrase
      // "Hvorfor vælge Fillox" on /om-os: "en kombination af stærk faglig kompetence og en evne til
      // at udtrykke sig både kunstnerisk og æstetisk", "personligt tilpasset din ansigtsanatomi og
      // dine forventninger til et smukt resultat", "en solid vurdering forud for behandlingen".
      approach: {
        eyebrow: "Sådan arbejder Tom",
        title: "Det kan du regne med hos Tom",
        items: [
          {
            title: "Faglighed og æstetik",
            text: "Et godt resultat kræver både stærk faglig kompetence og sans for det æstetiske.",
            textShort: "Stærk faglig kompetence og sans for det æstetiske.",
          },
          {
            title: "Tilpasset dit ansigt",
            text: "Den bedste behandling er personligt tilpasset din ansigtsanatomi og dine forventninger til et smukt resultat.",
            textShort: "Behandlingen tilpasses din ansigtsanatomi og dine ønsker.",
          },
          {
            title: "En solid vurdering",
            text: "Du får altid en solid vurdering, før du bliver behandlet, så du ved, hvad der giver mening for dig.",
            // "før behandlingen." stays together (no-break space): at 16px it left "behandlingen." alone.
            textShort: "Du får altid en solid vurdering før\u00a0behandlingen.",
          },
        ],
      },
      // His specialty on /om-os. Prices are "fra": a doctor's treatment has the price list's
      // specialist-tillæg on top ("efter aftale"), except næsekorrektion and tear trough,
      // whose prices are already his (DOCTOR_SURCHARGE), said under the cards (`note`, every width). Hage and the contouring
      // areas are unlinked (see "Offers" in the header).
      offers: {
        ...offersCopy("Tom"),
        note: DOCTOR_SURCHARGE,
        items: [
          treatmentOffer("naesekorrektion", {
            description: "Ujævnheder på næseryggen og formen på næsespidsen, rettet med filler uden kirurgi.",
            price: fromPrice("naesekorrektion"),
          }),
          // His alone since 2026-12-03 (Alberte: "Det skal fremgå, at denne behandling udelukkende
          // udføres af Tom"); the page names him (content/treatments.ts → practitionerSlug). Its
          // price is his, as næsekorrektion's (the owner, 2026-12-03: "bare skriv den pris du siger";
          // the note under the cards, DOCTOR_SURCHARGE). TODO: copy review (2026-12-03, Alberte)
          treatmentOffer("tear-trough", {
            description: "Filler under øjnene, der kan genskabe tabt volumen og give en blødere overgang til kinderne.",
            price: fromPrice("tear-trough"),
          }),
          {
            name: "Hagekorrektion",
            description: "Mere form og balance i profilen med hyaluronsyrefiller.",
            price: fromPrice("hage"),
            // A link only (TeamOffer → href): the hage page keeps its own "Din behandler".
            href: `${routes.treatments}/hage`,
          },
          // Was "Ansigtskonturering" until 2026-11-30: next to "fra 1.699 kr" (the kindben / kæbelinje
          // area price) it read as the price list's "Ansigtskonturering · 4 ml" (3.999 kr) and the
          // Fillox Signatur page (/behandlinger/ansigtskonturering, fra 3.999 kr). No amount changed.
          {
            name: "Kindben og kæbelinje",
            description: "Formet med hyaluronsyrefiller, pr. område eller 4 ml samlet.",
            price: fromPrice("kindben", "kaebelinje"),
            // A link only (TeamOffer → href), to the first of the two areas.
            href: `${routes.treatments}/kindben`,
          },
        ],
      },
      // /om-os: "uddannet læge i Oslo og … daglig leder i Fillox-kæden", "Fagligt ansvarlig er
      // æstetisk læge Tom Haugland", "Annika er uddannet kosmetisk sygeplejske i Fillox af Dr.
      // Tom"; /priser: "Næsekorrektion — Udføres af Dr. Tom"; the owner's new Om Fillox text
      // (content/pages/about.ts): "grundlægger af Fillox", "står for intern undervisning",
      // "international underviser". No years are documented.
      experience: {
        title: "Uddannelse & ansvar",
        items: [
          { period: "Uddannelse", text: "Uddannet læge i Oslo." },
          { period: "Ledelse", text: "Grundlægger af Fillox og daglig leder i Fillox-kæden." },
          // "Ansvar" at every width since 2026-11-30 (was "Fagligt ansvar" from 768px, with his old
          // title "Fagligt ansvarlig læge").
          { period: "Ansvar", text: "Ansvarlig læge i Fillox. Næsekorrektion og tear trough udføres af Tom." },
          {
            period: "Undervisning",
            text: "Står for den interne undervisning i Fillox og underviser også internationalt. Har blandt andet uddannet Annika som kosmetisk sygeplejerske.",
          },
        ],
      },
      booking: {
        title: "Book tid hos Tom",
        // 2026-11-28 content check: without DOCTOR_SURCHARGE (it stands under the price cards,
        // offers.note; this band shows no prices). TODO: copy review
        text: meetAt("Tom", worksAt.tom),
        cta: { label: "Book tid hos Tom", href: bookWith("tom") },
      },
    },
  },
  {
    slug: "alberte",
    name: "Alberte",
    // The owner (2026-11-25): Alberte is a kosmetisk sygeplejerske and works at Frederiksberg
    // (the live site gave her no title and no clinic). Klinikansvarlig: Alberte 2026-11-26
    // (forwarded by the owner), "Tilføj Klinikansvarlig på min profil".
    // TODO: copy review (2026-11-26, Alberte)
    ...nurseWith("Klinikansvarlig"),
    // Work contact: Alberte 2026-11-26 ("Alberte: Mail: alberte@fillox.dk & instagram: Fillox.alberte").
    email: "alberte@fillox.dk",
    instagram: "https://www.instagram.com/fillox.alberte/",
    // In black, arms crossed (the owner, 2026-11-25: "alberte har også i hvid man brug den i sort
    // det bedre"; the white one by the window was a mood photo until 2026-12-02 and is deleted:
    // Annika, "Alle billeder af Alberte i ikke-fillox tøj skal fjernes", content/photos.ts).
    image: {
      src: "/images/team/alberte-2026.jpg",
      alt: "Alberte, kosmetisk sygeplejerske hos Fillox",
      width: 1105,
      height: 1118,
      share: { src: "/images/team/og-alberte-2026.jpg", width: 1105, height: 579 },
    },
    clinicSlugs: worksAt.alberte,
    // What she performs (the offers below): the design's skin treatments (laser, microneedling,
    // skinbooster, ansigtsbehandling, PRF hud), kept on the owner's answer (asked about the
    // treatments on her profile: "ved ikke tjek hvad vi har skrevet tidligere, nok det hele",
    // 2026-11-25); the injectables her own Trustpilot reviews name
    // (content/reviews.ts): lip filler (Qlr "Jeg har fået lavet læber hos Alberte", Lisette Nielsen
    // "et perfekt resultat af mine læber", Jessica "Fik lavet læber hos Alberte") and filler (Jh,
    // about her visits to Alberte: "Jeg har aldrig prøvet hverken filler eller microneedeling
    // før"; no area named); and rynkebehandling (the owner, 2026-11-25: "ja hun laver også
    // rynkebehandling").
    // TODO: fact check (owner), still open: her education, and whether she does the areas the
    // shared "Fillers i ansigtet" card names (kindben, kæbelinje, hage; Jh names none). Until then
    // the design's unsourced claims stay out: the specialty "Laser & hudforbedring", the "Erfaring & uddannelse" timeline (2021
    // kosmetolog, 2022 laser/IPL, 2023 Fillox, løbende kurser), the design's title ("Kosmetisk
    // behandler") and clinics (City2 & Amager), which the owner has answered differently, and the
    // design's sample review (her real Trustpilot reviews are in content/reviews.ts). bio, bioShort,
    // intro and the two facts about her approach come from her "Ansatte" pop-up and quote on
    // https://fillox.dk/om-os/.
    bio: "Alberte holder sig konstant orienteret inden for den nyeste viden og de seneste fremskridt i den kosmetiske verden.",
    bioShort: "Holder sig konstant orienteret i den nyeste viden inden for den kosmetiske verden.",
    quote: "“Min tilgang er at forbedre og ikke forandre.”",
    link: { label: "Se hvad Alberte tilbyder", href: profileHref("alberte") },
    bookingHref: bookWith("alberte"),
    profile: {
      intro:
        "Alberte holder sig konstant orienteret inden for den nyeste viden og de seneste fremskridt i den kosmetiske verden. Hendes drivkraft er at hjælpe mennesker med at blive den bedste version af sig selv, med resultater, der forbedrer frem for at forandre.",
      introShort:
        "Alberte holder sig altid orienteret i den nyeste viden. Hendes drivkraft er resultater, der forbedrer frem for at forandre.",
      // No `heroImage`: the design's s6alb-hero crop was for her old photo; the hero frames the new
      // one from the face table, as on the other profiles.
      primaryCta: { label: "Book tid hos Alberte", href: bookWith("alberte") },
      secondaryCta: { label: "Se behandlinger", href: "#behandlinger" },
      // Three cards, as in 6alb ("Arbejder i" first). Her clinic (the owner), then her quote on
      // /om-os ("Min tilgang er at forbedre og ikke forandre", "fremhæve hver kundes naturlige
      // skønhed og skabe eller bevare harmoni"). The card it replaced was Fillox's overall
      // Trustpilot score ("Fillox på Trustpilot · 4,7 ★"), the one fact that was not about her; her
      // own reviews are further down the page.
      facts: [
        worksInFact(worksAt.alberte),
        { label: "Tilgang", value: "Forbedre, ikke forandre" },
        { label: "Fokus", value: "Naturlig skønhed & harmoni" },
      ],
      approach: {
        eyebrow: "Sådan arbejder jeg",
        title: "Tre ting, du altid kan regne med",
        items: [
          {
            title: "Jeg lytter først",
            text: "Vi starter altid med en samtale om, hvad du ønsker, og hvad der giver mening for dig.",
            textShort: "Vi starter med en samtale om, hvad du ønsker, og hvad der giver mening.",
          },
          {
            title: "Ærlige råd",
            text: "Jeg fraråder lige så gerne, som jeg anbefaler. Mindre er ofte mere.",
            textShort: "Jeg fraråder lige så gerne, som jeg anbefaler.",
          },
          {
            title: "Jeg følger op",
            // Since 2026-12-06 her own rule: no kontrol after skin treatments unless agreed ("generelt
            // ved hudbehandlinger … tilbyder vi oftes ikke kontroller"); was "Du får altid en gratis
            // kontrol, …" / "Du får altid en gratis kontrol bagefter.". TODO: copy review (Alberte)
            text: "Efter fillers og rynkebehandling får du en gratis kontrol, og du kan altid skrive til mig, hvis du har spørgsmål bagefter.",
            textShort: "Efter fillers og rynkebehandling får du en gratis kontrol.",
          },
        ],
      },
      offers: {
        ...offersCopy("Alberte"),
        // Prices from the price list (https://fillox.dk/priser/): laser from 500 (Overlæbe, Hage …),
        // Microneedling 1 behandling 1.200 (999 until the live list changed, 2026-11-17),
        // skinboosters from 1.499 (Ejal40), Signatur behandling 999, PRF Hud 1 behandling 2.499;
        // lip filler, "Fillers i ansigtet" and rynkebehandling as on Annika's and Mike's profiles
        // (the same helpers and `wrinkleOffer`, never the product name); the fillers consultation
        // (v. kosmetisk sygeplejerske) is free.
        // Order: her skin treatments first (the profile's focus, as designed), then lip filler,
        // fillers and rynkebehandling, the consultation last. Nine cards: three full rows of thirds
        // from 72rem, rows of two from 768px with the consultation full width (offerSpan).
        items: [
          // Live (/harfjerning): diode laser, settings adapted to the skin type and hair.
          treatmentOffer("laser-harfjerning", {
            description: "Diodelaser tilpasset din hudtype og hårstruktur, fra overlæbe til hel krop.",
          }),
          treatmentOffer("microneedling"),
          // "fra 1.499" is Ejal40 (Profhilo from 2.499, Sunekos Performa from 1.599). The page's own
          // one-liner since 2026-11-28, as on Annika's profile: the design's text named Profhilo (a
          // treatment of its own, from 2.499 kr) and promised "strammere hud".
          treatmentOffer("skinbooster"),
          // The page's own card text since SEO fase 2 (2.9: "Ansigtsbehandling" first, so it is not
          // mistaken for the filler package Fillox Signatur).
          treatmentOffer("signatur-ansigtsbehandling"),
          treatmentOffer("prf-hud"),
          // Lip filler and fillers: her reviews; rynkebehandling: the owner (see the comment at
          // `clinicSlugs`). Lip filler links to its page, whose "Din behandler" stays Annika (set on
          // the page, content/treatments.ts); "Fillers i ansigtet" is unlinked, as for the other
          // nurses (header, "Offers"); rynkebehandling links to the hub, a long-form page that shows
          // no practitioner.
          treatmentOffer("lip-filler"),
          facialFillers,
          wrinkleOffer,
          consultationOffer("Alberte"),
        ],
      },
      // No `experience` until the owner supplies a sourced one (see the TODO above): add it once
      // her education is confirmed. Her reviews: content/reviews.ts (Trustpilot reviews that
      // name her).
      booking: {
        title: "Book tid hos Alberte",
        text: bookingText("Alberte", worksAt.alberte),
        cta: { label: "Book tid hos Alberte", href: bookWith("alberte") },
      },
    },
  },
  {
    slug: "annika",
    name: "Annika",
    // Fagligt ansvarlig: Alberte 2026-11-26 (forwarded by the owner), "Faglig ansvarlig på Annikas
    // profil" (Danish: "fagligt ansvarlig"). Tom's title is "Ansvarlig læge" since 2026-11-30 (it
    // was "Fagligt ansvarlig læge", the same words as hers; both titles still contain "ansvarlig").
    // TODO: copy review (2026-11-26, Alberte)
    ...nurseWith("Fagligt ansvarlig"),
    // Work contact: Alberte 2026-11-26 ("Annika: Mail: annika@fillox.dk & instagram: Fillox.annika").
    email: "annika@fillox.dk",
    instagram: "https://www.instagram.com/fillox.annika/",
    // Straight blonde hair, black Fillox uniform (the owner, 2026-11-25). The design's s6bx-annika
    // crop was for her old photo; "Din behandler" frames this one from the face table.
    // Alberte (2026-12-02): "Zoom ud på Annikas portræt, så Fillox-logoet bliver synligt." On hold
    // (the owner, 2026-12-02: "så glem billede med annika, lad det være for nu"): the photo is cut
    // just above her hair, so there is nothing to zoom out to without editing the photo.
    image: {
      src: "/images/team/annika-2026.jpg",
      alt: "Annika, kosmetisk sygeplejerske hos Fillox",
      width: 976,
      height: 1027,
      share: { src: "/images/team/og-annika-2026.jpg", width: 976, height: 511 },
    },
    clinicSlugs: worksAt.annika,
    bio: "Annika er uddannet kosmetisk sygeplejerske i Fillox af Tom og har stor viden om det æstetiske felt og de forskellige behandlinger og muligheder.",
    // "og muligheder." stays together (no-break space), so a 320px card never ends on one word.
    bioShort: "Uddannet i Fillox af Tom, med stor viden om behandlinger og\u00a0muligheder.",
    quote: "“Jeg er først tilfreds, når du er glad og tilfreds.”",
    authorBio: "Kosmetisk sygeplejerske, uddannet i Fillox af Tom.",
    link: { label: "Se hvad Annika tilbyder", href: profileHref("annika") },
    bookingHref: bookWith("annika"),
    profile: {
      // One intro at every width since 2026-11-28 (as Mike's): the old `introShort` ("… Hun brænder
      // for et naturligt resultat.") was no shorter than this and said what the first "Sådan
      // arbejder jeg" card says.
      intro:
        "Annika er uddannet kosmetisk sygeplejerske i Fillox af Tom og har stor viden inden for det æstetiske felt.",
      primaryCta: { label: "Book tid hos Annika", href: bookWith("annika") },
      secondaryCta: seeTreatments,
      // Three cards, as in 6alb ("Arbejder i" first). Her clinics (the owner), /om-os ("uddannet
      // kosmetisk sygeplejske i Fillox af Dr. Tom") and her quote ("Jeg brænder for et naturligt
      // resultat"). The card "Prioritet · Kundetilfredshed" made room for the clinics: the same
      // quote is the third "Sådan arbejder jeg" card below ("Din tilfredshed først"). The title
      // above already says "Kosmetisk sygeplejerske".
      facts: [
        worksInFact(worksAt.annika),
        { label: "Uddannet af", value: "Tom i Fillox" },
        { label: "Fokus", value: "Naturlige resultater" },
      ],
      // Her quote on /om-os, lightly rephrased: "Jeg brænder for et naturligt resultat, og mine
      // behandlinger er baseret på solid viden, kvalitet og professionalisme. Jeg brænder for
      // æstetisk medicin og ønsker, at mine klienter føler sig trygge og hørte. Kundetilfredshed er
      // min højeste prioritet – jeg er først tilfreds, når du er glad og tilfreds."
      approach: {
        eyebrow: "Sådan arbejder jeg",
        title: "Det brænder jeg for",
        items: [
          {
            title: "Et naturligt resultat",
            text: "Jeg brænder for et naturligt resultat, og mine behandlinger bygger på solid viden, kvalitet og professionalisme.",
            textShort: "Mine behandlinger bygger på solid viden, kvalitet og professionalisme.",
          },
          {
            title: "Tryg og hørt",
            text: "Jeg brænder for æstetisk medicin, og jeg ønsker, at du føler dig tryg og hørt hele vejen igennem.",
            textShort: "Du skal føle dig tryg og hørt hele vejen igennem.",
          },
          {
            title: "Din tilfredshed først",
            text: "Kundetilfredshed er min højeste prioritet. Jeg er først tilfreds, når du er glad og tilfreds.",
            textShort: "Jeg er først tilfreds, når du er glad og tilfreds.",
          },
        ],
      },
      // Her Trustpilot reviews (content/reviews.ts): lip filler, Botox, fillers and skinboosters
      // (Sunekos). The former Botox page had her as "Din behandler"; the rynkebehandling hub that
      // replaced it shows no practitioner, so this offer only links to it.
      offers: {
        ...offersCopy("Annika"),
        items: [
          treatmentOffer("lip-filler"),
          wrinkleOffer,
          treatmentOffer("skinbooster"),
          facialFillers,
          consultationOffer("Annika"),
          followUpOffer,
        ],
      },
      booking: {
        title: "Book tid hos Annika",
        text: bookingText("Annika", worksAt.annika),
        cta: { label: "Book tid hos Annika", href: bookWith("annika") },
      },
    },
  },
  {
    slug: "mike",
    name: "Mike",
    ...nurse,
    // Work contact: Alberte 2026-11-26 ("Mike: Mail: mike@fillox.dk & instagram: Fillox.mike").
    email: "mike@fillox.dk",
    instagram: "https://www.instagram.com/fillox.mike/",
    // Black uniform, arms crossed (the owner, 2026-11-25).
    image: {
      src: "/images/team/mike-2026.jpg",
      alt: "Mike, kosmetisk sygeplejerske hos Fillox",
      width: 1290,
      height: 1219,
      share: { src: "/images/team/og-mike-2026.jpg", width: 1200, height: 628 },
    },
    clinicSlugs: worksAt.mike,
    bio: "Mike er kvalificeret kosmetisk sygeplejerske og har udvidet sin ekspertise gennem løbende uddannelse. Han tilpasser behandlingen til dine ønsker og behov.",
    bioShort: "Tilpasser behandlingen til dine ønsker og behov, med et naturligt resultat som mål.",
    quote: "“Det vigtigste for mig er, at klienten føler sig tryg og tilfreds.”",
    link: { label: "Se hvad Mike tilbyder", href: profileHref("mike") },
    bookingHref: bookWith("mike"),
    profile: {
      // One intro at every width since 2026-11-28: what he goes for is in the "Sådan arbejder jeg"
      // cards below.
      intro:
        "Mike er kvalificeret kosmetisk sygeplejerske og har udvidet sin ekspertise gennem løbende uddannelse.",
      primaryCta: { label: "Book tid hos Mike", href: bookWith("mike") },
      secondaryCta: seeTreatments,
      // Three cards, as in 6alb ("Arbejder i" first). His clinics (the owner) and his quote
      // ("tilpasse mine behandlinger til klientens ønsker og behov … at klienten føler sig tryg og
      // tilfreds"). The card "Udvikling · Løbende uddannelse" (/om-os) made room for the clinics:
      // the intro right above says it ("udvidet sin ekspertise gennem løbende uddannelse").
      facts: [
        worksInFact(worksAt.mike),
        { label: "Tilgang", value: "Dine ønsker & behov" },
        { label: "Fokus", value: "Tryghed & tilfredshed" },
      ],
      // His quote on /om-os, lightly rephrased: "Jeg ønsker at tilpasse mine behandlinger til
      // klientens ønsker og behov. Mit mål er at skabe et naturligt smukt æstetisk resultat, som
      // fremhæver den naturlige skønhed og dermed øger selvtilliden. Det vigtigste for mig er, at
      // klienten føler sig tryg og tilfreds."
      approach: {
        eyebrow: "Sådan arbejder jeg",
        title: "Tre ting, jeg altid går efter",
        items: [
          {
            title: "Tilpasset dig",
            text: "Jeg tilpasser mine behandlinger til dine ønsker og behov.",
          },
          {
            title: "Naturligt smukt",
            text: "Mit mål er et naturligt smukt resultat, der fremhæver din naturlige skønhed og giver mere selvtillid.",
            textShort: "Et naturligt smukt resultat, der fremhæver din skønhed.",
          },
          {
            title: "Tryg og tilfreds",
            text: "Det vigtigste for mig er, at du føler dig tryg og tilfreds.",
          },
        ],
      },
      // His Trustpilot reviews: lip filler (most of them), Botox and fillers (incl. hage).
      offers: {
        ...offersCopy("Mike"),
        items: [treatmentOffer("lip-filler"), wrinkleOffer, facialFillers, consultationOffer("Mike"), followUpOffer],
      },
      booking: {
        title: "Book tid hos Mike",
        text: bookingText("Mike", worksAt.mike),
        cta: { label: "Book tid hos Mike", href: bookWith("mike") },
      },
    },
  },
  // New practitioners (the owner, 2026-11-25), with a profile page since 2026-12-03. Known about
  // them: the first name, the title, the clinics, the work e-mail, their portraits (Frederikke
  // 2026-12-02, Simone 2026-12-03), their own texts (the same days) and what they perform (the
  // owner, 2026-12-03: "De begge udfører filler/skinbooster, botox, laser (når det kommer) og
  // microneedling - så alle områder undtaget bestemt filler/botox og skinboster behandlinger").
  // Which treatments the exceptions are is not known (README asks), so their offers name AREAS
  // only (`newNurseOffers`). NOTHING else may be written about them until the owner supplies it:
  // no surname, education, experience or reviews, and nothing beyond what their texts say. Intro,
  // facts and "Sådan arbejder jeg" are written from their texts, as the others' are from their
  // quotes: the cards are first person and only rephrase the member's own quote lightly ("den
  // enkeltes" → "dine"). Neither has a review that names her (content/reviews.ts), so their
  // profiles show no review section.
  {
    slug: "simone",
    name: "Simone",
    ...nurse,
    // Alberte 2026-11-26: "Simone: mail: simone@fillox.dk & instagram: Fillox.simone (kommer snart)".
    email: "simone@fillox.dk",
    // TODO: Instagram "https://www.instagram.com/fillox.simone/" once the account is live ("kommer snart").
    // Her portrait (Alberte, 2026-12-03, forwarded by the owner: "Jeg har lagt billede op af
    // Simone"; Drive "Medarbejder - portræt billede" › IMG_4344.jpg, the one file added that day,
    // iPhone front camera, 2316 × 3088, Display P3). The front camera saved it mirrored (the
    // FILLOX logo on her top read backwards), so it is flipped back; otherwise the whole frame,
    // scaled to 1500 × 2000, P3 → sRGB, metadata stripped, mozjpeg q82. The file carries Apple
    // Photos' "Clean Up" marker (done on the phone before upload): fine for a staff portrait; on a
    // client's before/after only on the owner's word (content/treatments.ts → "still never" and
    // its one exception). Since 2026-12-03 simone-2026-12.jpg: the same file with the top 320 rows
    // of wall cut off (jpegtran, lossless; 1500 × 1680), so her eye line sits at 28% of the file
    // as in the others' portraits: the profile hero draws the whole photo where it can (zoom 1),
    // and with the wall above her head her face sat 9–21 points lower and smaller than the others'
    // below 1280px. The team cards zoom to one face size, so they show the same crop as before.
    // A new name: the image optimizer and browsers cache by URL. Share crop: rows 120–908 of the
    // file, scaled to 1200 × 630.
    image: {
      src: "/images/team/simone-2026-12.jpg",
      alt: "Simone, kosmetisk sygeplejerske hos Fillox",
      width: 1500,
      height: 1680,
      share: { src: "/images/team/og-simone-2026-12.jpg", width: 1200, height: 630 },
    },
    clinicSlugs: worksAt.simone,
    // Her text, from the owner (2026-12-03, "Simones tekst"), word for word:
    //   "Med en sundhedsfaglig baggrund fra primærsektoren og ortopædkirurgien kombinerer Simone
    //   sin kliniske erfaring med en særlig passion for æstetik, hudpleje og kosmetiske
    //   behandlinger.
    //   Som behandler er Simone nærværende, omhyggelig og har et skarpt øje for detaljen. Hun
    //   lægger stor vægt på ærlig rådgivning og individuel behandling med fokus på at fremhæve din
    //   naturlige skønhed og skabe harmoniske resultater. Faglighed, tryghed og patientsikkerhed
    //   er altid i centrum.
    //   ”For mig er det vigtigt, at du føler dig set, hørt og tryg. Med udgangspunkt i dine ønsker
    //   og min faglige vurdering finder vi sammen frem til den behandling, der passer bedst til dig
    //   og understøtter din naturlige skønhed.”"
    // Cards (/om-os, /behandlere): `bio` is her first paragraph, one sentence, word for word (181
    // characters: between Mike's 154 and Tom's 221); `bioShort` (below 768px) the core of that
    // sentence in its own words ("kombinerer … sin kliniske erfaring med en særlig passion for
    // æstetik"), verb first and without the name the card already shows, as the others' short
    // bios: two lines at 360–430px like theirs (with "Baggrund fra primærsektoren og
    // ortopædkirurgien, …" it was three, or two with 2px to spare at 390px); `quote` (/om-os) the
    // first sentence of her quote, word for word.
    // TODO: copy review (2026-12-03, owner)
    bio: "Med en sundhedsfaglig baggrund fra primærsektoren og ortopædkirurgien kombinerer Simone sin kliniske erfaring med en særlig passion for æstetik, hudpleje og kosmetiske behandlinger.",
    bioShort: "Kombinerer klinisk erfaring med en særlig passion for\u00a0æstetik.",
    quote: "“For mig er det vigtigt, at du føler dig set, hørt og tryg.”",
    link: { label: "Se hvad Simone tilbyder", href: profileHref("simone") },
    bookingHref: bookWith("simone"),
    // Profile (2026-12-03), from her text only. TODO: copy review (2026-12-03, owner)
    profile: {
      // Her first paragraph, word for word. `introShort` (below 768px, and the meta description:
      // the route takes the first of the two that is 70–160 characters, and the paragraph is 181)
      // is the same sentence without its opening clause, her words in the main-clause order
      // ("kombinerer Simone sin …" → "Simone kombinerer sin …"); the clause it drops is the
      // "Baggrund" fact right under the hero.
      intro:
        "Med en sundhedsfaglig baggrund fra primærsektoren og ortopædkirurgien kombinerer Simone sin kliniske erfaring med en særlig passion for æstetik, hudpleje og kosmetiske behandlinger.",
      introShort:
        "Simone kombinerer sin kliniske erfaring med en særlig passion for æstetik, hudpleje og kosmetiske behandlinger.",
      primaryCta: { label: "Book tid hos Simone", href: bookWith("simone") },
      secondaryCta: seeTreatments,
      // Three cards, as in 6alb ("Arbejder i" first): her clinics (the owner), her background
      // ("en sundhedsfaglig baggrund fra primærsektoren og ortopædkirurgien") and what she weighs
      // ("Hun lægger stor vægt på ærlig rådgivning og individuel behandling").
      facts: [
        worksInFact(worksAt.simone),
        { label: "Baggrund", value: "Primærsektor & ortopædkirurgi" },
        { label: "Tilgang", value: "Ærlig rådgivning" },
      ],
      // Her quote, in three cards: the first sentence word for word, the second in two parts: up to
      // "… der passer bedst til dig" word for word, and its end ("… finder vi sammen frem til den
      // behandling, der … understøtter din naturlige skønhed") as a sentence of its own with the
      // same verb and object. Her second paragraph (third person) is not turned into "jeg" cards.
      approach: {
        eyebrow: "Sådan arbejder jeg",
        title: "Det er vigtigt for mig",
        items: [
          {
            title: "Set, hørt og tryg",
            text: "For mig er det vigtigt, at du føler dig set, hørt og tryg.",
          },
          {
            title: "Dine ønsker, min vurdering",
            text: "Med udgangspunkt i dine ønsker og min faglige vurdering finder vi sammen frem til den behandling, der passer bedst til dig.",
            textShort: "Vi tager udgangspunkt i dine ønsker og min faglige vurdering.",
          },
          {
            title: "Din naturlige skønhed",
            text: "Sammen finder vi frem til den behandling, der understøtter din naturlige skønhed.",
          },
        ],
      },
      offers: { ...offersCopy("Simone"), items: newNurseOffers("Simone") },
      booking: {
        title: "Book tid hos Simone",
        text: bookingText("Simone", worksAt.simone),
        cta: { label: "Book tid hos Simone", href: bookWith("simone") },
      },
    },
  },
  {
    slug: "frederikke",
    name: "Frederikke",
    ...nurse,
    // Alberte 2026-11-26: "Frederikke: mail: Frederikke@fillox.dk & instagram: Fillox.Frederikke
    // (kommer snart)" (the address in lower case, as the others).
    email: "frederikke@fillox.dk",
    // TODO: Instagram "https://www.instagram.com/fillox.frederikke/" once the account is live ("kommer snart").
    // Her portrait (the owner, 2026-12-02: "ja billed er er frederike"; Drive "Medarbejder -
    // portræt billede", att.sXTY….jpg): the full 1313 × 1914 frame, Display P3 → sRGB, metadata
    // stripped, mozjpeg q82 like the others. Its face row below lines her eyes up with the others'.
    // Since 2026-12-03 frederikke-2026-12.jpg: the same file with the top 208 rows of wall cut off
    // (jpegtran, lossless; 1313 × 1706), for the profile hero, as Simone's above. Share crop: rows
    // 162–851 of the file, scaled to 1200 × 630.
    image: {
      src: "/images/team/frederikke-2026-12.jpg",
      alt: "Frederikke, kosmetisk sygeplejerske hos Fillox",
      width: 1313,
      height: 1706,
      share: { src: "/images/team/og-frederikke-2026-12.jpg", width: 1200, height: 630 },
    },
    clinicSlugs: worksAt.frederikke,
    // Her text, from the owner (2026-12-02, "Tekst til Frederikke (hjemmeside)"), word for word:
    //   "Frederikke er kosmetisk sygeplejerske hos Fillox med en stor interesse for æstetik, hudens
    //   sundhed og naturlig skønhed. Hendes tilgang til kosmetiske behandlinger bygger på
    //   faglighed, individuelle behov og respekt for det enkelte menneskes naturlige træk.
    //   [her quote, five sentences:] For mig handler kosmetisk sygepleje om mere end det ydre. Jeg ser mennesket som en helhed
    //   og lægger stor vægt på at lytte, forstå og rådgive ud fra den enkeltes ønsker og behov. Jeg
    //   tror ikke på at følge trends eller overbehandle. For mig handler det om at vælge de rette
    //   behandlinger med omtanke og altid med respekt for det enkelte ansigts naturlige træk. Jeg
    //   brænder for sund hud, klinisk hudpleje og naturlige resultater, hvor vi fremhæver det, der
    //   allerede er smukt – uden at ændre det, der gør dig til dig."
    // Cards (/om-os, /behandlere), as long as the others' card texts: `bio` is her first sentence
    // word for word (the whole paragraph, 255 characters, would be the longest card text in the
    // grids), `bioShort` (below 768px) that sentence without the title the card already shows, as
    // the others' short bios do, and `quote` (/om-os) one short sentence of her quote, word for word.
    // TODO: copy review (2026-12-02, owner)
    bio: "Frederikke er kosmetisk sygeplejerske hos Fillox med en stor interesse for æstetik, hudens sundhed og naturlig skønhed.",
    bioShort: "Har en stor interesse for æstetik, hudens sundhed og naturlig skønhed.",
    quote: "“Jeg tror ikke på at følge trends eller overbehandle.”",
    link: { label: "Se hvad Frederikke tilbyder", href: profileHref("frederikke") },
    bookingHref: bookWith("frederikke"),
    // Profile (2026-12-03), from her text only. TODO: copy review (2026-12-03, owner)
    profile: {
      // Her first sentence, word for word (one intro at every width, as the others).
      intro:
        "Frederikke er kosmetisk sygeplejerske hos Fillox med en stor interesse for æstetik, hudens sundhed og naturlig skønhed.",
      primaryCta: { label: "Book tid hos Frederikke", href: bookWith("frederikke") },
      secondaryCta: seeTreatments,
      // Three cards, as in 6alb ("Arbejder i" first): her clinics (the owner; Alberte's table), her
      // approach ("Hendes tilgang … bygger på faglighed, individuelle behov …"; "med omtanke" is
      // her quote's) and what she burns for ("sund hud, klinisk hudpleje og naturlige resultater").
      facts: [
        worksInFact(worksAt.frederikke),
        { label: "Tilgang", value: "Faglighed & omtanke" },
        { label: "Fokus", value: "Sund hud & klinisk hudpleje" },
      ],
      // Her quote, lightly rephrased, in three cards: sentence 2 ("den enkeltes" → "dine"),
      // sentence 3 with sentence 4 up to "med omtanke" (its "respekt for det enkelte ansigts
      // naturlige træk" is what the third card says; with it the card was five lines beside two
      // of three) and sentence 5 word for word. Sentence 1 ("For mig handler kosmetisk sygepleje om
      // mere end det ydre.") is the cards' theme: its last words are the heading (her only "tror"
      // is "tror ikke på", so "Det tror jeg på" sat oddly above that card).
      approach: {
        eyebrow: "Sådan arbejder jeg",
        title: "Mere end det ydre",
        items: [
          {
            title: "Hele mennesket",
            text: "Jeg ser mennesket som en helhed og lægger stor vægt på at lytte, forstå og rådgive ud fra dine ønsker og behov.",
            textShort: "Jeg lytter, forstår og rådgiver ud fra dine ønsker og behov.",
          },
          {
            title: "Med omtanke",
            text: "Jeg tror ikke på at følge trends eller overbehandle. For mig handler det om at vælge de rette behandlinger med omtanke.",
            textShort: "Jeg tror ikke på at følge trends eller overbehandle.",
          },
          {
            title: "Det, der gør dig til dig",
            text: "Jeg brænder for sund hud, klinisk hudpleje og naturlige resultater, hvor vi fremhæver det, der allerede er smukt – uden at ændre det, der gør dig til dig.",
            textShort: "Vi fremhæver det, der allerede er smukt – uden at ændre det, der gør dig til dig.",
          },
        ],
      },
      offers: { ...offersCopy("Frederikke"), items: newNurseOffers("Frederikke") },
      booking: {
        title: "Book tid hos Frederikke",
        text: bookingText("Frederikke", worksAt.frederikke),
        cta: { label: "Book tid hos Frederikke", href: bookWith("frederikke") },
      },
    },
  },
];

/**
 * Faces in each member's `image` (see faceCrop), measured on the files with a 1% grid
 * (2026-11-25; Tom's new photo on 2026-12-02, in pixels: pupils at row 302 of 1128, the line
 * between the lips at 425, the pupils' midpoint at column 521 and the middle of his head at 504 of
 * 1024; the corrected "Dr. Haugland" file lines up with it at a 0 px shift, so the row holds).
 * `x` is the middle of the face (between the nose line and the middle of the head:
 * Alberte, Annika and Mike turn their heads a little); `eyes` the line through both pupils,
 * `mouth` the line between the lips. A member without one keeps `image`'s own crop.
 * Hair tops, for the headroom they leave in the 4:5 card: Tom 9.8%, Alberte 7.5%, Annika 1.7%,
 * Mike 5.3% of the photo's height.
 *
 * Measuring a new photo: open the file in an image editor that shows the pointer's position, read
 * the pixel column of the middle of the face and the pixel rows of the pupils and of the line
 * between the lips, and divide by the photo's width (x) or height (eyes, mouth): e.g. pupils at
 * row 268 of a 1118px high photo → eyes 0.24. Two decimals are enough (three if the face is
 * small). Then look at the three team grids at 390 and 1440: the eyes should sit on the others'
 * line. `npm run check:market` (rule 16) fails when a member with a profile page has no row.
 */
const faces: Record<string, Face> = {
  tom: { x: 0.5, eyes: 0.268, mouth: 0.377 },
  alberte: { x: 0.475, eyes: 0.233, mouth: 0.325 },
  annika: { x: 0.535, eyes: 0.19, mouth: 0.278, keep: 0.7 },
  // x 0.5 since 2026-12-03 (Alberte: "Mikes billede skal … centreres bedre"; it was 0.48, the
  // middle of his turned face): his arms and shoulders reach further to the right than to the left,
  // so 0.5 centres head and body together in the card.
  mike: { x: 0.5, eyes: 0.24, mouth: 0.33 },
  // 2026-12-02, on frederikke-2026.jpg (1313 × 1914): pupils at rows 722 / 668 (her head is tilted;
  // midpoint 695), the line between the lips at 827 below the middle of her mouth, the middle of
  // the face at column 528.
  // Measured on frederikke-2026.jpg; since 2026-12-03 the file is cut 208 rows lower
  // (frederikke-2026-12.jpg, 1313 × 1706): eyes (695 − 208) / 1706, mouth (827 − 208) / 1706.
  frederikke: { x: 0.402, eyes: 0.285, mouth: 0.363 },
  // 2026-12-03, on simone-2026.jpg (1500 × 2000): pupils at rows 794 / 787 (midpoint 790), the
  // line between the lips at 945, the middle of the face at column 772 (nose line 775, middle of
  // the head 770). The file is cut 320 rows lower the same day (simone-2026-12.jpg, 1500 × 1680):
  // eyes (790 − 320) / 1680, mouth (945 − 320) / 1680.
  simone: { x: 0.515, eyes: 0.28, mouth: 0.372 },
};

/** True when `slug` has a row in the face table (npm run check:market, rule 16). */
export function hasMeasuredFace(slug: string): boolean {
  return Object.hasOwn(faces, slug);
}

/**
 * `member.image` framed for `slot` from the face table (team cards, the profile hero), or
 * `fallback` (default: the image's own crop) for a member whose face is not measured.
 */
export function framedPortrait(
  member: { slug: string; image: ImageRef },
  slot: FaceSlot,
  fallback: ImageRef = member.image,
): ImageRef {
  const face = faces[member.slug];
  const { width, height } = member.image;
  if (!face || !width || !height) return fallback;
  return faceCrop({ ...member.image, width, height }, face, slot);
}

/** `member` with `image` and `crops.about` set to the 4:5 team-card crop. */
function withCardCrop<M extends { slug: string; image: ImageRef; crops?: { about?: ImageRef } }>(member: M): M {
  const portrait = framedPortrait(member, teamSlots.portrait);
  return { ...member, image: portrait, crops: { ...member.crops, about: portrait } };
}

/** A member with a profile page (`profile`), as opposed to a card-only member (content/types.ts). */
export function hasProfilePage(member: TeamRosterMember): member is TeamMember {
  return member.profile !== undefined;
}

/**
 * EVERYONE on the team, in display order: the cards of the three team grids (home, /om-os,
 * /behandlere), and nothing else. It includes card-only members (no profile page, maybe no photo:
 * content/types.ts → TeamCardOnlyMember), so a grid must branch on `hasProfilePage(member)` before
 * it links to a profile and on `member.image` before it draws a photo. Members with a photo have
 * `image` and `crops.about` set to the 4:5 team-card crop, as in `team`.
 */
export const teamRoster: TeamRosterMember[] = members.map((member) =>
  // Framed whenever there is a photo, whatever the kind of member. A member with a profile page but
  // no photo (tsc rejects it) passes through as it is, so `npm run check:market` gets to rule 16
  // and says what is missing instead of crashing here.
  member.image ? withCardCrop({ ...member, image: member.image }) : member,
);

/**
 * The practitioners with a profile page (/behandlere/<slug>), in display order: the list for
 * everything that is not a team grid (profile pages and their "other practitioners" row, the
 * sitemap, "Din behandler" on treatment pages, the men's page, blog authors, structured data).
 * Each has a portrait: `image` and `crops.about` are the 4:5 team-card crop, so a slot that draws
 * `image` as it is (the men's page cards, avatars) frames the face like the team cards.
 */
export const team: TeamMember[] = teamRoster.filter(hasProfilePage);

/** A practitioner with a profile page; undefined for an unknown slug AND for a card-only member. */
export function getTeamMember(slug: string): TeamMember | undefined {
  return team.find((m) => m.slug === slug);
}

/** /behandlere/<slug>. Only for members of `team`: a card-only member has no page (404). */
export function teamMemberHref(slug: string): string {
  return profileHref(slug);
}
