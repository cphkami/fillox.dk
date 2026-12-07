/**
 * Security headers on every response: the ONE list of names and values.
 *
 * Two places send them, because on Netlify neither reaches every response:
 * - next.config.ts → headers() sends them on everything the Next.js server answers: pages,
 *   robots.txt, sitemap.xml, the manifest and 404s (on Netlify: the server handler). Not on the
 *   308s of next.config.ts → redirects(): Next.js deliberately drops config headers on its own
 *   redirects (next/dist/server/lib/router-utils/resolve-routes.js returns `resHeaders: null`).
 *   Harmless: a redirect renders no document, and without a Referrer-Policy on it the browser
 *   keeps the policy of the page that linked; on Netlify the redirect still gets Netlify's own
 *   HSTS and nosniff.
 * - netlify.toml → [[headers]] for "/*" sends them on what Netlify's CDN serves without the
 *   server: public/ files (/images/*, /brand/*), /_next/static/* and /_next/image (Image CDN).
 *   netlify.toml cannot import this file, so it repeats the values; `npm run check:market` (rule
 *   15, also before every build) fails when the two differ in any name or value.
 * Change a value here AND in netlify.toml, then run `npm run check:market`.
 *
 * No imports: next.config.ts imports this file by relative path, and check:market reads it
 * without a build step.
 *
 * - HSTS as the old WordPress site sent it (fillox.dk is on the preload list).
 * - X-Frame-Options / frame-ancestors: only fillox.dk may frame its own pages.
 * - Permissions-Policy turns off what no page uses. Leave `payment` and
 *   `publickey-credentials-get` alone: the Gecko booking iframe (and its card payment) may need them.
 * - The CSP ships as Report-Only first (violations appear in the browser console, nothing is
 *   blocked). The site loads nothing from other hosts except Gecko on /booking: Gecko's iframe.js
 *   (script), its calendar iframe (with an inline onload handler, hence 'unsafe-inline' next to
 *   Next's own inline scripts) and, in the booking flow, the payment pages Gecko may open inside
 *   that iframe (Nets Easy / OnPay). After a full test booking incl. the payment step in Safari,
 *   Chrome and Firefox without violations, change `cspHeaderName` below to
 *   "Content-Security-Policy" and rename the key in netlify.toml the same way (README → "Efter
 *   lancering"). fillox.no (TIMMA): frame-src https://bestill.timma.no instead of Gecko's hosts,
 *   and no Gecko script host (check:market compares the hosts with config/site.ts → booking).
 * - Measurement, only after cookie consent (config/site.ts → analytics, components/consent): the
 *   hosts a Google tag / GA4 with Google Ads and a Meta Pixel need (the tags the clinic used on the
 *   old site; the container is GTM-NZFBQ6MG since 2026-12-07), nothing else.
 *   · Google Tag Manager + GA4 (Google signals and Ads link on) + Conversion Linker, as Google's CSP
 *     guide lists them for "Google tag / GA4": script www.googletagmanager.com; img and connect
 *     *.google-analytics.com, *.g.doubleclick.net, *.google.com, *.google.dk (Google lists each
 *     ccTLD; the audience is Denmark), www.googletagmanager.com; connect also
 *     pagead2.googlesyndication.com; frame www.googletagmanager.com. Plus, in img and connect,
 *     ad.doubleclick.net and www.googleadservices.com: the GA4 tag's own endpoint table (gtag.js,
 *     checked 2026-11-25) calls them with the Ads link on ("/ccm/s/collect",
 *     "/ccm/conversion"); "*.g.doubleclick.net" does not match ad.doubleclick.net.
 *   · Meta Pixel (in GTM-NZFBQ6MG Meta's template, 2026-12-07; a Custom HTML tag before, hence
 *     'unsafe-inline'), behind ad consent: script connect.facebook.net (fbevents.js,
 *     /signals/config), connect connect.facebook.net (telemetry) and www.facebook.com, img
 *     www.facebook.com (/tr), form-action www.facebook.com (fbevents' form POST fallback to /tr); the
 *     template's Conversions API parameter builder from cdn.jsdelivr.net or unpkg.com (that path only).
 *   A new tag in the container (Hotjar, TikTok, Google Ads remarketing …) needs its hosts here (and
 *   in netlify.toml) AND a line in the cookie list (content/consent.ts) with a new consentVersion.
 * - Forms (config/site.ts → forms; lib/forms.ts sends; config/formProviders.ts has the hosts):
 *   exactly what the providers in use need, and nothing for the others.
 *   · Netlify Forms (both forms today): nothing. The fetch goes to /__forms.html and the
 *     plain POST without JavaScript to a static file, both 'self'.
 *   · Formspree (the contact form from 2026-11-27 to 2026-12-04, the owner's temporary choice):
 *     "https://formspree.io" in connect-src only. The form is sent with fetch and never as a
 *     plain POST (that would end on Formspree's own page, with Google's tag and a cookie), so
 *     formspree.io is NOT in form-action.
 *   · Formward: "https://forms.formward.eu" in connect-src (the fetch) AND in form-action (the
 *     plain POST without JavaScript goes straight to the endpoint, which redirects back to 'self').
 *   · Klaviyo (newsletter): "https://a.klaviyo.com" in connect-src only (its call needs JavaScript,
 *     so there is no plain POST).
 *   This module cannot import the config, so the sources are written out in the two lists below
 *   (and in netlify.toml) when a form changes provider: check:market (rules 15 and 21) fails with
 *   the line to add while a provider in use is missing, and while a provider no form uses is
 *   still listed. When the newsletter leaves Netlify Forms (README → "Formularerne væk fra
 *   Netlify"), its provider's source is added here. Klaviyo's host for an account in its EU
 *   environment is not documented: if it differs, it changes here with
 *   config/formProviders.ts → klaviyo.origin.
 */

