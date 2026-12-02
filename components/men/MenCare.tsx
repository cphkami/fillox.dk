import Link from "next/link";
import { TitleParts } from "@/components/practitioner/TitleParts";
import { ArrowLink, Container, Eyebrow, Photo } from "@/components/ui";
import type { MenPage } from "@/content/pages/men";
import { drawnWidthScale } from "@/content/team";
import type { MenCarePerson } from "./menView";

/** `sizes` of a 4:5 card slot, × how much wider the crop draws the photo (cover × zoom). */
function cardSizes(scale: number): string {
  const s = (n: number) => Math.ceil(n * scale);
  return `(min-width: 1600px) ${s(260)}px, (min-width: 1024px) ${s(17)}vw, (min-width: 768px) ${s(30)}vw, ${s(104)}px`;
}

/**
 * "Dine behandlere": the page's one human element, about care (not about a practitioner's
 * gender, and no choice of practitioner: see content/pages/men.ts → care). The heading, a short
 * intro and "Mød hele teamet" sit in the left column of the page's 1 : 1.6 split from 1024px;
 * three practitioners share the right one, each with a square-cornered 4:5 portrait (the page's
 * straighter look), name, title and their own quote beside a 2px accent rule (the one style of a
 * practitioner's own quote, as on the /om-os team cards and the treatment pages' "Din behandler":
 * Figtree 400, `text-body`, leading 1.6, ink).
 *
 * Each card links to the practitioner's profile: the name is the link, and its ::after covers
 * the card (the <li> is the positioned box), so the whole card is the hit area; hovering the
 * card underlines the name and turns it accent, as on every team card. No "Book tid hos …" (the
 * calendar cannot preselect a practitioner).
 *
 * Below 768px each practitioner is a row (104px portrait beside the text); from 768px three
 * columns. Image `sizes`: a third of the right column from 1024px ((1440 − 77) × 1.6 / 2.6 =
 * 839px, minus two 29px gaps, / 3 ≈ 260px at 1600; ≈ 16vw below), a third of the content on
 * tablets, 104px on phones; each multiplied by `drawnWidthScale` (the team-card crop zooms and
 * crops the photo, so it is drawn up to ≈ 1.7× the slot's width), as on the team cards.
 */
export function MenCare({ copy, people }: { copy: MenPage["care"]; people: MenCarePerson[] }) {
  const titleId = `${copy.id}-title`;
  return (
    <Container
      as="section"
      id={copy.id}
      aria-labelledby={titleId}
      className="py-14 leading-[1.5] md:py-fluid-96 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:items-start lg:gap-fluid-64"
    >
      <div className="mb-8 md:mb-10 lg:mb-0">
        <Eyebrow className="mb-3.5">{copy.eyebrow}</Eyebrow>
        <h2
          id={titleId}
          className="font-heading text-[28px] leading-[1.15] text-balance tracking-display text-heading md:text-[40px] md:leading-[1.1] xl:text-h2"
        >
          {copy.title}
        </h2>
        <p className="mt-4 max-w-[44ch] text-body leading-[1.7] text-pretty text-muted md:leading-[1.75]">{copy.intro}</p>
        <ArrowLink href={copy.teamLink.href} className="mt-6">
          {copy.teamLink.label}
        </ArrowLink>
      </div>

      <ul className="grid gap-7 md:grid-cols-3 md:gap-fluid-24">
        {people.map(({ member, profileHref, position }) => (
          <li key={member.slug} className="group relative flex gap-4 md:flex-col md:gap-0">
            <Photo
              image={member.image}
              position={position}
              sizes={cardSizes(drawnWidthScale(member.image, 4 / 5))}
              // Rounded like every other team photo (home, Om os and /behandlere: 18 / 24px).
              // The portraits were square here only (owner 2026-11-28: "billeder på mænd side er
              // firkantet mens andre steder er der radius"). Photo sets its radius inline, so a
              // responsive radius goes through a variable (as in components/home/Results.tsx).
              radius="var(--photo-radius)"
              className="aspect-[4/5] w-[104px] shrink-0 self-start [--photo-radius:18px] md:w-full md:[--photo-radius:24px]"
            />
            <div className="min-w-0 md:mt-5 xl:mt-fluid-20">
              <h3 className="font-heading text-[20px] leading-[1.25] tracking-display text-balance text-heading md:text-h4">
                <Link
                  href={profileHref}
                  className="decoration-1 underline-offset-4 group-hover:text-accent group-hover:underline after:absolute after:inset-0"
                >
                  {member.fullName ?? member.name}
                </Link>
              </h3>
              {/* TitleParts: a two-part title ("Kosmetisk sygeplejerske · Klinikansvarlig") wraps
                  between its parts, never after a dangling "·" (as on the other team grids). */}
              <p className="mt-1 text-small text-muted">
                <TitleParts text={member.title ?? member.role} />
              </p>
              {member.quote ? (
                <blockquote className="mt-3 border-l-2 border-accent pl-3 text-body leading-[1.6] text-pretty text-ink md:mt-4">
                  <p>{member.quote}</p>
                </blockquote>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </Container>
  );
}
