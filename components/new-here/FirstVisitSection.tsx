import { ArrowLink, ButtonLink, Container, SectionHeading } from "@/components/ui";
import type { NewHerePage } from "@/content/pages/new-here";

/**
 * "Hvad skal jeg booke første gang?": two white cards side by side from 768px (stacked below),
 * each with its H3, text and button (lined up). The first card is the
 * consultation (the primary button); the second sends the visitor to the contact page for help
 * (outline button), with "Se alle behandlinger" beside it.
 *
 * Each card spans two rows of the list's grid as a subgrid (text · actions), as the need cards do
 * (NeedsSection), so the two buttons start on one line at every width: at 768–1099px the second
 * card's link wraps under its button, which used to push that button 41px above the first
 * card's. The space between the stacked cards is the cards' bottom margin (a row gap would also
 * open between the two rows inside each card); the column gap grows 24 → 28.8px from 1280
 * (`gap-x-fluid-24`).
 */
export function FirstVisitSection({ copy }: { copy: NewHerePage["firstVisit"] }) {
  const titleId = `${copy.id}-title`;
  return (
    <Container as="section" id={copy.id} aria-labelledby={titleId} className="py-14 leading-[1.5] md:py-fluid-96">
      <SectionHeading id={titleId} title={copy.title} align="left" className="mb-8 md:mb-10 xl:mb-fluid-48" titleClassName="text-balance" />
      <ul className="grid md:grid-cols-2 md:gap-x-6 xl:gap-x-fluid-24">
        {copy.blocks.map((block, i) => (
          <li
            key={block.title}
            className="row-span-2 mb-3 grid grid-rows-subgrid rounded-[18px] bg-white px-5 py-7 shadow-card last:mb-0 md:mb-0 md:rounded-[24px] md:px-8 md:py-9 lg:px-10 xl:px-fluid-40 xl:py-fluid-40"
          >
            <div>
              <h3 className="font-heading text-[22px] leading-[1.25] text-balance tracking-display text-heading md:text-h3">
                {block.title}
              </h3>
              <div className="mt-3 mb-7 flex max-w-[52ch] flex-col gap-3 text-body leading-[1.65] text-pretty text-muted md:mt-4 md:leading-[1.75]">
                {block.text.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-5 self-start md:flex-row md:flex-wrap md:items-center md:gap-x-7">
              <ButtonLink
                href={block.cta.href}
                variant={i === 0 ? "primary" : "outline"}
                size="md"
                mobileSize="lg"
                fullWidth="mobile"
                // The outline button has a 1px border: a transparent one on the filled button
                // makes the two cards' buttons the same height.
                className={i === 0 ? "border border-transparent" : undefined}
              >
                {block.cta.label}
              </ButtonLink>
              {block.secondary ? (
                <ArrowLink href={block.secondary.href} className="self-start md:self-auto">
                  {block.secondary.label}
                </ArrowLink>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </Container>
  );
}
