import { site } from "@/config/site";

/**
 * `https://fillox.dk/` → `fillox.dk`. The scheme is ignored: Netlify's `URL` is `http://fillox.dk`
 * until the domain's certificate exists (the project said so right after the domain was set,
 * 2026-12-04), and the go-live build runs before that.
 */
const host = (url: string | undefined) => {
  try {
    return new URL((url ?? "").trim()).host.toLowerCase();
  } catch {
    return "";
  }
};

/**
 * Whether search engines may index this build.
 *
 * On Netlify every build knows its context (`CONTEXT`) and the project's primary URL (`URL`).
 * Only a production build whose primary domain is the market's own domain (`site.url`) is
 * indexable. Until the domain moves, the site runs on `<project>.netlify.app`, and that copy (and
 * every deploy preview and branch deploy) must stay out of search, or Google would find a duplicate
 * of the live site: robots.txt then disallows everything (app/robots.ts) and every page carries
 * `noindex, nofollow` (app/layout.tsx).
 *
 * Go-live: after the domain is set as the project's primary domain, trigger a new production
 * deploy (README → "Domæneskiftet"); the build then sees `URL = site.url` and is indexable.
 * From then on the netlify.app host serves that same indexable build, so netlify.toml sends it on
 * to the domain with a 301 (all but /fonts/*, which the Gecko booking theme loads from there).
 *
 * Outside Netlify (local `npm run build`, `next start`) nothing changes: indexable.
 */
export const isIndexable: boolean = process.env.NETLIFY
  ? process.env.CONTEXT === "production" && host(process.env.URL) !== "" && host(process.env.URL) === host(site.url)
  : true;
