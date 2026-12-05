import { CropPhoto } from "@/components/practitioner/CropPhoto";
import { ArrowLink, ButtonLink, Container, Eyebrow, ResponsiveText } from "@/components/ui";
import { treatmentPage as copy } from "@/content/pages/treatments";
import type { ImageRef } from "@/content/types";
import type { TreatmentView } from "./treatmentView";

/** Photo slot height at 768–1023px and below 768px (h-[440px] / h-[400px]). */
const SLOT_H_MD = 440;
const SLOT_H_MOBILE = 400;

/**
 * Photo `sizes`: the width the photo is DRAWN at. The slot is 568–574px wide on the 1600px canvas
 * (1 : 1.4 split of the 1440px content width), ~36vw from 1024px, and 520px high up to 1280, then
 * 520 → 640px (37.5vw + 40px) at 1600. A design crop's zoom (`image.zoom`, which paints the
 * photo that much wider) is included so the photo stays sharp.
 * Below 1024 the slot is (100vw − 120px) / 2.4 × 440px (768–1023) and (100vw − 40px) × 400px.
 * At every width a photo wider than the slot's shape (known `width`/`height`) is painted
 * slot-height × aspect wide (object-cover), until the viewport is wide enough for the slot to be
 * the wider. From 1024px the slot is ≈ 0.68–0.89 : 1, so the team's 0.95–1.06 : 1 portraits always
 * fill its height there. At 640–767px the landscape slot (≈ 1.5–1.8 : 1) is filled by the photo's
 * width, times the `sm` crop's own zoom (`smZoom`: treatmentView → PRACTITIONER_SM_SLOT).
 */
function photoSizes(image: ImageRef, smZoom = 1): string {
  const z = Math.max(1, image.zoom ?? 1);
  const aspect = image.width && image.height ? image.width / image.height : 0;

  // From 1024px: the photo fills the slot's height (cover) unless it is narrower than the slot.
  const wide = [
    `(min-width: 1600px) ${Math.ceil(Math.max(574, 640 * aspect) * z)}px`,
    aspect > 0.9
      ? `(min-width: 1280px) calc((37.5vw + 40px) * ${(aspect * z).toFixed(4)})`
      : `(min-width: 1280px) ${Math.ceil(36 * z)}vw`,
    `(min-width: 1024px) ${Math.ceil(Math.max(461, 520 * aspect) * z)}px`,
  ];

  const mdBox = `calc((100vw - 120px) * ${(z / 2.4).toFixed(4)})`;
  const mdCover = `${Math.ceil(SLOT_H_MD * aspect * z)}px`;
  const mdFrom = Math.ceil(SLOT_H_MD * aspect * 2.4) + 120;
  const md =
    mdFrom <= 768
      ? [`(min-width: 768px) ${mdBox}`]
      : mdFrom >= 1024
        ? [`(min-width: 768px) ${mdCover}`]
        : [`(min-width: ${mdFrom}px) ${mdBox}`, `(min-width: 768px) ${mdCover}`];

  const sm = [`(min-width: 640px) ${smZoom > 1 ? `calc((100vw - 40px) * ${smZoom})` : "calc(100vw - 40px)"}`];

  const mobileBox = z > 1 ? `calc((100vw - 40px) * ${z})` : "calc(100vw - 40px)";
  const mobileCover = `${Math.ceil(SLOT_H_MOBILE * aspect * z)}px`;
  const mobileFrom = Math.ceil(SLOT_H_MOBILE * aspect) + 40;
  const mobile =
    mobileFrom <= 320
      ? [mobileBox]
      : mobileFrom >= 768
        ? [mobileCover]
        : [`(min-width: ${mobileFrom}px) ${mobileBox}`, mobileCover];

  return [...wide, ...md, ...sm, ...mobile].join(", ");
}

/**
 * "Din behandler" (6c/6bx: photo left, heading + text + quote + "Mød hele teamet →";
 * mb: photo, name, title, short text and a full-width "Book hos …" button). The H2 is the section
 * H2 of every page (28px, 40px from 768px, `text-h2` from 1280, `text-heading` at every width; mb
 * drew the phone name in the accent, and it was 32px at 768–1023 until 2026-12-01).
 * Wide screens: the 1 : 1.4 split fills the canvas and the photo grows 520 → 640px tall
 * (≈ the design's 418 × 520 portrait proportion at every width).
 * The quote (from 768px) is the one style of a practitioner's own quote, as on the /om-os team
 * cards and the men's page: Figtree 400, `text-body`, leading 1.6, ink, a 2px accent rule (6c
 * drew it in the heading font in plum; since 2026-12-01 no quote on the site is bold).
 *
 * The portrait is framed from the face table (content/team.ts, treatmentView): the 4:5 team-card
 * crop in the portrait slot (≈ 0.6–0.9 : 1 below 640px and from 768px), its own crop at 640–767px,
 * where the full-width slot is landscape (one face size for everyone there: PRACTITIONER_SM_SLOT).
 */
export function PractitionerSection({ practitioner: p }: { practitioner: NonNullable<TreatmentView["practitioner"]> }) {
  return (
    <Container
      as="section"
      aria-labelledby={copy.sectionIds.practitioner}
      className="flex flex-col gap-4 pt-2 pb-14 leading-[1.5] md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:items-center md:gap-10 md:pt-0 md:pb-fluid-84 lg:gap-fluid-64"
    >
      <CropPhoto
        mobile={p.image}
        desktop={p.image}
        sm={p.smCrop}
        sizes={photoSizes(p.image, p.smCrop.zoom)}
        className="h-[400px] shrink-0 rounded-[18px] md:h-[440px] md:rounded-[24px] lg:h-fluid-520/640"
      />
      <div className="flex flex-col gap-4 md:block">
        <Eyebrow className="md:mb-[18px]">{copy.practitioner.eyebrow}</Eyebrow>
        <h2
          id={copy.sectionIds.practitioner}
          className="font-heading text-[28px] leading-[1.15] tracking-display text-balance text-heading md:mb-4 md:text-[40px] md:leading-[1.1] xl:text-h2"
        >
          <ResponsiveText mobile={p.member.name} desktop={p.heading} />
        </h2>
        {p.mobileTitle ? <p className="-mt-2 text-[14px] text-muted md:hidden">{p.mobileTitle}</p> : null}
        <p className="text-body leading-[1.7] text-pretty text-muted md:mb-[18px] md:max-w-[52ch] md:leading-[1.75]">
          <ResponsiveText mobile={p.mobileText} desktop={p.text} />
        </p>
        {p.quote ? (
          <blockquote className="mb-[22px] border-l-2 border-accent pl-3 text-body leading-[1.6] text-pretty text-ink max-md:hidden">
            <p>{copy.practitioner.quote(p.quote)}</p>
          </blockquote>
        ) : null}
        <ArrowLink href={p.link.href} className="max-md:hidden">
          {p.link.label}
        </ArrowLink>
        {p.mobileCta ? (
          <ButtonLink href={p.mobileCta.href} size="lg" fullWidth className="md:hidden">
            {p.mobileCta.label}
          </ButtonLink>
        ) : null}
        {/* Phones: the profile link under the button (since 2026-12-04; desktop shows it above). */}
        <ArrowLink href={p.link.href} className="mt-1 self-start md:hidden">
          {p.link.label}
        </ArrowLink>
      </div>
    </Container>
  );
}
