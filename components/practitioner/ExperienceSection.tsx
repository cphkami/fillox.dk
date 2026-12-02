import { Container, ResponsiveText } from "@/components/ui";
import type { TeamProfile } from "@/content/types";

type ExperienceSectionProps = { experience: NonNullable<TeamProfile["experience"]>; titleId: string };

/**
 * "Erfaring & uddannelse" — a band with a period/text timeline (6alb / ma; plum in the design,
 * the Lys Rosa band now: on-band heading and periods, band-body text, band-line dividers).
 * A period can be a word instead of a year ("Uddannelse", "Undervisning"): the mobile column is
 * 6.5em (the design's 70px fits a year, not "Undervisning"), the desktop one 7.5em.
 * Rows are list-row text: `text-body` at every width, leading 1.65, 1.75 from 768px (15px / 1.5 on
 * phones and 1.5 everywhere until 2026-12-01).
 */
export function ExperienceSection({ experience, titleId }: ExperienceSectionProps) {
  return (
    <Container as="section" gutter="surface" aria-labelledby={titleId}>
      <div
        data-surface="band"
        className="flex flex-col gap-3.5 rounded-[24px] bg-band px-5 py-8 md:gap-8 md:px-10 md:py-14 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-fluid-56 lg:px-14 lg:py-fluid-72 xl:px-16 2xl:px-20"
      >
        <h2
          id={titleId}
          className="font-heading text-[28px] leading-[1.15] tracking-display text-balance text-on-band md:text-[40px] md:leading-[1.1] xl:text-h2"
        >
          {experience.title}
        </h2>
        <dl className="flex flex-col gap-3.5 md:gap-0">
          {experience.items.map((item) => (
            <div
              key={`${item.period}-${item.text}`}
              className="flex gap-4 border-t border-band-line pt-3 text-body leading-[1.65] md:grid md:grid-cols-[7.5em_minmax(0,1fr)] md:gap-6 md:py-[18px] md:leading-[1.75] md:last:border-b"
            >
              <dt className="w-[6.5em] flex-none font-semibold text-band-accent md:w-auto md:text-on-band">
                <ResponsiveText mobile={item.periodShort} desktop={item.period} />
              </dt>
              <dd className="text-pretty text-on-band md:text-band-body">
                <ResponsiveText mobile={item.textShort} desktop={item.text} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Container>
  );
}
