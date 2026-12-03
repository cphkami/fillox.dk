import Link from "next/link";
import { CardClinics } from "@/components/practitioner/CardClinics";
import { ContactLinks } from "@/components/practitioner/ContactLinks";
import { CropPhoto } from "@/components/practitioner/CropPhoto";
import { PortraitPlaceholder } from "@/components/practitioner/PortraitPlaceholder";
import { TitleParts } from "@/components/practitioner/TitleParts";
import { ResponsiveText } from "@/components/ui";
import { contactLinks, drawnWidthScale, framedPortrait, hasProfilePage, teamMemberHref, teamSlots } from "@/content/team";
import type { ImageRef, TeamRosterMember } from "@/content/types";
import { cn } from "@/lib/cn";

/** The photo slot: 33:34 below 768px, 4:5 from there. The placeholder's too. */
const SLOT = "aspect-[33/34] rounded-[18px] md:aspect-[4/5] md:rounded-[24px]";

/** A member's portrait in its two crops (framed from the face table, content/team.ts). */
function Portrait({ member }: { member: { slug: string; image: ImageRef; crops?: { about?: ImageRef } } }) {
  const portrait = member.crops?.about ?? member.image;
  const square = framedPortrait(member, teamSlots.square);
  // How much wider than its slot each crop is drawn (zoom), so `sizes` keeps it sharp.
  const zoom = drawnWidthScale(portrait, teamSlots.portrait.aspect);
  const squareZoom = drawnWidthScale(square, teamSlots.square.aspect);
  return (
    <CropPhoto
      mobile={square}
      desktop={portrait}
      // Card widths on the 1600px canvas: (1440 − 2 × 40) / 3 ≈ 454px; 3 columns from 1024px
      // (≈ 30vw), 2 from 560px, 1 below (at most 26rem = 416px). × the crop's zoom.
      sizes={[
        `(min-width: 1600px) ${Math.ceil(454 * zoom)}px`,
        `(min-width: 1024px) ${Math.ceil(30 * zoom)}vw`,
        `(min-width: 768px) ${Math.ceil(48 * zoom)}vw`,
        `(min-width: 560px) ${Math.ceil(48 * squareZoom)}vw`,
        `${Math.ceil(400 * squareZoom)}px`,
      ].join(", ")}
      className={SLOT}
      // Hover zoom, as the home team cards; only a card with a profile page is a `group`.
      imgClassName="transition-transform duration-500 group-hover:[transform:scale(1.03)]"
    />
  );
}

/**
 * One team member on /om-os. Every member gets the same card (the owner: all side by side in
 * rows of 3, Tom no longer a wide block on top), so the grid reads as one team.
 *
 * - Portrait: framed from the face table (content/team.ts → framedPortrait), so faces sit on one
 *   line and at one size in every card: the 4:5 team-card crop (`crops.about`) from 768px, the
 *   squarer 33:34 crop below (mo's 330 × 340 cards; 4:5 there made the six-card column ≈ 460px
 *   taller). Radius 18 below 768px, 24 from there. A member without a photo gets the placeholder
 *   in the same slot (PortraitPlaceholder), chosen by the missing `image`.
 * - Mobile (mo): a white card (10px padding) with name, short title, short bio, quote and a 44px
 *   arrow link. From 768px the card is borderless on the page, as the 6om grid cards were.
 * - Under the title, the member's clinics (CardClinics: accent, medium, the title's size; Alberte,
 *   2026-11-26), as on /behandlere and the home cards.
 * - Type follows the fluid scale from 1280px (name 24 → 28, bio 16 → 18, title 14 → 15, link
 *   14 → 16 at 1600). The bio is the site's card text at every width (`text-body`, 16px on
 *   phones too since 2026-12-01; leading 1.65, 1.75 from 768px). Names are the heading font
 *   in espresso (`text-heading`, balanced; accent with the underline on hover), as every team
 *   card (ARCHITECTURE → "Like for like"; 6om drew them plum, and they were until 2026-12-01).
 *   Title and clinics are `text-small` at every width (14px on phones, 13px until 2026-12-01).
 *   Titles, bios, quotes and links are Figtree. The quote rule and the link use the accent; the link has the arrow links' look at
 *   every width (semibold accent, no underline: ARCHITECTURE → "Arrow links").
 * - `quote` (6om spec note: "et personligt citat") renders as a small blockquote when set, in the
 *   one style of a practitioner's own quote (also the men's page and the treatment pages' "Din
 *   behandler"): Figtree 400, `text-body` (16 → 18px), leading 1.6, ink, a 2px accent rule. A
 *   member without one simply has a shorter text block, and the links still line up at the
 *   bottom of each row (`mt-auto`).
 * - Bio and quote use `text-pretty`, so Figtree's narrow glyphs don't leave one-word last lines.
 *
 * A member with a profile page: the whole card links to it (/behandlere/<slug>). When the card's
 * link goes elsewhere, the name carries the profile link and the CTA stays a separate link on top.
 * A card-only member (content/types.ts: no profile page yet): the same card as plain content, with
 * name, title and clinics in the same type and places, and no link to a profile (nothing to hover);
 * its only links are the work contact (ContactLinks: the e-mail, Instagram once live), which has no
 * profile page to sit on: last in the card at the bottom of the row (`mt-auto`), where the other
 * cards have their link, with or without a bio, so two card-only members side by side (Simone
 * and Frederikke, with their texts since 2026-12-03 and 2026-12-02) have it on one line. Until
 * 2026-12-02 it sat right under the clinics.
 */
