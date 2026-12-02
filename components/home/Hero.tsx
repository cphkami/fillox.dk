import { Fragment } from "react";
import { ButtonLink, Container, Eyebrow, Photo, ResponsiveText, TrustpilotRating } from "@/components/ui";
import type { HomePage } from "@/content/pages/home";
import { cn } from "@/lib/cn";

/**
 * Front page hero (6a / mf): sand panel with eyebrow, H1, lead, CTAs, Trustpilot and
 * stats; photo on the right (desktop) or on top (mobile).
 *
 * Desktop height: from 1024 to ~1500px the text column sets it, the design's 120 / 72px
 * padding around the content (773–776px). From xl the type grows with the scale (H1 64 → 76,
 * lead, stats, eyebrow, buttons), so the padding eases to 80 / 56px at 1600 to keep the panel
 * under ≈ 800px and leave the USP band visible above the fold on a 1710 × ~985 laptop
 * viewport. From ~1500px the photo's min-height (720 → 800px) sets the panel height instead
 * (800px at 1600) and the text column is centred in it (justify-center).
 *
 * Line height 1.5 on the section: the design's "normal" in Poppins. Figtree's own "normal" is
 * 1.2, which made the eyebrow, the "Se priser" link, the Trustpilot rating and the stat labels
 * 4–6px shorter (and the link's touch target < 44px). Elements with their own leading keep it.
 */
export function Hero({ hero }: { hero: HomePage["hero"] }) {
  return (
    <Container as="section" gutter="surface" aria-labelledby="home-hero-title" className="leading-[1.5]">
      <div className="grid overflow-hidden rounded-[24px] bg-sand lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
        <div className="flex flex-col justify-center gap-4 px-5 pt-7 pb-[30px] md:gap-0 md:px-10 md:pt-12 md:pb-14 lg:pt-[120px] lg:pr-8 lg:pb-[72px] lg:pl-14 xl:pt-[clamp(80px,calc(280px-12.5vw),120px)] xl:pb-[clamp(56px,calc(136px-5vw),72px)] xl:pl-16 2xl:pl-20">
          {/* The eyebrow of every page (accent 12px bold +2px; 6a drew it muted 14px 600 +.2em). */}
          <Eyebrow className="md:mb-[22px]">{hero.eyebrow}</Eyebrow>

          <h1
            id="home-hero-title"
            className="font-heading text-[min(36px,9.25vw)] leading-[1.08] tracking-display text-balance text-heading md:mb-[30px] md:text-[52px] md:leading-[1.04] md:tracking-hero lg:text-h1 lg:leading-[1.02]"
          >
            {/* "Fremhæv din" stays on one line wherever it fits (the balanced H1 otherwise broke as
                "Fremhæv / din naturlige / skønhed" at 320–380px and "… naturlige / skønhed" at
                480–990px). An inline-block, not `whitespace-nowrap`: when the two words are wider
                than the column (a user's enlarged text spacing at 320px, WCAG 1.4.12) they wrap
                inside it instead of being cut off by the panel. */}
            <span className="inline-block">{hero.title}</span>{" "}
            <span className="text-emphasis lg:block">
              {hero.titleAccent.map((word, i) => (
                <Fragment key={word}>
                  {i > 0 ? " " : null}
                  <span className="lg:block">{word}</span>
                </Fragment>
              ))}
            </span>
          </h1>

          <p className="text-[16px] leading-[1.7] text-pretty text-muted md:mb-[34px] md:max-w-[40ch] md:text-lead md:leading-[1.75]">
            <ResponsiveText mobile={hero.leadShort} desktop={hero.lead} />
          </p>

          <div className="flex items-center gap-4 md:mb-[22px] md:gap-[18px]">
            <ButtonLink href={hero.primaryCta.href} size="md" mobileSize="lg">
              {hero.primaryCta.label}
            </ButtonLink>
            {/* From md the underlined link is ~28px high: an invisible ::after hit area (10px
                above and below, 8px to the sides) makes it a 44px touch target. */}
            <ButtonLink
              href={hero.secondaryCta.href}
              variant="textLink"
              className="max-md:h-11 max-md:border-0 max-md:pb-0 max-md:text-[15px] max-md:font-semibold max-md:text-accent max-md:hover:text-accent-deep md:relative md:after:absolute md:after:-inset-x-2 md:after:-inset-y-2.5"
            >
              {hero.secondaryCta.label}
            </ButtonLink>
          </div>

          {/* The Trustpilot label is `text-small` everywhere (hero, mobile menu, footer pill, the
              treatment pages' score card); the mobile hero was 13px until 2026-12-01. */}
          <TrustpilotRating size="sm" linked className="md:hidden" />
          <TrustpilotRating size="md" linked className="mb-11 max-md:hidden" />

          {/* Proof points, kept secondary to the H1, lead and CTA (owner): numbers at lead size
              (16px below md, the size of the mobile lead; 18 → 20px from md), Poppins 500 in the
              heading colour, not the accent of the CTA, over 12–13px labels, with 20px either
              side of the dividers. Below md the 12px labels need a 16px column gap to read as
              three stats (12px below 360px, where 16 would push "Trustpilot" past the panel's
              padding). */}
          <dl className="grid grid-cols-[repeat(3,minmax(max-content,1fr))] gap-2 border-t border-rule pt-3 max-[359px]:gap-x-3 min-[360px]:max-md:gap-x-4 md:flex md:gap-5 md:border-0 md:pt-0">
            {hero.stats.map((stat, i) => (
              <div key={stat.label} className={cn("flex flex-col", i > 0 && "md:border-l md:border-rule md:pl-5")}>
                <dt className="order-2 mt-1 text-[12px] leading-[1.4] tracking-[1px] text-muted uppercase max-[374px]:tracking-[.5px] md:text-micro md:tracking-[2px]">
                  {stat.label}
                </dt>
                <dd className="order-1 font-heading text-[16px] leading-[1.2] text-heading md:text-lead">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* From lg the portrait photo (0.8) is cover-cropped into the right column: up to
            ~1300px a ~460–590 × 793 box, so it renders at box height × 0.8 (~636px); from
            ~1440px the column (46vw, ~725px on the 1600 canvas) is wider than that and the
            photo renders at column width. */}
        <Photo
          image={hero.image}
          sizes="(min-width: 1600px) 725px, (min-width: 1440px) 46vw, (min-width: 1024px) 640px, 100vw"
          priority
          className="order-first h-[380px] md:h-[520px] lg:order-none lg:h-auto lg:min-h-fluid-720/800"
        />
      </div>
    </Container>
  );
}
