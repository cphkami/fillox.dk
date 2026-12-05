import type { Metadata } from "next";
import { BookingBand } from "@/components/treatment/BookingBand";
import { MobileBookBar } from "@/components/treatment/MobileBookBar";
import { LongformSections } from "@/components/treatment/LongformSections";
import { RelatedPosts } from "@/components/treatment/RelatedPosts";
import { treatmentCardView } from "@/components/treatment/TreatmentCard";
import { TreatmentCardsSection } from "@/components/treatment/TreatmentCardsSection";
import { TreatmentCollectionJsonLd } from "@/components/treatment/TreatmentCollectionJsonLd";
import { TreatmentHero, type TreatmentHeroView } from "@/components/treatment/TreatmentHero";
import { fillersPage as copy } from "@/content/pages/fillers";
import { treatmentHref } from "@/content/treatments";
import { postsBySlugs } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata(copy.meta, copy.path, copy.shareImage);

/** The treatment page's hero, filled from the page's copy (no facts: a category, not a treatment). */
const hero: TreatmentHeroView = {
  title: copy.name,
  heading: copy.hero.title,
  headingAccent: copy.hero.titleAccent,
  longform: false,
  overviewLink: copy.overviewLink,
  hero: {
    lead: copy.hero.lead,
    image: copy.hero.image,
    facts: [],
    primaryCta: copy.hero.primaryCta,
    secondaryCta: copy.hero.secondaryCta,
  },
};

/**
 * /behandlinger/fillers — "Filler hos Fillox", the fillers category's own page (Alberte,
 * 2026-11-26; no design). A static route: it wins over /behandlinger/[slug], whose
 * generateStaticParams never yields "fillers" (check:market rule 12).
 *
 * Order: the treatment page's hero (sand panel, breadcrumb Behandlinger → Fillers, H1 with its
 * second line, lead, "Book en konsultation", "Se behandlingsområder") → "Hvad er filler?" (a
 * long-form plain section) → "Behandlingsområder" (nine /behandlinger cards with "fra" price and
 * "Læs mere") → "Fra bloggen" (the treatment pages' article block, since 2026-12-05) → the closing
 * rose band ("Book en konsultation"). The rynkebehandling hub has the
 * same order and components up to its cards (Alberte 2026-12-02: "Samme opbygning på filler- og
 * botoxsiderne"). Copy: content/pages/fillers.ts.
 */
export default function FillersPage() {
  return (
    <>
      <TreatmentCollectionJsonLd
        path={copy.path}
        name={copy.meta.title}
        description={copy.meta.description}
        breadcrumb={copy.breadcrumb}
        items={copy.areas.cards.map(({ treatment }) => ({
          label: treatment.detail?.title ?? treatment.name,
          href: treatmentHref(treatment.slug),
        }))}
      />
      <TreatmentHero view={hero} />
      <LongformSections sections={copy.sections} />
      <TreatmentCardsSection
        id={copy.areas.id}
        title={copy.areas.title}
        link={copy.areas.pricesLink}
        cards={copy.areas.cards.map((card) => treatmentCardView(card.treatment, card))}
      />
      {/* 24px more above (the cards section ends on 72px) and 72 below (the band adds 24): the
          treatment pages' 96 / 96 around "Fra bloggen". */}
      <RelatedPosts
        posts={{ ...copy.posts, items: postsBySlugs(copy.posts.slugs) }}
        spacing="pt-2 pb-12 md:pt-fluid-24 md:pb-fluid-72"
      />
      <BookingBand id={copy.cta.id} title={copy.cta.title} text={copy.cta.text} cta={copy.cta.cta} />
      <MobileBookBar name={copy.bookBar.name} cta={copy.bookBar.cta} hideAtId={copy.cta.id} waitForHeroCta />
    </>
  );
}
