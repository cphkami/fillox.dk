"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

/** Hint per query parameter and value, e.g. { klinik: { osterbro: "Vælg Fillox Østerbro …" } }. */
export type ClinicHints = Record<string, Record<string, string>>;

type ClinicHintProps = { hints: ClinicHints; className?: string };

/**
 * One line above the Gecko calendar that names the clinic(s) to tick, when a clinic or practitioner
 * link opened /booking (`?klinik=osterbro`, `?behandler=alberte`; BookingEmbed builds `hints` on the
 * server). Gecko ticks its first behandlingssted, "Fillox - City2", whatever the link says, until
 * the clinics have Gecko calendar ids (README → "Booking via Gecko").
 * The query string is read with useSearchParams inside <Suspense>, so /booking stays static: the
 * HTML has no hint, and the line appears when the page hydrates (before the calendar has loaded).
 */
export function ClinicHint(props: ClinicHintProps) {
  return (
    <Suspense fallback={null}>
      <Hint {...props} />
    </Suspense>
  );
}

function Hint({ hints, className }: ClinicHintProps) {
  const params = useSearchParams();
  const text = Object.entries(hints)
    .map(([name, byValue]) => {
      const value = params.get(name);
      // Own keys only: "?klinik=constructor" must not reach Object.prototype.
      return value !== null && Object.hasOwn(byValue, value) ? byValue[value] : undefined;
    })
    .find(Boolean);
  return text ? <p className={className}>{text}</p> : null;
}
