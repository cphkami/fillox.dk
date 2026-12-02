import Link from "next/link";
import type { Treatment } from "@/content/types";
import { treatmentHref } from "@/content/treatments";
import { ui } from "@/content/ui";
import { formatPriceFrom } from "@/lib/content";

/**
 * Treatment card on /behandlinger and /behandlinger/fillers: "fra" price, name, one-liner and
 * "Læs mere →" (mobile: an accent arrow on the right instead). The name is the heading face (card
 * title). The price is the site's one "fra" price (ARCHITECTURE → "Like for like": "fra 999 kr",
 * normal case, `text-small` semibold accent; an uppercase bold eyebrow until 2026-12-01). A page with card copy of its own passes `title` / `text` (the fillers page: Alberte's
 * "Læber", "Kindben og kinder" …); price and link are always the treatment's.
 */
export function TreatmentCard({ treatment, title, text }: { treatment: Treatment; title?: string; text?: string }) {
  const name = title ?? treatment.detail?.title ?? treatment.name;
  return (
    <article className="group relative flex h-full flex-col rounded-[18px] bg-white py-4 pr-12 pl-5 shadow-card transition-shadow hover:shadow-menu md:rounded-[24px] md:px-7 md:pt-[26px] md:pb-[30px] xl:px-fluid-28 xl:pt-fluid-26 xl:pb-fluid-30">
      {treatment.priceFrom !== undefined ? (
        <p className="mb-1 text-small font-semibold text-accent md:mb-2.5">
          {formatPriceFrom(treatment.priceFrom)}
        </p>
      ) : (
        // No price (Andre behandlingsmuligheder): an empty price line from 768px, where the cards
        // sit side by side, so the names and texts in a row start at the same height.
        <div aria-hidden="true" className="hidden font-semibold md:mb-2.5 md:block md:text-small">
          {" "}
        </div>
      )}
      {/* Below 768px (one card per row) a word too long for the card, e.g. "Andre
          behandlingsmuligheder" with enlarged text spacing (WCAG 1.4.12), breaks instead of widening
          the card past a 320px screen. Not from 768px: there the word runs a few px into the card's
          padding at 1024px, which reads better than a lone "r" on its own line. */}
      <h3 className="font-heading text-[18px] leading-[1.35] text-balance text-heading max-md:wrap-anywhere md:text-h4 md:leading-[1.3] md:tracking-display">
        <Link href={treatmentHref(treatment.slug)} className="after:absolute after:inset-0 after:content-['']">
          {name}
        </Link>
      </h3>
      <p className="mt-1 text-body leading-[1.65] text-pretty text-muted md:mt-2 md:mb-[18px] md:leading-[1.75]">
        {text ?? treatment.short}
      </p>
      <span aria-hidden="true" className="mt-auto self-start text-ui-sm font-semibold text-accent max-md:hidden">
        {ui.readMore}{" "}
        <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">→</span>
      </span>
      <span aria-hidden="true" className="absolute top-1/2 right-5 -translate-y-1/2 text-[18px] text-accent md:hidden">
        →
      </span>
    </article>
  );
}
