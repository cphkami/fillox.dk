import { Container, Eyebrow } from "@/components/ui";
import { treatmentPage as copy } from "@/content/pages/treatments";
import type { AboutBlock, RichText } from "@/content/types";
import { cn } from "@/lib/cn";
import { Rich } from "./LongformSections";
import type { TreatmentView } from "./treatmentView";

/**
 * A bold run (a name that leads its paragraph or list item, "Profhilo Structura er …") as on the
 * long-form band sections: ink on the mobile sand card, the band's heading colour from 768px.
 */
const strongClassName = "font-semibold text-ink md:text-on-band";

function Paragraphs({ items, className }: { items: RichText[]; className?: string }) {
  if (!items.length) return null;
  return (
    <div className={className}>
      {items.map((text, i) => (
        <p key={i}>
          <Rich value={text} strongClassName={strongClassName} />
        </p>
      ))}
    </div>
  );
}

// Body copy 16px (`text-body`, 18 at 1600); the ch cap keeps lines readable on the wide canvas:
// 52ch ≈ 73 characters of Figtree (1ch = the "0" glyph, 0.64em; an average letter is 0.46em) at
// any font size, under the ~75-character best practice. From 768: the single-column tablet band
// would otherwise run ≈ 90 characters; from 1024 it has no effect up to the 1180 design width
// (545px column). `text-pretty`: no one-word last line. Leading 1.7, 1.75 from 768px: the band
// text of every section (1.8 from 768px until 2026-12-01).
const text = "grid gap-3.5 text-body leading-[1.7] text-pretty text-muted md:max-w-[52ch] md:leading-[1.75] md:text-band-body";

/** A block's h3, at the card-title size. */
const headingClassName =
  "mb-2 font-heading text-[19px] leading-[1.3] tracking-display text-balance text-heading md:mb-2.5 md:text-h4 md:text-on-band";

/**
 * A block's bullet list: the band text's size, colour, leading and measure, with the text pages'
 * and articles' list shape (disc markers in the text colour, 20px indent, 8px between items).
 */
const listClasses =
  "grid list-disc gap-2 pl-5 text-body leading-[1.7] text-pretty text-muted md:max-w-[52ch] md:leading-[1.75] md:text-band-body";

/**
 * One titled block: its h3, paragraphs and optional bullet list. `id` (on the block or a list
 * item): a stable anchor (/behandlinger/skinbooster#polynukleotider); the global
 * scroll-padding-top keeps it clear of the sticky header.
 */
function Block({ block }: { block: AboutBlock }) {
  return (
    <div id={block.id}>
      <h3 className={headingClassName}>{block.title}</h3>
      <Paragraphs items={block.paragraphs} className={text} />
      {block.list?.length ? (
        <ul className={cn(listClasses, block.paragraphs.length > 0 && "mt-3.5")}>
          {block.list.map((item, i) => (
            <li key={item.id ?? i} id={item.id} className="pl-0.5">
              <Rich value={item.text} strongClassName={strongClassName} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/**
 * "Om behandlingen" (6c/6bx: a rosa band with a bordered "Godt til" box, the design's dark band
 * in Anette's palette, Lys Rosa; mb: sand card with a white "Godt til" box). Titled blocks
 * (detail.aboutBlocks, e.g. lip filler's "Hvad er filler?") follow the paragraphs as h3s in the
 * same column, at the card-title size (19 / 20px → 22); a block may carry an anchor `id`. A block's
 * paragraphs may lead with a name in bold ("Profhilo Structura er …"), and a block may end with a
 * bullet list (`list`: the skinbooster page's products and microneedling's NCTF / exosomer, an item
 * may carry an anchor `id`). Group blocks (h4s under an h3, the skinbooster page's "Vores
 * skinboostere") and a block's arrow link (Profhilo's "Læs om polynukleotider") were removed on
 * 2026-12-02 with their last content.
 */
export function AboutBand({ about }: { about: NonNullable<TreatmentView["about"]> }) {
  return (
    <Container as="section" gutter="surface" aria-labelledby={copy.sectionIds.about} className="leading-[1.5] md:mt-surface">
      <div
        data-surface="band-md"
        className="flex flex-col gap-3.5 rounded-[24px] bg-sand px-5 py-9 md:gap-8 md:bg-band md:px-10 md:py-14 lg:grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-fluid-56 lg:px-14 lg:py-fluid-72 xl:px-16 2xl:px-20"
      >
        <div className="contents md:block">
          <h2
            id={copy.sectionIds.about}
            className="font-heading text-[28px] leading-[1.15] tracking-display text-balance text-heading md:mb-5 md:py-[.2em] md:text-[40px] md:leading-[1.1] md:text-on-band xl:text-h2"
          >
            {copy.about.title}
          </h2>
          {about.mobileParagraphs?.length ? (
            <>
              <Paragraphs items={about.mobileParagraphs} className={`${text} md:hidden`} />
              <Paragraphs items={about.paragraphs} className={`${text} max-md:hidden`} />
            </>
          ) : about.paragraphs.length ? (
            <Paragraphs items={about.paragraphs} className={text} />
          ) : null}
          {about.blocks?.length ? (
            // Below 768px a flex item of the card (gap 14px above); from 768 under the paragraphs, or
            // right under the heading when there are none.
            <div className={cn("grid gap-6 md:gap-7 xl:gap-fluid-28", about.paragraphs.length > 0 && "md:mt-7 xl:mt-fluid-28")}>
              {about.blocks.map((block) => (
                <Block key={block.title} block={block} />
              ))}
            </div>
          ) : null}
        </div>

        {/* "Godt til" list: body size at every width (mobile 16px, the design's 15 raised to the minimum). */}
        <div className="flex flex-col gap-2 rounded-[18px] bg-white px-5 py-[18px] text-body md:block md:rounded-[24px] md:border md:border-band-line md:bg-transparent md:px-9 md:py-8 md:text-on-band lg:self-start xl:px-fluid-36 xl:py-fluid-32">
          <Eyebrow className="md:mb-[18px] md:text-band-accent">
            {about.listLabel}
          </Eyebrow>
          <ul className="flex flex-col gap-2 md:gap-3">
            {about.items.map((item) => (
              // The marker is its own flex column, so a point that needs two lines continues
              // under its text, not under the marker.
              <li key={item} className="flex gap-[0.5ch]">
                <span aria-hidden="true" className="shrink-0 md:hidden">
                  ·
                </span>
                <span aria-hidden="true" className="shrink-0 max-md:hidden">
                  -
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Container>
  );
}