export type SecurityHeader = { key: string; value: string };

/** Report-only until the launch-week test booking is clean (see above). */
export const cspHeaderName = "Content-Security-Policy-Report-Only";

/** CSP directives in the order they are sent; each value is the directive's source list. */
export const cspDirectives: Record<string, string[]> = {
  "default-src": ["'self'"],
  "script-src": [
    "'self'",
    "'unsafe-inline'",
    "https://filloxdanmark.app4.geckobooking.dk", // Gecko's iframe.js (config/site.ts → booking.geckoHost)
    "https://www.googletagmanager.com",
    "https://connect.facebook.net",
    // The Meta Pixel template in GTM-NZFBQ6MG (2026-12-07) loads Meta's Conversions API parameter
    // builder from a public CDN (unpkg as its fallback): that package's path only.
    "https://cdn.jsdelivr.net/npm/meta-capi-param-builder-clientjs/",
    "https://unpkg.com/meta-capi-param-builder-clientjs/",
  ],
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": [
    "'self'",
    "data:",
    "blob:",
    "https://www.googletagmanager.com",
    "https://*.google-analytics.com",
    "https://*.g.doubleclick.net",
    "https://*.google.com",
    "https://*.google.dk",
    "https://ad.doubleclick.net",
    "https://www.googleadservices.com",
    "https://www.facebook.com",
  ],
  "font-src": ["'self'"],
  "connect-src": [
    "'self'",
    "https://www.googletagmanager.com",
    "https://*.google-analytics.com",
    "https://*.g.doubleclick.net",
    "https://*.google.com",
    "https://*.google.dk",
    "https://ad.doubleclick.net",
    "https://www.googleadservices.com",
    "https://pagead2.googlesyndication.com",
    "https://connect.facebook.net",
    "https://www.facebook.com",
    // Form providers in use (see "Forms" above): none outside 'self' since 2026-12-04 (both forms
    // at Netlify Forms; the contact form was at Formspree, "https://formspree.io", until then).
  ],
  "frame-src": [
    "https://*.geckobooking.dk", // the Gecko calendar
    "https://checkout.dibspayment.eu", // Nets Easy, inside the Gecko iframe
    "https://onpay.io",
    "https://*.onpay.io",
    "https://www.googletagmanager.com",
  ],
  // + a form provider that takes the plain POST without JavaScript (Formward); none today
  // (Formspree is never posted to without JavaScript, so it does not belong here).
  "form-action": ["'self'", "https://www.facebook.com"],
  "frame-ancestors": ["'self'"],
  "base-uri": ["'self'"],
  "object-src": ["'none'"],
};

/** "default-src 'self'; script-src 'self' …" */
export const contentSecurityPolicy = Object.entries(cspDirectives)
  .map(([directive, sources]) => [directive, ...sources].join(" "))
  .join("; ");

/** Every header, in the order netlify.toml lists them. */
export const securityHeaders: SecurityHeader[] = [
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Not "no-referrer" or "same-origin" while a form is at Formspree or Formward. Formspree's
  // "Restrict to Domain" reads the Referer header and files a post without one as spam;
  // Formward's plain POST without JavaScript would carry `Origin: null`
  // (config/formProviders.ts → formspree, formward; check:market rule 21).
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: cspHeaderName, value: contentSecurityPolicy },
];
