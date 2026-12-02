import { ArrowLink, Eyebrow, Photo } from "@/components/ui";
import type { BlogBlock } from "@/content/types";
import { cn } from "@/lib/cn";
import { BookingCard } from "./BookingCard";
import { Responsive } from "./Responsive";

/**
 * Renders the typed article body (content/types.ts `BlogBlock`). Type sizes from 6art
 * (desktop: lead 19px, body 17px/1.75, H2 28px) and mar (mobile: lead 18px, body
 * 17px/1.7, H2 22px); from 1280px they grow with the type scale (lead `text-title`, body
 * `text-body-lg`, H2 `text-h3-lg`). Blocks without a design (h3, quote, tip, image, links) follow
 * the same visual language. The parent sets the vertical rhythm (gap 16px / 18px, growing
 * to ~22px at 1600 with the type, like the space above H2s and H3s).
 *
 * Every block fills the reading column (ArticleHeader.tsx → readingColumn: 720px from 800px up,
 * the viewport minus 2 × 40px at 768–799), so lead, paragraphs, lists, headings, quotes, tip
 * boxes, figures and the booking card share one right edge. The owner asked for the text to be
 * as wide as the "Behandlingen i artiklen" card (2026-11-30); until then paragraphs and lists
 * were capped at 48ch (≈ 510px, ≤ ~72 characters) and the lead at 43ch. A body line now holds
 * ≈ 83–93 characters (median; see readingColumn), wider than the site's ~75-character rule, on
 * purpose.
 */
export function ArticleBody({ blocks }: { blocks: BlogBlock[] }) {
  return blocks.map((block, i) => <Block key={i} block={block} />);
}

/**
 * Body copy: 17px (19px at 1600), the full width of the reading column. Headings are balanced and
 * prose is `text-pretty` (no single word alone on the last line), as on the text pages
 * (components/text-page/TextBlocks).
 */
const bodyText = "text-body-lg leading-[1.7] text-pretty text-muted md:leading-[1.75]";

function Block({ block }: { block: BlogBlock }) {
  switch (block.type) {
    case "lead":
      return <p className="text-[18px] leading-[1.65] text-pretty text-ink md:text-title md:leading-[1.7]">{block.text}</p>;

    case "paragraph":
      return (
        <p className={cn(bodyText, block.hideOnMobile && "max-md:hidden")}>
          <Responsive mobile={block.mobileText} desktop={block.text} />
        </p>
      );

    case "h2":
      return (
        <h2 id={block.id} className="mt-3 font-heading text-[22px] leading-[1.2] tracking-display text-balance text-heading md:mt-[22px] md:text-h3-lg xl:mt-fluid-22">
          {block.text}
        </h2>
      );

    case "h3":
      return (
        <h3 id={block.id} className="mt-2 font-heading text-[19px] leading-[1.3] tracking-[-.01em] text-balance text-heading md:mt-3 md:text-title-lg xl:mt-fluid-12">
          {block.text}
        </h3>
      );

    case "list": {
      const List = block.style === "number" ? "ol" : "ul";
      return (
        <List
          className={cn(
            "grid gap-2 pl-5 text-body-lg leading-[1.6] text-pretty text-muted",
            block.style === "number" ? "list-decimal" : "list-disc",
          )}
        >
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </List>
      );
    }

    case "quote":
      return (
        <figure className="my-2 border-l-2 border-accent pl-5 md:pl-6">
          {/* Figtree 400 like every quote on the site (no bold quotes, owner 2026-12-01). */}
          <blockquote className="text-[19px] leading-[1.55] tracking-[-.01em] text-heading md:text-title-lg">
            <p>{block.text}</p>
          </blockquote>
          {block.cite ? <figcaption className="mt-2 text-small text-muted">{block.cite}</figcaption> : null}
        </figure>
      );

    case "tip":
      return (
        <aside className="rounded-[18px] bg-sand p-5 md:rounded-[24px] md:px-7 md:py-6 xl:px-fluid-28 xl:py-fluid-24">
          {block.title ? <Eyebrow className="mb-2">{block.title}</Eyebrow> : null}
          <p className="text-body leading-[1.7] text-ink">{block.text}</p>
        </aside>
      );

    case "image":
      return (
        <figure className="my-2">
          <div className="overflow-hidden rounded-[18px] md:rounded-[24px]">
            <Photo image={block.image} sizes="(min-width: 800px) 720px, 100vw" className="aspect-[16/10]" />
          </div>
          {block.caption ? <figcaption className="mt-2.5 text-small leading-[1.6] text-muted">{block.caption}</figcaption> : null}
        </figure>
      );

    case "booking":
      return (
        <BookingCard
          treatmentSlug={block.treatmentSlug}
          eyebrow={block.eyebrow}
          note={block.note}
          hideNoteOnMobile={block.hideNoteOnMobile}
        />
      );

    case "links":
      // Closing links ("Læs om lip filler →"): stacked 44px rows on mobile, one wrapping row from
      // 768px. Rows 44px + 4px apart keep ArrowLink's hit areas (12px above and below) apart.
      return (
        <ul className="grid gap-1 md:flex md:flex-wrap md:gap-x-8 md:gap-y-1">
          {block.items.map((link) => (
            <li key={link.href} className="flex min-h-11 items-center">
              <ArrowLink href={link.href} className="leading-[1.5]">
                {link.label}
              </ArrowLink>
            </li>
          ))}
        </ul>
      );
  }
}
