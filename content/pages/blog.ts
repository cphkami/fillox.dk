import type { Link } from "../types";
import { site } from "@/config/site";
import { routes } from "../routes";

/**
 * Copy for the blog:
 * - /blog overview (design 6blog desktop, mbl mobile)
 * - /blog/[slug] article (design 6art desktop, mar mobile)
 *
 * The posts themselves (titles, excerpts, bodies, categories, authors) live in
 * content/blog.ts; the filter chips are `blogFilters` there. Where the mobile design
 * shortens a text, the short version is in `*Short`. Link labels are stored without
 * arrows; components add the glyph. Strings marked `// TODO: copy review` are not in
 * the design.
 */

/** Route of the blog overview (the article route is `blogPostHref()` in content/blog.ts). */
const BLOG_PATH = routes.blog;

/** Query parameter that preselects a filter chip, e.g. /blog?kategori=filler. */
const FILTER_PARAM = "kategori";

/** Filter slug that shows every post (see `blogFilters`). */
const ALL_FILTER = "alle";

/** The newsletter note links to the privacy policy's newsletter section. */
const privacyHref = routes.privacyNewsletter;

/** Dates are ISO days ("2026-09-12"); format them as UTC so the day never shifts. */
const longDate = new Intl.DateTimeFormat(site.locale, {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const shortDate = new Intl.DateTimeFormat(site.locale, {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export const blogPage = {
  path: BLOG_PATH,
  filterParam: FILTER_PARAM,
  allFilter: ALL_FILTER,
  /** Overview link filtered to one category: "/blog?kategori=filler" ("alle" = the plain overview). */
  filterHref: (filterSlug: string) =>
    filterSlug === ALL_FILTER ? BLOG_PATH : `${BLOG_PATH}?${FILTER_PARAM}=${encodeURIComponent(filterSlug)}`,

  // TODO: copy review (not in the design). The title says what the blog is about ("Blog · Fillox"
  // said nothing); the description is the hero intro with the team, 70–160 characters.
  meta: {
    title: "Blog om behandlinger og efterpleje",
    description: "Ærlige svar om behandlinger, forløb og efterpleje fra Fillox-holdet, så du ved, hvad du kan forvente.",
  },

  hero: {
    eyebrow: "Blog",
    // TODO: copy review. The design's title ("Viden fra vores behandlere") and intro ("… skrevet af
    // de læger og sygeplejersker, der behandler dig") said practitioners wrote the posts; they are
    // signed "Fillox-holdet" (owner, 2026-11-25; `blogArticle.teamAuthor` below), so the title names
    // the team and the intro no longer says who wrote them. "resultater" is left out (the posts make
    // no result claims).
    title: "Viden fra Fillox-holdet",
    intro: "Ærlige svar om behandlinger, forløb og efterpleje, så du ved, hvad du kan forvente.",
    introShort: "Ærlige svar om behandlinger, forløb og efterpleje.",
  },

  filters: {
    // TODO: copy review (accessible name of the chip row; not in the design)
    label: "Filtrér artikler efter kategori",
  },

  featured: {
    cta: "Læs artiklen",
  },

  list: {
    title: "Seneste artikler",
    /** "7 artikler" / "1 artikel". */
    count: (n: number) => `${n} ${n === 1 ? "artikel" : "artikler"}`,
    readArticle: "Læs artiklen",
    showMore: "Vis flere artikler",
    /** Cards per "page" before "Vis flere artikler" (the 6blog grid shows 6). */
    pageSize: 6,
    // TODO: copy review (empty filter result; not in the design)
    empty: "Der er ingen artikler i denne kategori endnu.",
  },

  /** Short reading time on mobile and in compact lists: "4 min". */
  minutes: (n: number) => `${n} min`,

  /** Separator between meta parts: "Filler · Guide · 3 min læsning". */
  separator: " · ",

  newsletter: {
    // Design 6blog/mbl: "Få tips og tilbud i din indbakke" / "Få tips og tilbud" and "Én mail om måneden
    // med nye artikler og månedens tilbud. Ingen spam." Without offers: owner 2026-11-26, point 4 of the
    // pre-launch audit ("ret det med priser osv"); "månedens tilbud" is the "her og nu" offer that
    // VEJ nr. 9319 af 26/06/2013, pkt. 5.1, calls usaglig for health services
    // (https://www.retsinformation.dk/eli/retsinfo/2013/9319). The text is what the visitor consents
    // to (markedsføringsloven § 10), so it matches the footer (content/layout.ts → footer.newsletter)
    // and the privacy policy ("12. Nyhedsbrev").
    // Title and text: Alberte 2026-11-26 (forwarded by the owner), the footer's words (content/layout.ts
    // → footer.newsletter: "Få nyt fra Fillox" / "Tilmeld dig vores nyhedsbrev, og få seneste nyt om
    // vores behandlinger, produktnyheder og særlige invitationer."; "det seneste nyt": grammar). Was
    // "Få tips og nyheder i din indbakke" / "Én mail om måneden med nye artikler og gode råd om vores
    // behandlinger. Ingen spam." (the frequency and "Ingen spam" are not in her text). The mobile
    // versions are the same words: the description is what the visitor consents to, so it is not
    // shortened on a phone (components/blog/Responsive renders equal texts once).
    // TODO: copy review (2026-11-26, Alberte)
    title: "Få nyt fra Fillox",
    titleShort: "Få nyt fra Fillox",
    text: "Tilmeld dig vores nyhedsbrev, og få det seneste nyt om vores behandlinger, produktnyheder og særlige invitationer.",
    textShort: "Tilmeld dig vores nyhedsbrev, og få det seneste nyt om vores behandlinger, produktnyheder og særlige invitationer.",
    placeholder: "Din e-mail",
    submit: "Tilmeld",
    // TODO: copy review (field label, states and messages below are not in the design)
    emailLabel: "Din e-mail",
    formLabel: "Tilmeld nyhedsbrevet",
    sending: "Sender …",
    errors: {
      emailRequired: "Skriv din e-mail.",
      emailInvalid: "Tjek, at e-mailen er skrevet rigtigt.",
      submit: `Vi kunne ikke gennemføre din tilmelding. Prøv igen, eller skriv til os på ${site.contact.email}.`,
    },
    success: {
      title: "Tak for din tilmelding",
      text: "Du får den første mail, når næste nummer udkommer.",
    },
    /**
     * The receipt when the signup must be confirmed by e-mail first (the newsletter at Klaviyo on
     * a double opt-in list); as in the footer (content/layout.ts → footer.newsletter.successConfirm).
     */
    // TODO: copy review (2026-11-27): new text, not in the design. Owner 2026-11-27: "tanken er at
    // emails registerees måske direkte i klaviyo via nyhedsbrev".
    successConfirm: {
      title: "Tjek din indbakke",
      text: "Vi har sendt dig en mail. Klik på linket i den for at bekræfte din tilmelding.",
    },
    /** One line under the form (13px, muted): "… afmelde dig. Læs vores privatlivspolitik". */
    // TODO: copy review (not in the design; added so the signup links to the privacy policy)
    privacy: {
      text: "Vi bruger kun din e-mail til nyhedsbrevet, og du kan altid afmelde dig.",
      link: { label: "Læs vores\u00a0privatlivspolitik", href: privacyHref } satisfies Link,
      end: ".",
    },
    /**
     * Only when the newsletter's provider cannot take a plain form POST (config/site.ts →
     * forms.newsletter: Klaviyo, Formspree): shown without JavaScript and on a page that never
     * started; as in the footer (content/layout.ts → footer.newsletter.noScript). Not shown while
     * the provider is Netlify Forms or Formward.
     */
    // TODO: copy review (2026-11-27): new text, not in the design. Owner 2026-11-27: "tanken er at
    // emails registerees måske direkte i klaviyo via nyhedsbrev".
    noScript: {
      text: "Tilmeldingen virker kun med JavaScript slået til. Skriv til os på",
      link: { label: site.contact.email, href: site.contact.emailHref } satisfies Link,
      end: ", så tilmelder vi dig.",
    },
  },
};

export const blogArticle = {
  /** Desktop breadcrumb "Blog → Filler" (the category crumb links to the filtered overview). */
  blogCrumb: { label: "Blog", href: BLOG_PATH } satisfies Link,
  // TODO: copy review (accessible name of the breadcrumb; not in the design)
  breadcrumbLabel: "Brødkrumme",
  /** Mobile back link "‹ Alle artikler". */
  backLink: { label: "Alle artikler", href: BLOG_PATH } satisfies Link,

  /** "12. september 2026" (desktop byline, JSON-LD uses the ISO date). */
  formatDate: (iso: string) => longDate.format(new Date(iso)),
  /**
   * "12. sep. 2026" (mobile byline): the short month as the locale writes it, with its full stop,
   * like the review dates (lib/reviews.ts). The design wrote "12. sep 2026".
   */
  formatDateShort: (iso: string) => shortDate.format(new Date(iso)),

  /**
   * Inline booking card for posts that have no `body` yet (excerpt-only posts). Posts
   * with a body place their own `booking` block.
   */
  bookingEyebrow: "Behandlingen i artiklen",

  author: {
    writtenBy: "Skrevet af",
  },

  /**
   * The team as author: every post without an `authorSlug` (content/blog.ts) is signed
   * "Fillox-holdet" (owner, 2026-11-25). No person's portrait and no avatar: the bylines and the
   * author box show the name alone (the "OX" mark was removed at the owner's request, 2026-11-30).
   * Structured data names the organisation (site.name) as the author.
   */
  teamAuthor: {
    name: "Fillox-holdet",
    // TODO: copy review (one line in the author box, desktop only; not in the design)
    bio: "Vi skriver om behandlinger, forløb og efterpleje, så du ved, hvad du kan forvente.",
    // TODO: copy review
    link: { label: "Mød vores behandlere", href: routes.practitioners } satisfies Link,
  },

  related: {
    title: "Læs også",
    /** Cards on desktop (6art) and rows on mobile (mar) when a post has no curated list. */
    count: 3,
    countMobile: 2,
  },
};

export type BlogPageCopy = typeof blogPage;
export type BlogArticleCopy = typeof blogArticle;
