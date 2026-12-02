import Link from "next/link";
import { Container, Photo, ScrollRow, SectionHeading } from "@/components/ui";
import type { HomePage } from "@/content/pages/home";
import type { ImageRef } from "@/content/types";

/** Card shape from 1024px (`aspect-[5/6]`) and the mobile card (230 × 280). */
const CARD_ASPECT = 5 / 6;
const MOBILE_CARD = { w: 230, h: 280 };
/** The 3% hover zoom. */
const HOVER_ZOOM = 1.03;

/**
 * `sizes` of a card photo: the card's width, or more when the photo is wider than the card
 * (cover paints it card-height × aspect wide), × the photo's own zoom (`image.zoom`) × the hover
 * zoom. Card widths: mobile 230px; 768–1023 a third of the panel's content width minus the gaps
 * ((100vw − 2 × 24 − 2 × 40 − 2 × 24) / 3: 197 → 282px);
 * 1024–1179 ≤ 300px; 1180–1279 ≤ 333px; from 1280 a third of the content width minus the gaps
 * (≈ 28.4vw; 454px on the 1600 canvas).
 */
function photoSizes(image: ImageRef): string {
  const aspect = image.width && image.height ? image.width / image.height : CARD_ASPECT;
  const zoom = Math.max(1, image.zoom ?? 1);
  const k = Math.max(1, aspect / CARD_ASPECT) * zoom * HOVER_ZOOM;
  const mobile = Math.max(MOBILE_CARD.w, MOBILE_CARD.h * aspect) * zoom * HOVER_ZOOM;
  return [
    `(min-width: 1600px) ${Math.ceil(454 * k)}px`,
    `(min-width: 1280px) ${(28.4 * k).toFixed(1)}vw`,
    `(min-width: 1180px) ${Math.ceil(333 * k)}px`,
    `(min-width: 1024px) ${Math.ceil(300 * k)}px`,
    `(min-width: 768px) calc((100vw - 176px) * ${(k / 3).toFixed(3)})`,
    `${Math.ceil(mobile)}px`,
  ].join(", ");
}

/**
 * "Vi forbedrer, vi forandrer ikke" (the design's "Vi fremkalder, vi forandrer ikke"; Alberte's
 * heading and intro, 2026-11-26). Desktop (6a): three centred photos with captions on the page
 * background (6a draws them 16px italic; since 2026-12-01 they are the site's one caption style,
 * `text-small` muted and upright, at every width). The photos are the clinic's own mood photos, each captioned
 * with and linking to a treatment (content/pages/home.ts → `results`); they are not results.
 * 1024–1279: as the design, a centred row of three photos ≤ 300px wide (3 × 300 + 2 × 32 = 964px
 * on the design's 1180 canvas); past 1180 the photos grow with the viewport instead, keeping the
 * design's 52px inset from the content edge ((100% − 2 × 52 − 64) / 3). From xl they fill the
 * content width in three columns.
 * Mobile (mf): sand panel with a horizontal scroll row. Tablet (768–1023): the sand panel with the
 * three photos as three equal columns (5:6, as from 1024px) across its width (2026-11-30; the
 * 230px scroll row cut the third photo at 768–800px and left the right part of the panel empty
 * at 900–1023px).
 *
 * Below lg the sand panel sits on the surface margin; from lg the panel is transparent
 * and the content sits on the content gutter.
 *
 * Line height 1.5 on the section (the captions): the design's "normal" in Poppins; Figtree's is 1.2.
 */
export function Results({ copy }: { copy: HomePage["results"] }) {
  return (
    <Container
      as="section"
      gutter="none"
      aria-labelledby="home-results-title"
      className="px-surface leading-[1.5] lg:px-gutter"
    >
      <div className="rounded-[24px] bg-sand px-5 py-10 md:px-10 md:py-14 lg:bg-transparent lg:px-0 lg:pt-0 lg:pb-fluid-96">
        <SectionHeading
          id="home-results-title"
          title={copy.title}
          intro={copy.intro}
          align="left"
          leading="normal"
          className="mb-4 lg:mb-fluid-50 lg:text-center"
          // 48ch, not SectionHeading's 52ch (≤ 70 characters a line in Figtree; see Bestsellers).
          introClassName="md:max-w-[48ch] lg:mx-auto"
        />

        <ScrollRow
          aria-label={copy.listLabel}
          className="-mr-5 scroll-pr-5 pr-5 md:m-0 md:grid md:snap-none md:grid-cols-3 md:gap-6 md:overflow-visible md:p-0 lg:flex lg:flex-wrap lg:justify-center lg:gap-8 xl:grid xl:grid-cols-3 xl:gap-fluid-32"
        >
          {copy.items.map((item) => (
            <li
              key={item.caption}
              className="w-[230px] flex-none snap-start md:w-auto lg:w-[calc((100%-64px)/3)] lg:max-w-[max(300px,calc((100%-168px)/3))] xl:w-auto xl:max-w-none"
            >
              <Link href={item.href} className="group block rounded-[18px] md:rounded-[24px]">
                <Photo
                  image={item.image}
                  sizes={photoSizes(item.image)}
                  radius="var(--photo-radius)"
                  className="h-[280px] [--photo-radius:18px] md:aspect-[5/6] md:h-auto md:[--photo-radius:24px] lg:shadow-photo"
                  imgClassName="transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="mt-2 block text-small text-muted decoration-1 underline-offset-4 transition-colors group-hover:text-accent group-hover:underline lg:mt-3.5 lg:px-1.5">
                  {item.caption}
                </span>
              </Link>
            </li>
          ))}
        </ScrollRow>
      </div>
    </Container>
  );
}
