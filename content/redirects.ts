/**
 * Permanent (308) redirects from the legacy WordPress fillox.dk URLs to the new
 * routes, so rankings and inbound links survive the switch. Used by
 * next.config.ts → redirects().
 *
 * Source list: https://fillox.dk/wp-sitemap.xml (pages + users sitemaps, fetched
 * 2026-09-30) plus links found in the live menus and a few known old slugs.
 * Paths that exist unchanged in the new site are NOT redirected:
 * /, /priser, /booking, /om-os, /kontakt, /handelsbetingelser, /privatlivspolitik and /finansiering
 * (a page again since 2026-12-03). check:market rule 25 fails when a redirect would shadow a page.
 *
 * Trailing slashes: sources are written without one. next.config.ts registers
 * each rule both with and without the trailing slash (and turns off Next's own
 * slash-stripping redirect), so /fillers/lip-filler/ → /behandlinger/lip-filler
 * is a single 308 hop.
 *
 * Keep this file dependency-free: next.config.ts imports it directly.
 */

export type LegacyRedirect = {
  /** Legacy path (Next.js path-to-regexp syntax), no trailing slash. */
  source: string;
  /** New route. May include a #fragment: category anchors on /behandlinger, price cards on /priser. */
  destination: string;
  /** Legacy page title / reason, for reviewers. */
  note?: string;
};

