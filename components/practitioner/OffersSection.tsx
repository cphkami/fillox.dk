import Link from "next/link";
import { Container, Eyebrow, ResponsiveText, buttonClasses } from "@/components/ui";
import { practitionerPage } from "@/content/pages/practitioner";
import { getTreatment, treatmentHref } from "@/content/treatments";
import type { TeamProfile } from "@/content/types";
import { formatPriceValue } from "@/lib/content";
import { cn } from "@/lib/cn";

type OffersSectionProps = {
  offers: NonNullable<TeamProfile["offers"]>;
  /** Booking link that preselects the practitioner. */
  bookingHref: string;
  /** Anchor id ("Se behandlinger ↓" target). */
  id: string;
  titleId: string;
};

/**
 * Grid placement of offer `i` of `count`.
 * - 2 columns (768px+): an odd last card spans both.
 * - 3 columns (72rem+, 6 tracks): full rows of thirds; 2 or 4 cards are halves; a last row of
 *   2 (5, 8 … cards) is two halves, a last row of 1 (7, 10 …) turns the last 4 into 2 × 2 halves.
 */
function offerSpan(i: number, count: number): string {
  const lastOdd = count % 2 === 1 && i === count - 1;
  const rest = count % 3;
  const half =
    count === 2 || count === 4 || (rest === 2 && i >= count - 2) || (rest === 1 && count > 4 && i >= count - 4);
  const span = count === 1 ? "min-[72rem]:col-span-6" : half ? "min-[72rem]:col-span-3" : "min-[72rem]:col-span-2";
  return cn(lastOdd && "md:col-span-2", span);
}

/**
 * "Det tilbyder Alberte dig" (6alb / ma).
 * Desktop: 3-column white cards (name, description, price + "Book hos Alberte").
 * Mobile: compact rows (name, price, outlined "Book" pill).
 * The price is the site's one "fra" price at every width (ARCHITECTURE → "Like for like":
 * `text-small` semibold accent; until 2026-12-01 14px muted on phones, 16px ink from 768px).
 */
export function OffersSection({ offers, bookingHref, id, titleId }: OffersSectionProps) {
  return (
    <Container as="section" id={id} aria-labelledby={titleId} className="py-11 md:py-fluid-72">
      <div className="mb-4 md:mb-fluid-48 md:text-center">
        <Eyebrow className="mb-3.5 max-md:hidden">{offers.eyebrow}</Eyebrow>
        <h2
          id={titleId}
          className="font-heading text-[28px] leading-[1.15] tracking-display text-balance text-heading md:text-[40px] md:leading-[1.1] xl:text-h2"
        >
          {offers.title}
        </h2>
      </div>

      {/* 3 columns only where every card fits price + "Book hos …" on one row: from 1150px
          ("fra 1.499 kr" wraps below that), so 72rem = 1152px (rem so it sorts after md:). The
          3 columns are a 6-track grid, so a list that doesn't fill its last row stays balanced
          (offerSpan): no card is left alone in a row next to empty columns. */}
      <ul className="flex flex-col gap-4 md:grid md:grid-cols-2 md:gap-6 min-[72rem]:grid-cols-6">
        {offers.items.map((offer, i) => {
          const price = formatPriceValue(offer.price);
          const treatment = offer.treatmentSlug ? getTreatment(offer.treatmentSlug) : undefined;
          // The title's link: the offer's treatment, else its link-only page (TeamOffer → href).
          const titleHref = treatment ? treatmentHref(treatment.slug) : offer.href;
          return (
            <li
              key={offer.name}
              className={cn(
                "flex items-center justify-between gap-2.5 rounded-[18px] bg-white shadow-card py-3.5 pr-3.5 pl-[18px] md:flex-col md:items-stretch md:justify-start md:gap-0 md:rounded-[24px] md:px-[30px] md:pt-[30px] md:pb-7 xl:px-fluid-30/36 xl:pt-fluid-30/36 xl:pb-fluid-28/32",
                offerSpan(i, offers.items.length),
              )}
            >
              <div className="min-w-0">
                <h3 className="font-heading text-[16px] text-balance text-heading md:mb-2 md:py-[.2em] md:text-h3 md:leading-[1.1] md:tracking-display">
                  {titleHref ? (
                    // Invisible hit area: the mobile row's name is a 44px target without moving it. Hover
                    // underlines, as the other title links do: heading → accent alone is too close to see.
                    <Link
                      href={titleHref}
                      className="relative decoration-1 underline-offset-4 transition-colors after:absolute after:-inset-x-1 after:-inset-y-3 hover:text-accent hover:underline"
                    >
                      {offer.name}
                    </Link>
                  ) : (
                    offer.name
                  )}
                </h3>
                <p className="text-small font-semibold text-accent md:hidden">{price}</p>
              </div>
              <p className="mb-[22px] text-body leading-[1.75] text-pretty text-muted max-md:hidden">{offer.description}</p>
              <div className="shrink-0 md:mt-auto md:flex md:flex-wrap md:items-center md:justify-between md:gap-3">
                <span className="text-small font-semibold whitespace-nowrap text-accent max-md:hidden">{price}</span>
                {/* No "Book" for a treatment that takes no bookings yet (laser, 2026-12-06): a plain
                    line in the button's place and at its height, so the price stays level with the
                    neighbouring cards' prices. */}
                {offer.bookingClosed ? (
                  offers.closedLabel ? (
                    <span className="inline-flex min-h-[44.5px] items-center text-small text-muted xl:min-h-[47.5px]">
                      {offers.closedLabel}
                    </span>
                  ) : null
                ) : (
                  <Link
                    href={bookingHref}
                    className={cn(
                      buttonClasses({ variant: "outline", size: "xs", mobileSize: "chip" }),
                      "md:border-0 md:bg-accent md:text-on-accent md:hover:bg-accent-deep",
                    )}
                  >
                    <ResponsiveText mobile={offers.ctaLabelShort} desktop={offers.ctaLabel} />
                    {/* Unique accessible name per button ("Book hos Alberte: Microneedling"). */}
                    <span className="sr-only">
                      {practitionerPage.offerLabelSeparator}
                      {offer.name}
                    </span>
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {/* About every price above (e.g. a doctor's surcharge), shown at every width. */}
      {offers.note ? (
        <p className="mt-4 text-small leading-[1.6] text-muted md:mt-6 md:text-center">{offers.note}</p>
      ) : null}
    </Container>
  );
}
