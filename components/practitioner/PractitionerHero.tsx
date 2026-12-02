import Link from "next/link";
import { ButtonLink, Container, Eyebrow, ResponsiveText } from "@/components/ui";
import { practitionerPage } from "@/content/pages/practitioner";
import { ContactLinks } from "./ContactLinks";
import { CropPhoto } from "./CropPhoto";
import type { ResolvedProfile } from "./profile";
import { TitleParts } from "./TitleParts";

type PractitionerHeroProps = { profile: ResolvedProfile; titleId: string };

/**
 * Profile hero (6alb / ma).
 *
 * - Desktop: sand panel, text left (breadcrumb, H1, title, intro, CTAs, work contact), portrait
 *   right; fact cards in a 3-column row underneath.
 * - Mobile: portrait card on top, then breadcrumb, title as eyebrow, H1, short intro,
 *   full-width CTA, work contact and the facts as label/value rows.
 * - Work contact (ContactLinks; Alberte, 2026-11-26): the practitioner's work e-mail and Instagram
 *   under the buttons, each under a label in the fact cards' style. None for Tom.
 * - From 1280px the type grows with the fluid scale (breadcrumb 14 → 15, fact labels 12 → 13,
 *   fact values 22 → 25, H1 64 → 76 at 1600px) and so do the fact card paddings. The text
 *   column's gaps grow too (breadcrumb 18 → 26, H1 8 → 14, title 22 → 32, intro 30 → 44px), so
 *   the text keeps its share of the panel as the portrait grows from 620 to 800px high.
 * - H1 leading: the design's 1.02 as a box, so a single line sits exactly as designed, but
 *   6px more between lines when a name wraps ("Tom Haugland" at 768–1279px; 1.1 at 76px, 1.14 at 52px):
 *   line-height 1.02em + 6px with −3px margins. Whole px, not em, so the line box stays on
 *   Chrome's 1/64px layout grid and a single line renders pixel-identical.
 * - Type and colour (Anette's palette, 2026-10-10): the name is the page's accent, as in the design
 *   (plum), so the H1 takes the H1 accent colour (`text-emphasis`, plum) in the heading font. Fact
 *   values are card titles from 768px (heading font, `text-heading`) and data rows below
 *   (Figtree, as the rest of the body).
 */
