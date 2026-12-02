import type { Metadata } from "next";
import { BookingEmbed } from "@/components/booking/BookingEmbed";
import { ButtonLink, Container, Eyebrow } from "@/components/ui";
import { site } from "@/config/site";
import { layoutCopy } from "@/content/layout";
import { pageMetadata } from "@/lib/metadata";

const copy = layoutCopy.booking;

/**
 * The help block's phone / e-mail pills: Button `compact` (44px, 0 20px) up to 1280px, then
 * growing with their 16 → 17px label to 48px high, 0 22px on the 1600 canvas.
 */
const contactPill = "xl:h-fluid-44/48 xl:px-fluid-20/22";

export const metadata: Metadata = pageMetadata(
  { title: copy.metaTitle, description: copy.metaDescription },
  site.booking.href,
);

/**
 * /booking — intro band, the online booking of the market's provider (components/booking/BookingEmbed:
 * the Gecko Booking calendar on fillox.dk, mirroring the live fillox.dk/booking; a clinic picker +
 * TIMMA reservation page on fillox.no), then the help block.
 * The intro band holds only the eyebrow, the H1 and the intro's paragraphs (intro, age note,
 * laser note), all in the intro's style (16px, `text-lead` from 768px) with one gap between
 * them. Owner, 2026-12-01: "Man skal scrolle for at se booking sektionen fordi der så meget
 * tekst på toppen", and the notes did not look the same size as the intro ("ligner heller ikk
 * at de har samme str"). Wide (≥1280px): the band splits as /priser's hero does, eyebrow + H1
 * on the left and the paragraphs in the right column, bottom-aligned, so the band is shorter
 * and the calendar starts higher on desktop too; there the paragraphs are balanced, so a
 * two-line one does not end on "18 år." alone (1280px). The band's side padding matches the other
 * heroes at every width (20 · 40 · 56 · 64px at 1280 · 80px from 1536px), so its text lines up
 * with theirs and with the footer. The paragraphs are capped at 50ch: ≈ 72 characters per line
 * in Figtree (≈ 1.42 characters per `ch`), as production's 56ch was in Poppins.
 * The white booking card spans the surface band; BookingEmbed sizes it and the embed inside it
 * per provider. Gecko's page is transparent, so the white card is its background; the Fillox
 * theme pasted into Gecko (integrations/gecko) keeps it that way and styles the calendar inside.
 * The help block ("Brug for hjælp til at booke?" + phone / e-mail) follows the card at every
 * width (owner: "rykke det med brug for hjælp til booking til efter booking frame"): a compact
 * sand band with the intro band's side padding; title + text on the left and the pills on the
 * right from 768px, stacked below. It reads as a secondary call to action: from 1280 its title
 * grows 15 → 18px and its pills 16 → 17px (44 → 48px high); its text keeps `text-small`. It is
 * hidden while the card shows BookingUnavailable (the calendar could not load, or no
 * JavaScript), which offers the same phone and e-mail, as ClinicHint is.
 */
export default function BookingPage() {
  return (
    <>
      <Container as="section" gutter="surface" aria-labelledby="booking-title">
        <div className="rounded-[24px] bg-sand px-5 pt-9 pb-8 md:px-10 md:pt-16 md:pb-14 lg:px-14 lg:pt-fluid-64 lg:pb-fluid-56 xl:grid xl:grid-cols-2 xl:items-end xl:gap-fluid-48 xl:px-16 2xl:px-20">
          <div>
            <Eyebrow>{copy.eyebrow}</Eyebrow>
            <h1
              id="booking-title"
              className="mt-4 font-heading text-[min(36px,9.25vw)] leading-[1.08] tracking-display text-heading md:mt-5 md:text-h1-sm md:tracking-hero"
            >
              {copy.title}
            </h1>
          </div>
          <div className="mt-4 max-w-[50ch] space-y-3 text-[16px] leading-[1.7] text-pretty text-muted md:mt-5 md:space-y-4 md:text-lead md:leading-[1.75] xl:mt-0 xl:text-balance">
            <p>{copy.intro}</p>
            <p>{copy.ageNote}</p>
            {copy.laserNote ? <p>{copy.laserNote}</p> : null}
          </div>
        </div>
      </Container>

      <Container gutter="surface" className="peer/booking-card mt-surface">
        <BookingEmbed className="overflow-hidden rounded-[24px] bg-white p-2 shadow-card md:p-6 xl:p-fluid-24/32" />
      </Container>

      {/* Hidden while the card shows BookingUnavailable, which gives the same phone and e-mail: when
          GeckoEmbed's status region has content, and without JavaScript (a <noscript> has elements
          only then). */}
      <Container
        gutter="surface"
        className="mt-surface peer-has-[[role=status]:not(:empty)]/booking-card:hidden peer-has-[noscript>*]/booking-card:hidden"
      >
        <div className="rounded-[24px] bg-sand px-5 py-6 md:flex md:items-center md:justify-between md:gap-8 md:px-10 md:py-7 lg:px-14 xl:gap-fluid-32 xl:px-16 xl:py-fluid-28 2xl:px-20">
          <div className="min-w-0">
            <p className="text-body-sm font-semibold xl:text-[length:clamp(15px,calc(3px+0.9375vw),18px)]">
              {copy.helpTitle}
            </p>
            <p className="mt-1 text-small leading-[1.6] text-pretty text-muted">{copy.helpText}</p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5 md:mt-0 md:shrink-0">
            <ButtonLink href={site.contact.phoneHref} variant="white" size="compact" className={contactPill}>
              {site.contact.phone}
            </ButtonLink>
            <ButtonLink href={site.contact.emailHref} variant="white" size="compact" className={contactPill}>
              {site.contact.email}
            </ButtonLink>
          </div>
        </div>
      </Container>
    </>
  );
}
