/**
 * The one link inside running text (text pages, the long-form treatment sections, /om-os, the
 * cookie banner, the contact form's fine print, the TIMMA "open in a new window" line): Figtree
 * 500, accent, a 1px underline 3px under the text that turns accent on hover. On a rosa band
 * (`inlineLinkBandClasses`) and in the footer (`inlineLinkFooterClasses`: the newsletter's
 * privacy link, in the footer links' colours, accent on hover) only the colours change. Until
 * 2026-12-01 each component had its own copy of it, the /om-os links were 400 and the newsletter's
 * privacy link 400 with a 2px offset. Add positioning or a hit area beside it with `cn()`.
 * Bold runs in running text are `font-semibold text-ink` (`text-on-band` on a band); a bold run
 * inside a link is only `font-semibold` and keeps the link's colour (/om-os "Tom Haugland", ink
 * until 2026-12-01).
 */
const base = "font-medium underline decoration-1 underline-offset-[3px] transition-colors";

export const inlineLinkClasses = `${base} text-accent decoration-rule-strong hover:decoration-accent`;

export const inlineLinkBandClasses = `${base} text-on-band decoration-on-band/50 hover:decoration-on-band`;

export const inlineLinkFooterClasses = `${base} text-on-footer decoration-on-footer/50 hover:text-footer-accent hover:decoration-footer-accent`;
