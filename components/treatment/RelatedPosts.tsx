import Link from "next/link";
import { ButtonLink, Container, Eyebrow, Photo } from "@/components/ui";
import { PostCard } from "@/components/blog/PostCard";
import { blogPostHref, hasArticleBody } from "@/content/blog";
import { treatmentPage as copy } from "@/content/pages/treatments";
import { cn } from "@/lib/cn";
import type { TreatmentView } from "./treatmentView";

/**
 * Desktop grid, photo height and card image `sizes` by number of posts (one post: a wide
 * card, photo left). Two posts: photos 220px tall up to 1280px, growing to 300px at the 1600px
 * canvas, so they keep the design's proportion as the columns widen. `sizes` = the widest
 * slot on the 1600px canvas (1440px content width; gaps 24px up to 1280, 29px at 1600, so the
 * values ask for a few px more than the slot).
 * Three posts on a tablet (768–1023px) would be 213px-wide columns with 4-line titles, so
 * there they stack as wide cards (photo left, 2 : 3) and become the design's 3 columns at lg.
 *
 * A card in columns is the /blog card (components/blog/PostCard; ARCHITECTURE → "Like for
 * like"): the same paddings, 19 → 22px title, two-tone meta line and "Læs artiklen →" whose arrow
 * moves on hover; three columns also take its 340 × 220 photo shape. Only the label differs (the
 * post's kind here, its category on /blog).
 */
const cardBody = "md:px-[26px] md:pt-6 md:pb-7 xl:px-fluid-26/32 xl:pt-fluid-24 xl:pb-fluid-28";
const layouts = {
  1: {
    grid: "md:grid-cols-1",
    card: "md:grid md:grid-cols-2",
    photo: "md:h-full md:min-h-fluid-300/380",
    body: "",
    sizes: "(min-width: 1600px) 720px, 50vw",
  },
  2: {
    grid: "md:grid-cols-2",
    card: "",
    photo: "h-fluid-220/300",
    body: cardBody,
    sizes: "(min-width: 1600px) 708px, 50vw",
  },
  3: {
    grid: "md:grid-cols-1 lg:grid-cols-3",
    card: "md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:flex",
    photo: "md:h-full md:min-h-[220px] lg:aspect-[340/220] lg:h-auto",
    body: "md:px-8 md:py-7 lg:px-[26px] lg:pt-6 lg:pb-7 xl:px-fluid-26/32 xl:pt-fluid-24 xl:pb-fluid-28",
    sizes: "(min-width: 1600px) 464px, (min-width: 1024px) 30vw, 40vw",
  },
} as const;

/**
 * "Fra bloggen · Læs mere om …" (6c/6bx: header with "Alle artikler om …" and three
 * photo cards; mb: heading and compact text cards).
 */
