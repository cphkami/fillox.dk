import type { Metadata } from "next";
import { ArrowLink, ButtonLink, Container, Eyebrow } from "@/components/ui";
import { site } from "@/config/site";
import { layoutCopy } from "@/content/layout";
import { ui } from "@/content/ui";

const copy = layoutCopy.notFound;

export const metadata: Metadata = {
  title: copy.metaTitle,
};

/**
 * 404 page, rendered inside the root layout (header + footer). A centred sand band on the
 * surface margin; on wide screens (≥1280px) it spans the band and type and padding grow.
 */
export default function NotFound() {
  return (
    <Container as="section" gutter="surface" aria-labelledby="not-found-title">
      <div className="rounded-[24px] bg-sand px-5 py-16 text-center md:px-14 md:py-28 lg:py-fluid-112">
        <Eyebrow>{copy.eyebrow}</Eyebrow>
        <h1
          id="not-found-title"
          // Below 390px the size follows the screen and the lines are balanced, as the text pages' H1.
          className="mt-4 font-heading text-[min(36px,9.25vw)] leading-[1.08] tracking-display text-balance text-heading md:mt-5 md:text-[52px] md:leading-[1.04] md:tracking-hero lg:text-h1 lg:leading-[1.02]"
        >
          {copy.title}
        </h1>
        <p className="mx-auto mt-5 max-w-[46ch] text-[16px] leading-[1.7] text-balance text-muted md:mt-6 md:text-lead md:leading-[1.75]">
          {copy.text}
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-4 md:mt-9 md:flex-row md:gap-[18px]">
          <ButtonLink href={site.booking.href} size="md" mobileSize="lg" fullWidth="mobile">
            {ui.bookCta}
          </ButtonLink>
          {/* An invisible hit area (12px above and below) makes the text link a 44px touch target. */}
          <ButtonLink href="/" variant="textLink" className="relative after:absolute after:-inset-x-1 after:-inset-y-3">
            {copy.homeCta}
          </ButtonLink>
        </div>
        {/* The menu's main pages, so an old or mistyped link has a way on (2026-12-04). */}
        <nav aria-label={copy.linksLabel} className="mt-8 md:mt-10">
          {/* 2 × 2 on phones, 24px apart: the links' 12px hit areas touch but never overlap. */}
          <ul className="grid grid-cols-2 justify-items-center gap-x-4 gap-y-6 md:flex md:flex-wrap md:justify-center md:gap-x-7 md:gap-y-1">
            {copy.links.map((link) => (
              <li key={link.href}>
                <ArrowLink href={link.href}>{link.label}</ArrowLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </Container>
  );
}
