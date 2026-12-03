import { Container } from "@/components/ui";
import type { AboutPageCopy } from "@/content/pages/about";
import { AboutHeading, Prose, Statement } from "./Prose";

type CenteredSectionProps = { copy: AboutPageCopy["consistency"] };

/**
 * "Samme kompetence. Uanset hvilken Fillox du besøger.": one centred column on cream, between the
 * doctor's panel and the team (since 2026-12-02). The heading is centred (balanced lines); the
 * paragraphs are left-aligned at the reading measure (52ch) in the middle of the page; the bold
 * sentence is a centred pull statement between two Sandbeige hairlines (`rule` at 50%, decorative)
 * and ends the section (a closing sentence followed it until 2026-12-03, content/pages/about.ts).
 * Spacing: 56px above on phones, 80px on tablets, 96 → 115px from 1024px. The team follows on the
 * same cream, so the bottom padding is small (8 / 24 / 24 → 29px) and the team's top padding is
 * the gap (as the quality-and-price section had above the team until 2026-12-01); the lower
 * hairline has no margin under it, so it sits where the closing sentence's last line was.
 */
export function CenteredSection({ copy }: CenteredSectionProps) {
  const titleId = `${copy.id}-title`;
  return (
    <Container
      as="section"
      id={copy.id}
      aria-labelledby={titleId}
      className="pt-14 pb-2 leading-[1.5] md:pt-20 md:pb-6 lg:pt-fluid-96 lg:pb-fluid-24"
    >
      <AboutHeading id={titleId} className="mx-auto max-w-[18em] md:text-center">
        {copy.title}
      </AboutHeading>
      <Prose paragraphs={copy.paragraphs} className="mt-6 md:mx-auto md:mt-8 lg:mt-fluid-40" />
      {/* The rules span the prose measure: the wrapper is set in the prose size, so 52ch matches. */}
      <div className="mt-8 border-y border-rule/50 py-7 text-body md:mx-auto md:mt-10 md:max-w-[52ch] md:py-9 lg:mt-fluid-48 lg:py-fluid-40">
        <Statement className="md:text-center">{copy.statement}</Statement>
      </div>
    </Container>
  );
}
