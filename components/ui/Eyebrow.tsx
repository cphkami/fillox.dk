import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * One eyebrow on every page: 12px (`text-micro`, 13 at 1600) · 700 · +2px, uppercase, in the
 * surface's accent at every width (owner 2026-12-01: "mere consistency"). Until then the home hero's
 * was muted 14px 600 +.2em from 768px (6a) and /priser's taupe from 768px (6b): the `muted` /
 * `taupe` tones and the `lg` size are gone with them.
 */
const tones = {
  /** The default on light surfaces (plum: 8.8:1 on offwhite, 7.5:1 on sand). */
  accent: "text-accent",
  /** On a rosa band (6.4:1). */
  band: "text-band-accent",
  /** In the footer (5.0:1). */
  footer: "text-footer-accent",
} as const;

type EyebrowProps = {
  children: ReactNode;
  tone?: keyof typeof tones;
  /** Element to render; defaults to <p>. */
  as?: "p" | "div" | "span";
  className?: string;
};

/** Small uppercase label above headings (e.g. "ÆSTETISK MEDICIN"). */
export function Eyebrow({ children, tone = "accent", as: Tag = "p", className }: EyebrowProps) {
  return <Tag className={cn("text-micro font-bold tracking-[2px] uppercase", tones[tone], className)}>{children}</Tag>;
}
