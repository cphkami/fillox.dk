import type { Metadata } from "next";
import { ClinicCard, type ClinicPractitioner } from "@/components/clinics/ClinicCard";
import { ClinicMap } from "@/components/clinics/ClinicMap";
import { UspStrip } from "@/components/clinics/UspStrip";
import { BrandText, containerClasses, Eyebrow, ResponsiveText } from "@/components/ui";
import { clinics } from "@/content/clinics";
import { clinicsPage } from "@/content/pages/clinics";
import { routes } from "@/content/routes";
import { team, teamMemberHref } from "@/content/team";
import { cn } from "@/lib/cn";
import { pageMetadata } from "@/lib/metadata";

const PATH = routes.clinics;
const { hero, map, meta } = clinicsPage;

/**
 * The practitioners at a clinic (content/team.ts → `clinicSlugs`), profile links, in the team's
 * order with the noted ones (the doctor, at every clinic) last (content/pages/clinics.ts →
 * card.practitioners).
 */
function practitionersAt(clinicSlug: string): ClinicPractitioner[] {
  const { notes } = clinicsPage.card.practitioners;
  const here = team
    .filter((member) => member.clinicSlugs?.includes(clinicSlug))
    .map((member) => ({ name: member.name, href: teamMemberHref(member.slug), note: notes[member.slug] }));
  return [...here.filter((p) => !p.note), ...here.filter((p) => p.note)];
}

export const metadata: Metadata = pageMetadata(meta, PATH);

/** /klinikker — "Find klinik" (design 6kl desktop, mk mobile). */
export default function ClinicsPage() {
  return (
    <>
      <section aria-labelledby="klinikker-title" className={cn(containerClasses("none"), "md:px-surface")}>
        <div className="flex flex-col gap-4 px-5 py-6 md:block md:rounded-[24px] md:bg-sand md:px-14 md:py-20 md:text-center xl:py-fluid-80">
          {/* From 1280px the eyebrow → H1 → intro gaps grow with the H1 (as the /kontakt hero). */}
          <Eyebrow className="md:mb-[18px] xl:mb-fluid-18">{hero.eyebrow}</Eyebrow>
          <h1
            id="klinikker-title"
            className="font-heading text-[min(36px,9.25vw)] leading-[1.08] tracking-display text-balance text-heading md:mb-5 md:text-[52px] md:leading-[1.04] md:tracking-hero lg:text-h1 lg:leading-[1.02] xl:mb-fluid-20"
          >
            <BrandText text={hero.title} />
          </h1>
          <p className="text-[16px] leading-[1.7] text-pretty text-muted md:mx-auto md:max-w-[52ch] md:text-lead md:leading-[1.75]">
            <ResponsiveText mobile={hero.introShort} desktop={hero.intro} />
          </p>
          <ClinicMap label={map.label} image={map.image} pins={map.pins} clinics={clinics} className="md:hidden" />
        </div>
      </section>

      <section aria-label={clinicsPage.listLabel} className={cn(containerClasses("surface"), "md:pt-surface")}>
        {/* Cards in a row stretch to the same height (buttons at the bottom, as in 6kl). */}
        <ul className="flex flex-col gap-2.5 md:grid md:grid-cols-2 md:gap-surface">
          {clinics.map((clinic) => (
            <li key={clinic.slug}>
              <ClinicCard
                clinic={clinic}
                copy={clinicsPage.card}
                practitioners={clinic.status === "open" ? practitionersAt(clinic.slug) : undefined}
                comingSoon={clinicsPage.comingSoon[clinic.slug]}
                map={map}
                clinics={clinics}
              />
            </li>
          ))}
        </ul>
      </section>

      <UspStrip items={clinicsPage.usps} label={clinicsPage.uspsLabel} className="pt-surface max-md:hidden" />
    </>
  );
}
