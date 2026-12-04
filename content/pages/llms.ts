/**
 * /llms.txt (app/llms.txt/route.ts, built by lib/llms.ts): a plain-text map of the site for AI
 * assistants and their crawlers, in the format proposed at https://llmstxt.org (an H1 with the
 * name, a blockquote summary, then H2 sections of Markdown links). The owner, 2026-12-05: "skal vi
 * have en llm side?". Everything in it comes from the site itself (page titles and descriptions,
 * treatments with their short text and lowest price, clinics, practitioners, articles, contact), so
 * it never says more than the pages do and follows every change at the next build. Only the
 * headings and the two templates below are its own copy.
 *
 * Search engines do not use the file (Google has said it does not); it is for assistants that
 * read it. Not in the sitemap, and sent with `X-Robots-Tag: noindex` so it never shows up as a
 * search result of its own.
 */
// TODO: copy review (2026-12-05; headings only, the rest is the site's own copy)
export const llmsCopy = {
  pagesHeading: "Sider",
  /** One section per treatment category (content/navigation.ts → treatmentCategories). */
  categoryHeading: "Behandlinger: {category}",
  clinicsHeading: "Klinikker",
  practitionersHeading: "Behandlere",
  articlesHeading: "Artikler",
  contactHeading: "Kontakt",
  /** The llms.txt format's own name for links an assistant may skip: keep it in English. */
  optionalHeading: "Optional",
  /** After a treatment's short text, when it has a price ("Pris fra 1.599 kr."). */
  priceFrom: "Pris fra {price}.",
  phoneLabel: "Telefon",
  emailLabel: "E-mail",
} as const;
