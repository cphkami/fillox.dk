import Link from "next/link";
import { ButtonLink, Container, ResponsiveText, SectionHeading } from "@/components/ui";
import type { HomePage } from "@/content/pages/home";
import type { Bestseller } from "@/content/types";
import { cn } from "@/lib/cn";
import { formatPriceFrom } from "@/lib/content";
import { ArrowCircle } from "./ArrowCircle";

/** Colour change shared by the row's texts and arrow when the row is hovered, focused or pressed. */
const fade = "transition-colors duration-200 ease-out";
/** Ink number and price on the light active row (desktop and tablet-landscape panel). */
const inkOnActive = "lg:group-hover:text-ink lg:group-focus-visible:text-ink lg:group-active:text-ink";
/** The name takes the heading colour on the light active row. */
const headingOnActive = "lg:group-hover:text-heading lg:group-focus-visible:text-heading lg:group-active:text-heading";

/**
 * The 1px line between desktop rows, inset by the row's bleed so it spans the text columns
 * only. It fades out under the active row and above it (that line belongs to the row before).
 */
const divider = cn(
  "lg:after:absolute lg:after:inset-x-7 lg:after:bottom-0 lg:after:h-px lg:after:bg-band-line xl:after:inset-x-9 2xl:after:inset-x-13",
  "lg:after:transition-opacity lg:after:duration-200 lg:after:ease-out",
  "lg:hover:after:opacity-0 lg:focus-visible:after:opacity-0 lg:active:after:opacity-0",
  "lg:[@media(hover:hover)]:[li:has(+li>a:hover)>&]:after:opacity-0",
  "lg:[li:has(+li>a:is(:focus-visible,:active))>&]:after:opacity-0",
);

/**
 * "I trygge hænder fra første møde" (the design's "Vores bestsellers"; heading and intro are
 * Alberte's, 2026-11-26, content/pages/home.ts → `bestsellers`), with the design's treatment rows
 * under the intro. Desktop (6a): numbered rows on a band panel (the design's plum panel, in
 * the Lys Rosa band colours). Mobile (mf): white cards with a round arrow and `shadow-card` (white
 * alone is only 1.05:1 on the offwhite page).
 *
 * 6a draws the Skinbooster row highlighted with a filled arrow: that is the row's hover state,
 * not a permanent highlight. From lg every row rests on the band (on-band name, band-body text,
 * band-accent number and price, outlined arrow) and turns band-highlight (white) on hover,
 * keyboard focus and press (heading-colour name, muted description, ink number and price, arrow
 * filled in the accent), fading over 200ms. Tailwind's `hover:` only applies on devices that can
 * hover, so touch screens only show the press. The panel is a band from lg only, so it is marked
 * data-surface="band-lg" (the band's text selection from 1024px; the white mobile cards keep the
 * light one). The accent focus ring needs no override: 6.4:1 on the band, 9.2:1 on the active row.
 *
 * Line height 1.5 on the section (numbers, prices): the design's "normal" in Poppins; Figtree's
 * own "normal" is 1.2.
 */