export function RelatedPosts({
  posts,
  spacing = "pt-2 pb-12 md:pt-0 md:pb-fluid-96",
}: {
  posts: NonNullable<TreatmentView["posts"]>;
  /**
   * The section's padding: on a treatment page 96px from the section above and to the band below.
   * /behandlinger/fillers passes its own, after a card grid that ends on 72px (2026-12-05).
   */
  spacing?: string;
}) {
  // Only published posts reach the page (content/blog.ts → posts); a section without one is not rendered.
  if (!posts.items.length) return null;
  const layout = layouts[Math.min(posts.items.length, 3) as 1 | 2 | 3];
  const single = posts.items.length === 1;
  return (
    <Container as="section" aria-labelledby={copy.sectionIds.posts} className={cn("leading-[1.5]", spacing)}>
      <div className="mb-4 md:mb-9 md:flex md:items-end md:justify-between md:gap-6 xl:mb-fluid-36">
        <div>
          <Eyebrow className="mb-3.5 max-md:hidden">{posts.eyebrow}</Eyebrow>
          <h2
            id={copy.sectionIds.posts}
            className="font-heading text-[28px] leading-[1.15] tracking-display text-balance text-heading md:mb-3 md:text-[40px] md:leading-[1.1] xl:text-h2"
          >
            {posts.title}
          </h2>
          {posts.intro ? (
            <p className="max-w-[52ch] text-body leading-[1.75] text-pretty text-muted max-md:hidden">{posts.intro}</p>
          ) : null}
        </div>
        {posts.link ? (
          <ButtonLink href={posts.link.href} variant="outline" size="mdTight" className="shrink-0 max-md:hidden">
            {posts.link.label}
          </ButtonLink>
        ) : null}
      </div>

      {/* Below 768px the /blog rows (88px photo, "Filler · 2 min", title), as on /blog and under
          the articles ("Læs også"); text-only cards here until 2026-12-03. */}
      <ul className="flex flex-col gap-4 md:hidden">
        {posts.items.map((post) => (
          <li key={post.slug}>
            <PostCard post={post} />
          </li>
        ))}
      </ul>
      <ul className={cn("flex flex-col gap-4 max-md:hidden md:grid md:gap-fluid-24", layout.grid)}>
        {posts.items.map((post) => {
          const kind = post.kind ?? post.category;
          // An excerpt-only post claims no reading time (content/blog.ts → hasArticleBody).
          const hasBody = hasArticleBody(post);
          const shortTime = hasBody && post.readingMinutes ? `${post.readingMinutes} ${copy.posts.minutes}` : undefined;
          const longTime = hasBody ? post.readingTime : undefined;
          // From 768px the reading time is semibold muted after the accent label, as on /blog.
          const time = "md:font-semibold md:text-muted";
          return (
            <li key={post.slug} className="flex">
              <article
                className={cn(
                  "group relative flex w-full flex-col overflow-hidden rounded-[18px] bg-white px-5 py-4 shadow-card transition-shadow hover:shadow-menu md:rounded-[24px] md:p-0",
                  layout.card,
                )}
              >
                <Photo
                  image={{ ...post.image, alt: "" }}
                  sizes={layout.sizes}
                  className={cn("shrink-0 max-md:hidden", layout.photo)}
                />
                {/* Card paddings grow with the type from 1280 (`*-fluid-N`). */}
                <div
                  className={cn(
                    "flex flex-1 flex-col",
                    single
                      ? "md:justify-center md:px-10 md:pt-[26px] md:pb-[30px] lg:px-14 xl:px-fluid-56 xl:pt-fluid-26 xl:pb-fluid-30"
                      : layout.body,
                  )}
                >
                  <p className="text-micro text-muted md:mb-2.5 md:font-bold md:tracking-[2px] md:text-accent md:uppercase">
                    {/* Short meta ("Guide · 4 min") below the 1180px design canvas, the long label
                        ("… · 4 min læsning") from there, in every layout: one wording per screen
                        width, as on /blog ("FOREBYGGELSE · 3 MIN LÆSNING" wraps in three columns
                        narrower than the canvas's). */}
                    {kind}
                    {shortTime ? (
                      <span className="min-[73.75rem]:hidden">
                        {" · "}
                        <span className={time}>{shortTime}</span>
                      </span>
                    ) : null}
                    {longTime ? (
                      <span className="hidden min-[73.75rem]:inline">
                        {" · "}
                        <span className={time}>{longTime}</span>
                      </span>
                    ) : null}
                  </p>
                  {/* The single wide card's title grows 20 → 26px from 1280 (one step above the
                      excerpt's 18px at 1600), as the /blog featured card does; ≤ 1280 unchanged:
                      it is the wide layout with an excerpt, not a card in columns. Cards in columns
                      have the /blog card's title, `text-card-title` (19px, 19 → 22px from 1280). */}
                  <h3
                    className={cn(
                      "mt-1 font-heading text-[16px] leading-[1.4] text-balance text-heading md:mt-0",
                      single
                        ? "md:mb-[18px] md:text-h4 md:leading-[1.3] md:tracking-display xl:mb-fluid-18 xl:text-[length:clamp(20px,calc(-4px+1.875vw),26px)]"
                        : "md:mb-2.5 md:text-card-title md:leading-[1.35] md:tracking-[-.01em]",
                    )}
                  >
                    <Link href={blogPostHref(post.slug)} className="after:absolute after:inset-0 after:content-['']">
                      {post.title}
                    </Link>
                  </h3>
                  {single ? (
                    <p className="mb-[22px] max-w-[52ch] text-body leading-[1.75] text-muted max-md:hidden xl:mb-fluid-22">{post.excerpt}</p>
                  ) : null}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "self-start text-ui-sm font-semibold text-accent max-md:hidden",
                      !single && "mt-auto pt-1",
                    )}
                  >
                    {copy.posts.readArticle}{" "}
                    <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">→</span>
                  </span>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </Container>
  );
}
