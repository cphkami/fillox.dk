import Link from "next/link";
import { Eyebrow, Photo, buttonClasses } from "@/components/ui";
import { blogPostHref } from "@/content/blog";
import { blogPage as copy } from "@/content/pages/blog";
import type { BlogPost, ImageRef } from "@/content/types";
import { cn } from "@/lib/cn";
import { AuthorAvatar } from "./AuthorAvatar";
import { cardFocusRing, joinMeta, postAuthor, readingTime, shortReadingTime, stretchedLink } from "./postView";
import { Responsive } from "./Responsive";

/**
 * Photo `sizes`: the photo column is 1.15 / 2.15 of the surface band (52vw; 822px on the 1600
 * canvas, 1536px band) and 420 → 520px tall (min-h-fluid-420/520; ≈ 540 at 1024, where the text
 * sets the height). A landscape photo wider than the column's shape is drawn at height × its
 * aspect (spejl.jpg, 1.52: ≈ 820px at 1024).
 */
function photoSizes(image: ImageRef): string {
  const aspect = image.width && image.height ? image.width / image.height : 1.5;
  const byHeight = Math.ceil(540 * aspect);
  const desktop = byHeight > 532 ? `${Math.max(byHeight, 832)}px` : "52vw";
  return `(min-width: 1600px) ${Math.max(822, Math.ceil(520 * aspect))}px, (min-width: 1024px) ${desktop}, 100vw`;
}

/**
 * Featured article on /blog (6blog: photo left, text right; mbl: photo on top, short
 * excerpt, no button). The whole card is clickable through the title link.
 */
export function FeaturedPost({ post }: { post: BlogPost }) {
  const author = postAuthor(post);
  const time = readingTime(post);

  return (
    <article
      className={cn(
        "group relative grid overflow-hidden rounded-[24px] bg-white shadow-card lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]",
        cardFocusRing,
      )}
    >
      <Photo
        image={{ ...post.image, alt: "" }}
        sizes={photoSizes(post.image)}
        priority
        className="h-[240px] md:h-[360px] lg:h-auto lg:min-h-fluid-420/520"
      />

      <div className="flex flex-col gap-2.5 px-5 pt-[22px] pb-6 md:justify-center md:gap-4 md:p-10 lg:p-14 xl:px-fluid-64/80">
        <Eyebrow>
          {joinMeta(post.category, post.kind)}
          {time ? (
            <>
              {copy.separator}
              {/* "3 min" below the 1180px design canvas, "3 min læsning" from there: the cards'
                  breakpoint (PostCard), so one screen never shows both wordings. */}
              <span className="min-[73.75rem]:hidden">{shortReadingTime(post)}</span>
              <span className="hidden min-[73.75rem]:inline">{time}</span>
            </>
          ) : null}
        </Eyebrow>

        <h2 className="font-heading text-[24px] leading-[1.2] tracking-display text-balance text-heading md:text-[36px] md:leading-[1.12] xl:text-h2-md">
          <Link href={blogPostHref(post.slug)} className={stretchedLink}>
            {post.title}
          </Link>
        </h2>

        {/* text-pretty: no one-word last line; 50ch keeps the one-column tablet layout (768–1023)
            at ≈ 75 characters a line and never binds in the lg two-column layout. */}
        <p className="text-body leading-[1.7] text-pretty text-muted md:max-w-[50ch] md:leading-[1.75]">
          <Responsive mobile={post.excerptShort} desktop={post.excerpt} />
        </p>

        {/* The practitioner (portrait, name, role) or the team (its name only, no avatar). Meta
            text: `text-small` at every width, as the article byline (13px on phones until 2026-12-01). */}
        <div className="flex items-center gap-2.5 md:mt-1.5 md:gap-3">
          <AuthorAvatar author={author} sizes="44px" className="size-9 md:size-11" />
          <p className="text-small">
            <span className="font-semibold">{author.name}</span>
            {author.role ? (
              <>
                <span className="text-muted md:hidden">
                  {copy.separator}
                  {author.role}
                </span>
                <span className="block text-muted max-md:hidden">{author.title ?? author.role}</span>
              </>
            ) : null}
          </p>
        </div>

        <span
          aria-hidden="true"
          className={cn(
            buttonClasses({ variant: "primary", size: "mdTight" }),
            "mt-2.5 self-start group-hover:bg-accent-deep max-md:hidden",
          )}
        >
          {copy.featured.cta}
        </span>
      </div>
    </article>
  );
}
