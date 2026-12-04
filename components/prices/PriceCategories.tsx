"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { buttonClasses, forcedColorsSelected } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { HoursSummary, splitHours } from "@/components/ui/HoursSummary";
import { revealFocusedItem } from "@/components/ui/ScrollRow";
import { cn } from "@/lib/cn";

/** A price row with its price already formatted on the server ("1.199 kr", "gratis"). */
export type PriceRowView = {
  label: string;
  note?: string;
  price: string;
  /** Treatment page the label links to, when the row has one. */
  href?: string;
  /** Hidden text after the link's label when another row's link has the same label (" (laser hårfjerning)"). */
  linkContext?: string;
};

export type PriceCategoryView = {
  /** Anchor id (#fillers); also the jump-chip target. */
  id: string;
  title: string;
  /** Card label, e.g. "HYALURONSYRE". */
  eyebrow: string;
  /** Mobile jump-chip label, e.g. "Fillers". */
  chipLabel: string;
  rows: PriceRowView[];
  /** A line under the rows (content/prices.ts → PriceCard.note). */
  note?: string;
};

type PriceCategoriesProps = {
  categories: PriceCategoryView[];
  /** Accessible name of the mobile jump-chip row. */
  chipsLabel: string;
};

/**
 * The price cards (content/prices.ts), always open: every price is visible (and server-rendered) at
 * every width.
 *
 * - Desktop/tablet (≥768px, 6b): white cards, two columns from 1024px (below 1180px a
 *   few long labels put their note on a second line, as on mobile; one ~900px-wide
 *   column left the prices far from their labels). On wide screens the grid fills the
 *   fluid canvas on the content gutter and the cards grow with it: rows 14 → 16px
 *   (`text-ui-sm`), notes 12 → 14px (the design's note / row ratio), card label 12 → 13px
 *   (`text-micro`), paddings 36/32 → 48/40px between 1280 and 1600px. A third column only appears when the grid itself
 *   is ≥106rem (1696px) wide, i.e. when --canvas-max is raised to ~1860px or more: below
 *   that a third of the grid can't hold the longest card header on one line.
 * - Mobile (mp, unfolded at the owner's request): a row of jump chips, then the same
 *   cards stacked, header (20px title, label under it) over the rows. No chip is current at
 *   rest; a tapped chip, or a URL hash (/priser#konsultation), marks its chip (accent fill).
 *
 * Type: card titles are the heading face (`font-heading text-heading`), the rule under them
 * the heading colour; label, rows, notes and prices are Figtree. A row is the site's one price
 * row (ARCHITECTURE → "Like for like", as the treatment pages' PriceSection and the men's laser
 * packages): label 400 ink, price 600 `text-heading` in tabular figures and normal case ("999 kr";
 * until 2026-12-01 bold taupe "999 KR"), the label's size; the note one step smaller, taupe. The
 * dense list keeps the design's 14 → 16px `text-ui-sm` (6b), where rows in a section use `text-body`.
 * Row hairlines `line`. Rows set `leading-[1.5]` (Poppins' "normal"; Figtree's is 1.2), which
 * keeps the design's 48px row pitch.
 */
