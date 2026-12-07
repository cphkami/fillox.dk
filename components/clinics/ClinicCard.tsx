import Link from "next/link";
import { Photo, ResponsiveText } from "@/components/ui";
import { buttonClasses } from "@/components/ui/Button";
import { inlineLinkClasses } from "@/components/ui/inlineLink";
import { site } from "@/config/site";
import type { ClinicsPageCopy } from "@/content/pages/clinics";
import type { Clinic } from "@/content/types";
import { cn } from "@/lib/cn";

/** A practitioner who works at the clinic: name, profile link and an optional note ("læge"). */
export type ClinicPractitioner = { name: string; href: string; note?: string };

type ClinicCardProps = {
  clinic: Clinic;
  copy: ClinicsPageCopy["card"];
  /** "Behandlere: …" under the hours (open clinics; SEO fase 2, docs/SEO-FASE2-UDKAST.md 2.8). */
  practitioners?: ClinicPractitioner[];
  /** Mobile wording for a coming-soon clinic (badge, note). */
  comingSoon?: ClinicsPageCopy["comingSoon"][string];
  /** Load the photo eagerly (first row on desktop). */
  priorityPhoto?: boolean;
};

/**
 * "Annika, Simone og Tom (læge)": the names as profile links, joined by the locale's list format
 * (", " and " og "), each note in brackets after its link.
 */
function PractitionerList({ practitioners }: { practitioners: ClinicPractitioner[] }) {
  const parts = new Intl.ListFormat(site.locale, { style: "long", type: "conjunction" }).formatToParts(
    practitioners.map((p) => p.name),
  );
  let index = 0;
  return parts.map((part, i) => {
    if (part.type === "literal") return <span key={i}>{part.value}</span>;
    const practitioner = practitioners[index++];
    return (
      <span key={i}>
        <Link href={practitioner.href} className={inlineLinkClasses}>
          {practitioner.name}
        </Link>
        {practitioner.note ? ` (${practitioner.note})` : null}
      </span>
    );
  });
}

/**
 * One clinic on /klinikker (design 6kl desktop / mk mobile). The card carries
 * id="<slug>" so the header dropdown, footer and map pins can link to it.
 *
 * Desktop: photo, name, address, hours grid, the practitioners ("Behandlere: …", profile
 * links; SEO fase 2), transport note, "Book i <name>" + "Rutevejledning →". Mobile: no
 * photo; hours in a sand box, then the practitioners and the transport note; two pill
 * buttons "Book her" / "Rutevejledning".
 *
 * Between 768 and 1024px the button reads "Book her" (as on mobile), so the button
 * and the directions link fit on one line in every card and neighbouring cards'
 * action rows line up.
 */
