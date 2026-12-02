import Link from "next/link";
import { ButtonLink, Container, Photo } from "@/components/ui";
import type { NewHerePage } from "@/content/pages/new-here";

/**
 * Hero of /ny-hos-fillox, built like the /behandlinger overview hero: a sand panel with the text
 * left and the photo right from 1024px (1.3 : 1); below 1024px no photo, and below 768px no
 * panel (text on the page base), so the H1, the intro and "Book konsultation" come first on a
 * phone. The draft's subtitle is a paragraph in the heading font under the H1: the site's display
 * subtitle (19px, `text-h4` from 768px, leading 1.35, balanced; as the men's hero hook and the
 * closing line of "Hvad er forskellen på behandlingerne?").
 *
 * Photo `sizes`: the portrait photo (behandler-vindue.jpg, 830 × 1010 = 0.82) covers a slot
 * 424 × 660px at 1024 (painted 660 × 0.82 ≈ 541px wide), 605 × 668 at 1440 and 668 × 720 from
 * 1600 (painted at the slot's width): 640px up to 1599, 690px from 1600, as for the near-square
 * photo before it.
 */
export function NewHereHero({ hero, titleId }: { hero: NewHerePage["hero"]; titleId: string }) {
  return (
    <Container as="section" gutter="none" aria-labelledby={titleId} className="leading-[1.5] md:px-surface">
      <div className="px-5 pt-6 pb-2 md:grid md:grid-cols-1 md:overflow-hidden md:rounded-[24px] md:bg-sand md:p-0 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="flex flex-col md:justify-center md:px-10 md:py-14 lg:px-14 lg:py-fluid-72 xl:px-16 2xl:px-20">
          <h1
            id={titleId}
            className="font-heading text-[min(36px,9.25vw)] leading-[1.08] tracking-display text-balance text-heading md:text-[52px] md:leading-[1.04] md:tracking-hero lg:text-h1 lg:leading-[1.02]"
          >
            {hero.title}
          </h1>
          <p className="mt-3 font-heading text-[19px] leading-[1.35] text-balance tracking-display text-heading md:mt-5 md:max-w-[30ch] md:text-h4 xl:mt-fluid-20">
            {hero.subtitle}
          </p>
          <div className="mt-4 flex flex-col gap-3 text-[16px] leading-[1.7] text-pretty text-muted md:mt-6 md:max-w-[50ch] md:gap-4 md:text-lead md:leading-[1.75] xl:mt-fluid-24">
            {hero.intro.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-6 flex flex-col gap-5 md:mt-[30px] md:flex-row md:items-center md:gap-7 xl:mt-fluid-30">
            <ButtonLink href={hero.primaryCta.href} size="md" mobileSize="lg" fullWidth="mobile">
              {hero.primaryCta.label}
            </ButtonLink>
            <Link
              href={hero.secondaryCta.href}
              className="relative self-center border-b border-rule-strong pb-[3px] text-ui text-ink transition-colors after:absolute after:-inset-x-1 after:-inset-y-3 hover:border-accent hover:text-accent md:self-auto"
            >
              {hero.secondaryCta.label} <span aria-hidden="true">↓</span>
            </Link>
          </div>
        </div>
        <Photo
          image={hero.image}
          sizes="(min-width: 1600px) 690px, (min-width: 1024px) 640px, 1px"
          priority
          className="min-h-fluid-600/720 max-lg:hidden"
        />
      </div>
    </Container>
  );
}
