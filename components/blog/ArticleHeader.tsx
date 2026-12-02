import Link from "next/link";
import { Eyebrow, Photo, containerClasses } from "@/components/ui";
import { blogArticle as copy, blogPage } from "@/content/pages/blog";
import { cn } from "@/lib/cn";
import type { ArticleView } from "./articleView";
import { AuthorAvatar } from "./AuthorAvatar";
import { joinMeta } from "./postView";
import { Responsive } from "./Responsive";

/**
 * Width of the reading column (720px from 800px up, side gutters below). It stays 720px on
 * the wide canvas too. Every block of the article fills it, prose included (ArticleBody; the
 * owner's request of 2026-11-30): body lines hold ≈ 83–93 characters (median; 89 at 768px, 93 at
 * 1024–1280, 87 at 1440 and 83 at 1600, as the text grows from 17px to 19px).
 */
export const readingColumn = "mx-auto w-full max-w-[800px] px-5 md:px-10";

/**
 * Breadcrumb link: an invisible hit area (12px above and below) makes it a 44px target (tablet).
 * The crumbs keep a 1.5 line (21px; Figtree's "normal" is only 1.2) and the link is an inline
 * block, so its box is that line: 21px + the hit area = 45px.
 */
const crumbLink = "relative inline-block transition-colors after:absolute after:-inset-x-1 after:-inset-y-3 hover:text-accent";

/**
 * Article header (6art / mar): breadcrumb "Blog → Filler" (desktop) or "‹ Alle artikler"
 * (mobile), "FILLER · GUIDE", H1, byline, then the wide hero photo.
 */
export function ArticleHeader({ view }: { view: ArticleView }) {
  const { post, author, category } = view;

  return (
    <header>
      <div className={`${readingColumn} flex flex-col gap-4 pt-4 pb-5 md:gap-[18px] md:pt-fluid-56 md:pb-fluid-40 xl:gap-fluid-18`}>
        <nav aria-label={copy.breadcrumbLabel} className="text-small leading-[1.5] text-muted max-md:hidden">
          <ol className="flex flex-wrap items-center gap-x-1">
            <li>
              <Link href={copy.blogCrumb.href} className={crumbLink}>
                {copy.blogCrumb.label}
              </Link>
            </li>
            <li aria-hidden="true">→</li>
            <li>
              <Link href={category.href} className={crumbLink}>
                {category.label}
              </Link>
            </li>
          </ol>
        </nav>
        <Link
          href={copy.backLink.href}
          // py-3/-my-3: 45px tap target (secondary taps >= 44px) without moving the 21px text line
          // (leading 1.5: Figtree's "normal" line is only 17px).
          className="-my-3 self-start py-3 text-[14px] leading-[1.5] text-muted transition-colors hover:text-accent md:hidden"
        >
          <span aria-hidden="true">‹ </span>
          {copy.backLink.label}
        </Link>

        <Eyebrow>{joinMeta(post.category, post.kind)}</Eyebrow>

        {/* 36px from 390px; below that 9.25vw (29.6px at 320), so a long word ("Rynkebehandling") fits
            the 280px column, as TextPageHero. */}
        <h1 className="font-heading text-[min(36px,9.25vw)] leading-[1.08] tracking-display text-balance break-words text-heading md:text-[48px] md:tracking-hero xl:text-h1-xs">{post.title}</h1>

        <div className="flex items-center gap-2.5 md:gap-3">
          {/* The practitioner's portrait; "Fillox-holdet" has none, so the row starts with the name. */}
          <AuthorAvatar author={author} sizes="44px" className="size-10 md:size-11" />
          {/* Meta text: `text-small` at every width (13px on phones until 2026-12-01). */}
          <p className="text-small leading-[1.5] text-muted md:leading-normal">
            <span className="font-semibold text-ink">{author.name}</span>
            {blogPage.separator}
            <time dateTime={post.date}>
              <Responsive mobile={copy.formatDateShort(post.date)} desktop={copy.formatDate(post.date)} />
            </time>
            {/* An excerpt-only post (no written body yet) claims no reading time. */}
            {view.hasBody ? (
              <>
                <span className="md:hidden">
                  <br />
                </span>
                <span className="max-md:hidden">{blogPage.separator}</span>
                {post.readingTime}
              </>
            ) : null}
          </p>
        </div>
      </div>

      {/* From 1024px the photo sits on the content gutter, in line with the logo, "Book tid" and
          the "Læs også" cards (6art: 48px inset on the 1180px canvas, which left it 8px outside
          that line at 1024–1279px). Its height grows 480 → 620px
          (1280 → 1600px) with its width, so the photo keeps the design's shape (2.26:1 in
          6art, 2.4:1 at 1280, 2.32:1 at 1600: 1440 × 620) and shows the same part of the
          picture instead of turning into a strip. */}
      <div className={cn(containerClasses("surface"), "lg:px-gutter")}>
        <div className="overflow-hidden rounded-[24px]">
          <Photo
            image={post.image}
            sizes="(min-width: 1600px) 1440px, 100vw"
            priority
            className="h-[260px] md:h-[400px] lg:h-fluid-480/620"
          />
        </div>
      </div>
    </header>
  );
}
