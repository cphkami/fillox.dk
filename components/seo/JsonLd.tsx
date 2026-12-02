import { site } from "@/config/site";
import type { FaqItem } from "@/content/types";

/** Absolute URL on the market's domain (config/site.ts → url) for a site path. */
export function absoluteUrl(path: string): string {
  return new URL(path, site.url).toString();
}

/** schema.org BreadcrumbList for a page's crumbs, in order (hrefs are made absolute). */
export function breadcrumbList(crumbs: { label: string; href: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.label,
      item: absoluteUrl(crumb.href),
    })),
  };
}

/** Word joiners (U+2060): a line-break hint for the page ("12–⁠24 timer"), not text. */
const WORD_JOINER = /⁠/g;

/**
 * schema.org Question for an FAQ item (an FAQPage's `mainEntity`): the treatment pages, the men's
 * page and /ny-hos-fillox map their FAQ items with it. The structured data gets the plain text,
 * without the answers' word joiners.
 */
export function faqQuestion(item: FaqItem) {
  return {
    "@type": "Question",
    name: item.question.replace(WORD_JOINER, ""),
    acceptedAnswer: { "@type": "Answer", text: item.answer.replace(WORD_JOINER, "") },
  };
}

/**
 * Structured data as a `<script type="application/ld+json">`. "<" is escaped, so no string in
 * the data can close the script element.
 */
export function JsonLd({ data }: { data: object }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