export function Bestsellers({ copy, items }: { copy: HomePage["bestsellers"]; items: Bestseller[] }) {
  return (
    <Container as="section" aria-labelledby="home-bestsellers-title" className="py-14 leading-[1.5] md:pt-20 lg:pt-fluid-96 lg:pb-fluid-84">
      <SectionHeading
        id="home-bestsellers-title"
        title={copy.title}
        intro={copy.intro}
        // 48ch, not SectionHeading's 52ch: Figtree fits more characters into a ch than Poppins
        // did (production's 56ch ran to 75–80 characters a line); 48ch keeps the design's breaks.
        introClassName="max-md:mt-3 md:max-w-[48ch]"
        className="mb-4 md:mb-10 lg:mb-fluid-50"
      />

      {/* From 1024px the rows share one grid (subgrid through <li> and <a>), so name,
          description and price start on the same edge in every row: 56px 1.1fr 1.4fr auto 48px
          (the design's columns) at 1024–1279; from xl the columns are
          rebalanced (0.65fr / 1.85fr) so the description gets the extra width instead of
          the short treatment names (the longest description stays on one line from 1280).
          Every row reaches into the panel padding (56 / 64 / 80px) and pads back by the same
          amount, so its hover fill keeps the design's 28px inset while the text stays on the
          panel's content edge. The divider is an ::after line inset by that bleed (the row
          height never changes on hover); it hides under and above the active row.
          The panel's 28px vertical padding gives the first and last row's fill the same 28px
          inset as the sides. 6a draws 20px, plus the hovered row's 6px margins and 1px row
          borders, which the hover state leaves out: the panel is 579px tall in 6a at 1180,
          566px with 20px padding and 582px with 28px. */}
      <ul
        data-surface="band-lg"
        className="flex flex-col gap-2.5 lg:grid lg:grid-cols-[56px_minmax(0,1.1fr)_minmax(0,1.4fr)_auto_48px] lg:gap-x-6 lg:gap-y-0 lg:rounded-[24px] lg:bg-band lg:px-14 lg:py-7 xl:grid-cols-[56px_minmax(0,0.65fr)_minmax(0,1.85fr)_auto_48px] xl:px-16 2xl:px-20"
      >
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.number} className="lg:col-span-full lg:grid lg:grid-cols-subgrid">
              <Link
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-3.5 rounded-[18px] bg-white py-[18px] pr-[18px] pl-5 max-lg:shadow-card md:rounded-[24px]",
                  "lg:col-span-full lg:grid lg:grid-cols-subgrid lg:gap-6 lg:rounded-[20px] lg:py-fluid-28",
                  "lg:-mx-7 lg:bg-transparent lg:px-7 xl:-mx-9 xl:px-9 2xl:-mx-13 2xl:px-13",
                  fade,
                  "lg:hover:bg-band-highlight lg:focus-visible:bg-band-highlight lg:active:bg-band-highlight",
                  !last && divider,
                )}
              >
                <span
                  className={cn(
                    "w-[22px] shrink-0 text-[13px] font-semibold text-accent",
                    // From 1024px the eyebrow's type (12px bold +2px; 14px regular until 2026-12-01).
                    "lg:w-auto lg:text-micro lg:font-bold lg:tracking-[2px] lg:text-band-accent",
                    fade,
                    inkOnActive,
                  )}
                >
                  {item.number}
                </span>
                <div className="min-w-0 flex-1 lg:contents">
                  <h3 className={cn("font-heading text-[min(18px,5.25vw)] text-balance text-heading lg:text-h3 lg:tracking-display lg:text-on-band", fade, headingOnActive)}>
                    {item.name}
                  </h3>
                  <p
                    className={cn(
                      "text-body leading-[1.65] text-pretty text-muted lg:leading-[1.75] lg:text-band-body",
                      fade,
                      "lg:group-hover:text-muted lg:group-focus-visible:text-muted lg:group-active:text-muted",
                    )}
                  >
                    <ResponsiveText mobile={item.mobileDescription} desktop={item.description} />
                  </p>
                  <p
                    className={cn(
                      // The site's one "fra" price (ARCHITECTURE → "Like for like"): normal case,
                      // `text-small` semibold accent (band-accent on the band); until 2026-12-01 it
                      // turned 400 uppercase with +1px tracking from 1024px.
                      "mt-1.5 text-small font-semibold text-accent lg:mt-0 lg:text-band-accent",
                      fade,
                      inkOnActive,
                    )}
                  >
                    {formatPriceFrom(item.priceFrom)}
                  </p>
                </div>
                <ArrowCircle
                  className={cn(
                    "bg-sand text-accent ease-out group-hover:bg-secondary",
                    // 46px circle, 16px glyph up to 1280; then 52px / 18px at 1600 with the rows.
                    "lg:size-[46px] xl:size-[clamp(46px,calc(22px+1.875vw),52px)] xl:text-body",
                    "lg:border lg:border-on-band/40 lg:bg-transparent lg:text-on-band",
                    "lg:group-hover:border-accent lg:group-hover:bg-accent lg:group-hover:text-on-accent",
                    "lg:group-focus-visible:border-accent lg:group-focus-visible:bg-accent lg:group-focus-visible:text-on-accent",
                    "lg:group-active:border-accent lg:group-active:bg-accent lg:group-active:text-on-accent",
                  )}
                />
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex justify-center lg:mt-8">
        <ButtonLink
          href={copy.cta.href}
          variant="outline"
          size="lg"
          fullWidth="mobile"
          // The accent outline at every width, hovering to the brown fill like "Alle artikler om …"
          // (owner, 2026-10: the design's ink outline turned black on hover).
          className="md:px-9 lg:h-auto lg:py-3.5 xl:px-fluid-36/40 xl:py-fluid-14/15"
        >
          <span>
            {copy.cta.label}
            <span aria-hidden="true" className="max-lg:hidden">
              {" →"}
            </span>
          </span>
        </ButtonLink>
      </div>
    </Container>
  );
}
