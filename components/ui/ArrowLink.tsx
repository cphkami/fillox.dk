import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

type ArrowLinkProps = ComponentPropsWithoutRef<typeof Link> & {
  /**
   * - "accent" (default) on light surfaces: accent text (8.8:1 on offwhite), accent-deep on hover.
   * - "band" on a rose band: on-band text, band-accent on hover.
   * - "ink": ink text, accent on hover.
   */
  tone?: "accent" | "band" | "ink";
  /**
   * - "md" (default): 15px below 768px (the team cards' link size in the mobile design, so every
   *   arrow link on a phone is one size), then `text-ui-sm`: the design's 14px, growing to 16px
   *   at 1600px (page links: "Se priser →", "Mød hele teamet →").
   * - "menu" 15px at every width: links inside the header menus ("Se alle klinikker →"), which
   *   keep one fixed size from 1024px up.
   */
  size?: "md" | "menu";
};

const sizes = { md: "text-ui-sm max-md:text-[15px]", menu: "text-[15px]" } as const;

/**
 * Semibold text link with a trailing arrow, e.g. "Se alle behandlinger →" (Figtree 600, accent).
 * An invisible hit area (12px above and below, 4px to the sides) makes it a 44px touch target
 * without moving the text; keep 12px free around it for other links.
 * A label too long for its line wraps in balanced lines, and a no-break space ties the arrow to
 * the last word, so neither the arrow nor one short word stands alone on the last line.
 */
export function ArrowLink({ tone = "accent", size = "md", className, children, ...props }: ArrowLinkProps) {
  return (
    <Link
      {...props}
      className={cn(
        "group relative inline-block font-semibold text-balance transition-colors after:absolute after:-inset-x-1 after:-inset-y-3",
        sizes[size],
        tone === "accent" && "text-accent hover:text-accent-deep",
        tone === "band" && "text-on-band hover:text-band-accent",
        tone === "ink" && "text-ink hover:text-accent",
        className,
      )}
    >
      {children}
      {/* The no-break space is inside the hidden part, so the link's accessible name is the label alone. */}
      <span aria-hidden="true" className="whitespace-nowrap">
        {"\u00a0"}
        <span className="inline-block leading-none transition-transform duration-200 group-hover:translate-x-0.5">→</span>
      </span>
    </Link>
  );
}
