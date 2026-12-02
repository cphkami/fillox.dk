import type { MenPage } from "@/content/pages/men";
import { cn } from "@/lib/cn";
import type { MenPriceRow } from "./menView";

/**
 * The body-area laser packages ("Laserpakker, overkrop", the same for everyone) folded out under
 * the treatment list (content/prices.ts → "laser-overkrop"):
 * a native <details> on the list's hairlines, so the eight packages do not outweigh the other
 * three treatments, and work without JavaScript. Closed: the title, "8 pakker · fra 1.000 kr"
 * (`text-small` muted, the price in the site's "fra" price style, semibold accent, as on the
 * treatment rows above; all muted 400 until 2026-12-01) and a 44px "+" circle (as the FAQ). Open: the intro (the section text's `text-body`, 1.7 / 1.75;
 * 15px `text-body-sm` until 2026-12-01) and the rows, cheapest first: the site's price row, as
 * PriceSection (`text-body` label in ink, semibold `text-heading` price in tabular figures, a
 * `text-small` taupe note; the price was ink and the note muted until 2026-12-01).
 *
 * `indent` lines the text up with the treatment names above it (the number column + gap).
 */
export function MenPrices({
  copy,
  rows,
  indent,
}: {
  copy: MenPage["treatments"]["laserPackages"];
  rows: MenPriceRow[];
  indent: string;
}) {
  const cheapest = rows[0]?.price;
  const summary = cheapest ? copy.summary(rows.length, cheapest) : null;
  return (
    <details id={copy.id} className="group border-b border-line">
      <summary
        className={cn(
          "flex min-h-11 cursor-pointer list-none items-center gap-3 py-5 md:gap-6 md:py-6 xl:py-fluid-24 [&::-webkit-details-marker]:hidden",
          indent,
        )}
      >
        <span className="min-w-0 flex-1">
          <span className="block font-heading text-[18px] leading-[1.25] tracking-display text-balance text-heading md:text-h4">
            {copy.title}
          </span>
          {summary ? (
            <span className="mt-1 block text-small text-muted">
              {summary.count} · <span className="font-semibold text-accent">{summary.price}</span>
            </span>
          ) : null}
        </span>
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line text-[18px] leading-none text-accent transition-colors duration-200 group-hover:border-accent"
        >
          <span className="group-open:hidden">+</span>
          <span className="hidden group-open:inline">–</span>
        </span>
      </summary>
      <div className={cn("pb-6 md:pb-8", indent)}>
        <p className="max-w-[52ch] text-body leading-[1.7] text-pretty text-muted md:leading-[1.75]">{copy.intro}</p>
        <dl className="mt-4 border-t border-line">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex justify-between gap-4 border-b border-line py-3 text-body last:border-b-0 md:py-3.5"
            >
              <dt>
                {row.label}
                {row.note ? <span className="text-small text-taupe"> · {row.note}</span> : null}
              </dt>
              <dd className="font-semibold whitespace-nowrap text-heading tabular-nums">{row.price}</dd>
            </div>
          ))}
        </dl>
      </div>
    </details>
  );
}
