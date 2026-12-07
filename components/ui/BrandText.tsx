import { Fragment } from "react";

/** The registered-trademark sign as written in the copy (content/**). */
const MARK = "®";

/**
 * Copy that carries the registered-trademark sign ("Fillox®", content/**; the owner, 2026-12-08:
 * Fillox is a registered brand, written "Fillox® City2" on the Google Business Profiles): the
 * sign is set small and raised, as in the logo, instead of the font's full-size glyph on the
 * baseline. Screen readers skip it (aria-hidden), so they read "Fillox", not "Fillox registered".
 * Text without the sign renders unchanged.
 */
export function BrandText({ text }: { text: string }) {
  const parts = text.split(MARK);
  if (parts.length === 1) return <>{text}</>;
  return parts.map((part, i) => (
    <Fragment key={i}>
      {part}
      {i < parts.length - 1 ? (
        <sup aria-hidden="true" className="text-[0.55em] font-normal">
          {MARK}
        </sup>
      ) : null}
    </Fragment>
  ));
}
