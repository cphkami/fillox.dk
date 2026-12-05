import type { Treatment } from "@/content/types";
import { treatmentHref } from "@/content/treatments";

/*
 * The treatment card's data, apart from the component (components/treatment/TreatmentCard) so
 * code without JSX can build it: treatmentView.ts, which scripts/check-market.mjs also imports
 * (it loads .ts modules, not React components).
 */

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
