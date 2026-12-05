import { ArrowLink, Container } from "@/components/ui";
import type { Link } from "@/content/types";
import { cn } from "@/lib/cn";
import { TreatmentCard, type TreatmentCardView } from "./TreatmentCard";

/**
 * A titled grid of treatment cards: "Behandlingsområder" on /behandlinger/fillers and on the
 * rynkebehandling hub (a long-form section with `cards`, LongformSections), the two pages with one
 * structure (Alberte 2026-12-02). The /behandlinger card (TreatmentCard: "fra" price, name, text,
 * "Læs mere →"; the whole card is the link, ≥ 44px; a card without a link is text only). Set on the
 * page like a long-form "plain" section, divided from the section above by a hairline; the heading
 * left and the prices link right from 768px, as the overview's category headings. Grid: one column
 * below 768px, two from 768, three from 1024; `fr` columns, so the cards fill the canvas. In the two
 * columns a text-only card never shares a row with a linked one (`spansBoth`). No empty price line
 * when no card has a price (the hub).
 */
export function TreatmentCardsSection({
  id,
  title,
  link,
  cards,
}: {
  id: string;
  title: string;
  /** "Se alle priser →" beside the heading. */
  link?: Link;
  cards: TreatmentCardView[];
}) {
  const priceLine = cards.some((card) => card.priceFrom !== undefined);
  const wide = spansBoth(cards);
  return (
    <Container as="section" id={id} aria-labelledby={`${id}-title`} className="leading-[1.5]">
      <div className="border-t border-line py-12 md:py-fluid-72">
        <div className="mb-6 flex flex-col gap-2 md:mb-fluid-36 md:flex-row md:items-end md:justify-between md:gap-6">
          <h2
            id={`${id}-title`}
            // Below 360px "Behandlingsområder" is wider than the column at 28px.
            className="font-heading text-[28px] leading-[1.15] tracking-display text-balance text-heading max-[359px]:text-[26px] md:text-[40px] md:leading-[1.1] xl:text-h2"
          >
            {title}
          </h2>
          {link ? (
            <ArrowLink href={link.href} className="shrink-0 self-start md:self-auto">
              {link.label}
            </ArrowLink>
          ) : null}
        </div>
        <ul className="grid gap-3 md:grid-cols-2 md:gap-fluid-24 lg:grid-cols-3">
          {cards.map((card, i) => (
            <li key={card.href ?? card.id ?? card.title} className={cn(wide[i] && "md:max-lg:col-span-2")}>
              <TreatmentCard card={card} priceLine={priceLine} />
            </li>
          ))}
        </ul>
      </div>
    </Container>
  );
}

/**
 * Which cards span both columns at 768–1023px: the last card of every run of linked or of text-only
 * cards with an odd count. A text-only card beside a linked one left about 100px of empty card where
 * its neighbour has "Læs mere →" (the rynkebehandling hub's "Smilerynker omkring øjnene" beside
 * "Andre linjer og rynker", 2026-12-02); a grid of linked cards only (the fillers page) keeps the
 * rule it had, an odd last card spans both. From 1024px (three columns) the hub's three text-only
 * cards fill the first row.
 */
export function spansBoth(cards: TreatmentCardView[]): boolean[] {
  const linked = (card: TreatmentCardView) => Boolean(card.href);
  let run = 0;
  return cards.map((card, i) => {
    run = i > 0 && linked(cards[i - 1]) === linked(card) ? run + 1 : 1;
    const last = i === cards.length - 1 || linked(cards[i + 1]) !== linked(card);
    return last && run % 2 === 1;
  });
}