export function ClinicCard({ clinic, copy, practitioners, comingSoon, priorityPhoto }: ClinicCardProps) {
  const soon = clinic.status === "coming-soon";
  const titleId = `${clinic.slug}-title`;

  return (
    <article
      id={clinic.slug}
      aria-labelledby={titleId}
      className="flex h-full flex-col overflow-hidden rounded-[18px] bg-white shadow-card target:animate-target-flash md:rounded-[24px]"
    >
      {/* 200px (md) / 260px (lg) as in 6kl; from 1280px the photo keeps its 7:3 shape as the card
          grows with the canvas (604 × 259 at 1280 → 752 × 322 on the 1600px canvas). */}
      <div className="relative h-[200px] shrink-0 lg:h-[260px] xl:aspect-[7/3] xl:h-auto max-md:hidden">
        <Photo
          image={copy.photos[clinic.slug] ?? copy.photo}
          // Card = (band − gap) / 2; band and gap follow the surface margin (24 · 32px at 2xl):
          // 752px on the 1600px canvas. Hidden below 768px: the 1px slot makes phones fetch
          // the tiniest variant.
          sizes="(min-width: 1600px) 752px, (min-width: 1536px) calc(50vw - 48px), (min-width: 768px) calc(50vw - 36px), 1px"
          priority={priorityPhoto}
          className="h-full"
        />
        {soon && clinic.openingNote ? (
          <p className="absolute top-[18px] left-[18px] rounded-full bg-accent px-4 py-[7px] text-micro font-semibold tracking-[.12em] text-on-accent uppercase">
            {clinic.openingNote}
          </p>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-3 px-5 py-[22px] md:gap-0 md:px-7 md:pt-7 md:pb-8 lg:px-9 lg:pt-8 lg:pb-9 xl:px-fluid-40/48 xl:pt-fluid-32 xl:pb-fluid-36">
        {/* From 1280px the gaps inside the card body grow with its padding (*-fluid-N).
            The title uses the leading-[1.1] py-[.2em] recipe for headings set with line-height
            normal (one line looks the same, a wrapped name keeps a 1.1 gap), except at 768–1279px:
            there the swap changes the 24 / 28px line box by 1 / 0.02px and shifts the cards below,
            and every name fits on one line with room to spare. The name is `text-heading` at every
            width, as every Poppins title on light (mk drew it plum on phones; plum there until
            2026-12-01). */}
        <div className="flex items-center justify-between gap-3 md:mb-2.5 xl:mb-fluid-10">
          <h2
            id={titleId}
            className="py-[.2em] font-heading text-[20px] leading-[1.1] text-balance text-heading md:py-0 md:text-[24px] md:leading-[normal] md:tracking-display lg:text-h3-lg xl:py-[.2em] xl:leading-[1.1]"
          >
            {clinic.fullName}
          </h2>
          {soon && (comingSoon?.openingNoteShort ?? clinic.openingNote) ? (
            // The shared badge, as the photo's opening-note pill from 768px: uppercase micro,
            // semibold, +.12em (12px sentence case until 2026-12-01).
            <p className="shrink-0 rounded-full bg-secondary px-3 py-[5px] text-micro font-semibold tracking-[.12em] text-accent uppercase md:hidden">
              {comingSoon?.openingNoteShort ?? clinic.openingNote}
            </p>
          ) : null}
        </div>

        {soon ? (
          <p className="text-body leading-[1.65] text-pretty text-muted md:mb-[22px] md:leading-[1.75] xl:mb-fluid-22 xl:max-w-[56ch]">
            <ResponsiveText mobile={comingSoon?.noteShort} desktop={clinic.note} />
          </p>
        ) : (
          <>
            {/* Address, then hours (6kl). From 1440px (a common laptop width) the card body is
                ≥ 604px wide, so the two sit side by side (hours level with the address lines: their
                line height is the address's, 1.75 × text-body) instead of leaving the right half of
                every card empty. Below 1440px the wrapper is display: contents and changes nothing
                (1280 keeps the design).
                The breakpoint is written min-[90rem] (= 1440px): in rem, like md/lg/xl, so Tailwind
                orders it after them; a px value would sort first and lose to md:mt-[18px] etc. */}
            <div className="contents min-[90rem]:mb-fluid-22 min-[90rem]:grid min-[90rem]:grid-cols-2 min-[90rem]:gap-x-6">
              <address className="text-body leading-[1.65] text-muted not-italic md:leading-[1.75]">
                {clinic.address.map((line, i) => (
                  <span key={i} className="block">
                    {line}
                  </span>
                ))}
              </address>

              {/* A clinic whose hours are not known yet (Østerbro, 25/11-2026) shows no hours box. */}
              {clinic.hours.length > 0 ? (
                <div className="md:mt-[18px] md:mb-[22px] xl:mt-fluid-18 xl:mb-fluid-22 min-[90rem]:my-0">
                  <h3 className="sr-only">{copy.hoursLabel}</h3>
                  {/* The two auto columns share the width (6kl); from 1280px the list stops at the
                      design's 480px text width, so the hours don't drift to the middle of a wide card,
                      and from 1440px (next to the address) the columns hug their content, on the
                      address's line height. The hours are the card text's size at every width
                      (`text-body`, as the address; until 2026-12-01 the design's 14px, 15.5 → 16px
                      from 1440): every day and time stays on one line from 320 to 1600px. */}
                  <dl className="rounded-[14px] bg-sand px-4 py-3 text-body leading-[1.7] md:grid md:grid-cols-[auto_auto] md:gap-x-6 md:gap-y-1 md:rounded-none md:bg-transparent md:p-0 md:leading-normal md:text-muted xl:max-w-[480px] min-[90rem]:justify-start min-[90rem]:gap-x-10 min-[90rem]:gap-y-0 min-[90rem]:leading-[calc(var(--text-body)*1.75)]">
                    {clinic.hours.map((h) => (
                      <div key={h.days} className="flex justify-between gap-4 md:contents">
                        <dt>
                          <ResponsiveText mobile={copy.daysLong[h.days]} desktop={h.days} />
                        </dt>
                        {/* first-letter: the closed day's "lukket" reads "Lukket" in the table
                            (the one-line summaries keep "Søn lukket"); hours start with a digit. */}
                        <dd className="font-semibold first-letter:uppercase md:text-ink">{h.hours}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}
            </div>

            {/* Who works here (SEO fase 2): the names link to the profiles; inline links in running text,
                so no 44px hit area (WCAG 2.5.8 inline exception), as the word links in the
                treatment texts. Above the transport note, the card's text size and colour. */}
            {practitioners?.length ? (
              <p
                className={cn(
                  "text-small leading-[1.6] text-pretty text-muted xl:max-w-[64ch]",
                  clinic.note ? "md:mb-3 xl:mb-fluid-12" : "md:mb-6 xl:mb-fluid-24",
                )}
              >
                <span className="font-semibold text-ink">{copy.practitioners.label}: </span>
                <PractitionerList practitioners={practitioners} />
              </p>
            ) : null}

            {/* Transport / parking note. Not drawn in mk, shown on mobile too: it is what people
                heading to a clinic need. From 1280px capped at 64ch (≈ 563px at 14px, the same
                width as the Østerbro note's 56ch at 16px; ch grows with the type scale), so a longer
                note stays readable. */}
            {clinic.note ? (
              <p className="text-small leading-[1.6] text-pretty text-muted md:mb-6 xl:mb-fluid-24 xl:max-w-[64ch]">{clinic.note}</p>
            ) : null}

            {/* As in mk: 1fr 1fr (not minmax(0,1fr)), so the longer label gets the wider pill. Both
                pills are 52px high (border-box), per the mobile spec. From 768px "Rutevejledning →" is
                an arrow link (ARCHITECTURE → "Arrow links": semibold accent, no underline, the
                arrow moves on hover, as `ArrowLink`) with an invisible 44px-high hit area (after:).
                It was the underlined text link, which is kept for the link beside a hero button. */}
            <div className="grid grid-cols-[1fr_1fr] items-start gap-2 md:mt-auto md:flex md:flex-wrap md:items-center md:gap-x-[18px] md:gap-y-3">
              <Link
                href={clinic.bookingHref ?? site.booking.href}
                className={cn(
                  buttonClasses({ variant: "primary", size: "mdTight", mobileSize: "lg" }),
                  "max-[374px]:px-4!",
                )}
              >
                <span className="lg:hidden">
                  {copy.bookShort}
                  <span className="sr-only">{copy.bookShortContext(clinic.fullName)}</span>
                </span>
                <span className="max-lg:hidden">{copy.bookLabel(clinic.fullName)}</span>
              </Link>
              {clinic.directionsHref ? (
                <a
                  href={clinic.directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-[52px] items-center justify-center rounded-full border border-accent px-[26px] text-[15px] whitespace-nowrap text-accent transition-colors hover:bg-accent hover:text-on-accent focus-visible:bg-accent focus-visible:text-on-accent active:bg-accent active:text-on-accent max-[374px]:px-4 md:relative md:inline-block md:h-auto md:rounded-none md:border-0 md:px-0 md:text-ui-sm md:font-semibold md:after:absolute md:after:-inset-x-1 md:after:-inset-y-3 md:hover:bg-transparent md:hover:text-accent-deep md:focus-visible:bg-transparent md:focus-visible:text-accent-deep md:active:bg-transparent md:active:text-accent-deep"
                >
                  {copy.directions}{" "}
                  <span
                    aria-hidden="true"
                    className="inline-block leading-none transition-transform duration-200 group-hover:translate-x-0.5 max-md:hidden"
                  >
                    →
                  </span>
                  <span className="sr-only">{copy.directionsContext(clinic.fullName)}</span>
                </a>
              ) : null}
            </div>
          </>
        )}
      </div>
    </article>
  );
}