export function TeamMemberCard({ member }: { member: TeamRosterMember }) {
  const profileHref = hasProfilePage(member) ? teamMemberHref(member.slug) : undefined;
  const cta = profileHref ? (member.link ?? { label: member.name, href: profileHref }) : undefined;
  const ctaIsProfile = cta?.href === profileHref;
  const name = member.fullName ?? member.name;

  // Stretched link: its ::after covers the whole card (the <article> is the positioned box).
  const stretched = "after:absolute after:inset-0 after:rounded-[24px]";

  return (
    <article
      className={cn(
        "relative flex w-full flex-col rounded-[24px] bg-white px-2.5 pt-2.5 pb-5 max-md:shadow-card md:rounded-none md:bg-transparent md:p-0",
        // Hover (photo zoom, underlined name), as on the home page: only when the card links to a profile.
        profileHref && "group",
      )}
    >
      {member.image ? (
        <Portrait member={{ ...member, image: member.image }} />
      ) : (
        <PortraitPlaceholder name={member.name} className={SLOT} />
      )}

      <div className="flex flex-1 flex-col gap-1.5 px-2.5 pt-4 md:gap-0 md:p-0">
        <h3 className="font-heading text-[22px] tracking-display text-balance text-heading decoration-1 underline-offset-4 group-hover:text-accent group-hover:underline md:mt-[22px] md:mb-1 md:text-h3-md">
          {!profileHref || ctaIsProfile ? (
            name
          ) : (
            <Link href={profileHref} className={cn(stretched, "decoration-1 underline-offset-4 hover:underline")}>
              {name}
            </Link>
          )}
        </h3>
        <div className="flex flex-col gap-0.5 md:mb-3.5">
          <p className="text-small text-muted">
            <ResponsiveText
              mobile={member.titleShort && <TitleParts text={member.titleShort} />}
              desktop={<TitleParts text={member.title ?? member.role} />}
            />
          </p>
          <CardClinics member={member} className="text-small font-medium text-accent" />
        </div>
        {member.bio ? (
          <p className="text-body leading-[1.65] text-pretty text-muted md:leading-[1.75]">
            <ResponsiveText mobile={member.bioShort} desktop={member.bio} />
          </p>
        ) : null}
        {member.quote ? (
          <blockquote className="mt-1.5 border-l-2 border-accent pl-3 text-body leading-[1.6] text-pretty text-ink md:mt-3.5">
            <p>{member.quote}</p>
          </blockquote>
        ) : null}
        {cta ? (
          <div className="mt-auto md:pt-4 md:text-ui-sm">
            <Link
              href={cta.href}
              className={cn(
                "group/cta inline-flex h-11 items-center text-[15px] font-semibold whitespace-nowrap text-accent transition-colors hover:text-accent-deep",
                "md:inline-block md:h-auto md:text-ui-sm",
                // A separate CTA gets an invisible 44px hit area from 768px, where the link itself is
                // only as tall as its text.
                ctaIsProfile ? stretched : "relative z-10 md:after:absolute md:after:-inset-x-1 md:after:-inset-y-3",
              )}
            >
              {cta.label}
              {/* The arrow moves 2px when the link is hovered, as on every arrow link (the whole card, when
                  the link covers it). */}
              <span aria-hidden="true">
                {"\u00a0"}
                <span className="inline-block transition-transform duration-200 group-hover/cta:translate-x-0.5">→</span>
              </span>
            </Link>
          </div>
        ) : null}
        {profileHref ? null : (
          // No profile page to carry the work contact, so the card shows it, at the bottom of the row
          // (`mt-auto`, the CTA's spacing) whether or not there is a bio.
          <ContactLinks name={member.name} links={contactLinks(member)} className="mt-auto pt-2 md:pt-4" />
        )}
      </div>
    </article>
  );
}
