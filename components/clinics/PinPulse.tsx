"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

type PinPulseProps = {
  /** Wait before the in-view pulse, so the cards' pins pulse one after the other (as on mobile). */
  delayMs?: number;
  className?: string;
};

/**
 * The soft ring behind a desktop card map's pin (ClinicLocationMap). It pulses twice when the map
 * comes into view (60% visible, once per page view), like the mobile overview map's pins on load
 * (the owner, 2026-12-08: the desktop pins should pulse too), and again whenever the card is
 * hovered or gets keyboard focus (the `group-*` classes the caller passes in `className`).
 *
 * After the in-view pulse the class is removed again (on `animationend`), so a later hover starts
 * the animation afresh. Each pulse is `animate-pin-pulse-card` (app/globals.css: twice 1.6 s, a
 * stronger ring than the mobile pins'), done within 5 s (WCAG 2.2.2);
 * the caller hides the ring with prefers-reduced-motion. Without IntersectionObserver (very old
 * browsers) there is no in-view pulse, and hover still works. At rest the ring is the dot's own size
 * and lies under it, so it needs no opacity of its own.
 */
export function PinPulse({ delayMs = 0, className }: PinPulseProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const ring = ref.current;
    const map = ring?.closest("[data-pin-map]");
    if (!ring || !map || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPlaying(true);
          observer.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    observer.observe(map);
    return () => observer.disconnect();
  }, []);

  return (
    <span
      ref={ref}
      onAnimationEnd={() => setPlaying(false)}
      style={playing ? { animationDelay: `${delayMs}ms` } : undefined}
      className={cn(className, playing && "animate-pin-pulse-card")}
    />
  );
}
