import { ButtonLink, Container, Eyebrow } from "@/components/ui";
import type { AboutPageCopy } from "@/content/pages/about";

type ResponsibleBandProps = { copy: AboutPageCopy["responsible"] };

/**
 * Rosa band "Ansvarlig læge · Tom Haugland" + CTA (desktop 6om only; not in mo).
 * Since the owner's new "Om Fillox" text (October 2026) it closes /behandlere only; on /om-os
 * DoctorSection ("En læge, der er en del af hverdagen") introduces Tom instead.
 * The rosa `band` (2026-11-30; `bg-sand` before), like the other pages' closing band: the
 * practitioner profiles' "Book tid hos …" and Om os's "Velkommen til Fillox". Sand was picked
 * against the Sandbeige footer the site had until 2026-11-25; the footer is offwhite now. The
 * name reads as a heading on the band (`text-on-band`, 10.6:1); the eyebrow (band accent, 6.4:1)
 * and the button keep the plum.
 */
export function ResponsibleBand({ copy }: ResponsibleBandProps) {
  return (
    <Container gutter="surface" className="mt-14 max-md:hidden lg:mt-fluid-56">
      <div
        data-surface="band"
        className="flex flex-wrap items-center justify-between gap-6 rounded-[24px] bg-band px-10 py-12 lg:px-14 lg:py-fluid-48 xl:px-16 2xl:px-20"
      >
        <div>
          <Eyebrow tone="band" className="mb-2">
            {copy.eyebrow}
          </Eyebrow>
          {/* 24px as in 6om; grows to 28px on the wide canvas, in step with the section H2s. */}
          <p className="font-heading text-[24px] tracking-display text-on-band xl:text-h3-md">{copy.name}</p>
        </div>
        <ButtonLink href={copy.cta.href} size="md">
          {copy.cta.label}
        </ButtonLink>
      </div>
    </Container>
  );
}