export function PriceCategories({ categories, chipsLabel }: PriceCategoriesProps) {
  /** Category picked by a chip or the URL hash; undefined until the visitor picks one. */
  const [selected, setSelected] = useState<string | undefined>();
  const chipRow = useRef<HTMLUListElement>(null);
  const idKey = categories.map((c) => c.id).join(" ");

  // Mark the chip of the card the URL hash points at, on load and on in-page hash changes.
  useEffect(() => {
    const ids = idKey.split(" ");
    const syncFromHash = () => {
      const id = window.location.hash.slice(1);
      if (ids.includes(id)) setSelected(id);
    };
    const frame = requestAnimationFrame(syncFromHash);
    window.addEventListener("hashchange", syncFromHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", syncFromHash);
    };
  }, [idKey]);

  // Keep the picked chip visible in the horizontally scrolling chip row.
  useEffect(() => {
    const row = chipRow.current;
    if (!row || !selected) return;
    const chip = row.querySelector<HTMLElement>(`a[href="#${CSS.escape(selected)}"]`);
    if (!chip) return;
    const padding = parseFloat(getComputedStyle(row).paddingLeft) || 0;
    const rowBox = row.getBoundingClientRect();
    const chipBox = chip.getBoundingClientRect();
    if (chipBox.left < rowBox.left + padding || chipBox.right > rowBox.right - padding) {
      row.scrollTo({ left: chipBox.left - rowBox.left + row.scrollLeft - padding });
    }
  }, [selected]);

  /** Chip jump: scroll to the card (smoothly unless reduced motion), move focus there. */
  const jumpTo = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    setSelected(id);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    target.focus({ preventScroll: true });
    window.history.replaceState(window.history.state, "", `#${id}`);
  };

  return (
    <>
      <nav aria-label={chipsLabel} className="mx-auto mt-4 mb-[22px] flow-root w-full max-w-canvas md:hidden">
        {/* Centred while the chips fit; scrolls (left-aligned) once they overflow. */}
        <ul
          ref={chipRow}
          // Brings a keyboard-focused chip fully into view once the row scrolls.
          onFocus={revealFocusedItem}
          className="-my-[5px] mx-auto flex w-fit max-w-full snap-x snap-mandatory scroll-px-gutter gap-2 overflow-x-auto px-gutter py-[5px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {categories.map((c) => {
            const current = selected === c.id;
            return (
              <li key={c.id} className="shrink-0 snap-start">
                <a
                  href={`#${c.id}`}
                  onClick={(e) => jumpTo(e, c.id)}
                  aria-current={current ? "true" : undefined}
                  className={cn(
                    buttonClasses({ variant: current ? "primary" : "white", size: "chip" }),
                    current && forcedColorsSelected,
                  )}
                >
                  {c.chipLabel}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="@container mx-auto w-full max-w-canvas px-surface md:px-gutter md:pt-fluid-64 md:pb-fluid-48">
        <div className="flex flex-col gap-3 md:grid md:gap-fluid-24 lg:grid-cols-2 @min-[106rem]:grid-cols-3">
          {categories.map((c) => {
            const titleId = `${c.id}-title`;
            return (
              <section
                key={c.id}
                id={c.id}
                aria-labelledby={titleId}
                // Focus target of the chip jumps (not in the tab order).
                tabIndex={-1}
                className="rounded-[18px] bg-white px-5 pt-[22px] pb-1.5 shadow-card focus:outline-none md:rounded-[24px] md:px-9 md:py-8 xl:px-fluid-36/48 xl:py-fluid-32/40"
              >
                {/* Mobile: label always under the title (mp's header shape), so every card header
                    has the same form whatever the title length; from 768px a baseline row (6b).
                    At 1024–1215px (two narrow columns) the row does not fit the longest header
                    ("Laserpakker, overkrop" + "RYG, SKULDRE, BRYST M.M.": one row from 1190px, from
                    1207px with a 17px classic scrollbar), so there every header is stacked like on
                    mobile: the header rules and first rows of two cards side by side stay level. */}
                <div className="mb-0.5 flex flex-wrap items-baseline justify-between gap-x-4 border-b border-heading pb-3 max-md:flex-col max-md:items-start max-md:gap-y-1 md:mb-1.5 md:pb-3.5 lg:max-[76rem]:flex-col lg:max-[76rem]:items-start lg:max-[76rem]:gap-y-1">
                  <h2 id={titleId} className="font-heading text-[20px] tracking-display text-balance text-heading md:text-h3">
                    {c.title}
                  </h2>
                  <Eyebrow>{c.eyebrow}</Eyebrow>
                </div>

                <dl>
                  {c.rows.map((row) => {
                    // A label in parts ("Sunekos Performa · 3 behandlinger") never leaves a "·" at the
                    // end of a line: at every width a label longer than its line wraps between its
                    // parts (a part breaks inside only when it alone is wider than the box) and the
                    // separator is clipped, as
                    // on the treatment pages (HoursSummary). `multi` makes the link (or span) around
                    // it an inline-block at every width: a display:inline link that holds the flex
                    // box got no focus ring (Chrome outlines its empty line fragments; WCAG 2.4.7).
                    const parts = splitHours(row.label);
                    const multi = parts.length > 1 ? "inline-block" : undefined;
                    const label = parts.length > 1 ? <HoursSummary as="span" parts={parts} /> : row.label;
                    return (
                      <div
                        key={`${row.label} ${row.note ?? ""}`}
                        className="relative flex justify-between gap-3 border-b border-line py-[13px] text-ui-sm leading-[1.5] last:border-b-0"
                      >
                        <dt>
                          {row.href ? (
                            // On touch screens the whole 48px row is the tap target (a 21px text line alone is too small).
                            // Hover: accent and underlined, as the other links in a list.
                            <Link
                              href={row.href}
                              // Not prefetched: 20 rows prefetched ~200 KB of treatment pages per visit (2026-12-04).
                              prefetch={false}
                              className={cn(
                                "decoration-rule-strong decoration-1 underline-offset-[3px] transition-colors hover:text-accent hover:underline pointer-coarse:after:absolute pointer-coarse:after:inset-0",
                                multi,
                              )}
                            >
                              {label}
                              {row.linkContext ? <span className="sr-only">{row.linkContext}</span> : null}
                            </Link>
                          ) : multi ? (
                            <span className={multi}>{label}</span>
                          ) : (
                            label
                          )}
                          {row.note ? (
                            <>
                              {" "}
                              {/* Never split a note next to its label (from 768px); on mobile it gets its own
                                  line under the label, which fits it at the normal text size even at 320px
                                  (content/prices.ts), and wraps only when it cannot (user text spacing, WCAG 1.4.12). */}
                              {/* 12px up to 1280, then 12 → 14px at 1600 so the note keeps the design's
                                  note / row ratio (12 / 14) next to the 14 → 16px row (no token has this step). */}
                              <span className="text-micro text-taupe max-md:mt-0.5 max-md:block md:whitespace-nowrap xl:text-[clamp(12px,calc(4px+0.625vw),14px)]">
                                {row.note}
                              </span>
                            </>
                          ) : null}
                        </dt>
                        <dd className="font-semibold whitespace-nowrap text-heading tabular-nums">
                          {row.price}
                          {/* On touch screens (no hover) a linked row looked like a plain one: "›" after the
                              price, as the mobile menu's treatment rows ("fra 999 kr ›"). */}
                          {row.href ? (
                            <span aria-hidden="true" className="hidden font-normal text-accent pointer-coarse:inline">
                              &nbsp;›
                            </span>
                          ) : null}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
                {/* Under the rows, on a hairline like a row, so the header rules and first rows of
                    two cards side by side stay level. */}
                {c.note ? (
                  <p className="border-t border-line py-[13px] text-small leading-[1.6] text-pretty text-muted md:pb-0">
                    {c.note}
                  </p>
                ) : null}
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
