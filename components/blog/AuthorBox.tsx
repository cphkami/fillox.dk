import { ArrowLink } from "@/components/ui";
import { blogArticle as copy } from "@/content/pages/blog";
import { AuthorAvatar } from "./AuthorAvatar";
import type { PostAuthor } from "./postView";

/**
 * "Skrevet af" card at the end of an article (6art: 72px portrait, name, one-line bio,
 * link to the practitioner's profile; mar: 60px portrait, no bio). The team author
 * ("Fillox-holdet") has no portrait, so its box is the text alone, and links to the team on
 * /om-os. From 1280px the portrait grows 72 → 84px with the text (1600px).
 */
export function AuthorBox({ author }: { author: PostAuthor }) {
  const titleId = `author-${author.id}`;

  return (
    <aside
      aria-labelledby={titleId}
      className="mt-2 flex items-center gap-3.5 rounded-[18px] bg-white p-5 shadow-card md:mt-9 md:gap-[18px] md:rounded-[24px] md:p-6 xl:p-fluid-24"
    >
      <AuthorAvatar
        author={author}
        sizes="84px"
        className="size-[60px] md:size-[72px] xl:size-[clamp(72px,calc(24px+3.75vw),84px)]"
      />
      <div className="min-w-0">
        {/* The box's title ("Skrevet af Fillox-holdet"), a section of the article like its h2s, so
            heading navigation reaches it; the two lines keep the design's sizes. The name is a
            Poppins title on light, so `text-heading` like the booking card's name beside it (6art
            drew it plum; plum until 2026-12-01). */}
        <h2 id={titleId}>
          <span className="block text-micro text-muted md:mb-0.5">{copy.author.writtenBy}</span>{" "}
          <span className="block font-heading text-[17px] tracking-display text-heading md:text-lead">{author.name}</span>
        </h2>
        {author.bio ? <p className="text-small leading-[1.6] text-muted max-md:hidden">{author.bio}</p> : null}
        {/* Mobile: 45px tap target (py-3) whose margin box stays the design's 21px line + 4px gap.
            leading 1.5 keeps that 21px line (Figtree's "normal" is 17px), so ArrowLink's hit area
            (12px above and below) stays 45px from 768px too. */}
        <ArrowLink href={author.link.href} className="leading-[1.5] max-md:-mt-2 max-md:-mb-3 max-md:py-3 md:mt-1.5">
          {author.link.label}
        </ArrowLink>
      </div>
    </aside>
  );
}
