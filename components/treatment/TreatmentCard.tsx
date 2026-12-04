import Link from "next/link";
import type { Treatment } from "@/content/types";
import { treatmentHref } from "@/content/treatments";
import { ui } from "@/content/ui";
import { cn } from "@/lib/cn";
import { formatPriceFrom } from "@/lib/content";

/** What a treatment card shows (TreatmentCard). */
export type TreatmentCardView = {
  title: string;
  text: string;
  /**
   * The page or #section the card opens: the whole card is the link, with "Læs mere →". Without
   * it the card is text only (the rynkebehandling hub's own areas, content/types.ts →
   * TreatmentSectionCard).
   */
  href?: string;
  /** "fra" price; none on the rynkebehandling pages, which show no prices. */
  priceFrom?: number;
  /** Anchor id (a text-only card that stands for a part of the page). */
  id?: string;
};

/**
 * A treatment's card: its page, "fra" price, name (`detail.title` when it has one) and one-liner,
 * or the page's own `title` / `text` (the fillers page: Alberte's "Læber", "Kindben og kinder" …);
 * price and link are always the treatment's.
 */
export function treatmentCardView(treatment: Treatment, own?: { title?: string; text?: string }): TreatmentCardView {
  return {
    title: own?.title ?? treatment.detail?.title ?? treatment.name,
    text: own?.text ?? treatment.short,
    href: treatmentHref(treatment.slug),
    priceFrom: treatment.priceFrom,
  };
}

/**
 * Treatment card on /behandlinger, /behandlinger/fillers and the rynkebehandling hub: "fra" price,
 * name, text and "Læs mere →" (mobile: an accent arrow on the right instead). The name is the
 * heading face (card title). The price is the site's one "fra" price (ARCHITECTURE → "Like for
 * like": "fra 999 kr", normal case, `text-small` semibold accent; an uppercase bold eyebrow until
 * 2026-12-01).
 *
 * `priceLine`: a card without a price keeps an empty price line from 768px, so names and texts in
 * a row start at the same height (/behandlinger: "Andre behandlingsmuligheder" beside
 * "Rynkebehandling"). Off where no card of the grid has a price (the rynkebehandling hub).
 * A card without `href` is the same card as text only: no link, "Læs mere" or arrow, no hover
 * shadow, and the arrow's padding on the right is the left's.
 */
export function TreatmentCard({ card, priceLine = true }: { card: TreatmentCardView; priceLine?: boolean }) {
  const linked = Boolean(card.href);
  return (
    <article
      id={card.id}
      className={cn(
        "relative flex h-full flex-col rounded-[18px] bg-white py-4 pl-5 shadow-card md:rounded-[24px] md:px-7 md:pt-[26px] md:pb-[30px] xl:px-fluid-28 xl:pt-fluid-26 xl:pb-fluid-30",
        linked ? "group pr-12 transition-shadow hover:shadow-menu" : "pr-5",
        // Where a link to the card lands (#rynker-i-panden): outlined while it is the URL's
        // :target, as the long-form pages' H3 cards.
        card.id && "target:ring-2 target:ring-rule-strong",
      )}
    >
      {card.priceFrom !== undefined ? (
        <p className="mb-1 text-small font-semibold text-accent md:mb-2.5">{formatPriceFrom(card.priceFrom)}</p>
      ) : priceLine ? (
        // No price (Andre behandlingsmuligheder): an empty price line from 768px, where the cards
        // sit side by side, so the names and texts in a row start at the same height. A no-break
        // space, escaped: a plain space is collapsible whitespace, which gives the div no line box
        // (0px high, 2026-12-02).
        <div aria-hidden="true" className="hidden font-semibold md:mb-2.5 md:block md:text-small">
          {" "}
        </div>
      ) : null}
      {/* Below 768px (one card per row) a word too long for the card, e.g. "Andre
          behandlingsmuligheder" with enlarged text spacing (WCAG 1.4.12), breaks instead of widening
          the card past a 320px screen. Not from 768px: there the word runs a few px into the card's
          padding at 1024px, which reads better than a lone "r" on its own line. */}
      <h3 className="font-heading text-[18px] leading-[1.35] text-balance text-heading max-md:wrap-anywhere md:text-h4 md:leading-[1.3] md:tracking-display">
        {card.href ? (
          // Not prefetched: a grid of cards prefetched ~180 KB of pages per visit (2026-12-04).
          <Link href={card.href} prefetch={false} className="after:absolute after:inset-0 after:content-['']">
            {card.title}
          </Link>
        ) : (
          card.title
        )}
      </h3>
      <p
        className={cn(
          "mt-1 text-body leading-[1.65] text-pretty text-muted md:mt-2 md:leading-[1.75]",
          linked && "md:mb-[18px]",
        )}
      >
        {card.text}
      </p>
      {linked ? (
        <>
          <span aria-hidden="true" className="mt-auto self-start text-ui-sm font-semibold text-accent max-md:hidden">
            {ui.readMore}{" "}
            <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">→</span>
          </span>
          <span aria-hidden="true" className="absolute top-1/2 right-5 -translate-y-1/2 text-[18px] text-accent md:hidden">
            →
          </span>
        </>
      ) : null}
    </article>
  );
}
