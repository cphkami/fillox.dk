import { ButtonLink, Container } from "@/components/ui";
import type { TeamProfile } from "@/content/types";

type BookingBandProps = { booking: NonNullable<TeamProfile["booking"]>; titleId: string };

/**
 * Closing "Book tid hos Alberte" band (desktop 6alb). The mobile design (ma) has no band — the
 * hero already carries a full-width book button — so it is hidden below 768px. The H2 is every
 * closing band's (40px from 768px, `text-h2` from 1280); 6alb drew 32px, which it was until
 * 2026-12-01 (`text-h2-sm` from 1280).
 *
 * The design's light pink (powder) band is the Lys Rosa `band` (Anette's palette, 2026-10-10), like
 * the treatment pages' closing "Klar til at booke?" band: it sits right on top of the Sandbeige
 * footer (#CDBEA7, 1.27:1 against the band), and a beige panel there would read as one block with
 * the footer (the secondary #E1DCCF is only 1.33:1 against it).
 */
export function BookingBand({ booking, titleId }: BookingBandProps) {
  return (
    <Container as="section" gutter="surface" aria-labelledby={titleId} className="max-md:hidden">
      <div
        data-surface="band"
        className="flex items-center justify-between gap-6 rounded-[24px] bg-band px-10 py-fluid-48 lg:px-14 xl:px-16 2xl:px-20"
      >
        {/* The button always sits on the right: the text column shrinks and wraps (a long text
            used to push the button under it on some profiles and not on others). 68ch holds the
            longest text (two clinic names) on one line from 1060px, so every profile's band has
            the same height. */}
        <div className="min-w-0">
          <h2
            id={titleId}
            className="mb-1.5 font-heading text-[28px] leading-[1.15] tracking-display text-balance text-on-band md:text-[40px] md:leading-[1.1] xl:text-h2"
          >
            {booking.title}
          </h2>
          <p className="max-w-[68ch] text-body leading-[1.75] text-pretty text-band-body">{booking.text}</p>
        </div>
        <ButtonLink href={booking.cta.href} size="md" className="shrink-0">
          {booking.cta.label}
        </ButtonLink>
      </div>
    </Container>
  );
}
