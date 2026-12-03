import { ArrowLink, ButtonLink, Eyebrow, Photo, ResponsiveText, containerClasses } from "@/components/ui";
import type { ImageRef, Link } from "@/content/types";
import { cn } from "@/lib/cn";

type FinancingBoxProps = {
  id: string;
  eyebrow: string;
  title: string;
  /** Desktop text (≥768px). */
  text: string;
  /** Mobile text (<768px). */
  textShort: string;
  /** Credit warning under the text, at every width (content/prices.ts → creditWarning). */
  warning: string;
  cta: Link;
  /** Arrow link to the page about the financing (/finansiering, 2026-12-03). */
  more: Link;
  image: ImageRef;
};

/**
 * "Finansiering" box. Desktop (6b): rose band panel (`bg-band`, the design's plum panel), text
 * left + clinic photo right.
 * Tablet (768–1023px): the photo sits under the text in a landscape crop, because a
 * half-width column would be portrait and cut the wide wall logo.
 * Mobile (mp): sand card with heading, short text and a full-width accent button.
 * The arrow link to /finansiering (`more`, 2026-12-03): beside the button from 768px, under it on
 * the mobile card.
 * Type: the H2 is the heading face (`text-heading` on sand, `text-on-band` on the band), the text
 * Figtree (`text-muted` / `text-band-body`); the button is the primary (accent) pill everywhere.
 * The H2 is balanced (`text-balance`): the lender's name since 2026-12-02 ("Sundhed+", one
 * line); the earlier "Del betalingen op i rater" wrapped at 390px, and an unbalanced wrap would
 * have left "rater" alone on the second line.
 * `data-surface="band-md"`: the band's text selection from 768px only; the mobile sand card
 * keeps the light selection (the band's white highlight is 1.23:1 on sand).
 * Credit warning (owner 2026-12-01; the EU consumer credit directive asks credit advertising for
 * a clear and prominent one): its own paragraph between the text and the button at every width,
 * the text's size but semibold and in each surface's heading colour (`text-heading` on sand,
 * `text-on-band` on the band), so it does not read as fine print. From 768px the 28px gap before
 * the button moves from the text to the warning, and the text sits 12px above it (below 768px
 * the column's 12px gap applies throughout).
 *
 * Wide screens (≥1280px): the panel spans the fluid canvas on the surface margin; the
 * text column's padding follows the footer's top block, the H2 and the text use the fluid
 * tokens (48px and 18px at 1600px) and the photo grows in height: 376px at 1280 (the
 * design's 1180 panel height, where the H2 wraps) → 424px at 1600. It grows less than its
 * width so the text block (which only grows ~5%) still fills over half the panel height.
 *
 * Asset note: the photo (content/prices.ts → content/photos.ts `behandlerFolder`) is 854 × 782.
 * The 768px-wide slot (≈ 1.8 : 1) shows a band of it around the face (`position`), at the
 * slot's width: sharp at 1x, soft on a 2× screen from ~1024px; a larger original would fix that
 * without any code change.
 */
export function FinancingBox({ id, eyebrow, title, text, textShort, warning, cta, more, image }: FinancingBoxProps) {
  const titleId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={titleId} className={cn(containerClasses("surface"), "pt-6 md:pt-0")}>
      <div data-surface="band-md" className="overflow-hidden rounded-[24px] bg-sand md:bg-band lg:grid lg:grid-cols-2">
        <div className="flex flex-col gap-3 px-5 py-7 md:justify-center md:gap-0 md:p-10 lg:px-14 lg:py-fluid-56 xl:px-16 2xl:px-20">
          <Eyebrow tone="band" className="mb-3.5 max-md:hidden">
            {eyebrow}
          </Eyebrow>
          <h2
            id={titleId}
            className="font-heading text-[28px] leading-[1.15] tracking-display text-balance text-heading md:mb-3.5 md:text-[40px] md:leading-[1.1] md:text-on-band xl:text-h2"
          >
            {title}
          </h2>
          <p className="text-body leading-[1.7] text-pretty text-muted md:mb-3 md:max-w-[40ch] md:leading-[1.75] md:text-band-body">
            <ResponsiveText mobile={textShort} desktop={text} />
          </p>
          <p className="text-body leading-[1.7] font-semibold text-pretty text-heading md:mb-7 md:max-w-[40ch] md:leading-[1.75] md:text-on-band">
            {warning}
          </p>
          <ButtonLink href={cta.href} size="lg" fullWidth className="md:hidden">
            {cta.label}
          </ButtonLink>
          {/* From 768px the arrow link sits beside the button (centred on it); below, under the
              full-width button, in the sand card's accent. */}
          <div className="flex items-center gap-6 max-md:hidden">
            <ButtonLink href={cta.href} size="mdTight">
              {cta.label}
            </ButtonLink>
            <ArrowLink href={more.href} tone="band">
              {more.label}
            </ArrowLink>
          </div>
          <ArrowLink href={more.href} className="self-start md:hidden">
            {more.label}
          </ArrowLink>
        </div>
        <Photo
          image={image}
          sizes="(min-width: 1600px) 768px, (min-width: 1024px) 50vw, (min-width: 768px) 100vw, 1px"
          className="max-md:hidden md:max-lg:aspect-[2/1] lg:min-h-[340px] xl:min-h-fluid-376/424"
        />
      </div>
    </section>
  );
}
