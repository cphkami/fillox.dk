import { site } from "@/config/site";

const numberFormat = new Intl.NumberFormat(site.locale, { maximumFractionDigits: 0 });
const decimalFormat = new Intl.NumberFormat(site.locale, { maximumFractionDigits: 1 });

/** 1499 → "1.499 kr" (DK, pricePattern "{amount} kr"); the pattern comes from config/site.ts. */
export function formatPrice(amount: number): string {
  return site.pricePattern.replace("{amount}", numberFormat.format(amount));
}

/** 4.7 → "4,7" (DK) — at most one decimal, in the market locale (Trustpilot score). */
export function formatDecimal(value: number): string {
  return decimalFormat.format(value);
}

/** 1234 → "1.234" (DK): a whole number in the market locale (review counts). */
export function formatInteger(value: number): string {
  return numberFormat.format(value);
}

const listFormat = new Intl.ListFormat(site.locale, { style: "long", type: "conjunction" });

/**
 * ["A", "B", "C"] → "A, B og C" (DK): a list joined the way the market's language does it (the
 * conjunction comes from the locale, so no copy lives here). One item is returned as it is.
 */
export function formatList(items: readonly string[]): string {
  return listFormat.format(items);
}

const choiceFormat = new Intl.ListFormat(site.locale, { style: "long", type: "disjunction" });

/** ["A", "B"] → "A eller B" (DK): the same with the locale's "or". */
export function formatChoice(items: readonly string[]): string {
  return choiceFormat.format(items);
}
