import type { Metadata } from "next";
import { AboutHero } from "@/components/about/AboutHero";
import { CenteredSection } from "@/components/about/CenteredSection";
import { DoctorSection } from "@/components/about/DoctorSection";
import { SplitSection } from "@/components/about/SplitSection";
import { TeamSection } from "@/components/about/TeamSection";
import { WelcomeBand } from "@/components/about/WelcomeBand";
import { aboutPage } from "@/content/pages/about";
import { routes } from "@/content/routes";
import { getTeamMember, teamRoster } from "@/content/team";
import { pageMetadata } from "@/lib/metadata";

const PATH = routes.about;
const { meta, academy, doctor, consistency } = aboutPage;

export const metadata: Metadata = pageMetadata(meta, PATH);

const doctorMember = getTeamMember(doctor.slug);

/**
 * /om-os — Om os (design 6om desktop, mo mobile; the owner's new "Om Fillox" text, October
 * 2026, content/pages/about.ts). The sections alternate their layout, so the text reads in steps:
 * hero (sand panel) · the doctor (rose panel with his portrait) · "Samme kompetence" (one centred
 * column) · the team (heading, intro, grid; anchor `behandlere`) · Fillox Academy (two columns) ·
 * "Velkommen til Fillox" (rose band with the two buttons).
 * Since 2026-12-02 (the owner: "Fremfor fjerne lidt fra hver sektion så fjern måske en sektion",
 * and Fillox Academy last) two of the source's sections are gone instead of a little from each:
 * "Høj kvalitet behøver ikke komme med en høj pris" (dropped 2026-12-01: it restated the hero) and
 * the rose band "Den rigtige behandling kræver mere end ét værktøj" (the Academy section says it).
 * Until then the order was hero · Academy · doctor · "Samme kompetence" · rose band · team ·
 * welcome. Gaps: the doctor's panel sits a surface gap under the hero's (rose since then, as the
 * bands under the home and treatment heroes: a second sand panel made one block with the hero's
 * from 1024px; components/about/DoctorSection); between two cream
 * sections the first one's bottom padding is small and the second one's top padding is the gap
 * ("Samme kompetence" → team → Academy); the Academy's bottom padding is the gap above the
 * closing band.
 */
export default function AboutPage() {
  if (!doctorMember) throw new Error(`/om-os: no team member "${doctor.slug}" (content/team.ts)`);
  return (
    <>
      <AboutHero hero={aboutPage.hero} titleId="about-title" />
      <DoctorSection copy={doctor} member={doctorMember} />
      <CenteredSection copy={consistency} />
      <TeamSection copy={aboutPage.team} members={teamRoster} titleId="about-team-title" />
      <SplitSection id={academy.id} title={academy.title} statement={academy.statement} paragraphs={academy.paragraphs} />
      <WelcomeBand copy={aboutPage.welcome} />
    </>
  );
}
