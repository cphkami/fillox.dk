/**
 * Every route of the site, in ONE place. Code and content link through this map and never
 * write a path literal, so a market with other URL slugs (fillox.no: /om-oss, /personvern …)
 * edits this file and renames the matching app/ folders.
 *
 * The app/ folder names are the real routes: `npm run check:market` (also run before every
 * build) fails when a value here has no app/<path>/page.tsx.
 *
 * Keep this file free of imports: config/site.ts and scripts/check-market.mjs read it.
 */

/** Id of the team section on the about page (linked as `${routes.about}#${aboutTeamAnchor}`). */
export const aboutTeamAnchor = "behandlere";

/**
 * Id of the newsletter section of the privacy policy (content/pages/legal.ts), linked from every
 * newsletter signup as `${routes.privacy}#${privacyNewsletterAnchor}`.
 */
export const privacyNewsletterAnchor = "nyhedsbrev";

const about = "/om-os";
const contact = "/kontakt";
const privacy = "/privatlivspolitik";

export const routes = {
  home: "/",
  treatments: "/behandlinger",
  /**
   * Landing page for men (the "For mænd" category). A static folder, app/behandlinger/for-maend,
   * which wins over app/behandlinger/[slug]; no treatment may take the slug "for-maend"
   * (npm run check:market fails when a static page shadows a collection slug).
   */
  men: "/behandlinger/for-maend",
  /**
   * "Filler hos Fillox", the fillers category's own page (content/pages/fillers.ts; Alberte
   * 2026-11-26: "Opret Filler som underside under Behandlinger"). A static folder like `men`, so no
   * treatment may take the slug "fillers".
   */
  fillers: "/behandlinger/fillers",
  /** "Ny hos Fillox?": the guide for first-time visitors (content/pages/new-here.ts). */
  newHere: "/ny-hos-fillox",
  practitioners: "/behandlere",
  prices: "/priser",
  /**
   * "Finansiering med Sundhed+" (content/pages/financing.ts; the owner, 2026-12-03: "lave en hele
   * side med det"), linked from the footer, the /priser box and the "Priser" dropdown. The legacy
   * fillox.dk address: it redirected to the /priser box until that day.
   */
  financing: "/finansiering",
  clinics: "/klinikker",
  about,
  /** Team section on the about page. */
  aboutTeam: `${about}#${aboutTeamAnchor}`,
  contact,
  /**
   * Thank-you page after the contact form WITHOUT JavaScript: where public/__kontakt-sendt.html
   * forwards (Netlify Forms) and where Formward redirects (lib/forms.ts → formPost). Not reached
   * while the form is at Formspree, which is only ever sent with JavaScript.
   */
  contactThanks: `${contact}/tak`,
  blog: "/blog",
  booking: "/booking",
  terms: "/handelsbetingelser",
  privacy,
  /** Newsletter section of the privacy policy (what the signups link to). */
  privacyNewsletter: `${privacy}#${privacyNewsletterAnchor}`,
  /**
   * Thank-you page after the newsletter signup WITHOUT JavaScript (the Netlify Forms target
   * public/__nyhedsbrev-tilmeldt.html forwards here; Formward redirects here: lib/forms.ts →
   * formPost). noindex, not in the sitemap.
   */
  newsletterThanks: "/nyhedsbrev/tak",
  jobs: "/ledige-stillinger",
  creator: "/content-creator",
} as const;

export type RouteKey = keyof typeof routes;
