import { ButtonLink, Container } from "@/components/ui";
import type { Link } from "@/content/types";

/**
 * Closing band "Klar til at booke?" (6c/6bx: 16×42 button; mb: full-width 52px button). Also used
 * on /behandlinger and as a long-form page's own closing band (`text` as paragraphs). A rose band
 * with the primary (accent) button, as on every band (Lys Rosa in Anette's palette; the design's
 * dark band had a light pill).
 */
/** "Book X\u00a0· fra 999 kr" → ["Book X", "fra 999 kr"] (the separator of booking.cta). */
const ctaParts = (label: string) => label.split(/\u00a0·\s/);

export function BookingBand({ id, title, text, cta }: { id: string; title: string; text: string | string[]; cta: Link }) {
  return (
    <Container as="section" id={id} gutter="surface" aria-labelledby={`${id}-title`} className="mt-surface leading-[1.5]">
      <div
        data-surface="band"
        className="flex flex-col gap-3.5 rounded-[24px] bg-band px-5 py-9 text-center md:block md:px-10 md:py-fluid-84 lg:px-14"
      >
        <h2
          id={`${id}-title`}
          className="font-heading text-[28px] leading-[1.15] tracking-display text-balance text-on-band md:mb-3.5 md:py-[.2em] md:text-[40px] md:leading-[1.1] xl:text-h2"
        >
          {title}
        </h2>
        {typeof text === "string" ? (
          <p className="text-body leading-[1.7] text-balance text-band-body md:mb-7 md:leading-[1.75]">{text}</p>
        ) : (
          // Several paragraphs: centred at a readable measure, on the band text's line height
          // (1.7, 1.75 from 768px, as the one-paragraph text above).
          <div className="mx-auto grid max-w-[52ch] gap-2 text-body leading-[1.7] text-balance text-band-body md:mb-7 md:leading-[1.75]">
            {text.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        )}
        <ButtonLink
          href={cta.href}
          size="xl"
          mobileSize="lg"
          fullWidth="mobile"
          className="max-md:whitespace-normal"
        >
          {/* "Book Lip filler · fra 999 kr" (content/pages/treatments.ts → booking.cta). Below 768px
              without the "·" ("Book Lip filler fra 999 kr"), and the price is one unbreakable
              piece: a wrapped pill then reads "Book Signatur ansigtsbehandling / fra 999 kr"
              instead of ending line one with the dot (centred lines cannot clip it; 2026-12-03). */}
          {ctaParts(cta.label).length === 2 ? (
            // One span: the button is a flex box, so loose pieces would become separate flex items.
            <span className="text-center">
              {ctaParts(cta.label)[0]}
              <span className="max-md:hidden">{"\u00a0·"}</span>{" "}
              <span className="inline-block">{ctaParts(cta.label)[1]}</span>
            </span>
          ) : (
            cta.label
          )}
        </ButtonLink>
      </div>
    </Container>
  );
}
