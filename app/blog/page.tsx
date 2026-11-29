import type { Metadata } from "next";
import { BlogBrowser, type BlogEntry } from "@/components/blog/BlogBrowser";
import { BlogFilterScope } from "@/components/blog/BlogFilterScope";
import { FeaturedPost } from "@/components/blog/FeaturedPost";
import { NewsletterSignup } from "@/components/blog/NewsletterSignup";
import { PostCard } from "@/components/blog/PostCard";
import { postFilterSlugs } from "@/components/blog/postView";
import { Responsive } from "@/components/blog/Responsive";
import { Eyebrow } from "@/components/ui";
import { blogFilters, getFeaturedPost, sortedPosts } from "@/content/blog";
import { blogPage as copy } from "@/content/pages/blog";
import { pageMetadata } from "@/lib/metadata";

/** The share image is the featured article's photo. */
export const metadata: Metadata = pageMetadata(copy.meta, copy.path, getFeaturedPost().image);

/** /blog — design 6blog (desktop) / mbl (mobile). */
export default function BlogPage() {
  const featured = getFeaturedPost();
  const entries: BlogEntry[] = sortedPosts().map((post) => ({
    slug: post.slug,
    filters: postFilterSlugs(post),
    hideOnMobile: Boolean(post.hideInMobileList),
    featured: post.slug === featured.slug,
    card: <PostCard post={post} />,
  }));

  const hero = (
    <>
      <Eyebrow className="md:mb-3.5">{copy.hero.eyebrow}</Eyebrow>
      {/* Balanced: "Viden fra / Fillox-holdet", not a break at the brand name's hyphen. */}
      <h1 className="mt-4 font-heading text-[36px] leading-[1.08] tracking-display text-balance text-heading md:mt-0 md:mb-[18px] md:text-[52px] md:tracking-hero xl:text-h1-sm">
        {copy.hero.title}
      </h1>
      {/* Balanced too: two even lines, not "… hvad du kan / forvente." under the centred H1. */}
      <p className="mt-4 text-[16px] leading-[1.7] text-balance text-muted md:mx-auto md:mt-0 md:max-w-[52ch] md:text-[18px] md:leading-[1.75] xl:text-lead">
        <Responsive mobile={copy.hero.introShort} desktop={copy.hero.intro} />
      </p>
    </>
  );

  return (
    <>
      <BlogFilterScope filters={blogFilters}>
        <BlogBrowser hero={hero} filters={blogFilters} featured={<FeaturedPost post={featured} />} entries={entries} />
      </BlogFilterScope>
      <NewsletterSignup />
    </>
  );
}