export const legacyRedirects: LegacyRedirect[] = [
  /* ------------------------------------------------------------- Fillers */
  // The overview and the areas that were only on /priser go to the fillers page and the three filler
  // pages created on 2026-11-26 (Alberte, forwarded by the owner: "Opret Filler som underside under
  // Behandlinger", "marionetlinjer og nasolabiale folder under Linjer og folder", "ansigtskonturering
  // under Fillox Signatur"). Was: /behandlinger#fillers and /priser#fillers.
  { source: "/fillers", destination: "/behandlinger/fillers", note: "Fillers (oversigt)" },
  { source: "/fillers/lip-filler", destination: "/behandlinger/lip-filler", note: "Lip Filler" },
  { source: "/fillers/kindben", destination: "/behandlinger/kindben", note: "Kindben" },
  { source: "/fillers/kaebelinje", destination: "/behandlinger/kaebelinje", note: "Kæbelinje" },
  { source: "/fillers/tear-trough", destination: "/behandlinger/tear-trough", note: "Tear Trough" },
  { source: "/fillers/naesekorrektion", destination: "/behandlinger/naesekorrektion", note: "Næsekorrektion" },
  { source: "/fillers/ansigtskonturering", destination: "/behandlinger/ansigtskonturering", note: "Ansigtskonturering (Fillox Signatur)" },
  { source: "/fillers/ansiktskulpturering", destination: "/behandlinger/ansigtskonturering", note: "Gammel slug for ansigtskonturering" },
  { source: "/fillers/nasolabiale-linjer", destination: "/behandlinger/linjer-og-folder", note: "Nasolabiale folder (Linjer og folder)" },
  { source: "/fillers/marionettelinjer", destination: "/behandlinger/linjer-og-folder", note: "Marionetlinjer (Linjer og folder)" },
  { source: "/fillers/marionette-linjer", destination: "/behandlinger/linjer-og-folder", note: "Gammel slug for marionettelinjer" },
  { source: "/fillers/haender", destination: "/behandlinger/fillers", note: "Hænder (ikke i nyt udbud)" },
  { source: "/fillers/faq-om-fillers-behandling", destination: "/behandlinger/fillers", note: "FAQ om fillers" },

  /* ----------------------------------------------------- Rynkebehandling */
  { source: "/rynkebehandling", destination: "/behandlinger/rynkebehandling", note: "Rynkebehandling med Botox" },
  {
    source: "/ovrige-botox-behandlinger",
    destination: "/behandlinger/andre-behandlingsmuligheder",
    note: "Øvrige Botox behandlinger",
  },

  /* ------------------------------------------------------- Hudforbedring */
  { source: "/hudforbedring", destination: "/behandlinger#hudforbedring", note: "Hudforbedring (oversigt)" },
  { source: "/hudforbedring/infini-microneedling", destination: "/behandlinger/microneedling", note: "Infini Microneedling" },
  { source: "/hudforbedring/infini-microneedling-copy", destination: "/behandlinger/signatur-ansigtsbehandling", note: "Signatur behandling" },
  { source: "/hudforbedring/prf-behandling", destination: "/behandlinger/prf-hud", note: "PRF-behandling" },
  { source: "/hudforbedring/belotero-revive", destination: "/behandlinger/skinbooster", note: "Belotero Revive (skinbooster)" },
  { source: "/hudforbedring/hyalual-electri", destination: "/behandlinger/skinbooster", note: "Hyalual Electri (skinbooster)" },
  { source: "/hudforbedring/xela-rederm", destination: "/behandlinger/skinbooster", note: "Xela Rederm (skinbooster)" },
  { source: "/hudforbedring/kemisk-peeling", destination: "/behandlinger/signatur-ansigtsbehandling", note: "Peeling (del af Signatur)" },
  // Two old URLs search engines still listed on 2026-12-05 (crawl check after launch), not in the
  // WordPress sitemap: prp-behandling was itself a 301 to /hudforbedring/prf-behandling/ on the old
  // site; prx-t33 (a peel) was already a 404 there, so it goes where the old peeling page goes.
  { source: "/hudforbedring/prp-behandling", destination: "/behandlinger/prf-hud", note: "PRP-behandling (gammel 301 til PRF-behandling)" },
  { source: "/hudforbedring/prx-t33", destination: "/behandlinger/signatur-ansigtsbehandling", note: "PRX-T33 (peeling; som kemisk peeling)" },
  { source: "/prf-hudbehandling", destination: "/behandlinger/prf-hud", note: "PRF hudbehandling" },
  { source: "/prp-hudbehandling", destination: "/behandlinger/prf-hud", note: "Gammel slug (PRP)" },
  { source: "/morpheus8", destination: "/behandlinger/microneedling", note: "Morpheus8 (ikke i nyt udbud; nærmeste er microneedling)" },
  { source: "/hudpleje", destination: "/behandlinger/signatur-ansigtsbehandling", note: "Dr. Dennis Gross hudpleje" },

  /* --------------------------------------------------------- Skinbooster */
  { source: "/skinbooster", destination: "/behandlinger/skinbooster", note: "Skinbooster" },
  { source: "/skinbooster/profhilo", destination: "/behandlinger/profhilo", note: "Profhilo" },
  { source: "/skinbooster/ejal-40", destination: "/behandlinger/skinbooster", note: "Ejal 40" },
  { source: "/skinbooster/sunekos", destination: "/behandlinger/skinbooster", note: "Sunekos" },
  { source: "/skinbooster/v20", destination: "/behandlinger/skinbooster", note: "V20" },
  { source: "/skinbooster/v5", destination: "/behandlinger/skinbooster", note: "V5" },

  /* ---------------------------------------------------- Hår & hårfjerning */
  { source: "/harfjerning", destination: "/behandlinger/laser-harfjerning", note: "Hårfjerning" },
  { source: "/prf-mod-hartab", destination: "/behandlinger/prf-har", note: "PRF mod hårtab" },
  { source: "/prp-mod-hartab", destination: "/behandlinger/prf-har", note: "Gammel slug (PRP)" },

  /* --------------------------------------------------------------- Øvrige */
  { source: "/tradloft", destination: "/behandlinger", note: "Trådløft (ikke i nyt udbud)" },
  { source: "/medlem", destination: "/priser", note: "Medlemskab (ikke i nyt site)" },
  { source: "/om-os/kontrol-eftertjek", destination: "/priser#konsultation", note: "Kontrol – eftertjek → kortet Konsultation & kontrol" },
  { source: "/om-oss", destination: "/om-os", note: "Norsk stavemåde" },
  { source: "/author/:slug", destination: "/blog", note: "WordPress forfatterarkiver" },
  { source: "/wp-sitemap.xml", destination: "/sitemap.xml", note: "WordPress sitemap" },
  { source: "/sitemap_index.xml", destination: "/sitemap.xml", note: "Yoast sitemap-sti" },
  // The old index's two sub-sitemaps → the old URLs (public/legacy-sitemap.xml), so crawlers that
  // refetch them find the redirects above. Remove with that file, ~3 months after launch.
  { source: "/wp-sitemap-posts-page-1.xml", destination: "/legacy-sitemap.xml", note: "WordPress-sitemap (sider)" },
  { source: "/wp-sitemap-users-1.xml", destination: "/legacy-sitemap.xml", note: "WordPress-sitemap (forfattere)" },
  { source: "/feed", destination: "/blog", note: "WordPress RSS-feed (standard-sti)" },
  { source: "/comments/feed", destination: "/blog", note: "WordPress kommentar-feed" },
  { source: "/blog/feed", destination: "/blog", note: "RSS-feed under /blog" },

  /* ----------------- Well-known paths some clients request without a <link> */
  // The touch icon is app/apple-icon.png (linked from every page as /apple-icon.png).
  { source: "/apple-touch-icon.png", destination: "/apple-icon.png", note: "Touch-ikon (standardsti)" },
  { source: "/apple-touch-icon-precomposed.png", destination: "/apple-icon.png", note: "Touch-ikon (ældre iOS)" },

  /* ------------------ Norske stier, som det gamle danske site linkede til */
  { source: "/filler/leppefiller", destination: "/behandlinger/lip-filler" },
  { source: "/filler/kinnben", destination: "/behandlinger/kindben" },
  { source: "/filler/kjevelinje", destination: "/behandlinger/kaebelinje" },
  { source: "/filler/tear-trough", destination: "/behandlinger/tear-trough" },
  { source: "/filler/nesekorreksjon", destination: "/behandlinger/naesekorrektion" },
  { source: "/filler/nasolabiale-linjer", destination: "/behandlinger/linjer-og-folder" },
  { source: "/filler/ansiktskulpturering", destination: "/behandlinger/ansigtskonturering" },
  { source: "/filler-oslo/hender", destination: "/behandlinger/fillers" },

  /* ------------- Pages of this site that were shown in previews and later merged (2026-10) */
  // Replaced by the owner's two pages (content/treatments.ts); the anchors are sections of
  // /behandlinger/andre-behandlingsmuligheder. Traptox and Botox for mænd have no section of their own.
  { source: "/behandlinger/botox", destination: "/behandlinger/rynkebehandling", note: "Botox (preview)" },
  { source: "/behandlinger/botox-for-maend", destination: "/behandlinger/rynkebehandling", note: "Botox for mænd (preview)" },
  { source: "/behandlinger/lip-flip", destination: "/behandlinger/andre-behandlingsmuligheder#lip-flip", note: "Lip flip (preview)" },
  { source: "/behandlinger/gummy-smile", destination: "/behandlinger/andre-behandlingsmuligheder#gummy-smile", note: "Gummy smile (preview)" },
  { source: "/behandlinger/hyperhidrose", destination: "/behandlinger/andre-behandlingsmuligheder#svedtendens", note: "Hyperhidrose (preview)" },
  { source: "/behandlinger/traptox", destination: "/behandlinger/andre-behandlingsmuligheder", note: "Traptox (preview)" },

  /* ---------------------------------------- Behandlere, der ikke længere er i Fillox */
  // Their profiles were on the previews; an old link lands on the team page (routes.practitioners,
  // written out: this file stays dependency-free; /om-os#behandlere until 2026-12-04).
  { source: "/behandlere/maria", destination: "/behandlere", note: "Maria er stoppet i Fillox (2026-11-25)" },
  { source: "/behandlere/kubra", destination: "/behandlere", note: "Kubra er stoppet i Fillox (2026-11-25)" },
];
