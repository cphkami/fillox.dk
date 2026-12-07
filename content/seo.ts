/**
 * Market data for the structured data (JSON-LD) in components/seo. The organisation's
 * name, contact details and clinics come from config/site.ts and content/clinics.ts;
 * this file only holds what the component cannot derive from them.
 */
import { photos } from "./photos";

/** schema.org day names. */
export type SchemaDay = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";

export const seoContent = {
  /**
   * The schema.org days behind each `days` label used in content/clinics.ts opening hours
   * (e.g. "Man–fre"). A label missing here is left out of the structured opening hours.
   */
  openingDays: {
    "Man–fre": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    "Lør–søn": ["Saturday", "Sunday"],
    "Man–tir": ["Monday", "Tuesday"],
    "Ons–fre": ["Wednesday", "Thursday", "Friday"],
    "Lør": ["Saturday"],
    "Søn": ["Sunday"],
  } as Record<string, SchemaDay[]>,

  /**
   * Photo used in the structured data for a clinic without its own `seoImage`
   * (content/clinics.ts): the treatment-room photo (content/photos.ts → behandlingsrum).
   * Frederiksberg has its own since 2026-12-01. (The /klinikker cards show a map crop since 2026-12-07.)
   */
  // TODO: set seoImage on City2, Amager Centret and Østerbro in content/clinics.ts once photos of them exist (geo is set).
  clinicImage: photos.behandlingsrum.src,
};
