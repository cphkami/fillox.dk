import Link from "next/link";
import { containerClasses } from "@/components/ui";
import { cn } from "@/lib/cn";

type UspStripProps = {
  /** `href`: the title links to the page that says more (not prefetched, as the footer's links). */
  items: { title: string; text: string; href?: string }[];
  /** Accessible name of the strip. */
  label: string;
  className?: string;
};

/**
 * Rose band (plum in the design) with three short promises under the clinic cards (design 6kl).
 * Spans the site canvas on the surface margin; on wide screens its side padding follows the
 * footer's (56 · 64 xl · 80 2xl), so the columns line up with the footer text. The titles are
 * uppercase labels (Figtree, as the eyebrows), not display headings. A title with an `href` links
 * to the page that says more (2026-12-05), underlined on hover like the site's other text links.
 */
export function UspStrip({ items, label, className }: UspStripProps) {
  return (
    <section aria-label={label} data-surface="band" className={cn(containerClasses("surface"), className)}>
      <ul className="grid gap-8 rounded-[24px] bg-band p-10 text-band-body md:grid-cols-3 lg:gap-10 lg:p-14 xl:gap-fluid-40 xl:px-16 xl:py-fluid-56 2xl:px-20">
        {items.map((item) => (
          <li key={item.title}>
            <h2 className="mb-2.5 text-micro font-bold tracking-[2px] text-band-accent uppercase">
              {item.href ? (
                // An invisible hit area makes the small label a 44px target without moving it.
                <Link
                  href={item.href}
                  prefetch={false}
                  className="relative decoration-1 underline-offset-[3px] after:absolute after:-inset-x-1 after:-inset-y-4 hover:underline"
                >
                  {item.title}
                </Link>
              ) : (
                item.title
              )}
            </h2>
            <p className="text-body leading-[1.75] text-pretty">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