export function PractitionerHero({ profile, titleId }: PractitionerHeroProps) {
  const { breadcrumb } = practitionerPage;
  const hasFacts = profile.facts.length > 0;
  // `sizes`: the width the photo is DRAWN at (object-fit: cover × the crop's zoom), not the slot's,
  // so it is downloaded sharp. Measured slots (width × height): from 1600px 768 × 800 (half the
  // 1536px surface band); 1180–1599px (50vw − 24px) × 1.095 of that (≤ 800); 1024–1179px
  // 488–566 × 620; 768–1023px 360–488 × 540–700 (the text column's height); 640–767px
  // (100vw − 24px) × 560 (landscape: the photo fills its width); below 640px (100vw − 24px) × 440.
  // A photo wider than its slot's shape is drawn slot height × its aspect wide.
  const { width, height } = profile.desktopImage;
  const aspect = width && height ? width / height : 0.8;
  const zoom = profile.desktopImage.zoom ?? 1;
  const mobileZoom = profile.mobileImage.zoom ?? 1;
  const px = (n: number) => `${Math.ceil(n)}px`;
  // Below 640px the photo fills the slot's width once the slot is wider than 440px × its aspect.
  const mobileFillsWidthFrom = Math.ceil(440 * aspect) + 24;
  const sizes = [
    `(min-width: 1600px) ${px(Math.max(768, 800 * aspect) * zoom)}`,
    `(min-width: 1180px) calc((50vw - 24px) * ${(Math.max(1, 1.095 * aspect) * zoom).toFixed(3)})`,
    `(min-width: 1024px) ${px(Math.max(566, 620 * aspect) * zoom)}`,
    `(min-width: 768px) ${px(Math.max(488, 700 * aspect) * zoom)}`,
    "(min-width: 640px) calc(100vw - 24px)",
    ...(mobileFillsWidthFrom < 640 ? [`(min-width: ${mobileFillsWidthFrom}px) calc((100vw - 24px) * ${mobileZoom})`] : []),
    px(440 * aspect * mobileZoom),
  ].join(", ");

  return (
    <Container as="section" gutter="surface" aria-labelledby={titleId} className="max-md:pb-7">
      <div className="md:grid md:grid-cols-2 md:overflow-hidden md:rounded-[24px] md:bg-sand">
        <CropPhoto
          mobile={profile.mobileImage}
          desktop={profile.desktopImage}
          // 640–767px: the mobile slot turns landscape (a crop of its own, from the face table).
          sm={profile.smCrop}
          sizes={sizes}
          priority
          // From 1024px the slot keeps at least the design's 566:620 shape (height = photo
          // width × 1.095, 620 → 800px), so the portrait's crop, and the headroom above the
          // face, stays as designed while the column grows (620px up to 1180px).
          className="mt-2 h-[440px] rounded-[24px] sm:h-[560px] md:order-last md:mt-0 md:h-auto md:min-h-[540px] md:rounded-none lg:min-h-[clamp(620px,calc((50vw-24px)*1.095),800px)]"
        />

        <div className="flex flex-col gap-4 px-2 pt-7 md:justify-center md:gap-0 md:px-10 md:py-14 lg:px-14 lg:py-fluid-72 xl:px-16 2xl:px-20">
          {/* `text-small` at every width, as the treatment pages' breadcrumb (the design's ma had 13px). */}
          <nav aria-label={breadcrumb.label} className="text-small text-muted md:mb-[18px] xl:mb-fluid-18/26">
            <ol>
              {breadcrumb.items.map((item, i) => (
                <li key={item.href} className="inline">
                  {i > 0 ? <span aria-hidden="true">{" → "}</span> : null}
                  {/* Invisible 44px hit area (14px above and below) around the small link text. */}
                  <Link
                    href={item.href}
                    className="relative transition-colors after:absolute after:-inset-x-1 after:-inset-y-3.5 hover:text-accent"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="inline max-md:hidden">
                <span aria-hidden="true">{" → "}</span>
                <span aria-current="page" className="text-accent">
                  {profile.name}
                </span>
              </li>
            </ol>
          </nav>

          {/* Mobile only, so the short title when there is one. TitleParts: a two-part title
              ("Kosmetisk sygeplejerske · Klinikansvarlig") wraps between its parts, without a
              dangling "·". */}
          <Eyebrow className="md:hidden">
            <TitleParts text={profile.titleShort ?? profile.title} />
          </Eyebrow>

          <h1
            id={titleId}
            className="font-heading text-[min(36px,9.25vw)] leading-[1.08] tracking-display text-emphasis md:-my-[3px] md:text-[52px] md:tracking-hero md:leading-[calc(1.02em+6px)] lg:text-h1"
          >
            {profile.displayName}
          </h1>

          <p className="text-lead text-muted max-md:hidden md:mt-2 md:mb-[22px] xl:mt-fluid-8/14 xl:mb-fluid-22/32">
            <TitleParts text={profile.title} />
          </p>

          {profile.intro ? (
            <p className="text-[16px] leading-[1.7] text-pretty text-muted md:mb-[30px] md:max-w-[44ch] md:text-lead md:leading-[1.75] xl:mb-fluid-30/44">
              <ResponsiveText mobile={profile.introShort} desktop={profile.intro} />
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-x-[18px] gap-y-3">
            <ButtonLink href={profile.primaryCta.href} size="md" mobileSize="lg" fullWidth="mobile">
              {profile.primaryCta.label}
            </ButtonLink>
            {profile.secondaryCta ? (
              // The text link is ~25px tall: an invisible hit area makes it a 44px target (tablets).
              <ButtonLink
                href={profile.secondaryCta.href}
                variant="textLink"
                className="relative after:absolute after:-inset-x-1 after:-inset-y-2.5 max-md:hidden"
              >
                {profile.secondaryCta.label}
                <span aria-hidden="true" className="-ml-1">
                  ↓
                </span>
              </ButtonLink>
            ) : null}
          </div>

          {/* Work e-mail and Instagram (Alberte, 2026-11-26), under the buttons at every width. */}
          <ContactLinks
            name={profile.name}
            links={profile.contact}
            className="max-md:mt-2 md:mt-8 xl:mt-fluid-32"
          />
        </div>
      </div>

      {hasFacts ? (
        <dl className="mt-4 flex flex-col gap-2 px-2 md:mt-surface md:grid md:grid-cols-3 md:gap-4 md:px-0 lg:gap-surface">
          {profile.facts.map((fact) => (
            <div
              key={fact.label}
              className="flex items-baseline justify-between gap-3 rounded-[18px] bg-white shadow-card px-[18px] py-3.5 text-[15px] md:flex-col md:items-stretch md:justify-start md:gap-0 md:rounded-[24px] md:px-6 md:py-6 lg:px-[30px] lg:py-7 xl:px-fluid-30 xl:py-fluid-28"
            >
              {/* Below 768px label and value share a row, on one baseline: the label keeps its width
                  (never "Arbejder" / "i"), the value wraps in balanced lines (two clinics break
                  between them). The fact box's one look (ARCHITECTURE → "Like for like", as the
                  treatment heroes' tiles): the label is the eyebrow at every width, the value
                  Figtree 600 espresso; in these three wide cards it keeps 6alb's size (`text-h4`
                  from 768px, `text-h3` from 1024px; -0.01em), as the /kontakt and footer contact
                  values. Until 2026-12-01 the phone label was muted 15px and the value Poppins
                  from 768px. */}
              <dt className="shrink-0 text-micro font-bold tracking-[2px] text-accent uppercase md:mb-2">
                {fact.label}
              </dt>
              <dd className="min-w-0 text-right font-semibold text-balance text-heading md:text-left md:text-h4 md:leading-[1.3] md:tracking-[-.01em] lg:text-h3">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </Container>
  );
}
