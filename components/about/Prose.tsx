import Link from "next/link";
import type { ReactNode } from "react";
import { inlineLinkBandClasses, inlineLinkClasses } from "@/components/ui";
import type { RichSpan, RichText } from "@/content/types";
import { cn } from "@/lib/cn";

/**
 * Text building blocks of /om-os: the owner's long text in readable paragraphs, its bold
 * sentences as pull statements, its inline bold and links.
 *
 * - `tone`: "ink" on cream and sand (muted text, 7.4:1 on offwhite; bold runs in ink), "band" on
 *   a rosa band (band-body text 9.9:1, bold runs in on-band).
 * - Links are the site's inline link (components/ui/inlineLink: 500, accent; on the band only the
 *   colours change); they were 400 here until 2026-12-01. A bold run inside a link ("Tom
 *   Haugland") stays semibold but takes the link's colour (it was ink until 2026-12-01), so it
 *   reads as a link like every other inline link.
 */
type Tone = "ink" | "band";

const runTones = {
  ink: { strong: "text-ink", link: inlineLinkClasses },
  band: { strong: "text-on-band", link: inlineLinkBandClasses },
} as const;

function Run({ span, tone }: { span: RichSpan; tone: Tone }) {
  if (typeof span === "string") return <>{span}</>;
  const t = runTones[tone];
  const text = span.strong ? <strong className={cn("font-semibold", !span.href && t.strong)}>{span.text}</strong> : span.text;
  if (!span.href) return <>{text}</>;
  // Internal routes use next/link; anything else is a plain anchor.
  return span.href.startsWith("/") ? (
    <Link href={span.href} className={t.link}>
      {text}
    </Link>
  ) : (
    <a href={span.href} className={t.link}>
      {text}
    </a>
  );
}

/** Inline rich text from /content: a string, or runs with bold and links. */
export function Rich({ value, tone = "ink" }: { value: RichText; tone?: Tone }) {
  if (typeof value === "string") return <>{value}</>;
  return value.map((span, i) => <Run key={i} span={span} tone={tone} />);
}

const proseTones = { ink: "text-muted", band: "text-band-body" } as const;

/**
 * Paragraphs at the reading measure: `text-body` (16 → 18px at 1600, the section copy of every
 * marketing page; `text-body-lg` is for articles and text pages), line height 1.7 / 1.75 from
 * 768px, 16–20px between paragraphs. `max-w-[52ch]` from 768px keeps
 * lines at ≈ 74 characters of Figtree (ARCHITECTURE.md → "Type scale"); `ch` resolves against
 * this element's own font, so the measure holds at every size. Paragraphs wrap "pretty", so no
 * word is left alone on a last line.
 */
export function Prose({
  paragraphs,
  tone = "ink",
  className,
}: {
  paragraphs: readonly RichText[];
  tone?: Tone;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid gap-4 text-body leading-[1.7] text-pretty md:max-w-[52ch] md:gap-[18px] md:leading-[1.75] xl:gap-fluid-18/20",
        proseTones[tone],
        className,
      )}
    >
      {paragraphs.map((text, i) => (
        <p key={i}>
          <Rich value={text} tone={tone} />
        </p>
      ))}
    </div>
  );
}

const statementTones = {
  /** The heading colour (espresso), as the review quotes on light surfaces. */
  ink: "text-heading",
  band: "text-on-band",
} as const;

/**
 * A sentence the source sets in bold, as a pull statement in the review quotes' style
 * (components/ui/ReviewRotator, `size="large"`; no bold quotes, owner 2026-12-01): Figtree 400,
 * 18px / 1.55 on phones, `text-h3-md` / 1.4 from 768px and `text-quote` / 1.35 from 1024px
 * (28 → 32px at 1600), -0.01em from 768px, balanced lines. The section's framing (the Academy
 * section's left rule, the consistency section's hairlines; the band rule of MethodsBand, off the
 * page since 2026-12-02) sets it apart from the paragraphs on phones. It is part of the text (not
 * a repeated excerpt), so it is a plain paragraph. Placement and rules come from the section
 * (`className`).
 */
export function Statement({
  children,
  tone = "ink",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "text-[18px] leading-[1.55] text-balance md:text-h3-md md:leading-[1.4] md:tracking-[-.01em] lg:text-quote lg:leading-[1.35]",
        statementTones[tone],
        className,
      )}
    >
      {children}
    </p>
  );
}

/** Section H2 on /om-os: 28px / 40px (768–1280) / `text-h2` (48px at 1600), balanced lines. */
export function AboutHeading({
  id,
  tone = "ink",
  className,
  children,
}: {
  id: string;
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <h2
      id={id}
      className={cn(
        "font-heading text-[28px] leading-[1.15] tracking-display text-balance md:text-[40px] md:leading-[1.1] xl:text-h2",
        tone === "band" ? "text-on-band" : "text-heading",
        className,
      )}
    >
      {children}
    </h2>
  );
}
