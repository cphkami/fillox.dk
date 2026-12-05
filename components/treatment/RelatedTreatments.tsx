import { ButtonLink, Container, Eyebrow } from "@/components/ui";
import { treatmentPage as copy } from "@/content/pages/treatments";
import { cn } from "@/lib/cn";
import { TreatmentCard } from "./TreatmentCard";
import { spansBoth } from "./TreatmentCardsSection";
import type { TreatmentView } from "./treatmentView";

/**
 * "Relaterede behandlinger" on a treatment page (content/treatments.ts → detail.relatedTreatmentSlugs;
 * SEO audit 2026-12-05: the treatment pages did not link to each other). Not in the design: the
 * header of "Fra bloggen" (components/treatment/RelatedPosts: eyebrow from 768px, heading, outline
 * button to the overview on the right from 768px) over the /behandlinger cards (TreatmentCard: "fra"
 * price, name, the treatment's own short text, "Læs mere →"), so the section is built only from
 * parts the page already has. Grid: one column below 768px, two from 768 (an odd last card spans
 * both, as on /behandlinger/fillers), three from 1024, also for fewer cards: a lone card keeps the
 * width it has on /behandlinger (laser hårfjerning's one card stretched over the canvas; review
 * 2026-12-05). Placed after the prices, before the articles.
 */
export function RelatedTreatments({ related }: { related: NonNullable<TreatmentView["related"]> }) {
  const wide = spansBoth(related.cards);
  const priceLine = related.cards.some((card) => card.priceFrom !== undefined);
  return (
    <Container
      as="section"
      aria-labelledby={copy.sectionIds.related}
      className="pt-2 pb-12 leading-[1.5] md:pt-0 md:pb-fluid-96"
    >
      <div className="mb-4 md:mb-9 md:flex md:items-end md:justify-between md:gap-6 xl:mb-fluid-36">
        <div>
          <Eyebrow className="mb-3.5 max-md:hidden">{related.eyebrow}</Eyebrow>
          <h2
            id={copy.sectionIds.related}
            className="font-heading text-[28px] leading-[1.15] tracking-display text-balance text-heading md:text-[40px] md:leading-[1.1] xl:text-h2"
          >
            {related.title}
          </h2>
        </div>
        <ButtonLink href={related.link.href} variant="outline" size="mdTight" className="shrink-0 max-md:hidden">
          {related.link.label}
        </ButtonLink>
      </div>
      <ul className="grid gap-3 md:grid-cols-2 md:gap-fluid-24 lg:grid-cols-3">
        {related.cards.map((card, i) => (
          <li key={card.href ?? card.title} className={cn(wide[i] && "md:max-lg:col-span-2")}>
            <TreatmentCard card={card} priceLine={priceLine} />
          </li>
        ))}
      </ul>
    </Container>
  );
}
