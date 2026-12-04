"use client";

import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui";
import type { Link } from "@/content/types";
import { cn } from "@/lib/cn";

type MobileBookBarProps = {
  name: string;
  /** "fra 999 kr" */
  price?: string;
  cta: Link;
  /** id of the closing booking band: the bar hides once that band scrolls into view. */
  hideAtId: string;
  /**
   * Hidden while the hero's buttons (`[data-hero-cta]`) are on screen, so the same button is never
   * shown twice at once (the hubs, whose hero has two buttons: 2026-12-04; on fillers the bar hid
   * "Se behandlingsområder" completely at 390 × 844).
   */
  waitForHeroCta?: boolean;
};

/**
 * Fixed book bar at the bottom of treatment pages below 768px (design mb). It follows
 * the page down and slides away when the closing booking band (and the footer after it)
 * is reached, so it never covers the footer.
 */
export function MobileBookBar({ name, price, cta, hideAtId, waitForHeroCta }: MobileBookBarProps) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const target = document.getElementById(hideAtId);
    if (!target) return;
    const heroCta = waitForHeroCta ? document.querySelector("[data-hero-cta]") : null;
    let frame = 0;
    // Hidden once the band's top edge has entered the viewport (also after jumping past it), and,
    // with `waitForHeroCta`, while any part of the hero's buttons is on screen.
    const update = () => {
      frame = 0;
      const atBand = target.getBoundingClientRect().top < window.innerHeight;
      const hero = heroCta?.getBoundingClientRect();
      const heroOnScreen = Boolean(hero && hero.top < window.innerHeight && hero.bottom > 0);
      setHidden(atBand || heroOnScreen);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [hideAtId, waitForHeroCta]);

  return (
    <div
      // Marker for app/globals.css: while the bar is shown (not inert), the page reserves its
      // height as scroll padding so a focused element never ends up hidden under it.
      data-mobile-book-bar=""
      inert={hidden}
      className={cn(
        "fixed inset-x-3 bottom-[max(10px,env(safe-area-inset-bottom))] z-40 leading-[1.5] transition-[translate,opacity] duration-300 md:hidden",
        hidden && "pointer-events-none translate-y-[calc(100%+20px)] opacity-0",
      )}
    >
      <div className="flex items-center justify-between gap-3 rounded-full bg-white py-2 pr-2 pl-[22px] shadow-float">
        <p className="min-w-0 text-[14px]">
          {/* Up to two lines, a long word hyphenated (the page is lang="da"; broken anywhere where the
              browser has no Danish hyphenation), never cut off: "Rynkebe- / handling" next to "Book en
              konsultation" at 320px, where it was "Rynkebe…". */}
          <span className="line-clamp-2 leading-[1.25] font-semibold hyphens-auto [overflow-wrap:anywhere]">{name}</span>
          {/* The site's one "fra" price (ARCHITECTURE → "Like for like"): `text-small` (14px here;
              the design's 13 muted), semibold accent. The 48px button still sets the bar's height. */}
          {price ? <span className="block text-small font-semibold text-accent">{price}</span> : null}
        </p>
        {/* 16px side padding below 380px leaves the name room for "Rynkebehandling" on one line at 360px. */}
        <ButtonLink href={cta.href} size="compact" className="h-12! px-6! max-[379px]:px-4!">
          {cta.label}
        </ButtonLink>
      </div>
    </div>
  );
}
