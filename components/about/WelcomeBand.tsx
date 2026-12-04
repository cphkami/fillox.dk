import { ButtonLink, Container } from "@/components/ui";
import type { AboutPageCopy } from "@/content/pages/about";
import { AboutHeading } from "./Prose";

type WelcomeBandProps = { copy: AboutPageCopy["welcome"] };

/**
 * Closing band "Velkommen til Fillox": a rose band (like the treatment pages' "Klar til at
 * booke?"), so it stays distinct from the beige footer right under it. Centred heading and text,
 * then two buttons: "Book en konsultation" (primary, the page's main action) and "Find din klinik"
 * (outline; the source's order, the other way round, until 2026-12-04). Side by side from 768px;
 * full-width 52px pills stacked below.
 * Gap above: the Fillox Academy section's bottom padding (since 2026-12-02; before, the team's)
 * plus 24px on phones: 80px on phones and tablets, 96 → 115px from 1024px, as before.
 */
export function WelcomeBand({ copy }: WelcomeBandProps) {
  const titleId = `${copy.id}-title`;
  return (
    <Container
      as="section"
      gutter="surface"
      id={copy.id}
      aria-labelledby={titleId}
      className="mt-6 leading-[1.5] md:mt-0"
    >
      <div
        data-surface="band"
        className="flex flex-col items-center rounded-[24px] bg-band px-5 py-10 text-center md:px-10 md:py-fluid-84 lg:px-14"
      >
        <AboutHeading id={titleId} tone="band">
          {copy.title}
        </AboutHeading>
        {/* Centred, so balanced (ARCHITECTURE → "Line breaks"): a text that wraps gets even lines,
            not a long line over a few words (one line from 768px since 2026-12-02). */}
        <p className="mt-3.5 max-w-[44ch] text-body leading-[1.7] text-balance text-band-body md:mt-4 md:leading-[1.75]">{copy.text}</p>
        <div className="mt-7 flex w-full flex-col gap-3 md:mt-9 md:w-auto md:flex-row md:gap-4">
          {/* The primary first, as in every other pair of buttons (2026-12-04; the source's order
              was "Find din klinik" before "Book en konsultation"). */}
          <ButtonLink href={copy.bookingCta.href} size="md" mobileSize="lg" fullWidth="mobile">
            {copy.bookingCta.label}
          </ButtonLink>
          <ButtonLink href={copy.clinicsCta.href} variant="outline" size="md" mobileSize="lg" fullWidth="mobile">
            {copy.clinicsCta.label}
          </ButtonLink>
        </div>
      </div>
    </Container>
  );
}
