# Fillox.dk

Marketingsitet for Fillox Danmark: behandlinger, priser, klinikker, behandlere, blog og
online booking. Bygget ud fra Claude Design-filen **"Fillox Signature v2"** (Bold & Bordeaux,
designmanual 2026 — kilden ligger i `design-reference/`), i Anettes farver fra 10. oktober 2026:
offwhite baggrund, Lys Rosa og plum, med lidt sandbeige (se `ARCHITECTURE.md` → "Design tokens").

Søsterrepoet `fillox-no` (fillox.no) laves ud fra dette repo ved at bytte markedsdata ud —
se [Rebranding til fillox.no](#rebranding-til-filloxno). Arkitekturen og reglerne for koden
står i `ARCHITECTURE.md`.

## Stack

- **Next.js 16** (App Router, React 19, TypeScript) — alle sider genereres statisk
- **Tailwind CSS v4** — design-tokens i `app/globals.css`
- **Netlify** — hosting (`netlify.toml`, Next.js-runtime)
- **Formularer** — kontaktformular og nyhedsbrev sendes til den udbyder, der står i
  `config/site.ts` → `forms` (ingen backend). I dag: begge hos Netlify Forms, og hver besked fra
  kontaktformularen sendes videre på mail til kontakt@fillox.dk (se "Kontaktformularen via Netlify")
- **Gecko Booking** — online booking på `/booking` (TIMMA understøttes til fillox.no)
- **Cookiebanner + Google Tag Manager** — statistik og marketing indlæses først efter samtykke
  (se "Cookiebanner og måling")

Ingen database og ingen miljøvariabler.

## Lokal udvikling

```bash
npm install
npm run dev              # http://localhost:3000
```

I `npm run dev` har hver side en rund **Farver**-knap nederst til højre: skift farverne live,
se kontrasten (AA ✓/✗), og tryk "Kopiér farver" for at sende ændringerne videre. Ændringerne
gemmes kun i din browser; de rigtige farver ændres i `app/globals.css`. Knappen findes ikke i
det byggede site (se `ARCHITECTURE.md` → "Colour tuner").

Tjek før commit:

```bash
npx tsc --noEmit         # typer
npm run lint             # ESLint
npm run check:market     # markedsdata hænger sammen (se nedenfor)
npm run build            # kører check:market først (prebuild)
```

**Al tekst og alle markedsdata ligger i `content/**` og `config/site.ts`** — aldrig i
`components/` eller `app/`. Skal en tekst, pris, adresse eller et link ændres, er det dér.

`npm run check:market` stopper buildet, hvis:

- en rute i `content/routes.ts` ikke har en `app/<sti>/page.tsx` (eller omvendt), eller en
  redirect i `content/redirects.ts` peger på en side, der ikke findes (eller på en fil, sitet ikke
  serverer: `/sitemap.xml`, et ikon i `app/` eller en fil i `public/`, fx `/legacy-sitemap.xml`);
- en redirect eller en prisrække (`content/prices.ts` → `treatmentSlug` / `treatmentAnchor`) peger
  på en behandling, der ikke findes, eller på et `#anker`, som siden ikke har (afsnit og kort på
  de lange behandlingssider, fx `/behandlinger/andre-behandlingsmuligheder#lip-flip`);
- en formular, der ligger hos Netlify Forms (`config/site.ts` → `forms`), ikke er erklæret i
  `public/__forms.html`, filen erklærer en formular, der er flyttet væk fra Netlify (eller en, der
  ikke findes), eller `public/__kontakt-sendt.html` / `public/__nyhedsbrev-tilmeldt.html` ikke
  sender videre til deres takkeside (`routes.contactThanks` / `routes.newsletterThanks`);
- en formulars udbyder mangler eller er skrevet forkert (regel 21): et Formward-endpoint skal være
  `https://forms.formward.eu/f/<formular-id>`, og hver formular skal have sit eget; Klaviyo (kun nyhedsbrevet) skal have den offentlige
  nøgle på 6 tegn (aldrig en privat nøgle) og et liste-id; og CSP'en skal tillade præcis de
  udbydere, der er i brug (`connect-src`, for Formward også `form-action`), og ingen andre;
- booking-udbyderen mangler id'er (TIMMA: `timmaId` på hver åben klinik);
- en åben kliniks adresse eller åbningstider ikke kan læses ind i de strukturerede data
  (sidste adresselinje skal være `<postnr> <by>`, tider som `10–20`, dag-labels i
  `content/seo.ts` → `openingDays`; en lukket dag, `{ days: "Søn", hours: "lukket", closed: true }`,
  skal have et kendt dag-label og ingen åbningstid samme dag);
- et udgivet blogindlæg eller en filterknap på `/blog` nævner Botox, det aktive stof eller et
  andet mærke af det (adresse, titel, uddrag, kategori, tags, billede, overskrifter, bookingkort,
  links), eller et indlæg viser et bookingkort (med "fra"-pris) til rynkesiderne;
- Botox eller et andet mærke af stoffet står i en menu, en kategori, et priskort, en behandlings
  navn, titel, overskrift, intro, korttekst, metatekst eller alt-tekst eller på fillersiden (regel
  19), eller hyaluronidase/Hyalase eller lidocain står i prislisten, behandlingsteksterne,
  behandlerteksterne, sidernes tekster eller et udgivet indlæg (regel 18). Undtaget er præcis de
  steder, du har accepteret (se "Kendt § 66-risiko, som du har accepteret");
- en tekst i `content/` (undtagen de gamle adresser i `content/redirects.ts`) eller
  `config/site.ts` nævner FDA (du, 27/11-2026: "det dropper vi"), fillermærkerne Juvéderm og
  Belotero (Alberte: Revanesse® er det eneste fillermærke) eller Infini (microneedling er med Dr. Pen
  siden 2/12-2026) (regel 20);
- sikkerheds-headerne i `netlify.toml` ikke er præcis dem i `config/securityHeaders.ts` (navne og
  værdier), en anden `[[headers]]`-blok også sætter en af dem, `next.config.ts` → `headers()`
  (som scriptet kører) ikke sender præcis den liste på `/:path*` (eller sætter en af dem på en
  anden sti), eller CSP'en ikke tillader booking-udbyderen (Geckos script og kalender, eller
  TIMMA-siden) og, med en GTM-container, `www.googletagmanager.com`;
- en behandler (`content/team.ts`) uden foto har en profilside, et delingsbillede eller et
  priskort, eller en behandler med profilside mangler foto (filen i `public/`), delingsbillede
  eller sin række i ansigtstabellen (`faces`);
- en behandlers `clinicSlugs` (det eneste sted, der står, hvor hun eller han arbejder) nævner en
  klinik, der ikke findes eller ikke er åben, en behandler ingen klinik har (undtagen dem i
  `clinicsUnknown`, i dag ingen), en tekst om behandleren (kort, profil, "Din behandler" på
  behandlingssiderne) nævner en anden klinik (også med små bogstaver, med eller uden mellemrum som
  "City 2", eller som "Frb" eller "Taastrup"), eller profilen ikke har kortet med klinikkerne
  ("Klinik" / "Klinikker", "Arbejder i" indtil 4/12-2026);
- der står æ, ø eller å i en streng i `app/`, `components/` eller `lib/` (tekst hører til i
  `content/`; udviklerværktøjet i `components/dev/` er undtaget);
- skinbooster-behandlingsbilledet står andre steder end øverst på Skinbooster, eller billedet af
  kvinden med håndspejlet andre steder end øverst på Lip filler og på ét forsidekort (regel 23);
- en behandlingsside (ikke de lange sider) ikke har sine egne fire faktakort, eller de to første
  ikke hedder det samme som på de andre sider ("Pris", "Varighed") (regel 24);
- en gammel adresse i `content/redirects.ts` sender videre fra en side, der findes (regel 25);
- "Relaterede behandlinger" (`relatedTreatmentSlugs`) nævner en behandling, der ikke findes, siden
  selv, den samme to gange eller mere end tre, står på en lang side, eller en behandling uden for
  rynkebehandling ikke står i noget sæt; eller fillersidens "Fra bloggen" nævner en artikel, der
  ikke findes eller er sat på pause (regel 26).

Klinikker uden Gecko-kalender-id vises som en note (ikke en fejl), og det samme gør
Trustpilot-tallene i `config/site.ts`, når `trustpilot.checked` er mere end 60 dage gammel, og
formularer, der stadig ligger hos Netlify Forms ("forms still at Netlify Forms …") eller hos
Formspree ("… form at Formspree, Inc. …"): se "Formularerne væk fra Netlify". **Ingen
formularudbyder stopper længere et build**, heller ikke det, der går live (indtil 27/11-2026
fejlede det build, hvis en formular lå hos Netlify Forms). Med Klaviyo som udbyder minder en note
om, at Klaviyo gemmer i USA, og om hvilken tilmelding (`optIn`: dobbelt eller enkelt) der står i
`config/site.ts`. Når nyhedsbrevet har forladt Netlify, minder en note om, at
privatlivspolitikkens afsnit 12 endnu ikke navngiver det værktøj, der sender nyhedsbrevet.

## Deploy til Netlify

`netlify.toml` bygger med `npm run build` (inkl. `check:market`) og udgiver `.next` med
Netlifys Next.js-runtime. Ingen miljøvariabler at sætte i Netlify: Node-versionen står i
`netlify.toml` (`NODE_VERSION = "22"`; Next 16 kræver Node ≥ 20.9, se `engines` i `package.json`).

Sikkerheds-headers (HSTS som det gamle site, `X-Content-Type-Options`, `Referrer-Policy`,
`X-Frame-Options`, `Permissions-Policy` og en Content-Security-Policy, der i første omgang kun
rapporterer: `Content-Security-Policy-Report-Only`, se "Efter lancering") står ét sted:
`config/securityHeaders.ts`. `next.config.ts` → `headers()` sender dem på alt, Next.js-serveren
svarer: sider, robots.txt, sitemap.xml, manifestet og 404-siden (de svar når Netlifys `[[headers]]`
ikke). `netlify.toml` gentager samme liste for de filer, Netlifys CDN selv leverer (billeder i
`public/`, `/_next/static`, `/_next/image`). **Ret altid i begge filer**: `npm run check:market`
(også før hvert build) fejler, hvis et navn eller en værdi afviger. De gamle URL'ers
308-videresendelser får ingen headers fra Next.js (det gør Next.js bevidst); det er uskadeligt, og
Netlify sætter selv HSTS og nosniff på dem.

CSP'en (`config/securityHeaders.ts` → `cspDirectives`) tillader kun Gecko (script +
kalender-iframe), de betalingssider, Gecko kan åbne i iframen (Nets Easy, OnPay), og værterne for
taggene i GTM-containeren (Google Tag Manager, Google Analytics, Google Ads, Meta Pixel; de indlæses
kun efter samtykke) og `https://formspree.io` (kontaktformularen sendes dertil). En formular hos
Netlify Forms kræver intet; flyttes en formular til en anden udbyder, skal dens vært med, og den
gamle ud (`check:market` siger hvilken og hvor, se "Formularer"). Lægger I et nyt tredjepartsscript, en ny iframe eller et nyt tag i containeren
på sitet, skal værten med i CSP'en (begge filer).

1. Forbind repoet i Netlify → build-indstillingerne læses fra `netlify.toml`.
2. Domæne: `fillox.dk` (+ `www`) → Netlify, HTTPS via Let's Encrypt. **Følg "Domæneskiftet"
   nedenfor**: mailposterne først, apex som primært domæne og et nyt deploy før DNS'en, ellers
   stopper mailen, eller sitet bliver ikke indekseret.
3. Gamle WordPress-URL'er sendes videre med 308 (`content/redirects.ts`, via `next.config.ts`).
   WordPress' sitemaps sender videre til `/sitemap.xml` (indekset) og `/legacy-sitemap.xml` (de to
   undersitemaps): `public/legacy-sitemap.xml` lister de 44 gamle adresser, der nu redirecter, så
   Google finder redirects hurtigere.
4. Efter første deploy: indsend `https://fillox.dk/sitemap.xml` **og**
   `https://fillox.dk/legacy-sitemap.xml` i Google Search Console (se "Efter lancering").

### Domæneskiftet

Om sitet må indekseres, afgøres, når det **bygges** (`lib/indexing.ts`): kun et production-build,
hvor Netlifys primære domæne (`URL`) er præcis `https://fillox.dk` (`config/site.ts` → `url`), er
indekserbart. Buildet på `fillox-dk.netlify.app` svarer `Disallow: /` i robots.txt og har
`noindex, nofollow` på alle sider, og begge dele ligger færdige i buildet. Peger man blot domænet om,
fortsætter præcis det build på fillox.dk, og hele sitet er blokeret for søgemaskiner (også de gamle
adressers 308-viderestillinger), indtil nogen deployer igen. Derfor, i denne rækkefølge (DNS-trinene
tilføjet 30/11-2026 efter lanceringstjekket):

0. **Mailen først (i dag, dagen før, hos Nordicway).** fillox.dk's DNS og mail ligger hos Nordicway på
   samme server som WordPress (176.9.90.24). MX-posten for fillox.dk peger på `fillox.dk` selv, og
   `mail.fillox.dk` er en CNAME til `fillox.dk`. Flyttes A-posten for fillox.dk til Netlify uden
   andet, holder **al mail til @fillox.dk** op med at komme frem (Netlify tager ikke imod mail), også
   kontakt@fillox.dk, som sitet viser overalt. I Nordicways DNS (cPanel → Zone Editor):
   - `mail.fillox.dk`: fra CNAME (`fillox.dk`) til en A-post `176.9.90.24`;
   - MX for `fillox.dk`: fra `fillox.dk` til `mail.fillox.dk` (prioritet 0);
   - lad `webmail`, `cpanel`, `ftp`, `smooth`, SPF-posten (TXT), `default._domainkey` og `_dmarc`
     stå som de er;
   - sæt TTL på `fillox.dk` og `www.fillox.dk` ned til 300 sekunder, så skiftet (og en evt. vej
     tilbage) slår igennem på 5 minutter i stedet for en time;
   - opret samtidig en **domæne-ejendom** for fillox.dk i Google Search Console og læg den TXT-post
     ind, Google viser: den overlever skiftet (det gamle sites bekræftelse forsvinder med WordPress).

   Vent en time (den gamle TTL), og send en testmail udefra til kontakt@fillox.dk. Mailprogrammer, der
   har `fillox.dk` som server, skal bruge `mail.fillox.dk`. Behold DNS og webhotellet hos Nordicway
   (mailen ligger dér), og vælg "external DNS" i Netlify, ikke "Netlify DNS".
1. **Formularerne stopper ikke længere skiftet.** Indtil 27/11-2026 fejlede det nye
   production-build, hvis en formular lå hos Netlify Forms. Det gør det ikke mere (du, 27/11-2026:
   "glem alt det med data mm og bare sat formspree op"): buildet skriver kun en note. Nyhedsbrevet
   går altså live hos Netlify Forms (tilmeldinger gemmes hos Netlify, Inc. i USA, som afsnit 12 i
   privatlivspolitikken siger), og det samme gør kontaktformularen, der sender hver besked videre
   på mail til kontakt@fillox.dk (se "Kontaktformularen via Netlify"). Send én testbesked fra
   preview'et **før trin 2** (bagefter kan preview'et sende videre til fillox.dk).
2. Netlify → **Domain management**: tilføj `fillox.dk` (vælg external DNS), og sæt **`fillox.dk`
   (apex) som primært domæne**; `www.fillox.dk` er et alias, der viderestiller dertil. Bliver www
   primært (Netlify kan foreslå det), er `URL` `https://www.fillox.dk`: sitet bliver aldrig
   indekserbart, og alle canonicals peger på et domæne, der viderestiller. Beder Netlify om at
   bekræfte domænet (`smooth.fillox.dk` peger allerede på et andet Netlify-site), så læg den
   TXT-post, Netlify viser, ind hos Nordicway, og lad `smooth` stå, som den er.
3. **Deploys → Trigger deploy → "Deploy site"** ("Clear cache and deploy site" skader ikke): et nyt
   production-build, der ser det nye primære domæne. Vent, til det står som "Published". fillox.dk
   viser stadig WordPress; men fordi buildet er klar før DNS'en, står noindex-buildet aldrig på
   fillox.dk.
4. **DNS hos Nordicway** (på et roligt tidspunkt): A-posten for `fillox.dk` fra `176.9.90.24` til den
   IP, Netlify viser under Domain management (i dag `75.2.60.5`); `www.fillox.dk` er allerede en CNAME
   til `fillox.dk` og følger med (eller ret den til `fillox-dk.netlify.app`, hvis Netlify beder om
   det). Rør ikke mailposterne fra trin 0. Vejen tilbage er at sætte A-posten til `176.9.90.24` igen.
5. **Straks efter: HTTPS.** Netlify → Domain management → HTTPS → "Verify DNS configuration" →
   "Provision certificate". Netlify kan først lave certifikatet, når DNS'en peger på Netlify, og
   fillox.dk står på browsernes HSTS-liste: indtil certifikatet er der, får besøgende, der allerede
   ser Netlify, en certifikatfejl, de ikke kan klikke sig forbi.
6. Tjek bagefter:
   - `curl -sI https://fillox.dk/` giver 200 uden certifikatfejl;
   - `curl -s https://fillox.dk/robots.txt` viser `Allow: /` og `Sitemap: https://fillox.dk/sitemap.xml`;
   - `curl -s https://fillox.dk/ | grep -o '<meta name="robots"[^>]*>'` viser kun
     `max-image-preview:large` (intet `noindex`);
   - `curl -sI https://www.fillox.dk/` giver 301 til `https://fillox.dk/`;
   - en testmail udefra til kontakt@fillox.dk kommer frem, og én testbesked fra
     `https://fillox.dk/kontakt` når kontakt@fillox.dk.

## Formularer

**Hvor formularerne sender hen, står ét sted: `config/site.ts` → `forms`** (én linje pr. formular).
I dag (4/12-2026): **begge formularer sender til Netlify Forms**, og **hver besked fra
kontaktformularen sendes videre på mail til kontakt@fillox.dk** (du: "Vi må drop det og kontakte
formular må sende besked videre på mail til Fillox på kontakt@fillox.dk"; fra 27/11 til 4/12-2026
sendte den til Formspree). Se "Kontaktformularen via Netlify" og "Før lancering" → "Formularerne
væk fra Netlify" for mulighederne bagefter.

| Formular | Navn (`content/forms.ts`) | Hvor | Udbyder i dag | Kan skiftes til |
|---|---|---|---|---|
| Kontakt | `kontakt` | `/kontakt` | Netlify Forms, sendes videre på mail til kontakt@fillox.dk | Formward |
| Nyhedsbrev | `nyhedsbrev` | footeren på alle sider + `/blog` | Netlify Forms | Klaviyo, Formward eller Formspree |

| Udbyder | Linje i `config/site.ts` → `forms` | Med JavaScript | Uden JavaScript |
|---|---|---|---|
| Netlify Forms (Netlify, Inc., USA) | `{ provider: "netlify" }` | sender til `/__forms.html` | poster til `public/__kontakt-sendt.html` / `public/__nyhedsbrev-tilmeldt.html`, som sender videre til takkesiden |
| Formward (EGF Group AB, Sverige; gemmes i Sverige) | `{ provider: "formward", endpoint: "https://forms.formward.eu/f/<id>" }` | sender direkte til endpoint'et | poster direkte til endpoint'et, som sender videre til takkesiden (`/kontakt/tak`, `/nyhedsbrev/tak`) |
| Formspree (Formspree, Inc., USA; gemmes hos Amazon i USA, til I sletter det) | `{ provider: "formspree", endpoint: "https://formspree.io/f/<id>" }` (adressen fra formularens fane **Integration**, ikke `…/forms/<id>`) | sender direkte til endpoint'et (kun felterne og det skjulte spamfelt; ingen cookies) | kan ikke sendes: en almindelig indsendelse ville ende på Formsprees egen takkeside (med Googles tag og en cookie). Knappen er slået fra, og der står "Formularen kan kun sendes med JavaScript slået til. Ring til os på 35 10 00 50, eller skriv til kontakt@fillox.dk, så hjælper vi dig." Samme linje vises, hvis sidens scripts ikke er kommet i gang efter 8 sekunder |
| Klaviyo (kun nyhedsbrevet; Klaviyo, Inc., USA) | `{ provider: "klaviyo", companyId: "<offentlig nøgle, 6 tegn>", listId: "<liste-id>", optIn: "double" }` (`optIn` er listens egen indstilling i Klaviyo, dobbelt eller enkelt tilmelding) | tilmelder direkte på listen i Klaviyo; med `optIn: "double"` siger kvitteringen "Tjek din indbakke … Klik på linket i den for at bekræfte din tilmelding." | kan ikke sendes: knappen er slået fra (og ser slået fra ud), og der står "Tilmeldingen virker kun med JavaScript slået til. Skriv til os på kontakt@fillox.dk, så tilmelder vi dig." Samme linje vises, hvis sidens scripts ikke er kommet i gang efter 8 sekunder (en blokeret eller fejlet fil) |

- Koden, der sender, er `lib/forms.ts`; komponenterne ved ikke, hvilken udbyder der bruges.
  Kvitteringen og fejlbeskeden på siden er de samme for alle udbydere (fejlbeskeden ved
  kontaktformularen nævner telefonnummeret, så ingen står uden en vej til jer, hvis udbyderen er
  nede). Eneste undtagelse: nyhedsbrevets kvittering ved dobbelt tilmelding hos Klaviyo (se
  tabellen). Svarer udbyderen ikke inden for 15 sekunder, opgiver formularen og viser
  fejlbeskeden; beskeden kan alligevel være nået frem, så et nyt forsøg kan give en dublet.
- **Sådan skiftes en formular** (udvikleren, når du har sendt endpoint / id'er): læs først, hvad
  `config/formProviders.ts` lister som UNCONFIRMED for udbyderen (det, deres dokumentation ikke
  bekræfter, og som den første rigtige testindsendelse skal afklare). Ret så linjen i
  `config/site.ts` → `forms`, og kør `npm run check:market`. Den siger præcis, hvad der mangler:
  udbyderens adresse i CSP'en (`config/securityHeaders.ts` **og** `netlify.toml`) og formularen, der
  skal slettes fra `public/__forms.html` (ellers bliver Netlify ved med at tage imod og gemme det,
  der sendes dertil). Privatlivspolitikkens "Databehandler"-punkter (afsnit 12 og 14) skifter selv
  tekst efter udbyderen (`content/pages/legal.ts` → `formProcessorTexts`).
- Kun for formularer hos Netlify Forms: Netlify finder dem ved deploy i `public/__forms.html`
  (skjult, aldrig linket), og feltnavnene dér skal matche det, komponenterne sender.
- Filerne i `public/` indeholder ingen tekst; takkesiderne er `/kontakt/tak` og `/nyhedsbrev/tak`.
- Nyhedsbrevet: privatlivspolitikken har et afsnit om det (`content/pages/legal.ts`, "12.
  Nyhedsbrev"), som begge tilmeldinger linker til. Skal godkendes af Fillox inden lancering (se
  TODO'en dér: mailværktøjet og databehandleraftalen med det, og hvor længe beviset for samtykket
  gemmes; hvem der gemmer tilmeldingerne, og en eventuel overførsel til USA, følger udbyderen).
  Nyhedsbrevet sender det, tilmeldingen lover (Albertes tekst, 26/11-2026): "det seneste nyt om
  vores behandlinger, produktnyheder og særlige invitationer". Ingen tilbud, og aldrig reklame for
  rynkebehandling eller andre receptpligtige lægemidler (se "'Tilbud' i nyhedsbrevet").
- Kontaktformularen: afsnittet "14. Kontaktformular" i privatlivspolitikken, som formularen linker
  til (se "Privatlivspolitikken og kontaktformularen").
- Spam: et skjult honeypot-felt (`bot-field` hos Netlify, `_gotcha` hos Formward og Formspree; ved Klaviyo
  stopper sitet selv en tilmelding, hvor feltet er udfyldt, uden at sende noget). Hos Formward
  ligger feltet uden for skærmen i stedet for at være skjult med `display: none`, som Formwards
  feltvejledning beder om ("which some bots detect"); skærmlæsere og tabulator springer det over.
- Notifikationer (e-mail ved ny besked) sættes op hos udbyderen (Netlify: **Forms → Form
  notifications**; Formspree: formularens **Workflow** → Email; Formward: formularens
  **Notifications**), kun til en mailboks, som kun
  behandlerne læser (se "Hvem læser beskederne?"). I dag: Netlify mailer hver besked fra
  formularen "kontakt" til kontakt@fillox.dk (sat op 4/12-2026; nyhedsbrevets tilmeldinger sendes
  ikke på mail).

## Cookiebanner og måling

- Første besøg: et banner nederst på siden ("Accepter alle", "Afvis alle" og "Tilpas" med
  Statistik og Marketing, intet sat til på forhånd). Indtil et ja indlæses **intet** fra Google
  eller Meta: Google Tag Manager (`config/site.ts` → `analytics.gtmId`, GTM-NZFBQ6MG) hentes først,
  når Statistik eller Marketing er valgt, efter Google Consent Mode v2 (alt afvist som standard,
  så valget som `update`). "Afvis alle" sletter de gamle `_ga`/`_gcl_*`/`_fbp`-cookies fra
  WordPress-sitet og PixelYourSite-pluginnets cookies (`pys*`, `last_pys*`, `pbid`; navnene er
  fra pluginnets cookieliste: bekræft dem i en browser, der har besøgt det gamle site).
- Valget gemmes i browseren (`fillox-consent` i localStorage) i 12 måneder; banneret spørger igen,
  når `consentVersion` i `config/site.ts` ændres. "Cookieindstillinger" i footeren åbner banneret
  igen; trækkes et samtykke tilbage, slettes cookies, og siden genindlæses — også i andre åbne
  faner med sitet (de følger valget med det samme).
- Banneret ligger under headeren: mobilmenuen og menuerne "Priser", "Find klinik" og "Om os"
  dækker det, mens de er åbne.
- Tekster og cookielisten (privatlivspolitikken → "13. Cookies") står i `content/consent.ts`.
  **Nyt tag i containeren** (Hotjar, TikTok, Google Ads-remarketing …): samtykkeindstilling på
  tagget i GTM, værterne i CSP'en (`config/securityHeaders.ts` → `cspDirectives` og kopien i
  `netlify.toml`), en linje i cookielisten og en ny
  `consentVersion`, så alle bliver spurgt igen.
- Indtil containerens Meta Pixel-tags har et samtykketjek (se "Før lancering"), blokerer sitet alle
  Custom HTML-tags uden Marketing (`analytics.blockCustomHtmlWithoutMarketing`).

## Booking via Gecko

- `config/site.ts` → `booking`: `provider: "gecko"`, Gecko-host og `geckoIcCode`.
- `/booking` viser Gecko-kalenderen (`components/booking/BookingEmbed.tsx` → `GeckoEmbed.tsx`,
  som indlæser Geckos `iframe.js`).
- Kan kalenderen ikke indlæses (uden JavaScript, `iframe.js` blokeret af en adblocker eller CSP'en,
  Gecko nede, eller ingen kalender efter 8 sekunder), viser kortet "Kalenderen kunne ikke
  indlæses. Ring eller skriv til os, så finder vi en tid sammen." med telefon og e-mail
  (`components/booking/BookingUnavailable.tsx`, teksten i `content/layout.ts` →
  `booking.unavailable`). Beskeden forsvinder, så snart kalenderen kommer.
- Klinik-links ("Book →" i menuerne, klinikkortene) bygges af `lib/booking.ts`:
  - med et Gecko-kalender-id: `/booking?geckoCalendarId=12`, og Gecko vælger klinikken på forhånd;
  - uden: `/booking?klinik=<slug>`. Gecko læser det ikke og sætter altid flueben ved sit første
    behandlingssted, "Fillox - City2" (set 30/11-2026), så `/booking` skriver over kalenderen fx
    "Vælg Fillox Østerbro under “Dit behandlingssted” i kalenderen."
    (`components/booking/ClinicHint.tsx`, teksten i `content/layout.ts` → `booking.clinicHint`).
- Behandler-links er `/booking?behandler=<slug>` (Gecko læser dem heller ikke). Arbejder behandleren
  ikke på alle klinikker, skriver `/booking` hans eller hendes klinikker over kalenderen på samme
  måde ("Vælg Fillox Østerbro eller Fillox City2 …").
- Kalender-id'erne sættes pr. klinik i `content/clinics.ts` → `booking: { geckoCalendarId: "12" }`
  (id'et findes i Gecko-admin; `"12.13"` for flere kalendere). Behandlingsstedernes numre i
  kalenderen (Amager Centret 9466, City2 10524, Frederiksberg 14334, Østerbro 14667) virker **ikke**
  som kalender-id: med `&kal=14667` står City2 stadig valgt (testet 30/11-2026).
- Kalenderens udseende (skrift, farver, knapper) er et CSS-tema, der sættes ind **i Gecko**:
  `integrations/gecko/indsaet-i-gecko.html` (bygget af `fillox-booking-theme.css` med
  `npm run gecko:paste`), vejledning i `integrations/gecko/README.md`. Temaet følger
  hjemmesidens farver og skrifter og henter skrifterne fra hjemmesiden (`public/fonts`); ændres
  de, skal temaet opdateres og sættes ind i Gecko igen.
- **Måling af bookinger** (7/12-2026): Geckos side "Gennemført" sender bookingen (booking-nr.,
  pris og ydelsens nummer; aldrig navn, e-mail eller behandlingens navn) til fillox.dk. Det sker med
  `integrations/gecko/gennemfoert-maaling.html`, sat ind i Gecko-teksten "Booking - Gennemført -
  Google Ecommerce - Tag manager". Sitet giver den videre til GA4 og Meta som `purchase`, men kun
  efter et ja i cookiebanneret. Læg **ikke** GTM, GA4 eller Meta Pixel ind i Gecko: kalenderen har
  intet cookiebanner. Vejledning: `integrations/gecko/README.md` → "Måling af bookinger".

## Før lancering

### Lanceringstjekliste 1/12-2026

Kun det, der skal gøres for at gå live. Resten af listen nedenfor er åbne spørgsmål, der kan vente
("Rettet 30/11-2026" lige under listen siger, hvad der blev rettet efter lanceringstjekket,
"Rettet 2/12-2026 (Albertes rettelser)" det, der er rettet efter Albertes mail "Hjemmeside", og
"Rettet 1/12-2026" det, der er rettet 1/12).

**Før lancering (i dag, 30/11)**

- [x] **Mailen** (du, 4/12-2026: MX → `mail.fillox.dk`, `mail.fillox.dk` som A-post til
      176.9.90.24, TTL 300; testmail ind og ud virker): flyt MX-posten og `mail.fillox.dk` væk fra fillox.dk's
      A-post, og sæt TTL ned til 300 sekunder. Ellers stopper al mail til @fillox.dk, når domænet
      peger på Netlify. → "Domæneskiftet", trin 0.
- [x] **Google Search Console** (du, 5/12-2026: oprettet, begge sitemaps sendt ind): opret en
      domæne-ejendom for fillox.dk og bekræft den med Googles TXT-post hos Nordicway. →
      "Domæneskiftet", trin 0. Begge sitemaps er behandlet af Google (du, 5/12-2026). `sitemap.xml`
      viste først "Sitemappet kunne ikke læses", selv om det svarede 200 med gyldig XML og 52 sider:
      Search Consoles egen forsinkelse på et nyt sitemap.
  - [ ] URL-inspektion på `https://fillox.dk/` → "Anmod om indeksering" (så kommer det nye favicon
        hurtigere i Google; se "Favicon (5/12-2026)").
- [ ] **Kontaktformularen** (ejeren): ~~klik på bekræftelseslinket, Netlify har sendt til
      kontakt@fillox.dk~~ (gjort 5/12-2026: Netlify sender nu hver besked som mail), og send så én testbesked fra
      `https://fillox.dk/kontakt`. →
      "Kontaktformularen via Netlify".
- [ ] **Gecko: hvilken klinik** (ejeren/klinikken + os): Gecko vælger altid City2 på forhånd, også
      efter "Book i Fillox Østerbro". Spørg Gecko, hvordan et link vælger et behandlingssted, og
      send os svaret eller kalender-id'erne. Indtil da skriver `/booking`, hvilken klinik man skal
      vælge. → "Gecko-kalender-id'er".
- [ ] **Gecko: "Opløsning af filler" koster 999 kr** (ejeren 3/12-2026), men Gecko viser 899 DKK:
      ret prisen i Gecko-admin. Skriv også priserne ens i Gecko (fx "1.699 DKK", ikke "1.699,00 DKK"
      eller "0,00 DKK"; se `integrations/gecko/README.md`).
- [ ] **Gecko: navne, priser og tider** (klinikken): laserpakkerne, de nye behandlingsnavne og
      Frederiksbergs og Østerbros tider (man–fre 9–18, lør 10–17 siden 2/12-2026), også i
      Google-profilerne. → "Gecko og fillox.dk", "Gecko og Google
      Business-profilen".
- [x] **Gecko-tema** (du, 4/12-2026: sat ind): kopiér `integrations/gecko/indsaet-i-gecko.html` ind i Gecko-admin
      (ca. 5 minutter; rettet til hjemmesiden 2/12-2026). → "Gecko-tema".
- [ ] **Google Tag Manager** (jer): den nye container GTM-NZFBQ6MG er sat ind (7/12-2026; den gamle
      er fjernet). Den er tom: læg GA4, Google Ads og Meta Pixel ind. → "Google Tag Manager
      (GTM-NZFBQ6MG)".

**Lanceringsdagen (sitet gik live 4/12-2026 om aftenen)**

- [x] **Priserne** (os, 4/12-2026): fillox.dk/priser hentet og sammenlignet række for række: alle
      108 priser er ens (de tre laserpakker, I fjernede 26/11, er de eneste forskelle). Ændrer I
      priser i WordPress før skiftet, så sig til. → "Priser ændret i WordPress efter kopien".
- [x] **Trustpilot** (os, 4/12-2026): 4,7 og 174 anmeldelser, rettet. → "Trustpilot-tallene".
- [x] **Domæneskiftet** (4/12-2026): fillox.dk primært domæne i Netlify med www som alias (os, ca.
      kl. 16), go-live-buildet klar og indekserbart, A-posten til 75.2.60.5 (du), HTTPS-certifikat
      fra Let's Encrypt for fillox.dk og www.fillox.dk (os, kl. 23). fillox.dk som primært domæne i Netlify, "Trigger deploy", vent på
      "Published", så A-posten hos Nordicway, og straks derefter HTTPS-certifikatet. →
      "Domæneskiftet", trin 2–5.
- [x] **Tjek** (os, 4/12-2026 kl. 23): https uden fejl, http og www sender videre til
      https://fillox.dk, robots.txt "Allow: /" med sitemap, intet noindex, canonical https://fillox.dk,
      HSTS, de gamle adresser sender videre (308), alle 52 sider i sitemap'et svarer 200, webmail og
      cPanel svarer stadig hos Nordicway, mailserveren tager imod. Mangler kun testbeskeden fra
      kontaktformularen (se ovenfor). https uden fejl, Google må finde sitet, www sender videre, en testmail
      til kontakt@ og én testbesked fra fillox.dk/kontakt. → "Domæneskiftet", trin 6.
- [ ] **Sitemaps** (ejeren): indsend `/sitemap.xml` og `/legacy-sitemap.xml` i Search Console. →
      "Efter lancering" → "Google Search Console".

**Efter lancering**

- [ ] **Første uge** (os): testbooking i tre browsere og CSP'en slået helt til, billedernes cache,
      de gamle Netlify-formularer slettet. → "Efter lancering".
- [ ] **Når registreringen af laser hos Styrelsen for Patientsikkerhed er på plads** (os): åbn for
      laser-booking. → "Efter lancering" (ikke længere en dato; Alberte 6/12-2026).
- [ ] **Åbne spørgsmål** (ejeren, Alberte, Tom): tekster, fotos, jura og resten af listen nedenfor;
      intet af det stopper lanceringen.

**Rettet 30/11-2026 (efter lanceringstjekket; ingen beløb ændret):**

- **Laser-booking**: dit live /priser siger, at online booking af laser hårfjerning først åbner
  1/1-2027. Det står nu også på det nye site, kort: "Online booking af laser hårfjerning åbner 1.
  januar 2027." under laserkortet på `/priser`, i priskortet på Laser hårfjerning og Laser for mænd,
  i laserpakkerne på `/behandlinger/for-maend` og under introen på `/booking` (`content/prices.ts` →
  `laserOnlineBookingNote`). Siden 4/12-2026 stod den også lige under knapperne øverst på Laser
  hårfjerning og Laser for mænd. Siden 6/12-2026 er teksten Albertes ("Fillox tilbyder endnu ikke
  laserhårfjerning …"), og laser kan slet ikke bookes, før registreringen er på plads (se "Albertes
  svar (6/12-2026)").
- **Klinik i Gecko**: efter "Book i Fillox Østerbro" (og de andre klinikker) og "Book tid hos …"
  skriver `/booking` over kalenderen, hvilken klinik man skal vælge, fx "Vælg Fillox Østerbro under
  “Dit behandlingssted” i kalenderen." (se "Booking via Gecko").
- **Toms priskort** "Ansigtskonturering · fra 1.699 kr" hedder nu "Kindben og kæbelinje": prislistens
  "Ansigtskonturering · 4 ml" og siden Fillox Signatur koster fra 3.999 kr. Hans faktaboks siger
  "Fokus: Ansigtskonturering" (én linje som de andre, og "Fokus" som på de andre profiler: lige over
  stod introens "Hans specialområde er ansigtskonturering samt næse- og hagekorrektioner"). Under
  "Uddannelse & ansvar" hedder rækken "Ansvar" i alle bredder (før "Fagligt ansvar" fra 768 px).
- **Meta (Facebook)**: det gamle sites `facebook-domain-verification` står nu også på det nye site
  (`config/site.ts` → `verification`), så domænet bliver ved med at være bekræftet hos Meta.
- **Om os**: "Måske er microneedling eller en injektionsbehandling mere relevant." (uden "laser", som
  på `/ny-hos-fillox`); **rynkesiden**: "Se adresser og åbningstider, og book tid i klinikken." (som
  `/klinikker` selv siger; før lovede den behandlere pr. klinik).
- **`/behandlere`** slutter med det rosa bånd som de andre sider (før sandfarvet).
- **Forsiden på tablet** (768–1023 px): de tre billeder under "Vi forbedrer, vi forandrer ikke" står
  som tre lige brede kolonner (før blev det tredje skåret af, eller der var tom plads til højre).
- **Blogartiklernes tekst** er nu lige så bred som kortet "Behandlingen i artiklen" (du skrev: "ca
  20% bredere. måske lige så bred som det sektion med behandling i artiklen sektion"): indledning,
  afsnit og lister fylder hele artikelkolonnen (720 px) fra 768 px, før ca. 510 px. Mobilen er
  uændret.
- **"OX"-mærket ved "Fillox-holdet"** er væk (du skrev: "det der ox giver ikke mening"): i
  artiklens byline, på det fremhævede indlæg på `/blog` og i "Skrevet af"-boksen står navnet nu
  alene.
- **Favicon og app-ikon** viser nu det fulde logo (du skrev: "favicon skal være det fulde logo"):
  lyst logo på bordeaux, så det kan ses i både lyse og mørke browserfaner. I fanen er logoet meget
  lille (ca. 14 px bredt). Laves af `scripts/make-icons.py`.

**Rettet 2/12-2026 (Albertes rettelser):**

- **Billeder, sent 2/12** (Alberte: "Hvad med billederne af behandlingerne som jeg har lagt i
  mapper"; Annika: "Alle billeder af Alberte i ikke-fillox tøj skal fjernes og ja synes også vi
  mangler billederne af behandlingerne"):
  - Billedet ved vinduet (lys kåbe) er slettet. Det stod øverst på "Ny hos Fillox?", på
    hudsiderne, på forsidens Skinbooster-kort og i én artikel; de pladser har fået billeder, vi
    havde i forvejen.
  - Forsidens topbillede (hvid kittel) er retoucheret efter dit ønske ("kan du evt prøve at lave
    det billede på forsiden om således at det ligner at Alberte har Fillox tøj på"): kitlen er
    farvet sort med folderne bevaret, og et FILLOX-logo er tegnet som broderi på brystet (du
    flyttede det på plads i fire omgange og skrev "lad os smide det live"). Resten af billedet er
    urørt. Filen hedder nu `behandling-klient-4.jpg` (rettet 3/12-2026, se nedenfor). Du vil kigge efter et andet topbillede
    senere; de professionelle billeder kommer i januar.
  - Før/efter fra Albertes mapper: tre læbepar på Lip filler, et ekstra hagepar på Hage og et
    kæbelinjepar på Kæbelinje og Kæbelinje for mænd. Under læbeparrene står: "Efter-billederne er
    taget lige efter behandlingen, hvor læberne kan være hævede. Det endelige resultat ses efter
    cirka en uge." Ikke brugt: Sunekos-øjnene (lavet med ChatGPT ifølge filen), de to Botox-par
    (efter-billederne er redigerede kopier af før-billederne), læbeparret "Billede 28" (redigeret
    med Apples "Ryd op") og enkeltstående efter-billeder. Originalerne af dem kan sættes ind.
  - Lip filler-behandlingsbilledet (IMG_1780) står øverst i artiklen "0,5 eller 1 ml?".
  - **Vinduesbilledet** blev også prøvet i sort med logo ("gør den også sort og smid fillox logo
    på brystet"), men du droppede det igen samme aften ("ser ikke godt ud pga. håret"). Det har
    aldrig været live og er stadig slettet; siderne viser de billeder, de fik tidligere på dagen.
  - **Annika på forsiden:** hendes billede er zoomet lidt ud på teamkortene, så FILLOX-logoet på
    brystet kan ses ("prøv at zoom ud af annikas billede"). Hendes ansigt var derfor en smule
    mindre end de andres (`content/team.ts` → `faces.annika.keep`); siden 3/12-2026 er alle
    ansigter lige store, så store som hendes (se "Albertes gennemgang").
  - **Før/efter på Rynkebehandling** ("det her også før efter til botox … lad os smide det på"):
    to par af samme klient, skåret af kamerabillederne i "Før/efter - Hjemmeside › BOTOX":
    bekymringsrynken (IMG_0003 fra 7/5-2025 og IMG_3206 fra 26/5-2025) og panden (IMG_0004 og
    IMG_3207, samme datoer). Det sammensatte billede, du linkede til (BOTOX › "Billede 11"), er
    lavet af IMG_0003, og dets "efter" er "før" med rynkerne fjernet digitalt, så det er de
    rigtige efter-billeder, der vises. Teksten nævner ikke produktet. Bekræft gerne i journalen,
    at IMG_0003 og IMG_0004 er som fotograferet (de er gemt fra appen TouchRetouch 28/5-2025).
  - **Før/efter på Skinbooster:** Sunekos omkring øjnene ("Før/efter - Hjemmeside › SUNEKOS ›
    Billede 11"; logo og BEFORE/AFTER-tekst er skåret fra, derfor ses brynene ikke). Lyset er
    varmere på efter-billedet. Sunekos har ikke sin egen side: det står under "Hvilke
    skinboostere tilbyder vi hos Fillox?" på Skinbooster-siden, i prislisten (Sunekos Performa)
    og i artiklen "Skinbooster eller Profhilo"; den gamle adresse `/skinbooster/sunekos` sender
    videre til Skinbooster-siden.
  - **Gecko-temaet** er gennemgået mod Geckos side i dag og rettet til hjemmesiden, som den er nu
    (priser, knapper, felter, Videre på telefon, trykflader; skrifterne kommer fra hjemmesiden,
    ikke Google). Det er ikke sat ind i Gecko endnu: kopiér `integrations/gecko/indsaet-i-gecko.html`
    ind, som `integrations/gecko/README.md` beskriver.
  - **Tallene i forsidens top** er nu én stille linje under Trustpilot, i samme størrelse som den:
    "10.000+ behandlinger · 4 klinikker · 4,7 på Trustpilot" ("forslag B … lidt mindre … husk det
    sekundær"). Før stod tallene store over grå versaler med lodrette streger imellem.
  - **Forsidebilledet lavet om (3/12-2026):** i første version var den sorte farve gået ind over
    venstre kant af Albertes læber og hage ("hendes læber flækker … du sku kun ændre farve på
    trøje + logo"). Nu er hendes ansigt helt uden for det, der farves: hver pixel i ansigtet er
    originalens, og kun kitlen er sort med logo. ChatGPT-versionen, du sendte, er ikke brugt: den
    tegner ansigtet om (bryn, vipper, læber, hud). Samme dag også den tynde hvide kant under hagen
    ("lille hvid kant under hendes hage"), handskens afskårne overkant og en grå dis over uret.
  - **Fra gennemgangen af sitet (3/12-2026):**
    - Frederiksbergs postnummer er **1862 Frederiksberg C** (stod som 1852 overalt, også på det
      gamle site). Tjek, at Google-profilen siger det samme.
    - Fotos og logoer gemmes 7 dage i browseren (før blev de hentet igen ved hvert besøg).
    - "Kontakt" er sin egen linje i mobilmenuen og står sidst i footerens links (før kun under
      "Om os").
    - Telefontider, svartid og akutnummeret står under kortene på /kontakt på en telefon (før
      skjult under 768 px).
    - Prisrækker, der er links, har en lille "›" efter prisen på en touchskærm.
    - Cookie-boksen står i nederste **højre** hjørne fra 768 px, så den ikke dækker "Book tid" på
      forsiden.
    - Bookingkortet viser "Kalenderen indlæses …", indtil kalenderen er der.
    - Nye søgetitler med "København" på alle behandlingssider og hovedsiderne (se "Titler i
      søgeresultaterne").
    - "Opløsning af filler" er 999 kr (ejeren); Gecko viser 899 DKK og skal rettes dér.
    - Ens på tværs af sider: anmeldelser har Trustpilot-stjerner overalt (forsiden og profilerne
      havde plum tekststjerner); "EFTER"-mærket på før/efter er plum også på telefon; knappen
      hedder "Book en konsultation" overalt (Ny hos Fillox og menuen sagde "Book konsultation");
      "Læs mere om …" på behandlingssiderne viser artiklerne med foto på telefon, som /blog.
    - Profhilo-overskriften står på to linjer på computer (før tre, med ét ord alene).
    - Alberte og Annikas titel over navnet: anden linje starter nu lige under første på telefon.
    - Den afsluttende knap ("Book Lip filler · fra 999 kr") ender ikke længere en linje med "·" på
      små telefoner: under 768 px står der "Book Lip filler fra 999 kr", og prisen flytter samlet
      ned, når knappen bryder.
    - Cookie-boksen på telefon er kortere (to linjer tekst, "Tilpas" som link ved "Læs mere om
      cookies"): 26 % af skærmen mod 42 % før. "Accepter alle" og "Afvis alle" er uændrede.
    - Gecko-temaet henter skrifterne fra `fillox-dk.netlify.app` først (det gamle WordPress-site
      svarede langsomt på `fillox.dk/fonts`, så teksten skiftede skrift efter 2–3 sekunder).
  - **Mobilmenuen** åbner nu med alle punkter lukkede ("burde være lukket for behandlinger når
    man åbner den … det fylder meget når det er expanded"): man trykker selv på Behandlinger,
    Find klinik eller Om os for at folde dem ud. Før stod Behandlinger åben, som i designet.
  - Ikke brugt: gummy smile-skærmbillederne IMG_8600/8601 (forskellig afstand og lys, og man kan
    ikke se på filerne, hvilket der er før og efter). Sig til, så kommer de på "Andre
    behandlingsmuligheder".
  - **Fra Alberte (3/12-2026)** ("nyt læbebillede før/efter af en mand … i stedet for det første
    før/efter billede, som ikke er et før/efter billede"; "billede op af Simone"; "billede op af
    PRF hår"):
    - Det første læbepar på Lip filler ("Billede 28-kopi") er fjernet. Mandens læbepar står nu
      først (du: "du må godt bruge de billeder, de er fint og kun gemt i den app"), så siden har
      igen tre par. IMG_2119 er før (tyndere overlæbe, tørre læber), IMG_2118 er efter (fyldigere,
      blanke læber, et lille stikmærke). Bekræft rækkefølgen i journalen. Før-skærmbilledet var
      zoomet mere ind; det er gjort 6,5 % mindre, så overskæg og hage står ens i begge halvdele.
      Efter-billedet er kun beskåret.
    - FØR/EFTER-mærkerne er mindre fra 768 til 1279 px (som på telefon). Før dækkede de en del af
      overlæben i de små billeder i den bredde.
    - Simones portræt (IMG_4344) står på hendes kort på forsiden, på Om os og på `/behandlere`.
      Det var taget med frontkameraet og derfor spejlvendt (FILLOX-logoet stod bagvendt), så det
      er vendt rigtigt. Ellers er billedet urørt.
    - **Ikke brugt:** PRF hår (IMG_2117). Filen er tegnet af ChatGPT (ikke bare gemt dér):
      ChatGPT laver et nyt billede, som da det tegnede Albertes ansigt om på forsidebilledet.
      Samme aften lagde Alberte skærmbilledet af jeres egen collage op (IMG_2116, taget et minut
      før ChatGPT-versionen); det bruges nu (se "Albertes gennemgang" nedenfor).
  - **Nye billeder øverst på Skinbooster og Lip filler** (du, 3/12-2026: "billeder vi kan bruge
    på de sider fremfor billeder af Alberte kun … Velkommen til optimere billedet lidt"):
    - **Skinbooster** viser nu behandlingsbilledet (behandleren i sorte handsker med sprøjten ved
      klientens øje) i stedet for hylderne med hudpleje. Hele billedet er brugt, intet er
      redigeret. Det står kun på Skinbooster-siden: en indsprøjtning ved øjet kan også læses som
      Botox, så det bruges ikke på rynkesiderne, i artikler eller på forsiden.
    - **"Din behandler" på Skinbooster er nu Annika** (før Alberte): behandleren på billedet er
      Annika (du: "Det Annika som behandler på det billede"), og et billede af én behandler står
      ikke over en anden behandlers navn. Annika har skinbooster på sin profil. De andre hudsider
      viser stadig Alberte.
    - **Lip filler** viser nu kvinden med håndspejlet i stedet for spejlbilledet set bagfra.
      Billedet er kun beskåret: fillermærket på spejlets bagside, laseren i hjørnet og en
      tatovering på underarmen er skåret fra. Læber og hud er, som kameraet tog dem.
    - Begge er også sidernes delingsbilleder (`og-*.jpg`). `npm run check:market` (regel 23)
      fejler, hvis et af de to billeder sættes på en anden side (håndspejlsbilledet må siden
      3/12-2026 også stå på forsidens lip filler-kort).
    - [ ] Bekræft, at de to klienters samtykke dækker hjemmesiden (deres ansigter ses).
  - **Før/efter på Fillox Signatur (5/12-2026)** (du: "Her har vi en signatur behandling af fillox"):
    ét par forfra (`public/images/resultater/ansigtskonturering-1-*`), kun beskåret til samme
    udsnit, øjnene samme sted. Du sendte efter-billedet først; rækkefølgen følger det, man kan se
    (flade kinder og dybere huler før; fylde over kindbenene og røde stiksteder efter). Teksten over
    siger, at efter-billedet er taget lige efter behandlingen, og at det endelige resultat ses efter
    cirka en uge.
    - [x] Godkendt af dig 5/12-2026 ("signatur er god nok.. altså billede der. før efter").
    - **Kæbelinje-parret i profil** ("Og endnu en flot kæbelinje") er par nr. 2 på Kæbelinje og
      Kæbelinje for mænd (`kaebelinje-2-*`). Efter-billedet er redigeret med Apples "Clean Up" (det
      står i filen; det fjernede ser ud til at være på væggen, uden for udsnittet); du sagde god for
      det ("Yes"). Før-billedet var taget tættere på, så det er gjort lidt mindre (samme mål på
      ansigtet), ellers kun beskåret. Teksten over parrene siger nu, at nogle efter-billeder er
      taget lige efter behandlingen.
  - **Før/efter på Tear trough og Næsekorrektion (5/12-2026)** (du sendte seks billeder: "Tear
    trough og næser"). Tear trough har to par forfra og Næsekorrektion fire par i profil
    (`public/images/resultater/tear-trough-1/2-*` og `naese-1…4-*`), i den rækkefølge, du sendte
    dem, bortset fra den med de anderledes farver, som står sidst. Kun beskåret: ingen retouchering,
    farve eller skalering, og begge halvdele af et par har samme størrelse. Øverst / til venstre =
    før. To af billederne er skærmbilleder fra Instagram: det gamle FILLOX-vandmærke, "1/3" og
    profilikonet er skåret fra. På næserne har alle efter-billeder røde stiksteder, så teksten
    over dem siger, at de er taget lige efter behandlingen, og at det endelige resultat ses efter
    cirka 2 uger (som FAQ'en).
    - [ ] Bekræft i journalen, som for de andre par: samme klient på før og efter, i den
          rækkefølge; mindst 18 år; skriftligt samtykke, der dækker hjemmesiden (ikke kun
          Instagram).
    - [ ] Det fjerde næsepar (`naese-4`) har meget varmere farver på efter-billedet (orange hud,
          blålige skygger) og et løst hår foran næsen. Sig til, hvis det skal ud.
    - [ ] Det første tear trough-par (`tear-trough-1`): efter-billedet er taget i meget lysere og
          varmere lys (panden og næsen er tydeligt lysere), og vipperne er sminket kraftigere. Lyset
          gør i sig selv randene lysere, så parret viser mere, end behandlingen har gjort. Sig til,
          hvis det skal ud (det samme forbehold som ved Sunekos-øjnene).
    - Har I originalerne (ikke Instagram-skærmbilleder), bliver to af parrene skarpere.
  - **Favicon (5/12-2026)** (du: "favikon på ny hjemmeside viser nu den gamle fillox logo"):
    sitet sender det nye logo (`/favicon.ico`, `/icon.png`, `/apple-icon.png`, tjekket mod
    fillox.dk). Det gamle beige "FILL OX" kommer fra Googles gemte kopi (Googles favicon-tjeneste
    viste stadig det gamle 5/12-2026; DuckDuckGo viser det nye) og fra browserens egen cache.
    Google skifter, når den henter forsiden igen (typisk dage til få uger).
    - [ ] Bed om indeksering af `https://fillox.dk/` i Search Console (URL-inspektion), så kommer det
          nye favicon hurtigere i Google (står også under "Google Search Console" øverst).
    - I din egen browser: åbn `https://fillox.dk/favicon.ico` og genindlæs, eller ryd historik/cache
      for fillox.dk.
  - **Albertes svar (6/12-2026)** (videresendt af dig), lagt ind:
    - **Laser:** Fillox tilbyder endnu ikke laserhårfjerning. Hendes tekst står nu øverst på de to
      laser-sider i en tydelig boks, under laserkortet på `/priser`, ved laser på siden for mænd, på
      laser-kortet på "Ny hos Fillox?" og på `/booking`. Alle "Book"-knapper er væk fra laser-siderne
      (top, behandler, priser, bookingbåndet, mobilens bookbar) og fra laser-kortet på "Ny hos
      Fillox?", og laser på behandlerprofilerne siger "Kan ikke bookes endnu".
      Hendes tekster: "Fire grunde til at overveje laserhårfjerning", forberedelse, ny
      "Hvordan plejer jeg huden efter behandlingen?", "Passer laserhårfjerning til alle?" (med hendes
      svar: virker ikke på lyst, gråt, hvidt eller rødt hår; ingen gravide eller ammende) og
      "laserens indstillinger". Når registreringen er på plads: sæt `laserOnlineBookingNote` til
      `undefined` i `content/prices.ts` og fjern `bookingClosed` fra de to laser-sider.
    - **Face Contouring med filler** er det nye navn på 4 ml-behandlingen (samme adresse,
      `/behandlinger/ansigtskonturering`), med hendes tekst (hvad den ikke omfatter), uden fast
      holdbarhed. Prislisten siger "Face Contouring · 4 ml".
    - **Dr. Dennis Gross Signaturbehandling** er det nye navn på ansigtsbehandlingen, med hendes
      beskrivelse ("uden nåle eller injektioner").
    - **PRF hud:** hendes svar om, hvornår man ser resultatet (tre behandlinger med ca. fire ugers
      mellemrum), "langvarigt resultat" og 1–2 vedligeholdelsesbehandlinger om året i stedet for
      6–12 mdr., og Ipren og andre antiinflammatoriske præparater under "Hvad skal jeg undgå
      bagefter?" (også på PRF hår).
    - **Hudbehandlinger** (skinbooster, Profhilo, microneedling, PRF hud, Dr. Dennis Gross): ingen
      "Kontrol efter behandling" i prisboksen længere, men "Konsultationen er altid gratis".
    - **Hage:** hendes svar om Tom og specialisttillægget. **Linjer og folder:** 6–9 mdr.
      **Kæbelinje for mænd:** afsnittet handler nu om dine træk, de maskuline træk, bredde, en
      skarpere kæbelinje og asymmetri.
    - [ ] **Tindinger:** holdbarheden (9–12 mdr.) afventer Annika.
    - [ ] **Mesoterapi** på PRF hår og Hårtab for mænd: Alberte skriver "Vi benytter ikke mesoterapi
          (Annika??)". Står stadig på siderne, til Annika har svaret.
    - [ ] **Fillox Signatur** som eget skræddersyet forløb (fx rynkebehandling, filler og
          microneedling i kombination): skal den have sin egen side nu? Der er ingen side med det navn
          lige nu.
  - **SEO fase 2: tekster (5/12-2026)** (du: "OK TIL DET HELE PUSH" til `docs/SEO-FASE2-UDKAST.md`).
    Alt i udkastet er lagt ind, også de tal, der stod med [skal bekræftes]:
    - Overskrifter med anden linje på 14 sider ("Kindben – filler i kindbenene", "PRF hår – behandling
      ved hårtab" …); "Laser hårfjerning for mænd" i en lidt mindre størrelse, så den ikke fylder fire
      linjer. Titlen i Google siger det samme som overskriften på PRF hud, PRF hår og PolyPhil Hair.
    - "hos Fillox i København" i første linje på de mest søgte sider og en ny beskrivelse i Google på
      alle behandlingssider (med pris fra prislisten, undtagen på de to rynkesider).
    - Egen tekst og egne FAQ'er på Hage, Tindinger, Linjer og folder og Fillox Signatur; listen "Sådan
      foregår det" og Revanesse®-spørgsmålet står der stadig. Holdbarheden står nu i deres FAQ
      (hage og tindinger 9–12 mdr., linjer og folder 4–6, Fillox Signatur 6–12).
    - PRF hud har egne svar, hvor den gentog PRF hår; et afsnit kun for mænd på Kæbelinje for mænd og
      Hårtab for mænd; fire nye laser-FAQ'er, og "Er resultatet permanent?" hedder nu "Hvor længe
      holder resultatet?".
    - Klinikkortene på `/klinikker` viser "Behandlere: …" med links til profilerne.
    - [x] "Uden nåle" på Signatur ansigtsbehandling: undersøgt (du: "det med laser mm kan vi selv
          undersøge online"). Behandlingen er peeling, gel-maske og LED uden nåle, og restitutionen
          er nu "Stort set ingen" (de "1–3 dage" var kopieret fra microneedling-siden).
    - [ ] **Venter på jer:** linket til Styrelsen for Patientsikkerhed (skjoldet i footeren og Toms
          profil: send linket fra QR-koden og til Toms eget opslag) og linjen "Fagligt gennemgået af
          Tom Haugland, ansvarlig læge" på de artikler, Tom har læst.
    - Laser-svarene er undersøgt og rettet efter kilderne (sundhed.dk, Aalborg Universitetshospital,
      danske klinikker): barbér dagen før, mindst 4 uger uden voks, epilator, pincet og sol; virker
      sjældent på hvidt, gråt og meget lyst hår; vi venter ved graviditet, amning og solbrun hud.
    - [ ] Alberte bør læse de nye behandlingstekster (hage, tindinger, linjer og folder, Fillox
          Signatur, og afsnittene for mænd) og svare på, om Fillox Signatur altid er 4 ml.
  - **SEO: interne links, fase 1 (5/12-2026)** (du: "derefter skal vi arbejde på seo optimere hele
    website, intern linkbuilding mm"). Gennemgang af hele sitet og plan i `docs/SEO-PLAN.md`
    (score ca. 72/100; svagest: interne links, overskrifter og indhold). Lavet nu, uden ny tekst ud
    over én overskrift:
    - **Mobilmenuen** ligger nu i HTML'en på alle sider (skjult, til den åbnes; den ser ud og virker
      som før). Alle 22 behandlinger og siderne for mænd linkes nu fra alle 52 sider. Før: tear trough,
      næsekorrektion, tindinger, linjer og folder, Fillox Signatur, Signatur ansigtsbehandling og de tre
      sider for mænd fik links fra kun 1–4 sider.
    - **"Relaterede behandlinger"** efter priserne på alle behandlingssider undtagen rynkebehandling
      og andre behandlinger: tre kort med behandlingens eget navn, korte tekst og pris (en på laser
      hårfjerning: Laser for mænd). Fx Lip filler → Hage, Kindben, Linjer og folder; Tear trough →
      Kindben, Næsekorrektion, Skinbooster; Kæbelinje → Hage, Kindben, Kæbelinje for mænd.
    - **Ord, der allerede står der, er blevet links**: skinbooster ("læberne", "kindbenene",
      "kæbelinjen", "hårbunden"), rynkebehandling ("fillerbehandling", "microneedling"), andre
      behandlinger ("fillerbehandling").
    - **Artikler**: fillersiden har "Fra bloggen" med de tre filler-artikler; "Andre behandlinger"
      viser de tre rynkeartikler; "Hvornår giver rynkebehandling mening?" linker til fillersiden og
      microneedling, "Hævelse og blå mærker" til skinbooster.
    - **Behandlerprofiler**: Toms "Hagekorrektion" og "Kindben og kæbelinje" og sygeplejerskernes
      "Fillers i ansigtet" / "Fillers" er nu links (det ændrer ikke, hvem der står som "Din behandler").
    - **`/klinikker`**: "Samme priser", "Vagtlæge 24/7" og "Gratis konsultation" linker til priser,
      kontakt og Ny hos Fillox.
    - Målt bagefter: de ni svage sider linkes nu fra alle 51 andre sider (før 1–4), og antallet af
      sider, der linker til dem inde fra teksten, er cirka fordoblet.
    - [ ] Godkend overskriften "Se også · Relaterede behandlinger" og de tre kort pr. side (listen
          står i `content/treatments.ts` → `relatedTreatmentSlugs`; sig til, hvis et kort skal byttes).
    - Fase 2 (overskrifter og tekster) er lavet, se ovenfor.
  - **Kan Google og AI-tjenester læse sitet? Og `/llms.txt` (5/12-2026)** (du: "kan siden crawles af
    google osv nu? og skal vi have en llm side?"). Ny fil `https://fillox.dk/llms.txt`: et kort,
    tekstbaseret kort over sitet til AI-assistenter (formatet fra llmstxt.org): sider med deres egne
    titler og beskrivelser, alle behandlinger med kort tekst og "Pris fra …", klinikker med adresse
    og åbningstider, behandlere, artikler og kontakt. Den bygges af sidernes eget indhold ved hver
    deploy, så den aldrig siger mere end siderne og altid følger med. Google bruger den ikke; den
    er til assistenter, der læser den. Den står ikke i sitemappet og er markeret `noindex`, så den
    ikke dukker op som søgeresultat.
    - **Crawl-tjek af den live side** (fire uafhængige tjek, hvert fund forsøgt modbevist): alle 52
      sider svarer 200 til Googlebot med egen canonical, titel, beskrivelse og én H1, og teksten
      ligger i HTML'en (ingen JavaScript nødvendig); alle 44 gamle adresser sender videre i ét hop;
      alle interne links og billeder svarer 200; ægte 404 på ukendte adresser. Googlebot, Bingbot og
      AI-crawlerne (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended m.fl.) får alle
      samme side; intet blokerer dem. De strukturerede data (klinikker, behandlinger, FAQ,
      artikler) er gyldige.
    - Rettet samme dag: to gamle adresser, som søgemaskinerne stadig har, endte i 404:
      `/hudforbedring/prp-behandling/` går nu til PRF hud og `/hudforbedring/prx-t33/` til Signatur
      ansigtsbehandling (som den gamle peeling-side); begge står også i `legacy-sitemap.xml`.
      `fillox-dk.netlify.app` sender nu videre til fillox.dk (301), undtagen skrifterne, som
      Gecko-temaet henter derfra.
    - Google viser stadig de gamle WordPress-adresser og -titler i søgeresultaterne. Det er normalt
      de første dage efter et domæneskift; de skifter, efterhånden som Google besøger dem og ser
      viderestillingen (typisk en til få uger).
    - [ ] Valgfrit: opret sitet i Bing Webmaster Tools (kan importere fra Search Console med ét klik).
          ChatGPTs søgning og Copilot bruger Bings indeks.
  - **Registrering og medlemskab i bunden af footeren (5/12-2026)** (du: "flot skjold ikon og tekst
    der hedder Registreret hos Styrelsen for Patientsikkerhed", "Medlem af Kosmetika så link til
    kosmetika.dk", "i footer til sidst efter trustpilot"): under Trustpilot-linjen på alle sider står
    nu et skjold med "Registreret hos Styrelsen for Patientsikkerhed" og en roset med "Medlem af
    Kosmetika", der linker til kosmetika.dk (ny fane). Teksterne står i `content/layout.ts` →
    `footer.credentials`. Ingen "godkendt" eller "certificeret": registreringen er et lovkrav og skal
    ikke se ud som en særlig fordel.
    - Fillox City2's profil på Kosmetika (`kosmetika.dk/salon/filloxcity2/`) viser 0/5 stjerner og
      gammel tekst ("2 klinikker", "norsk … klinikkæde"). Ret den hos Kosmetika, så kan linket gå
      direkte til profilen.
    - [ ] Har I udskriften af registreringen fra Styrelsen for Patientsikkerhed? QR-koden på den
          fører til jeres egen side i Autorisationsregistret. Send linket, så kan skjoldet linke dertil.
  - **Geckos mails i Fillox-design (4/12-2026)** (du: "burde vi ikke også optimere og designe de
    her emailss fra gecko"): bekræftelsesmailen er lavet om (`integrations/gecko/mails/bekraeftelse.html`,
    se `integrations/gecko/README.md` → "Mails fra Gecko"): logo, plum, en ren skrift, et kort med
    behandling, tid, behandler og klinik, en knap "Se eller ændr din tid", kortere og rettet tekst
    (ingen dobbelt titel, "kontakt@" med lille k, "500 kr."), Geckos felter uændrede.
    - 5/12-2026 (du: "gør det selv"): sat ind i Gecko af mig, sammen med påmindelse 1 og 2,
      ændret tid, aflyst tid, nulstil adgangskode og kode-mailen, i samme design, på dansk og
      engelsk, med nye emnelinjer ("Din tid hos Fillox er bekræftet" osv.). Gecko gemmer dem
      præcis som filerne (tjekket). De gamle tekster er gemt i
      `integrations/gecko/mails/original/`.
    - [ ] Lav en testbooking, flyt den, og aflys den, og tjek de tre mails. Prøv også "Glemt kode?".
    - [ ] Ret i Gecko: ydelsernes navne og klinikkernes adresser (de står i mailen, som Gecko har dem).
    - [ ] Mailen siger "Udebliver du … 250 kr. for en konsultation og 500 kr. for en behandling"
          (som jeres gamle mail), men handelsbetingelserne siger 100 % af prisen ved udeblivelse.
          Hvilket gælder?
    - [ ] Gælder det stadig, at lægekonsultationen før rynkebehandling foregår online via video?
  - **Gecko: ny kunde i en løkke (4/12-2026)** (du: "når jeg skal bestille så kan jeg ikke oprette
    en ny bruger? den kør lidt i en loop", og så: du var allerede oprettet, og "Glemt kode" virkede;
    "hvis det en kunde som ikke har prøvet det før så ligner det at den bare kær i loop"): Gecko
    afviser en e-mail eller et telefonnummer, den allerede har, uden at sige det. Over kalenderen på
    `/booking` står nu: "Har du booket hos os før? Så har du allerede en profil: vælg “Log ind” og
    “Glemt kode?”, hvis du ikke kan huske din kode." (Gecko ruller op til den linje ved hvert trin.)
    Gecko-temaet er sat ind (du, 4/12-2026).
    - [ ] Bed gerne Gecko om at vise en besked, når en ny kunde allerede findes (fx "Du er allerede
          oprettet. Brug Glemt kode."), eller læg selv en linje ind på log ind-siden i Gecko-admin.
  - **Forsidens skinbooster-kort og PRF-billederne (4/12-2026)** (du: "Kan du af billedet med
    annika på forsiden - Skinbooster vælge det andet måske? Det fremstår meget mørkt på
    hjemmesiden" og "Kan man eventuelt fjerne/slører baggrundene på PRF hår før/efter billederne"):
    - Skinbooster-kortet på forsiden viser nu det andet billede, behandlingen set fra siden
      (IMG_2162, det du sendte; kun beskåret). Ansigterne er større og lysere; persiennerne bag gør
      billedet lidt mørkere i alt, så sig til, hvis det stadig virker for mørkt.
    - PRF hår og Hårtab for mænd: baggrunden bag hovedet på før/efter-billederne er sløret (planten
      og væggen på før-billedet, skabene og stolen på efter-billedet). Hoved, hår, hovedbund og
      skuldre er præcis de samme pixels som før (Apples egen motivgenkendelse på Mac'en fandt
      motivet; kun det uden om er sløret), så resultatet er ikke ændret.
  - **Gennemgang af hele sitet (4/12-2026)** (du: "Tjek siden for andre ting som kan optimeres,
    justeres mm."). Seks uafhængige tjek (udseende, tekst, SEO, hastighed, tilgængelighed og
    besøgendes vej). Rettet:
    - **Samme knaptekst overalt:** "Book en konsultation" også på For mænd og i artiklerne (før
      "Book gratis konsultation" / "Book en gratis konsultation"); "Book tid" i kortet på de
      juridiske sider (før "Online booking"); bundboksen på `/behandlinger` siger "Book en
      konsultation" (som linjen over den) og linker til guiden "Ny hos Fillox?".
    - **"Vores behandlere"** i menuen, "Mød hele teamet" og "Mød vores behandlere" går til siden
      `/behandlere` (før midt på Om os). "Din behandler" på behandlingssiderne linker til
      behandlerens egen profil ("Se hvad Annika tilbyder"), også på mobilen.
    - **Ens bundbokse:** samme luft mellem tekst og knap som på Om os og Ny hos Fillox; Om os'
      bundboks har "Book en konsultation" først; `/behandlere` har nu også sin bundboks med "Book en
      konsultation" på mobilen. Den faste booking-bjælke nederst på mobilen er nu også på
      fillersiden og For mænd.
    - **Tekst:** "Fillerkonsultation" (før "Fillers konsultation"), "Enkeltområder",
      "nedadgående mundvige" alle steder, "arbejder tæt sammen med", "Akne-ar" på begge sider,
      "ca. 30 min" / "ca. 35 min" på lip filler og kindben (som de andre). Behandlerprofilernes
      kort hedder "Klinik" / "Klinikker" (før "Arbejder i", der giver forkert forholdsord ved
      Frederiksberg og Østerbro). Kontaktkortet "Efter en behandling · Vagtlæge 24/7" er det samme
      på mobil og computer. Kontaktformularen viser "Telefon (valgfrit)" og "Klinik (valgfrit)".
    - **Ny hos Fillox?:** FAQ'en om pris siger nu "Første konsultation er gratis." (siden sagde det
      ingen steder); de tre "Udforsk behandlinger for …"-links, der alle gik til samme sted, hedder
      "Se alle hudbehandlinger".
    - **Skinbooster:** restitution "Op til 3 dage" (før "Op til 24 timer", mens FAQ'en på samme
      side siger hævelse i 24–72 timer efter Sunekos).
    - **Laser:** "Online booking af laser hårfjerning åbner 1. januar 2027." står nu lige under
      knapperne øverst på de to lasersider.
    - **Tear trough og næsekorrektion:** prislisten på siden viser ikke længere "Fillerkonsultation
      … v. kosmetisk sygeplejerske", da Tom udfører behandlingen (se spørgsmålet nedenfor).
    - **404-siden** har links til Behandlinger, Priser, Find klinik og Kontakt.
    - **Teknik:** logoet i toppen kommer frem sammen med resten på en langsom telefon (før ca. 1,2
      sekunder senere); prislisten og behandlingskortene henter ikke længere ca. 200 KB andre sider
      på forhånd; større trykflader i mobilmenuens klinikliste og footerens links; søgeteksten for
      Næsekorrektion er kortet til 152 tegn; "Ansøg hos Sundhed+" åbner i en ny fane; filterknapperne
      i bloggen ruller uden animation, når "reducer bevægelse" er slået til; den lille overskrift
      "FIND KLINIK" / "KONTAKT" over H1 står også på mobilen. Bookingbjælken på fillersiden, For
      mænd og Rynkebehandling venter, til knapperne øverst er rullet ud af syne (den dækkede ellers
      "Se behandlingsområder").
    - Ikke ændret med vilje: et delingsudsnit af venteværelsesbilledet (det ville skære blomsterne
      fra, som billedteksten nævner), én fælles afstand fra H1 til intro på alle sider (designet har
      forskellige), Kæbelinjes intro (bygget på Albertes tekst) og et link til "Ny hos Fillox?" i
      menuens "I tvivl om, hvad du skal vælge?" (panelets højde er fast).
    - [x] **Dit valg:** Laser før 1/1-2027: alle "Book"-knapper på lasersiderne går til kalenderen,
          hvor laser ikke kan bookes endnu. Besvaret af Alberte 6/12-2026: alle "Book"-knapper til
          laser er fjernet, til registreringen er på plads (se "Albertes svar (6/12-2026)").
    - [ ] **Dit valg:** Hvem holder konsultationen før tear trough og næsekorrektion (Tom eller en
          sygeplejerske, og er den gratis)? Indtil da står der ingen konsultationslinje i deres
          prisliste.
    - [ ] **Dit valg:** Behandlingssidernes anden knap øverst, "Gratis konsultation", går til samme
          kalender som "Book tid". Skal den hellere være "Se priser" (som på forsiden)?
    - [x] **Dit valg:** Seks fillersider har kun området som overskrift ("Kindben", "Hage" …).
          Skal de hedde fx "Kindben – filler i kindbenene", som Tear trough og Fillox Signatur?
          Ja: SEO fase 2 (5/12-2026).
    - [ ] **Dit valg:** "Ny hos Fillox?" er den længste side på mobilen (ca. dobbelt så meget tekst
          som Om os). Skal den kortes ned (fx kun første afsnit i hvert kort på mobilen, og ét
          afsnit om konsultationen i stedet for to)?
  - **Kontaktformularen via Netlify (4/12-2026)** (du: "Kan ikke lide handelsbetingelser med
    formspree. Vi må drop det og kontakte formular må sende besked videre på mail til Fillox på
    kontakt@fillox.dk"):
    - Formularen på `/kontakt` sender ikke længere til Formspree, men til Netlify Forms, som
      allerede hoster sitet og nyhedsbrevets tilmeldinger. Netlify sender hver besked videre på mail
      til **kontakt@fillox.dk** (en notifikation i Netlify, kun for formularen "kontakt"; mailen
      kommer fra Netlify). Formularen virker nu også uden JavaScript.
    - Privatlivspolitikkens afsnit 14 nævner ikke længere Formspree: der står nu, at det, man
      sender, modtages og opbevares hos Netlify, som sender det videre til os på kontakt@fillox.dk.
    - [ ] **Bekræft adressen først:** Netlify har 4/12-2026 sendt en mail til kontakt@fillox.dk
          med et link, der bekræfter, at adressen må få beskederne. Indtil nogen har klikket på
          det, sender Netlify ingen beskeder videre (de ligger stadig under **Forms → kontakt**).
          Find mailen (kig også i spam), og klik på linket.
    - [ ] Send derefter én testbesked fra `https://fillox.dk/kontakt` og se, at den
          kommer til kontakt@fillox.dk med emnet "Ny besked fra kontaktformularen på fillox.dk"
          (vi sender ikke selv beskeder gennem jeres formular).
    - [ ] Netlify gemmer også beskederne under **Forms → kontakt**. Afsnit 14 lover, at vi sletter
          en henvendelse, når den er besvaret, så slet besvarede beskeder dér med jævne mellemrum.
    - Formspree-formularen bruges ikke mere; du kan slette den i Formsprees kontrolpanel.
  - **Sundhed+-side og ens faktakort (3/12-2026)** (du: "Advarsel! Lån med omtanke – det koster
    penge på Hage mm giver ikke mening … det vigtigt at den constency er der.. så synes jeg vi skal
    lave en knap i bunden hvor der står det med sundhed+.. altså i foter. og lave en hele side med
    det."):
    - **Faktakortene**: Hage, Tindinger, Linjer og folder, Fillox Signatur og PolyPhil Hair viste
      "Konsultation · Vagtlæge · Finansiering: Via Sundhed+" med advarslen under. Nu viser de som
      alle andre sider pris, varighed, holdbarhed (PolyPhil Hair: antal behandlinger, som laser) og
      restitution, og ingen behandlingsside nævner finansiering. `npm run check:market` (regel 24)
      fejler, hvis en side mangler sine fire kort.
      - Linjer og folder: ca. 20 min · ca. 4–6 mdr · stort set ingen (fra de gamle sider om
        nasolabiale linjer og marionetlinjer på fillox.dk).
      - Fillox Signatur: ca. 50 min · ca. 6–12 mdr · 3–5 dage (fra den gamle side om
        ansigtskonturering: "Hævelse er almindelig i ca. 3-5 dage").
      - [x] **Forslag, bekræft:** (Hage og Tindinger godkendt med SEO fase 2, 5/12-2026; PolyPhil Hair
            står stadig åben) Hage og Tindinger: ca. 30 min · ca. 9–12 mdr · stort set ingen
            (tiden som kæbelinje; Alberte: "I områder som kindben og kæbelinje holder det ofte
            9–12 måneder"). PolyPhil Hair: 30–40 min · 4 behandlinger · stort set ingen (de 4 fra
            prislisten; tiden og restitutionen er PRF hårs, men PRF tager også blod, så PolyPhil er
            måske kortere: hvad er PolyPhils egen tid?).
    - **Footeren**: en knap "Finansiering med Sundhed+" med advarslen ved siden af (under den på
      mobilen), over footerens links, på alle sider.
    - **Ny side `/finansiering`** ("Finansiering med Sundhed+"), kort: Albertes Sundhed+-tekst,
      advarslen, "Hvad er en Sundhed+ Kredit?" (den fungerer som en kassekredit, og det er
      Sundhed+, der yder kreditten) og "Har du spørgsmål om betalingen, så spørg i klinikken eller
      kontakt os." Ved siden af et kort med "Sundhed+ vurderer din ansøgning.", advarslen og
      knapperne "Ansøg hos Sundhed+" (det gamle fillox.dk's link med jeres partnerkode) og "Book
      tid". Bygger på den gamle fillox.dk/finansiering, uden "Det koster ikke noget …", "Få råd til
      …", "op til 72 måneder" (ingen tal, som aftalt 2/12), "rådighedsbeløb" og "kun betaler for
      den del af kreditten, de tager i brug" (en påstand om prisen, som I ikke kan stå inde for).
      Den gamle adresse fillox.dk/finansiering er siden igen (den sendte videre til `/priser`
      indtil nu). Sundhed+-boksen på `/priser` og kortet i "Priser"-menuen har begge linket "Læs
      om finansiering →" til siden.
  - **Albertes gennemgang (3/12-2026, sendt videre af dig)**:
    - **Forsiden**: gruppebilledet står øverst i stedet for billedet af Alberte ("i lidt dårlig
      kvalitet"). Under "Vi forbedrer, vi forandrer ikke" viser lip filler-kortet kvinden med
      håndspejlet (det billede, du sendte i dag; jeg går ud fra, at det er "det vedhæftede
      billede"), kæbelinje-kortet viser en behandler ved arbejdet (et udsnit af
      lip filler-behandlingsbilledet, hvor læberne og sprøjten ikke ses), og skinbooster-kortet viser
      skinbooster-behandlingen på halsen (IMG_2161) i stedet for kvinden med spejlet (du: "vi kan
      bruge 1 af de billeder på forsiden på skinbooster"). Du har set kortene ("resten også ok").
      Vi har intet billede af en kæbelinjebehandling: send gerne et.
    - **Klinikkerne to gange nederst på forsiden**: er med vilje (du: "det fint"), uændret.
    - **Teamportrætterne** (forsiden, Om os, `/behandlere`, "Mød resten af teamet"): alle ansigter
      er nu lige store, så store som Annikas, og står på samme linje; Mike er centreret. Tom,
      Alberte, Mike, Simone og Frederikke er derfor zoomet lidt ind på de høje kort (Om os og
      `/behandlere` fra 768 px) og lidt ud på de næsten kvadratiske kort (forsiden fra 768 px, Om
      os og `/behandlere` på mobilen), hvor de før var større end Annika.
    - **Simones og Frederikkes profiltekster** står på deres profilsider (se punktet nedenfor).
    - **Filler-siderne**: "Om behandlingen" på Hage, Linjer og folder, Tindinger og Fillox
      Signatur er nu Albertes tekst "Filler – naturlig balance og harmoni", ordret. Under "Sådan
      foregår det" står "Der tilbydes altid kontrol efter behandlingen" i stedet for "Gratis
      kontrol bagefter" (på alle sider med det afsnit). "Gør det ondt?" siger nu "Vores fillers
      indeholder lidocain …" på filler-siderne og på siden for mænd. Navnet blev fjernet 26/11 af
      hensyn til reglerne om receptpligtig medicin; nu står det efter Albertes ønske, ligesom hendes
      hyaluronidase-sætning (se "Kendt § 66-risiko"). Artiklerne siger stadig "lokalbedøvende
      middel". På fillersiden står "Filler er en gel …" (før "Filleren er en gel …").
      - [ ] Prislisten ("Konsultation og kontrol er altid gratis"), kortet "Gratis kontrol" hos
            behandlerne og artiklerne siger stadig gratis kontrol. Er kontrollen stadig gratis,
            eller skal de også ændres?
    - **Kindben**: billedet, hvor Alberte står med Botox, er fjernet fra alle filler-sider og fra
      fillersiden. Samme aften (du: "på mange af de sider er det stadig billede af alberte.. fx..
      Kæbelinje Kindben Hage"): Kindben, Kæbelinje, Hage, Tindinger, Fillox Signatur og fillersiden
      viser nu behandlingsrummet (uden personer), ligesom tear trough og næsekorrektion. I Drive er
      der intet behandlingsbillede af andre medarbejdere end Alberte (Annikas skinbooster-billede
      viser en nål ved øjet og bliver på skinbooster-siden). Lip filler og Linjer og folder har
      deres egne billeder. Forsidens kæbelinje-kort og artiklen "0,5 eller 1 ml?" viser stadig lip
      filler-behandlingsbilledet.
      - [ ] Behandlingsbilleder af de andre behandlere (fx fra fotograferingen i januar) kan
            erstatte rummet på filler-siderne.
    - **Tear trough**: Albertes tekst, ordret: titlen er overskriften, undertitlen indleder introen
      (med sætningen om Tom), og hendes syv afsnit og to underoverskrifter står under "Om
      behandlingen". "Udføres af: Tom (læge)", "Din behandler: Tom" og "v. Tom (læge)" ved prisen
      på /priser; tear trough står også på Toms profil, og hans tekst siger "Næsekorrektion og tear
      trough udføres af ham". Tilføjet af os (markeret til gennemsyn): kortteksten på
      /behandlinger, søgeteksten, de tre punkter under "Godt til" og Tom i FAQ'en om placeringen.
      - [x] Prisen: 1.999 kr er Toms pris, ligesom næsekorrektion (du: "bare skriv den pris du
            siger, så kigger vi på det"); noten under Toms kort siger det.
    - **Rækkefølgen under filler** er nu Albertes: lip filler, hage, kindben, kæbelinje, linjer og
      folder, tear trough, tindinger, næsekorrektion, Fillox Signatur (oversigten, menuerne og
      fillersiden; mega-menuen viser de første fire). Prislisten på /priser er uændret.
    - **Nye billeder fra Drive**: hagen (IMG_7690) er det tredje par på Hage; læberne ("Billede
      28", med samme "Ryd op"-mærke som mandens efter-billede) det fjerde par på Lip filler; PRF hår
      (IMG_2116) er et par på PRF hår og Hårtab for mænd; PRF-behandlingsbilledet (IMG_2160) står
      øverst på PRF hår. Alle er kun beskåret. Lip filler har nu fire par, vist som to rækker af to
      fra tablet og op.
      - [x] Rækkefølgen på PRF-parret: det nederste billede i collagen er før (du: "korrekt").
      - [x] Skinbooster: IMG_2161 stod på forsidens skinbooster-kort til 4/12-2026; siden da IMG_2162
            (se "Forsidens skinbooster-kort og PRF-billederne").
      - [ ] Bekræft, at samtykket dækker hjemmesiden for klienterne på de nye billeder (PRF-
            behandlingen, skinbooster-behandlingen og de tre nye før/efter-par).
  - **Profilsider til Simone og Frederikke** (du, 3/12-2026: "De begge udfører filler/skinbooster,
    botox, laser (når det kommer) og microneedling …"): `/behandlere/simone` og
    `/behandlere/frederikke` findes nu, bygget som Annikas og Mikes: portræt, intro (deres egen
    første sætning, ordret), tre faktakort (klinikker og to stikord fra deres tekst), "Sådan
    arbejder jeg" (deres eget citat i tre kort; ændringerne står lige nedenfor), seks
    behandlingskort på områdeniveau og booking. Ingen anmeldelser nævner dem endnu, så siderne har
    intet anmeldelsesafsnit. Se "Nye behandlere" for de åbne spørgsmål.
    - **Hvad der er ændret i deres citater på kortene:** Frederikkes: "den enkeltes ønsker" er
      blevet til "dine ønsker", fjerde sætning stopper efter "med omtanke", og hendes første
      sætning er overskriften ("Mere end det ydre"). Simones: første sætning står ordret, og
      anden sætning er delt i to kort ("… den behandling, der passer bedst til dig" og "Sammen
      finder vi frem til den behandling, der understøtter din naturlige skønhed").
    - **Ikke vist endnu:** Simones andet afsnit ("Som behandler er Simone nærværende …") og
      Frederikkes anden sætning ("Hendes tilgang …") står kun som stikord i faktakortene. Sig
      til, hvis hele teksten skal stå på profilen.
    - **Portrætterne er beskåret foroven** (kun beskåret, 320 og 208 rækker væg), så deres
      ansigter står i samme højde og størrelse som de andres øverst på profilen på telefon og
      tablet. Kortene på forsiden og Om os viser samme udsnit som før.
  - **Simones tekst** (du, 3/12-2026, "Simones tekst"): hendes kort på Om os og `/behandlere` har
    nu en tekst som de andres. Kortteksten er hendes første afsnit, ordret ("Med en
    sundhedsfaglig baggrund fra primærsektoren og ortopædkirurgien kombinerer Simone …"). På
    mobilen står kernen af den sætning kort, som de andres: "Kombinerer klinisk erfaring med en
    særlig passion for æstetik." Citatet (kun på Om os) er første sætning af hendes citat, ordret:
    "For mig er det vigtigt, at du føler dig set, hørt og tryg." Hele teksten (begge afsnit og
    hele citatet) står ordret som kommentar ved hendes post i `content/team.ts`; profilsiden er
    lavet ud fra den samme dag (punktet ovenfor).

Fra Albertes mail "Hjemmeside" (2/12-2026, sendt videre af dig; "gør hvad hun skriver"). Hendes
tekster står, som hun skrev dem; kun stavefejl og grammatik er rettet (listet nedenfor), og alt
nyt er markeret `// TODO: copy review (2026-12-02, Alberte)`. Ingen priser er ændret.

- **Toms portræt** (Alberte: "Udskift portrættet af Tom med det nye billede, der ligger i den
  delte mappe"): hans nye portræt fra "Medarbejder - portræt billede" står nu på forsiden, på Om os
  (lægeafsnittet og teamet), på `/behandlere`, øverst på hans profil, i delingsbilledet til hans
  profil (Facebook, LinkedIn, beskeder) og under "Din behandler" på næsekorrektion. Det gamle foto
  i klinikken er slettet.
  - Broderiet: på det første billede (IMG_2123) stod der "Dr. Hegsiberg" under FILLOX-logoet.
    Alberte har lagt en rettet udgave af samme billede i Drive (`tom-dr-haugland.png`, samme
    udsnit), hvor der står "FILLOX® Dr. Haugland", og den bruges nu, som den er, uden retouche.
    Broderiet er en del af fotoet; sitets tekster kalder ham stadig "Tom", ikke "Dr. Tom" (din
    beslutning 30/11-2026 gælder teksterne).
  - **Til dig (én gang):** ifølge filens indbyggede oplysninger (C2PA) er den lavet med ChatGPT
    2/12-2026 ud fra fotoet. Hele billedet er altså gendannet, også ansigtet, ikke kun broderiet
    (baggrunden er også lidt mørkere og mere grå end før). EU's AI-forordning (art. 50) kan
    kræve, at et AI-redigeret billede af en rigtig person, der kan tages for et almindeligt foto,
    oplyses som AI-redigeret; spørg jeres jurist, eller brug et foto fra fotograferingen i januar,
    når det kommer.
  - Fotoet er beskåret til et halvportræt (hoved til lige under brystlommen) som de andres, så
    hans ansigt står på samme linje og i samme størrelse som deres på alle kort; delingsbilledet
    er skåret fra hele fotoet.
  - Under "Din behandler" ved 640–767 px (store telefoner på tværs, iPad mini på højkant) står
    ansigterne nu i samme størrelse og med luft over håret på næsekorrektion (Tom), lip filler
    (Annika) og hudsiderne (Alberte). Før var Toms ansigt ca. 1,3 gange de andres, og hans hår
    rørte billedets overkant. Hans foto er tættere beskåret end de andres og kan ikke vises mindre
    dér, så Albertes og Annikas er zoomet lidt ind til samme størrelse.
  - **Til dig:** på Om os viser lægeafsnittet og hans kort længere nede nu næsten samme udsnit
    (det gamle foto stod i hele højden i klinikken, med planten). Et andet udsnit af samme foto
    skiller dem ikke ad (fra 1280 px er feltet næsten kvadratisk; et tættere udsnit bliver uskarpt,
    og baggrunden kan ikke gøres bredere, for hans arme går ud til kanten). Det kan et andet foto
    af ham, fx fra fotograferingen i januar.
- **Annikas portræt** (Alberte: "Zoom ud på Annikas portræt, så Fillox-logoet bliver synligt."):
  **sat i bero** (du, 2/12-2026: "så glem billede med annika, lad det være for nu"). Fotoet og
  udsnittene er som før, undtagen under "Din behandler" på lip filler-siden ved 640–767 px, hvor
  det er zoomet ca. 1,3× ind til samme ansigtsstørrelse som de andres (se "Toms portræt"; på
  retina-skærme er det dér lidt blødere end før, til der kommer en større original). Skal hendes
  udsnit dér være helt som før, bliver Toms ansigt igen ca. 1,3 gange hendes; sig til. Fotoet er beskåret helt tæt over hendes hår, så det kan ikke zoomes ud uden
  at redigere billedet, og logoet skæres kun af under "Din behandler" ved 640–767 px; på alle
  teamkort og øverst på hendes profil ses det. Kommer der en original med mere luft over hovedet (fx
  fra fotograferingen i januar), kan logoet komme med overalt.
- **Frederikkes tekst** (du, 2/12-2026, "Tekst til Frederikke (hjemmeside)"): hendes kort på Om os
  og `/behandlere` har nu en tekst som Albertes, Annikas og Mikes:
  - Kortteksten er din første sætning, ordret: "Frederikke er kosmetisk sygeplejerske hos Fillox
    med en stor interesse for æstetik, hudens sundhed og naturlig skønhed." På mobilen står den
    uden titlen, der står lige over, som de andres korte tekster: "Har en stor interesse for
    æstetik, hudens sundhed og naturlig skønhed."
  - Citatet (kun på Om os, som de andres) er én kort sætning af hendes citat, ordret: "Jeg tror
    ikke på at følge trends eller overbehandle." De andres citater er også én kort linje.
  - Hendes mail står nu nederst på kortet, på linje med de andres "Se hvad … tilbyder →". Simones
    mail er flyttet med ned, så de to mails står på samme linje i rækken, hvor de står side om
    side (før stod Simones lige under klinikkerne, højere end Frederikkes). Under 560 px, hvor
    kortene står i én kolonne, flytter intet sig.
  - **Hele teksten** (begge sætninger og hele citatet) står ordret som kommentar ved hendes post
    i `content/team.ts`. Hele afsnittet ville være den længste tekst på kortene. Profilsiden er
    lavet ud fra teksten 3/12-2026, da du havde skrevet, hvilke områder hun udfører (se
    "Profilsider til Simone og Frederikke").
  - Foto: hendes portræt står på kortet siden 2/12-2026 (filen uden navn i "Medarbejder -
    portræt billede", `att.sXTY….jpg`; du bekræftede samme dag, at det er hende: "ja billed er er
    frederike").
- **Om os: hele afsnit væk i stedet for lidt fra hvert** (du, 2/12-2026: "Fremfor fjerne lidt fra
  hver sektion så fjern måske en sektion. Det vil være bedre. Og teit det vil være bedre at rykke
  academy del til sidst fx"):
  - **Tilbage:** alle afsnit, der står på siden, har igen hele teksten fra 28/11 (som før
    forkortelsen 1/12): toppen ("Det var en af tankerne bag Fillox …", "Til gengæld skal du kunne
    stille høje krav til fagligheden" og "Hos Fillox skal du møde dygtige mennesker …"), lægen
    ("har en central rolle i den faglige udvikling …" og "Tom har stor erfaring … ikke kun på
    eksterne kurser"), "Samme kompetence" ("Kvaliteten må ikke afhænge af …", "Vores behandlere
    lærer af hinanden …" og "… og måden, vi bygger klinikker på"), teamet ("Bag hver behandling
    står et menneske …"), Fillox Academy ("Det er let at finde en klinik, der tilbyder
    rynkebehandling, filler, laser …", "Vores behandlere lærer ikke kun at udføre behandlinger …",
    "faglig udvikling" i listen over fag og den fremhævede sætning "Et godt resultat kræver den
    rette behandling. Endnu vigtigere er en behandler, der kan vælge og udføre den korrekt.") og
    "Velkommen til Fillox" ("Vi glæder os til at vise dig, hvad vi kan", se næste punkt).
  - **Én undtagelse: "Velkommen til Fillox" har kun første halvdel af sin sætning.** Fillox
    Academy står nu lige over båndet, og det afsnit slutter med "… behøver du ikke selv vide,
    hvilken behandling du har brug for. Det hjælper vi dig med." Båndet sagde lige derefter "Vi
    glæder os til at vise dig, hvad vi kan – og hjælpe dig med at finde den rette behandling.":
    det samme løfte to gange i træk ("hjælpe dig med" to gange, og "den rette behandling" står
    også i den fremhævede sætning lige over). Nu står der kun "Vi glæder os til at vise dig, hvad
    vi kan." (bureauets egne ord, markeret til copy review). Vil du hellere have hele sætningen
    tilbage, eller en anden afslutning på båndet, så skriv det.
  - **Taget ud i stedet:** to hele afsnit. "Høj kvalitet behøver ikke komme med en høj pris" (ude
    siden 1/12: det gentog toppen) og det rosa bånd "Den rigtige behandling kræver mere end ét
    værktøj" med "Vi vil hellere være eksperter i at vælge den rigtige behandling end i at sælge én
    bestemt." Det samme siger Fillox Academy-afsnittet ("… hvilken der er den rigtige – og hvornår
    en anden løsning giver et bedre resultat"). Den ene sætning fra prisafsnittet, der ikke står
    andre steder, står stadig sidst i toppens andet afsnit: "Vi bruger pengene på uddannelse,
    medicinsk udstyr og gode produkter."
  - **Ny rækkefølge:** toppen · lægen · "Samme kompetence" · teamet · Fillox Academy · "Velkommen til
    Fillox". Før: toppen · Fillox Academy · lægen · "Samme kompetence" · det rosa bånd · teamet ·
    "Velkommen til Fillox".
  - **Lægeafsnittet er rosa** (før sandfarvet): det står nu lige under toppen, og på en computer
    lignede to sandfarvede felter lige efter hinanden ét stort felt. Rosa lige under toppen er som
    på forsiden og behandlingssiderne, og Tom-båndet nederst på `/behandlere` er også rosa.
  - "Mød vores team ↓" i toppen og alle links til `/om-os#behandlere` (menuen "Vores behandlere",
    forsiden, Ledige stillinger, For mænd, behandlingssiderne og bloggen) virker som før. Toms foto
    står stadig to gange på siden (lægeafsnittet og hans kort), se "Toms portræt" ovenfor; nu med
    ét afsnit imellem i stedet for to.
  - **Ord på siden:** 668 i stedet for 539 på en computer (1440 px) og 621 i stedet for 492 på
    mobilen; før 1/12 var det 840 og 799. Uden behandlerkortene, som ikke er rørt: 444 ord (315
    efter 1/12, 638 før). Siden er lidt kortere at scrolle på en computer (6385 i stedet for 6491
    px) og ca. 3 % længere på mobilen (9891 i stedet for 9567 px).
- **Åbningstider for Frederiksberg og Østerbro** (Alberte: "Opdatér åbningstiderne for
  Frederiksberg og Østerbro til mandag–fredag kl. 9–18 og lørdag kl. 10–17"): begge viser nu
  "Man–fre 9–18 · Lør 10–17" (på mobilen på `/klinikker` "Mandag–fredag 9–18", "Lørdag 10–17";
  søndag er lukket og står ikke) på `/klinikker`, på forsidens klinikkort, i "Find klinik"-menuen,
  i mobilmenuen, i footeren og i Googles strukturerede data. Før: man–tir 8–20, ons–fre 8–16, lør
  9–17. På forsidens klinikkort står tiderne på én linje på alle fire kort, også ved 1024–1039 px
  (iPad på tværs), hvor City2's og Amager Centrets lidt længere linje før brød over to linjer ved
  siden af de to andres ene. **Til dig/klinikken:** ret de samme tider i Gecko og i Google Business-profilerne for
  Fillox Frederiksberg og Fillox Østerbro, så booking, Google og sitet siger det samme.
- **Sundhed+ som overskrift** (Alberte: "Erstat den nuværende finansieringstekst med information
  om Sundhed+. Brug Sundhed+ som overskrift."): finansieringsboksen på `/priser` og kortet i
  "Priser"-menuen hedder nu "Sundhed+" (før "Del betalingen op i rater"; den lille overskrift
  "Finansiering" over boksen er der stadig). Teksten er hendes (fra 768 px): "Med en Sundhed+
  Kredit kan du dele betalingen for din behandling hos Fillox op. Sundhed+ vurderer din ansøgning
  ud fra din økonomi og oplyser, hvor meget du eventuelt kan låne, og på hvilke vilkår." På mobilen
  og i "Priser"-menuen står den korte udgave: "Med en Sundhed+ Kredit kan du dele betalingen op.
  Sundhed+ vurderer din ansøgning." (menuen er lige så høj som før). "Advarsel! Lån med omtanke –
  det koster penge." står stadig under teksten alle steder; faktakortet "Finansiering: Via
  Sundhed+" og punktet "Finansiering mulig" er uændrede.
  - **Ikke med, afgjort:** hendes sætning "Det er gratis at blive medlem af Sundhed+ og at ansøge
    om kredit." Du, 2/12-2026: "ja glem kredit grænse og det fint med fjerne gratis at blive
    medlem osv". Den er ude for godt (Forbrugerombudsmandens vejledning om kreditmarkedsføring,
    november 2026, punkt 4.3: et omkostningsord som "gratis" om kreditten kræver et fuldt
    repræsentativt eksempel).
  - **Kreditgrænsen, afgjort:** Albertes note (ikke en tekst til sitet) var: "Kreditgrænsen er
    udeladt af teksten, fordi Sundhed+ oplyser forskellige maksimumsbeløb på sine sider. Bekræft
    beløbet for Fillox-aftalen, og få den endelige kredittekst godkendt inden publicering." Du,
    2/12-2026: "ja glem kredit grænse". Sitet nævner intet beløb, og der er intet at bekræfte.
- **Skinbooster** (Alberte, "Skinboostere og Profhilo"): "Om behandlingen" begynder nu med hendes
  "Hvad er en skinbooster, og hvordan adskiller Profhilo sig?", og hendes "Hvilke behandlinger
  tilbyder vi hos Fillox?" står som en punktliste (Sunekos, Ejal40, Polynukleotider og Profhilo,
  med link til Profhilo-siden) i stedet for "Vores skinboostere" (de tre produkter med hver sin
  underoverskrift; ellers ville siden beskrive hvert produkt to gange). Hendes "Hvor mange
  behandlinger skal jeg have?" er nu svaret i FAQ'en (før: Ejal40 igen efter 2–3 uger og 1–2
  gange om året, Sunekos 3–4 behandlinger med 1–2 ugers mellemrum). Kortere, fordi det nu står i
  hendes første tekst: "Afhængigt af produktet kan målet være at øge hudens fugtindhold, gøre
  hudstrukturen mere jævn eller blødgøre fine linjer." er taget ud af "Hvad er forskellen på
  skinbooster og filler?". Artiklen "Skinbooster eller Profhilo" siger nu som hende, at Profhilo
  hører til samme gruppe: "…, og Profhilo er et specifikt produkt i samme gruppe." (før "…, mens
  Profhilo er en behandling for sig."). Med fra "Vores skinboostere": "Vi tilbyder behandlingen i
  ansigtet, under øjnene og i hårbunden." (polynukleotider). Ude med den: "40 mg hyaluronsyre pr.
  2 ml", "seks aminosyrer" og "oprenset DNA fra fisk". Vi skriver "Ejal40" (hun skrev "Ejal 40"),
  som producenten og resten af sitet og prislisten.
- **Profhilo** (Alberte, "Profhilo og Profhilo Structura"): siden hedder nu "Profhilo og Profhilo
  Structura" øverst, de to første sætninger af hendes første afsnit er introen, de to sidste
  ("Det særlige ved Profhilo er dens patenterede teknologi …") står først i "Om behandlingen" (som
  én intro gjorde de toppen til den højeste på sitet, "Book tid" kom under skærmkanten på en
  computer, og introen gentog "Godt til"), og derefter hendes "Hvad er forskellen?" med Profhilo,
  Profhilo Structura og "Begge forløb starter som udgangspunkt med to behandlinger med 30 dages
  mellemrum. Ved en konsultation …". Rettet: "injekceres i ansigtet, hals delcotte.," →
  "injiceres i ansigtet, på halsen og i décolletéen.", "kontur - subtil løft og vævsstøtte" →
  "kontur med et subtilt løft og støtte til vævet". Kortet på `/behandlinger` siger nu det samme
  som hendes intro: "Injektionsbehandling med hyaluronsyre til hudens fugt og elasticitet og til
  let hudslaphed." (før "Hyaluronsyre, der stimulerer kollagen og elastin, til løs hud i ansigtet
  og på halsen."). Hendes note "(HUSK - skriv
  injektion og ikke sprøjte)" står ikke i teksten (se sidste punkt), og hendes fede "to
  behandlinger med 30 dages mellemrum" er almindelig tekst (fed bruges kun til navnet først i et
  afsnit). "Godt til" er skrevet ud fra hendes tekst: "Hudens fugt og elasticitet", "Let
  hudslaphed og kreppet væv", "Ansigt, hals og décolleté", "Kindernes fylde og kontur". Ude: den
  gamle tekst (Schweiz, termisk tværbinding, "5 punkter på hver side"), Structura-sætningen fra
  IBSA's kilder, linket "Læs om polynukleotider" og FAQ'en "Hvor mange behandlinger skal jeg
  have?" ("Gentag behandlingen 4–6 uger efter …, 1–2 gange om året"), som modsagde hendes 30
  dage. Artiklen "Skinbooster eller Profhilo" siger nu det samme om forløbet. Profhilo Structura
  står allerede i prislisten (2 ml: 3.250 / 5.250 kr) og på siden.
  - **Til Alberte:** "Det gør det muligt at samle en høj og lav koncentration af hyaluronsyre i et
    produkt, der fordeler sig i vævet." står, som hun skrev det. Mener hun "en høj og en lav
    koncentration" eller "en høj koncentration af hyaluronsyre med høj og lav molekylvægt"
    (sætningen før handler om to molekylvægte)? Vi retter sætningen, når hun svarer.
- **Microneedling** (Alberte, "Microneedling med Dr. Pen"): siden hedder nu "Microneedling med
  Dr. Pen" øverst ("Dr. Pen" deles aldrig over to linjer, heller ikke i introen), hendes første
  afsnit er introen, "Varighed" er "ca. 45 min" (hendes
  "Behandlingen tager ca. 45 minutter."; før ca. 30 min), "Restitution" er "Nogle dage" (hun:
  "Reaktionen aftager som regel i løbet af nogle dage"; før 1–3 dage), "Godt til" er hendes
  liste, "Om behandlingen" er "Microneedling alene, med NCTF eller med exosomer" med NCTF og
  Exosomer som punkter, og FAQ'en har hendes "Første gang med microneedling?" og "Hvordan ser
  huden ud bagefter?" (det sidste i stedet for "Er der bivirkninger?": "Rødme og ømhed … 24–72
  timer", som hendes "op til en uge" modsagde). Rettet: "Hydering" → "Hydrering", "Forbedre
  hudstruktur" → "Bedre hudstruktur" (som de andre punkter), "om hvilket supplement der passer til
  din hud, dens behov og her din ønsker til resultat" → "hvilket supplement der passer til din
  hud, dens behov og dine ønsker til resultatet", "hvilke områder og din hud behov" → "hvilke
  områder og behov i din hud", "struktur/væv" → "struktur", "Oftes anbefaler vi et forløb af 3
  behandlinger m 4-6 uger mellem" → "Oftest anbefaler vi et forløb på 3 behandlinger med 4–6
  ugers mellemrum." Ude: Infini-teksten, NCTF 135 HA-sætningen, "Vi behandler oftest ansigt og
  nakke, men også …", de gamle "Godt til" ("Fine linjer og rynker", "Dehydreret hud", "Grå og
  blød hud", "Tynd og løs hud") og FAQ'en "Hvornår kan jeg se resultatet?" ("Mange ser en effekt
  med det samme, men den bedste effekt ses typisk 1–2 uger senere. Vi anbefaler mindst tre
  behandlinger …"): hendes tekster siger, at forbedringen kommer gradvist over et forløb på 3
  behandlinger med 4–6 ugers mellemrum, og det svarer "Første gang med microneedling?" nu på.
  - **Til dig:** prislisten har microneedling alene og med NCTF 135 HA, men ingen række med
    exosomer (se "Microneedling & Exosomer" under "Priser ændret i WordPress efter kopien"). Skal
    der en pris på `/priser`?
  - **Til dig:** `/ny-hos-fillox` viser stadig microneedling under "Jeg oplever, at huden er blevet
    slappere" (siden sagde før "Tynd og løs hud"; nu "nyt kollagen" og "hudens struktur"). Skal den
    blive der?
- **"Injektion", ikke "sprøjte"** (Alberte: "HUSK - skriv injektion og ikke sprøjte"): rettet i
  alle behandlingstekster og artikler:
  - Kindben: "Filleren sprøjtes ind med en meget tynd nål" → "Filleren injiceres med en meget tynd
    nål".
  - Næsekorrektion: "Filleren sprøjtes ind med en tynd nål" → "Filleren injiceres med en tynd nål".
  - "Er der bivirkninger?" på Kindben, Kæbelinje, Kæbelinje for mænd, Tear trough og
    Næsekorrektion: "hvor filleren er sprøjtet ind" → "hvor filleren er injiceret".
  - "Hvordan foregår behandlingen?" på PRF hud, PRF hår og Hårtab for mænd: "Plasmaet beriges og
    sprøjtes derefter ind i området" → "… injiceres derefter i området".
  - PRF hår og Hårtab for mænd, "Om behandlingen": "sprøjtes direkte ind i hovedbunden" →
    "injiceres direkte i hovedbunden".
  - Profhilo: "Vi sprøjter produktet ind i 5 punkter …" er væk med hendes nye tekst.
  - Artiklerne: "Lip filler for første gang" ("derefter sprøjter din behandler filleren ind" →
    "derefter injicerer din behandler filleren"), "0,5 eller 1 ml?" ("filleren sprøjtes ind" →
    "filleren injiceres"), "Hævelse og blå mærker" ("hvor filleren er sprøjtet ind" → "hvor
    filleren er injiceret") og "Skinbooster eller Profhilo" (to steder: "sprøjtes det ind i huden"
    → "injiceres det i huden", "Produktet sprøjtes ind i 5 punkter" → "Produktet injiceres i 5
    punkter").
  - Ikke rettet: alt-teksterne til de to fotos, hvor en behandler holder eller gør en sprøjte klar
    (de beskriver genstanden på billedet), og anmeldelserne fra Trustpilot (citeres ordret).
- **Samme opbygning på filler- og botoxsiden** (Alberte: "Kan vi bruge samme enkle opbygning på
  siderne om filler og botox? Øverst får kunden en kort forklaring på, hvad behandlingen går ud
  på, og hvordan den virker. Derefter ser kunden, hvilke behandlinger og behandlingsområder vi
  tilbyder hos Fillox."). Hendes eksempel-skærmbillede manglede i mailen, så fillersiden er
  forbilledet: `/behandlinger/fillers` havde allerede den opbygning og er uændret. Rynkesiden
  (`/behandlinger/rynkebehandling`) følger den nu, med de samme byggeklodser:
  1. Øverst overskriften og én kort intro ("Rynker og fine linjer er en naturlig del af livet …")
     med "Book en konsultation" og "Se behandlingsområder", som på fillersiden.
  2. "Hvad er Botox?" (hendes tekst) lige under, som "Hvad er filler?". Den står dermed mere
     fremme end før (den kendte § 66-risiko, se "Botox og markedsføring").
  3. "Behandlingsområder" med de samme kort som på fillersiden, 11 i alt: "Rynker i panden",
     "Bekymringsrynken" og "Smilerynker omkring øjnene" (hele teksten står på kortet),
     "Andre linjer og rynker" (→ Andre behandlingsmuligheder) og de syv områder fra Andre
     behandlingsmuligheder: lip flip, gummy smile, nedadgående mundvige, tyggemuskler, platysma,
     svedtendens (hyperhidrose) og tænderskæren, hver med sin første sætning og "Læs mere" til
     sit afsnit dér. Ingen priser på kortene (rynkesiderne viser ingen priser); "Se alle priser
     →" ved overskriften går til rynkekortet på `/priser`, som på fillersiden.
  4. Resten i samme rækkefølge som før: "Hvilken behandling passer til dine rynker?", "Vi
     forbedrer, vi forandrer ikke", "Hvad sker der ved en konsultation?", "Faglig kompetence hos
     Fillox", Priser og Find klinik, artiklerne, FAQ og "Er du i tvivl om, hvor du skal begynde?".
  - **Taget ud, fordi siden ellers sagde det to gange** (bureauets tekst; sig til, hvis noget skal
    tilbage): introens to afsnit efter den første, "Der findes forskellige muligheder for at
    behandle rynker, men hvilken behandling der er relevant, afhænger af både årsagen til
    rynkerne, hudens tilstand og dine ønsker." (det siger "Hvilken behandling passer til dine
    rynker?"; sætningen er stadig sidens beskrivelse i Google) og "Hos Fillox møder du behandlere
    med sundhedsfaglig baggrund, som arbejder efter fælles faglige standarder og får løbende
    undervisning gennem Fillox Academy. Vi hjælper dig med at forstå mulighederne og finde frem
    til, hvad der giver mening for dig." (det siger "Faglig kompetence hos Fillox" og det sidste
    bånd); overskriften "Hvilke typer rynker kan behandles?" (dens fire områder er nu de første
    kort, og dens indledning "Det er ikke alle rynker, der opstår på samme måde …" står nu øverst
    i "Hvilken behandling passer til dine rynker?") og dens sidste sætning "Ved en konsultation
    vurderer vi, hvilke muligheder der er relevante for netop det område, du ønsker rådgivning
    om." (det siger "Vi forbedrer …" og "Hvad sker der ved en konsultation?"); og vores link
    "Andre behandlingsmuligheder →" (kortene linker nu dertil).
  - **Ikke med:** Traptox og "Botox for mænd" har intet kort, fordi ingen af de to sider har et
    afsnit om dem (Traptox står kun i prislisten; den gamle Botox for mænd-adresse sender til
    rynkesiden). Det samme gælder prislistens nefertiti lift, rygerynker, nose slimming, bunny
    lines og brynløft. Skriver Alberte en tekst, får de et kort.
  - **Til Alberte:** de tre første kort ("Rynker i panden", "Bekymringsrynken", "Smilerynker
    omkring øjnene") har ingen "Læs mere", for der er ikke mere at læse om dem på sitet. Skal de
    have en tekst hver, så de ligner de andre kort? Indtil da står de aldrig i række med et kort
    med "Læs mere": på tablet (768–1023 px, to kolonner) står "Smilerynker omkring øjnene" alene i
    fuld bredde, fra 1024 px fylder de tre den første række.
  - **Mobil:** den faste "Book en konsultation"-bjælke nederst dækkede ved første visning på en
    almindelig iPhone (390 × 844) den nederste halvdel af knappen "Se behandlingsområder". Siden
    4/12-2026 venter den på Rynkebehandling, fillersiden og For mænd (som også har fået den), til
    knapperne øverst er rullet ud af syne; på behandlingssiderne står den fra start (designet).
- **Billeder i Drive** (Alberte: "Der er lagt billeder op på drev i mapper, som henviser direkte
  til filler: læber, filler: kindben, botox m.m"): mapperne "Filler - Læber", "Filler Hage",
  "Filler kæbe" og "BOTOX" (lagt op 30/11) er gennemgået 1/12-2026. Hvad der står på sitet, og
  hvad der er holdt tilbage og hvorfor, står under "Fotos fra Drive" → "Gennemgået 1/12-2026".
  - Der er ingen mappe med kindben i Drive. **Til Alberte:** mangler den at blive lagt op?
  - Efter gennemgangen kom én fil til i "BOTOX": "BTOX beh.png" (1/12 kl. 17.30). Den er **ikke
    gennemgået endnu** og står ikke på sitet. Sig til, så gennemgår vi den efter de samme regler
    som de andre Botox-billeder: stemningsbilleder uden produkt og sprøjte; før/efter er tilladt
    på jeres egen hjemmeside (med samme tjek i journalen som parret på Hage).
- **Professionelle billeder i januar** (Alberte: "Derudover får vi professionelle af personale,
  klinikken, live behandlinger m.m i starten af januar"): noteret, intet at gøre endnu. Når de
  kommer, kan de erstatte stemningsbillederne (telefonfotos, se "Større originaler" under "Fotos
  fra Drive") og give Tom et andet foto i lægeafsnittet på Om os (se "Toms portræt" ovenfor).
  Botox-siderne får stadig kun stemningsbilleder uden produkt og sprøjte.
- **Stadig åbent fra før:** artiklen "Skinbooster eller Profhilo" beskriver Ejal40 og Sunekos med
  de gamle tekster (se "Artiklen 'Skinbooster eller Profhilo'" under "Albertes rettelser
  26.–27/11-2026"); hendes nye linjer om produkterne kunne bruges dér. Det samme gælder
  artiklens Profhilo-afsnit: det har stadig den gamle tekst fra Profhilo-siden ("termisk
  tværbinding", "stimulerer hudens egen produktion af kollagen og elastin", "Produktet injiceres i
  5 punkter på hver side af ansigtet, 1 ml på hver side"), som hendes tekst har erstattet på
  siden. **Til Alberte:** skal artiklen følge hendes Profhilo-tekst?

**Rettet 1/12-2026 (ingen beløb ændret):**

- **Mobilmenuen på iPhone** (dit skærmbillede): når man trykkede på fx "Botox" eller "Fillers",
  stod undermenuen skubbet til venstre. Fokus blev flyttet til "‹ Behandlinger", mens undermenuen
  stadig gled ind, og Safari rullede menuen sidelæns og blev stående dér. Nu ruller fokus ikke, og
  menuens felt kan slet ikke rulles sidelæns (`components/layout/MobileMenu.tsx`).
- **`/booking`: kalenderen højere op** (dit skærmbillede: "Man skal scrolle for at se booking
  sektionen fordi der så meget tekst på toppen. Kan vi måske rykke det med brug for hjælp til
  booking til efter booking frame. Og de tekster her ligner heller ikk at de har samme str?"):
  "Brug for hjælp til at booke?" med telefon og e-mail står nu i et lille bånd under kalenderen,
  i alle bredder (kan kalenderen ikke indlæses, viser kortet selv telefon og e-mail, og så er
  båndet skjult). De tre tekster under "Book tid" (introen, 18-årslinjen og laserlinjen) har nu
  samme størrelse og samme afstand imellem sig; før var de to sidste mindre. På en computer (fra
  1280 px) står de til højre for "Book tid", som på /priser. Kalenderen begynder nu 455 px fra
  toppen på en iPhone (390 px), før 612 px, og 417 px på en computer (1440 px), før 504 px.
  Ingen tekst er ændret (`app/booking/page.tsx`).
- **Advarsel ved finansiering** (du skrev: "Vi skriver del betaling op i rater. Men der skal står
  advarsel at det koster penge at låne penge agtig. Nye finanslov mm" og "Advarsel! Lån med
  omtanke - det koster penge. så længe det står de forskellige steder, burde det vær ok"): "Advarsel!
  Lån med omtanke – det koster penge." står nu alle fire steder, sitet nævner rater eller
  finansiering: i finansieringsboksen på `/priser` (mellem teksten og "Book tid", i alle bredder),
  i båndet øverst på `/priser` som en linje under punkterne, et af dem er "Finansiering mulig" (fra
  768 px), i "Priser"-menuen under "Del betalingen op i rater" og under faktakortene med
  "Finansiering: Via Sundhed+" på behandlingssiderne. Teksten står ét sted (`content/prices.ts` →
  `creditWarning`). Markedsføringsloven § 18, stk. 1 (gælder fra 20/11-2026, EU's
  forbrugerkreditdirektiv) kræver en tydelig advarsel om, at det koster penge at låne penge, i al
  markedsføring af kredit; Forbrugerombudsmandens vejledning (november 2026) nævner din formulering
  som en, der kan bruges. Sitet viser ingen renter eller beløb for lånet.
- **Sundhed+ og kreditgodkendelse** (du svarede "ok"): finansieringsteksten på `/priser` og i
  "Priser"-menuen nævner nu, hvem der låner pengene ud, og at det kræver kreditgodkendelse;
  faktakortet på behandlingssiderne hedder nu "Finansiering: Via Sundhed+" (før "Mulig"). Boksen på `/priser` siger "Finansieringen
  sker via Sundhed+ og kræver kreditgodkendelse. Spørg i klinikken, så hjælper vi dig med en
  løsning, der passer." (fra 768 px), mobilen og "Priser"-menuen "Via Sundhed+, efter
  kreditgodkendelse. Spørg i klinikken." Forbrugerombudsmandens vejledning siger, at långiveren
  skal nævnes, når man nævner muligheden for kredit, og et lån må ikke se ud, som om alle kan få
  det (markedsføringsloven § 11 c; Sundhed+ skriver selv "Finansiering forudsætter
  kreditgodkendelse"). "ved booking" og "vælg det ved booking" er væk: bookingen i Gecko har ingen
  finansiering, og på det gamle fillox.dk/finansiering søgte kunderne online hos Sundhed+.
- **"Kan jeg dele betalingen op?"** er fjernet fra den fælles FAQ, som står på Hage, Tindinger,
  Linjer og folder, Fillox Signatur og PolyPhil Hair (nu tre spørgsmål på de fire fillersider, to
  på PolyPhil Hair): et lukket spørgsmål nævner rater, mens advarslen står skjult i svaret.
  Finansieringen nævnes stadig på `/priser` og i "Priser"-menuen (med Sundhed+ og
  kreditgodkendelsen) og i faktakortet "Finansiering: Via Sundhed+" på de fem sider, alle steder
  med advarslen synlig.
- **Nye fotos fra Fillox Frederiksberg** (mappen "KLINIKKEN"; du: det er Frederiksberg, og naboernes
  skilte er fine): behandlingsrummet uden laseren øverst på Andre behandlingsmuligheder; det andet
  behandlingsrum øverst på Linjer og folder; behandlingsrummet med diodelaseren (du: "Diode
  laser"; mærkeskiltet er fjernet fra billedet) øverst på Laser hårfjerning og Laser for mænd;
  hudplejehylderne øverst på Signatur ansigtsbehandling; venteværelset ved anmeldelserne på
  forsiden (fra 1024 px) og et bredt billede af venteværelset ud mod gaden på Frederiksbergs kort
  på `/klinikker` og i Googles strukturerede data for klinikken (de tre andre kort viser stadig
  behandlingsrummet). Fra mappen "BOTOX": behandleren med den hvide blyant og håndspejlet øverst
  på Rynkebehandling (hun er ikke navngivet, og siden nævner ingen behandler; kunden i billedets
  venstre kant, som blyanten peger mod, er skåret fra, så billedet ikke viser en behandling). De
  fem nye topbilleder på behandlingssiderne har hver sit eget delingsbillede; venteværelset og
  Frederiksbergs kortbillede har intet. De to Botox-før/efter-par er holdt tilbage (se "Fotos
  fra Drive").
- **Om os er ca. 40 % kortere** (**ændret igen 2/12-2026**: hele afsnit væk i stedet, og de andre
  har deres tekst tilbage; se "Rettet 2/12-2026 (Albertes rettelser)" → "Om os") (du skrev: "Om
  os side har ALT for meget tekst. Kan vi fjerne
  noget af det?"): 517 ord i stedet for 840 på en computer (476 i stedet for 799 på mobilen), og
  siden er ca. 15 % kortere at scrolle. Behandlerkortene er de samme som på forsiden og
  `/behandlere` og er ikke rørt; overskrifter, knapper og de to fremhævede løfter ("Du skal kunne
  forvente den samme høje faglige standard …", "Vi vil hellere være eksperter i at vælge den
  rigtige behandling …") står som før. Taget ud:
  - Hele afsnittet "Høj kvalitet behøver ikke komme med en høj pris" (med "Tværtimod.",
    "luksusklinik", "afslappet og venlig atmosfære" og "god kundeoplevelse"): det gentog toppen.
    At pengene går til uddannelse, medicinsk udstyr og gode produkter, står nu i toppen, og
    "Uanset hvem du er" står i "Velkommen til Fillox".
  - Toppen: "Det var en af tankerne bag Fillox … til flere", "Til gengæld skal du kunne stille
    høje krav til fagligheden" og hele afsnittet "Hos Fillox skal du møde dygtige mennesker, få
    ærlig rådgivning …".
  - Fillox Academy: "Det er let at finde en klinik, der tilbyder rynkebehandling, filler, laser
    …" og "Vores behandlere lærer ikke kun at udføre behandlinger …"; den fremhævede sætning er nu
    én sætning, og "faglig udvikling" er taget ud af listen over fag.
  - Lægen: "Tom har stor erfaring … ikke kun på eksterne kurser" og "har en central rolle i den
    faglige udvikling af behandlere og klinikker" (hans erfaring og "i det daglige" står nu i de
    to andre afsnit).
  - "Samme kompetence": "Kvaliteten må ikke afhænge af, hvilken klinik du vælger", "Vores
    behandlere lærer af hinanden …" og afslutningen under løftet, "og måden, vi bygger klinikker
    på".
  - "Mere end ét værktøj": eksemplet med peeling, microneedling og injektionsbehandling (det står
    på "Ny hos Fillox?") og "Ikke fordi alle skal tilbydes det hele …".
  - Teamet: "Bag hver behandling står et menneske …"; "Velkommen til Fillox": "vise dig, hvad vi
    kan".

  De ændrede sætninger er markeret til copy review i `content/pages/about.ts`; den tidligere
  tekst ligger i git (4414923), hvis noget skal tilbage.
- **Anmeldelser og citater er ikke længere fede** (du skrev: "Vil ikke have at anmeldelser er
  bold. Det fint nok med det str."): kundeanmeldelserne på forsiden, profilerne og
  behandlingssiderne står med almindelig skrift i samme størrelse som før. Det samme gælder de
  fremhævede sætninger på Om os og behandlernes egne citater (Om os, "For mænd", "Din behandler").
  Navn og dato under en anmeldelse og teksterne under billederne har én stil (14 px, almindelige
  bogstaver, ikke kursiv), og undertitlen øverst på "Ny hos Fillox?" har samme størrelse som på
  "For mænd".
- **Introer, kort og bånd i samme størrelse** (du skrev: "små og store tekster forskellige
  steder … generelt synes mere consistency"). Ingen ord er ændret.
  - Introen under overskriften øverst på en side har én størrelse og farve hele vejen: på Om os
    var første afsnit større og mørkere end resten, på Rynkebehandling og Andre
    behandlingsmuligheder var afsnittene efter det første mindre, og `/blog` var mindre på en
    computer.
  - Tekst på kort er mindst 16 px på mobilen (før 13–15 px): forsidens bestsellere,
    behandlingskortene, behandlerkortene på Om os og `/behandlere`, "Sådan arbejder …" og
    "Uddannelse & ansvar" på profilerne, sidekortene på tekstsiderne og klinikkortene på
    `/klinikker`, hvor åbningstiderne nu er lige så store som adressen. Hvor den større tekst
    ellers ville lade ét ord stå alene på sidste linje på en telefon, står de to sidste ord
    sammen ("Kontur, volumen / og harmonisering." i forsidens bestsellere, "… vurdering / før
    behandlingen." på Toms profil, "Læs / vores privatlivspolitik." ved nyhedsbrevet).
  - Samme linjeafstand i al brødtekst (før 1,5–1,8). "Konsultation og kontrol er altid gratis" i
    priskortet og introen til "Laserpakker, overkrop" har nu samme størrelse som teksten over dem.
  - Kortoverskrifterne på "Ny hos Fillox?" har én størrelse, og behandlingsnavnene på kortene er
    lidt større på mobilen. Overskrifter, der fylder flere linjer, deles jævnt overalt, så et ord
    ikke står alene.
- **Priser, faktakort, kontaktkort og behandlerkort ens overalt** (du skrev: "små og store
  tekster forskellige steder … generelt synes mere consistency"). Ingen ord eller beløb er ændret.
  - Prislister: prisen står med almindelige bogstaver i mørkebrun, lige så stor som teksten ved
    siden af ("1.199 kr", før "1.199 KR" i lysebrun på `/priser`), som på behandlingssiderne og i
    laserpakkerne på "For mænd". Små noter ("op til 1 ml") er lysebrune alle steder.
  - "fra 999 kr" ved et behandlingsnavn ser ens ud overalt: forsiden, behandlingskortene,
    "Priser"-menuen, mobilmenuen, bookingbjælken nederst på mobilen, "Det tilbyder …" på
    profilerne, listen på "For mænd" (også "8 pakker · fra 1.000 kr" ved laserpakkerne), "Ny hos
    Fillox?" og kortet "Behandlingen i artiklen" i blogartiklerne. Før var den forskellig fra
    sted til sted: med store bogstaver, grå, sort eller lysebrun.
  - Behandlerkortene (forsiden, Om os, `/behandlere`): navnet er mørkebrunt som de andre
    overskrifter (før vinrødt), titlen står med almindelige bogstaver og er 14 px på mobilen (før
    13 px, og på forsiden med store bogstaver fra 768 px), og klinikkerne står i vinrødt på alle
    kort.
  - Faktakortene øverst på behandlingssiderne og profilerne ("PRIS", "ARBEJDER I" …) har samme
    lille overskrift på mobilen som på computeren, og værdien samme skrift som resten af teksten.
    Telefon og e-mail på `/kontakt` ser nu ud som kortene i bunden af samme side.
  - Åbningstiderne på forsidens klinikkort er ikke længere halvfede (som i menuen og bunden).
    "Åbner snart" ved en ny klinik får samme stil alle steder (ses først, når en klinik åbner).
- **Overskrifter, små etiketter og småtekst ens overalt** (du skrev: "små og store tekster
  forskellige steder … generelt synes mere consistency"). Ingen ord er ændret.
  - Den store overskrift øverst på en side er lige stor på alle sider: på en tablet (768–1023 px)
    var den 52, 56 eller 64 px alt efter siden, nu 52 px; på telefoner smallere end 390 px bliver
    den lidt mindre med skærmen på alle sider (før kun på nogle). Blog, booking, artikler, Om os,
    Priser og For mænd beholder deres egen størrelse på tablet og computer.
  - "Book tid hos …" nederst på profilerne og "Det starter med en snak" på For mænd er lige så
    store som de andre afsluttende bånd (før mindre). "Din behandler" på behandlingssiderne har
    samme størrelse på en tablet som de andre overskrifter.
  - De små overskrifter med store bogstaver har én stil: "ÆSTETISK MEDICIN" på forsiden er nu
    vinrød og 12 px som på alle andre sider (før grå og større), "PRISER" på `/priser` vinrød (før
    lysebrun). Numrene i forsidens bestsellerliste, kategorierne i "Priser"-menuen og "FØR /
    EFTER" på før/efter-billederne følger samme stil.
  - Bunden af siden ("© Fillox · CVR", Handelsbetingelser, Privatlivspolitik,
    Cookieindstillinger) er 14 px på mobilen (før 12 px); på en telefon står de tre links under
    hinanden med samme afstand som til "© Fillox"-linjen over dem. Forfatterlinjen øverst i
    blogartiklerne og ved den store artikel øverst på `/blog` er 14 px på mobilen (før 13 px).
  - "Fremragende" ved Trustpilot-stjernerne er 14 px alle steder: øverst på forsiden på mobilen
    (før 13 px), i bunden af siden og i Trustpilot-kortet på behandlingssiderne (før 15 px).
  - Overskrifter på kort er mørkebrune overalt: "Sådan arbejder jeg"-kortene på profilerne,
    klinikkernes navne på `/klinikker` på mobilen, forfatternavnet nederst i artiklerne og "Din
    behandler"-navnet på mobilen (før vinrøde).
  - Links i brødtekst ser ens ud overalt: ved nyhedsbrevets "Læs vores privatlivspolitik" var
    linket tyndere, og "Tom Haugland" på Om os er nu vinrødt som de andre links (før sort).
    Fejl- og kvitteringsbeskeder i kontaktformularen og nyhedsbrevet har samme størrelser.

### Alle åbne punkter

Albertes rettelser fra 26.–27/11-2026 (det, der er gjort, og hendes åbne spørgsmål) står samlet
sidst i listen under "Albertes rettelser 26.–27/11-2026".

- [x] **Formularerne væk fra Netlify (du, 27/11-2026).** *Stopper ikke lanceringen (afgjort 27/11-2026, se nedenfor). Siden 4/12-2026 er kontaktformularen tilbage hos Netlify Forms og sendes på mail til kontakt@fillox.dk (se "Kontaktformularen via Netlify"); Formspree-trinene nedenfor gælder ikke længere. Flytningen til EU står under "Efter lancering".* Du
      skrev om privatlivspolitikkens "tilmeldinger modtages og opbevares hos vores hostingudbyder,
      Netlify": "nej vi kommer ikke til at opbevare data hos netlify. det finder vi en løsning på..
      vi skal intet have i USA" og "måske bruger vi https://formward.eu hvis vi skal være helt
      sikkert. men tanken er at emails registerees måske direkte i klaviyo via nyhedsbrev".
      Senere samme dag sendte du Formspree-adressen til kontaktformularen ("Formspree alligevel",
      "det bare lige nu så vi kan starte, senere rykker vi til det svenske") og skrev: "glem alt
      det med data mm og bare sat formspree op. det jo lige til..?". **Derfor stopper
      formularerne ikke længere lanceringen**: buildet skriver kun en note om dem.
  - **Sådan er det i dag (4/12-2026)**: kontaktformularen sender til Netlify Forms, som mailer hver
    besked til kontakt@fillox.dk (fra 27/11 til 4/12 sendte den til Formspree). Nyhedsbrevet
    sender stadig til Netlify Forms, som gemmer tilmeldingerne hos Netlify, Inc. i USA, også når
    sitet er live; afsnit 12 i privatlivspolitikken siger det. Vil du have nyhedsbrevet væk fra
    Netlify, så vælg en af mulighederne B, C eller en Formspree-formular mere (send os dens
    adresse).
  - [x] **Formspree til kontaktformularen** (*ikke længere aktuelt: 4/12-2026 flyttet til Netlify
        Forms; du kan slette formularen i Formsprees kontrolpanel*). Sitet sendte
        navn, e-mail, telefon, klinik og besked direkte til `https://formspree.io/f/mbgoerad`.
        **Vi har aldrig sendt noget til din formular**; den første besked sender du selv (trin 3).
        I Formsprees kontrolpanel:
    1. **Slå Formsprees reCAPTCHA fra for formularen**: formularen → **Settings** → "Spam
       protection". Den er en side hos Formspree med Googles reCAPTCHA, som ikke virker sammen
       med vores formular: er den slået til, får alle "Vi kunne ikke sende din besked …". Sitet
       har sit eget skjulte spamfelt.
    2. **Hvem får besked**: formularen → **Workflow** → Email → Settings. Adressen skal være en
       af kontoens bekræftede adresser (**Account** → Linked Emails) og en mailboks, som kun
       behandlerne læser (se "Hvem læser beskederne?").
    3. **Send én testbesked** fra `https://fillox-dk.netlify.app/kontakt`, når ændringen er
       deployet. Du skal se "Tak for din besked", beskeden under formularens **Submissions**, og
       mailen i mailboksen. Ser du "Vi kunne ikke sende din besked", så sig til (oftest trin 1).
    4. **Slet besvarede beskeder** under **Submissions** i en fast rytme: Formspree gemmer alt,
       til I sletter det, og afsnit 14 lover "Derefter sletter vi den".
    5. Gratisplanen dækker 50 beskeder om måneden. Kommer der flere, bliver formularen ifølge
       Formspree ved med at virke for de besøgende, men I får ingen mail, før beskeden er
       frigivet ("Reprocess") i mappen "Over Limit" under **Submissions**.
    - Uden JavaScript kan formularen ikke sendes hos Formspree; sitet viser i stedet
      telefonnummer og e-mail (se tabellen under "Formularer").
    - Afsnit 14 i privatlivspolitikken siger nu, at beskederne modtages og gemmes hos Formspree,
      Inc. i USA, og at Formspree ikke er certificeret under EU-U.S. Data Privacy Framework
      (slå evt. "Formspree" op på dataprivacyframework.gov/list) (`content/pages/legal.ts`,
      mærket `TODO: copy review (2026-11-27)`). Formspree har ingen offentlig
      databehandleraftale; vil I have en, så skriv til team@formspree.io.
    - **Når I rykker til Formward** ("det svenske"): mulighed A nedenfor, og så én linje i
      `config/site.ts` → `forms` (udvikleren).
  - **Sitet er klar til at skifte videre**: én linje pr. formular i `config/site.ts` → `forms` (se
    "Formularer" ovenfor). Formward og Klaviyo er bygget ind og testet mod en lokal efterligning
    af deres dokumenterede svar; **intet er nogensinde sendt til Formward eller Klaviyo**, og der
    er ikke oprettet nogen konto dér. Vi mangler kun dit valg og adresserne / id'erne nedenfor.
  - [x] **Mulighed A: Formward til kontaktformularen** (udskudt af dig 27/11-2026: "senere rykker vi til det svenske"; ikke før lanceringen, se "Efter lancering") (senere, i stedet for Formspree; passer bedst til "intet i USA").
        Formward drives af det svenske selskab EGF Group AB (org.nr. 559501-3573, Stockholm).
        Beskeder, logfiler og backup ligger på én server hos Hostup AB i Sverige, med en natlig
        krypteret backup på en anden server samme sted (gemmes 30 dage). Det, du skal
        vide først: produktet er fra 2025 (lanceret 16/12-2025), selskabet har to ansatte, der er
        ingen SLA og ingen ISO 27001- eller SOC 2-certificering, og databasen er ikke krypteret på
        disken. Er Formward nede, eller svarer den ikke inden for 15 sekunder, viser formularen
        "Vi kunne ikke sende din besked. Prøv igen, eller ring til os på 35 10 00 50." Pris: Free (50 beskeder om måneden, slettes altid efter 30 dage)
        eller Personal, 15 € om måneden (10 € ved årsbetaling): 200 beskeder, valgfri
        opbevaringstid, sletning pr. e-mailadresse og CSV-eksport. Kommer der flere beskeder end
        planen dækker, får afsenderen stadig "Tak for din besked", men beskeden lægges i mappen
        "Over limit" **uden notifikation**, til I frigiver den: hold øje med forbruget. Bliv på Free
        eller Personal: på de dyrere planer (Professional, Business) sendes beskederne som standard
        til AI-behandling hos Mistral (Frankrig), som så skal slås fra pr. formular. Du gør
        (navnene i Formwards kontrolpanel kan afvige lidt: vi har ikke haft en konto):
    1. Opret en konto på formward.eu (det skal du selv gøre; vi opretter ingen konti).
    2. **Account → Data Processing Agreement**: accepter databehandleraftalen (version 1.2 af
       18/11-2026). Skal I have et underskrevet eksemplar, så skriv til privacy@formward.eu.
    3. Opret en formular, fx "Fillox kontakt".
    4. **Allowed origins**: `https://fillox.dk` og `https://www.fillox.dk` (præcis sådan, med
       https). Mens vi tester, også `https://fillox-dk.netlify.app`, eller lav en ekstra
       testformular uden liste.
    5. **Redirect URL** (formularens indstillinger): `https://fillox.dk/kontakt/tak`. Sitet
       sender selv takkesidens adresse med, når nogen sender uden JavaScript; denne indstilling
       er Formwards reserve, hvis den ikke kan bruges, så ingen ender på Formwards egen
       takkeside (som næppe findes på dansk: Formward er på ni sprog, og dansk er ikke et af dem).
    6. **Notifications**: modtageren skal være en mailboks, som kun behandlerne læser (se "Hvem
       læser beskederne?"). Formward sender først en bekræftelsesmail til den adresse; beskeder
       holdes tilbage, til nogen har bekræftet den. Slå **"Link only"** til, så mailen kun siger, at der er kommet en besked,
       og ikke indeholder beskeden. Uden "Link only" sendes indholdet gennem Formwards mailudbyder
       (Mailjet, som ifølge moderselskabet Sinch kører på Google Cloud i Tyskland og Belgien) og
       ender i jeres mailboks; er den hos Gmail eller Outlook, har en amerikansk udbyder så en kopi.
    7. **Retention** (opbevaring): 30–90 dage (på Free er den fast 30 dage). Så passer afsnit 14's
       "Derefter sletter vi den" af sig selv.
    8. **Lad disse indstillinger være slået fra**, ellers afviser Formward det, sitet sender:
       - **Cloudflare Turnstile** (Cloudflare er amerikansk) og Formwards egen captcha (den
         virker kun med JavaScript). Sitet har sit eget skjulte spamfelt.
       - **Krav om samtykke** ("require consent"): sitet sender ikke Formwards samtykkefelt, så
         alle beskeder ville blive afvist.
       - **Påkrævede felter og feltregler**: sitet tjekker selv navn, e-mail og besked og sender
         telefon og klinik som tomme felter, når de ikke er udfyldt. Gør dem ikke påkrævede.
    9. **Send os formularens endpoint**: `https://forms.formward.eu/f/…`. Det er ikke hemmeligt.
    10. Spørg privacy@formward.eu skriftligt: (a) Deres aftale (§ 3) siger, at tjenesten "is not
        intended for" helbredsoplysninger uden "appropriate safeguards". Er en kliniks
        kontaktformular, hvor nogen kan komme til at skrive om deres helbred, i orden? (b) Hvad
        bruger de Brevo til (står i deres mail-opsætning, men ikke på listen over
        underdatabehandlere)?
  - [x] **Mulighed B: Klaviyo til nyhedsbrevet** (udskudt af dig 27/11-2026: "senere rykker vi til det svenske"; ikke før lanceringen, se "Efter lancering") (din tanke: "emails registerees måske direkte i
        klaviyo"). **Det strider mod "intet i USA"**: aftaleparten er Klaviyo, Inc. i Boston, og
        Klaviyo skriver selv "All existing customer accounts are hosted and processed in the United
        States" (Amazon, Virginia). Et EU-miljø i Tyskland findes siden 15/9-2026, men kun for nye
        kunder med kontrakt ("Limited Availability"), og det vælges, når kontoen oprettes; en
        eksisterende konto kan ikke flyttes endnu (Klaviyo forventer fra 1. kvartal 2027). Selv med
        EU-miljøet må Klaviyo og dets underleverandører ifølge aftalen (§ 4.4) behandle data uden
        for EU. Overførslen er lovlig (EU-U.S. Data Privacy Framework), men det er noget andet end
        "intet i USA". Vælger I Klaviyo alligevel, skriver afsnit 12 det ærligt: "Klaviyo, Inc.
        ligger i USA og opbevarer oplysningerne dér …". Du gør:
    1. Har Fillox allerede en Klaviyo-konto? Så ligger den i USA. Spørg Klaviyo, om I kan få en
       ny konto i EU-miljøet (Tyskland), og send os svaret: så skal afsnit 12 skrives ud fra den
       kontos papirer. Spørg dem samtidig skriftligt, **hvilken adresse** hjemmesidens
       tilmelding skal sende til for en EU-konto, og hvor `a.klaviyo.com` står: Klaviyos
       dokumentation nævner kun `a.klaviyo.com` og siger ikke, om en EU-konto bruger en anden.
    2. **Lists & segments**: opret eller vælg listen til nyhedsbrevet → **Settings**. Send os
       listens id (står øverst på siden og i adressen).
    3. Samme sted, **Consent → "Opt-in process"**: **vælg dobbelt tilmelding** (double opt-in:
       Klaviyo sender en mail, hvor man bekræfter; det beviser, at adressen er den tilmeldtes).
       Adressen, sitet sender tilmeldinger til, er offentlig, så med enkelt tilmelding kan
       enhver tilmelde andres e-mailadresser. **Sig, hvad du har valgt**: det står som `optIn` i
       `config/site.ts`, og kvitteringen på sitet følger det. Med dobbelt står der "Tjek din
       indbakke. Vi har sendt dig en mail. Klik på linket i den for at bekræfte din tilmelding.",
       med enkelt "Tak for din tilmelding …". Ændrer du indstillingen i Klaviyo senere, skal vi
       rette `optIn` samme dag, ellers lover kvitteringen noget forkert.
    4. **Kontonavnet nederst til venstre → Settings → API keys**: send os "Site ID" (den
       offentlige nøgle, 6 tegn). **Aldrig en privat nøgle** (dem, der begynder med `pk_`): nøglen
       ligger synligt i sidens kode.
    5. Tjek, at Klaviyo, Inc. står som "Active" på dataprivacyframework.gov/list (det har vi
       kun fra Klaviyos egen aftale), og at databehandleraftalen gælder for jeres konto (den er en
       del af Klaviyos vilkår).
    6. Uden JavaScript kan man ikke tilmelde sig hos Klaviyo. Sitet viser i stedet "Tilmeldingen
       virker kun med JavaScript slået til. Skriv til os på kontakt@fillox.dk, så tilmelder vi
       dig." Er det i orden, at I tilmelder dem, der skriver? Samme linje vises (og knappen
       bliver grå), hvis sidens scripts ikke er kommet i gang efter 8 sekunder, fx fordi en fil
       er blokeret eller fejlet. Klaviyo har også en tilmeldingsside pr. liste hos dem selv
       (listen → Sign-up forms → "Copy Subscribe Page URL"); vil du hellere have, at linjen
       linker dertil, så sig til (den besøgende forlader så sitet).
    7. **Annonceblokkere** (ikke undersøgt): `a.klaviyo.com` er også Klaviyos sporingsadresse og
       står sandsynligvis på blokeringslister (uBlock Origin, Brave, Firefox' strenge
       beskyttelse, DNS-filtre). For de besøgende ender tilmeldingen i fejlbeskeden "Vi kunne
       ikke gennemføre din tilmelding. Prøv igen, eller skriv til os på kontakt@fillox.dk." Det
       kan ramme langt flere end dem uden JavaScript. Vi prøver det i den første rigtige test
       (én tilmelding med en blokker slået til) og siger til, før I vælger endeligt.
    8. **Hvilken side man tilmeldte sig på**: sitet sender fx "footer:/behandlinger/hyperhidrose"
       med som bevis for samtykket (afsnit 12 oplyser det: "den side, du tilmeldte dig på"). Hos
       Klaviyo kobler det en e-mailadresse til interessen for en bestemt behandling i et
       amerikansk markedsføringsværktøj. Skal vi i stedet kun sende "footer" / "blog" til
       Klaviyo? Så retter vi også første sætning i afsnit 12.
  - [x] **Mulighed C: nyhedsbrevet til Formward** (udskudt af dig 27/11-2026: "senere rykker vi til det svenske"; ikke før lanceringen, se "Efter lancering") (helt uden USA): tilmeldingerne samles i en
        Formward-formular nr. 2 i Sverige (trin 3–9 ovenfor, med sit eget endpoint og Redirect
        URL `https://fillox.dk/nyhedsbrev/tak`), og I henter dem derfra (CSV-eksport på
        Personal) ind i det værktøj, der sender nyhedsbrevet. Det kræver Personal: på Free
        slettes en tilmelding efter 30 dage, og der er ingen CSV-eksport.
    - **Opbevaring for denne formular (i stedet for trin 7)**: vælg 30 eller 90 dage, og
      eksportér i en fast rytme, der er kortere end perioden (fx hver uge). En tilmelding, der
      ikke er eksporteret, når perioden udløber, slettes uden varsel. Vælg ikke "keep until
      deleted": så bliver adressen liggende hos Formward, også efter at personen har afmeldt
      sig, og det passer ikke med afsnit 12's "vi opbevarer din e-mailadresse, indtil du
      afmelder dig nyhedsbrevet".
    - **Gem eksporten** (e-mail, tidspunkt og siden, man tilmeldte sig på): den er beviset for
      samtykket, også efter en afmelding. Hvor længe den gemmes derefter, er det åbne punkt i
      afsnit 12 (se "Formularer"); sig, hvad I vælger, så det kan stå der.
    - **Værktøjet, der sender nyhedsbrevet**, er databehandler og skal stå i afsnit 12
      (`check:market` minder om det med en note, indtil det er navngivet). Europæiske
      nyhedsbrevsværktøjer, vi har set på: **Ubivox** (Odense; data "primært i Danmark og altid
      inden for EU", ingen amerikanske underleverandører, ISAE 3000-revideret), **rapidmail**
      (Tyskland; alle servere i Tyskland, ingen overførsel til tredjelande), CleverReach
      (Tyskland/EU) og MailerLite (irsk selskab, men på Google Cloud). Sitet kan i dag ikke
      sende direkte til dem; vælger I et af dem, bygger vi det ind som en udbyder mere (sig til).
  - [x] **Svar os** ((1) og (2) udskudt af dig 27/11-2026; (3) er Formspree-trin 2): (1) Formward til kontaktformularen: ja/nej? (2) Nyhedsbrevet: Klaviyo
        (USA), Formward + et europæisk værktøj, eller noget tredje? (3) Hvilken mailboks skal have
        besked om nye henvendelser, og hvem læser den?
  - [x] **Hvad ligger ellers i USA? Skal "intet i USA" også gælde det?** (du, 27/11-2026: "glem alt det med data mm"; ikke før lanceringen)
    - **Hostingen**: selve sitet leveres af Netlify (amerikansk selskab), også når ingen
      formular ligger der. Netlify ser alle besøgendes IP-adresser, som enhver webhost gør.
      Skal sitet også flyttes til en europæisk host? Det er en større opgave end formularerne.
    - **Google og Meta** (kun efter ja i cookiebanneret): Google Tag Manager, Google Analytics,
      Google Ads og Meta Pixel sender oplysninger om besøget til Google og Meta (USA).
      Overførselsgrundlaget er stadig et åbent punkt (se "Cookiebanner og måling").
    - **Gecko-kalenderen** på `/booking` kører ingen kode fra Google eller Meta (siden
      7/12-2026). Den sender kun en gennemført booking (booking-nr., beløb og ydelsernes numre)
      til fillox.dk, som giver den videre efter et ja (se "Booking via Gecko").
    - **Mailboksen**, der modtager notifikationer: ligger den hos Google eller Microsoft, er
      det en amerikansk udbyder (derfor "Link only" i mulighed A).
    - **Klaviyo**, hvis I vælger det (se mulighed B).
  - **Når vi har fået endpoint / id'er** (udvikleren): linjen i `config/site.ts` → `forms`
    (ved Klaviyo med `optIn`, som du har valgt i trin 3), det `check:market` beder om (CSP i
    `config/securityHeaders.ts` og `netlify.toml`; formularen ud af `public/__forms.html`), og
    **den første rigtige test fra preview'et**, som du ser ankomme hos udbyderen. Intet er
    nogensinde sendt til Formward eller Klaviyo, så den test afklarer det, deres dokumentation
    ikke bekræfter (`config/formProviders.ts`, "UNCONFIRMED"):
    - **Formward**: én besked med JavaScript og én uden, i Chrome, Firefox og Safari. Uden
      JavaScript skal man ende på `/kontakt/tak` (ikke på en side hos Formward), og beskeden
      skal ligge i Formwards indbakke og udløse notifikationen.
    - **Klaviyo**: skift først linjen permanent, når testen er bestået. Klaviyo dokumenterer
      ikke, hvordan deres server svarer browserens forhåndsforespørgsel (CORS); svarer den ikke
      rigtigt, fejler alle tilmeldinger. Se i browserens netværkspanel, i Chrome, Firefox og
      Safari og fra hver adresse sitet bruges på (preview'et, senere `https://fillox.dk`), at
      OPTIONS-kaldet får 2xx og POST-kaldet 202 (ingen 3xx). Find derefter profilen på listen i
      Klaviyo med kilden ("footer:/…"): 202 betyder kun "modtaget", og vi ved ikke, hvad Klaviyo
      svarer på et forkert liste-id. Prøv også én tilmelding med en annonceblokker slået til.
    De nye tekster i privatlivspolitikken (afsnit 12 og 14 for Formward og Klaviyo), linjen
    uden JavaScript og kvitteringen ved dobbelt tilmelding ("Tjek din indbakke …") er mærket
    `TODO: copy review (2026-11-27)` og skal læses af dig / en jurist.
- [ ] **Gecko-kalender-id'er** på alle fire klinikker i `content/clinics.ts`
      (`booking.geckoCalendarId`), så klinik-links vælger klinikken i kalenderen. I dag sætter Gecko
      altid flueben ved "Fillox - City2", også efter "Book i Fillox Østerbro" (set 30/11-2026), og
      behandlingsstedernes numre (9466, 10524, 14334, 14667) virker ikke som kalender-id. Spørg
      Gecko-support, hvordan et link vælger et behandlingssted, eller find kalender-id'erne i
      Gecko-admin under kalendere, og send os svaret. Indtil da skriver `/booking` over kalenderen,
      hvilken klinik man skal vælge (se "Booking via Gecko").
- [ ] **Gecko-tema**: sæt `integrations/gecko/indsaet-i-gecko.html` ind i Gecko, se
      `integrations/gecko/README.md`. Der er intet gammelt tema i Gecko (tjekket 2/12-2026): uden
      temaet har bookingen på `/booking` Geckos standardudseende (grågrøn Helvetica, små knapper).
- [ ] **Copy review** — alle `// TODO: copy review` i `content/**` (tekster, der ikke står i
      designet og er skrevet i designets tone):
  - [ ] `content/layout.ts`: SEO-titel/-beskrivelse, alt-tekst på delingsbillede, skjulte
        skærmlæser-navne, "Læs om finansiering", "Se alle …"-links i mobilmenuen, 404-siden og
        hele `/booking`-teksten
  - [ ] `content/pages/home.ts`: SEO-titel, alt-tekst, skjulte navne
  - [ ] `content/pages/about.ts`: meta-beskrivelse, alt-tekst
  - [ ] `content/pages/new-here.ts`: hele `/ny-hos-fillox` (oversat fra norsk, se "Ny hos
        Fillox?" nedenfor) og de tekster, der ikke står i udkastet (meta, link-tekster, alt-tekster)
  - [ ] `content/treatments.ts`: one-liners for behandlinger uden egen side, tekster på Lip
        filler-siden, og på rynkesiderne kort-teksten, mega-menuens navn "Andre behandlinger" og
        linket "Andre behandlingsmuligheder →" (se "Rynkesiderne" nedenfor)
  - [x] (Afgjort 26.–27/11-2026: menuen "Botox" og "Hvad er Botox?", alt andet "rynkebehandling"; `check:market` regel 19.) "rynkebehandling" i stedet for "Botox": `content/prices.ts` (priskortets etiket og chip,
        /priser-metabeskrivelsen), `content/layout.ts` (sitets beskrivelse),
        `content/navigation.ts` ("For mænd"-noten), `content/pages/home.ts` og
        `content/pages/men.ts`
  - [ ] `content/pages/treatments.ts`: fallback-tekster, FAQ'er, oversigtssiden `/behandlinger`
  - [ ] `content/pages/practitioner.ts`: behandlersider (tekst i booking-båndet pr. behandler)
  - [ ] `content/pages/contact.ts`: meta, kort, formularens tilstande og linjen ved beskedfeltet
        (26/11-2026, se "Helbredsoplysninger i formularen"). Intet afkrydsningsfelt længere (du,
        26/11-2026: "ja fjern krydset"): linjen over knappen ("Vi bruger dine oplysninger …") står nu
        på alle skærme. E-mail-kortet siger nu "Svar inden
        for én hverdag" (designet 6ko: "Svar inden for 24 timer") ligesom mobilintroen og
        takkesiden, så sitet kun giver ét løfte (25/11-2026): **det er jeres løfte om svartid.**
        Foretrækker I 24 timer, ændres det alle tre steder.
  - [x] `content/pages/clinics.ts`: meta, skjulte navne, "Få besked"-formularen (formularen blev fjernet, da Østerbro åbnede 25/11-2026, se "Østerbro")
  - [ ] `content/pages/blog.ts` og `content/blog.ts`: de syv artikler, bloggens overskrift, intro
        og nyhedsbrev, og intro-linjen over artiklerne på behandlingssiderne (`content/treatments.ts`,
        `content/pages/treatments.ts`; se "Blog" nedenfor)
  - [ ] `content/consent.ts`: cookiebanneret og afsnittet "13. Cookies" i privatlivspolitikken
        (nye tekster, se "Cookiebanner og måling" nedenfor)
  - [ ] `content/pages/financing.ts` (`/finansiering`, 3/12-2026), `content/layout.ts` →
        `footer.financing` (footerens knap) og `content/prices.ts` → `financing.more` ("Læs om
        finansiering"): hele siden og de to tekster (ikke i designet)
  - [ ] `content/pages/jobs.ts` og `content/pages/creator.ts`: hele siderne (ikke i designet)
  - [ ] `content/pages/legal.ts`: meta-beskrivelser og "Juridisk"-eyebrow, og siden 26/11-2026 hele
        `/handelsbetingelser`, afsnit 14 i privatlivspolitikken og de nye sætninger i afsnit 12
        (formålet og overførslen til USA; se "Handelsbetingelserne" og "Privatlivspolitikken og
        kontaktformularen"); og siden 27/11-2026 "Databehandler"-teksterne for Formward (afsnit 12
        og 14) og Klaviyo (afsnit 12), som først vises, når formularen skifter udbyder
        (`formProcessorTexts`, `TODO: copy review (2026-11-27)`)
  - [x] (Vises ikke: nyhedsbrevet ligger hos Netlify Forms, `config/site.ts`.) `content/layout.ts` og `content/pages/blog.ts` → `newsletter.noScript` (27/11-2026): linjen
        "Tilmeldingen virker kun med JavaScript slået til. Skriv til os på kontakt@fillox.dk, så
        tilmelder vi dig.", som kun vises uden JavaScript, og kun hvis nyhedsbrevet lægges hos Klaviyo
  - [x] **Rettet efter ejerens svar 26/11-2026** (du bad om dem: "ret det hele som du har skrevet til mig. alt fra punkt 1-9") (punkt 1–7 og 9 i gennemgangen, alle markeret
        `// TODO: copy review`): de nye sætninger i `content/treatments.ts`, `content/blog.ts`,
        `content/pages/treatments.ts` (løfter om resultater, opløsning af filler, "et lokalbedøvende
        middel"), `content/pages/new-here.ts` (hudtone-kortet og kortet "Laser hårfjerning"),
        `content/pages/about.ts` ("rynkebehandling"), `content/prices.ts` ("Opløsning af filler",
        "Lægekonsultation før første rynkebehandling", "Laserpakker, overkrop" og chippen "Laser
        overkrop"), `content/pages/men.ts` (kæbelinje-rækken og FAQ'en om pris), `content/team.ts` (Dr.
        Toms tillægssætning), `content/layout.ts` og `content/pages/blog.ts` (nyhedsbrevet),
        `content/pages/contact.ts` (linkene til privatlivspolitikken) og `content/pages/legal.ts`. Se
        de enkelte punkter nedenfor.
  - [ ] **Albertes rettelser 26.–27/11-2026** (markeret `// TODO: copy review (2026-11-26,
        Alberte)` eller `(2026-11-27, Alberte)`): hendes tekster står ordret; det, vi selv har skrevet
        ud fra dem, skal godkendes (se "Albertes rettelser 26.–27/11-2026" → "Åbent").
  - [x] **Rettet efter gennemgangen 25/11-2026** (kun fejlrettelser, intet at godkende før lanceringen; alle markeret `// TODO: copy review`):
    - Tear trough lover ikke længere: FAQ'en siger "… placere filleren rigtigt, så risikoen for det
      bliver så lille som muligt" (før "så du undgår det"), og "En af de bedste ikke-kirurgiske
      løsninger på trætte øjne." er taget ud af introen og metateksten.
    - Kortet for laser hårfjerning på `/behandlinger` siger "Langvarig hårfjerning …" (designets
      "Permanent hårfjerning …"; sidens egen FAQ siger, at det ikke kan garanteres).
    - Siderne for mænd taler ikke længere til kvinder: Kæbelinje for mænd uden "… og giver mere
      karakter hos kvinder" og "… eller feminine træk"; Laser for mænd har "Godt til" ryg og
      skuldre, bryst og mave, nakke og skæglinje, armhuler, arme og ben (fra pakkerne på
      overkroppen), ikke "Bikinilinje og Brazilian" (før "Bikini og brasil"), og ikke FAQ'en "Kan mænd også få laser hårfjerning?".
    - "Lip filler" staves sådan overalt (før "Lip Filler" i sidens overskrift, brødkrumme,
      bookingknapper, `/behandlinger`-kortet, `/ny-hos-fillox` og bookingkortet i artiklerne).
    - Lip filler-introen: "Vi doserer konservativt, så du altid kan bygge på senere." (kommafejl);
      Kindben-FAQ'en: "… og sammen aftaler vi det ønskede resultat."
    - Klinikkernes bookingknapper på `/klinikker` (desktop) siger "Book i Fillox Frederiksberg"
      (designets "Book i Frederiksberg" / "Book i Østerbro": forkert forholdsord).
    - Dr. Toms priskort siger på alle bredder (før kun i booking-båndet, som ikke vises under
      768 px), at hans behandlinger har et specialist-tillæg efter aftale; siden 26/11-2026 undtagen
      næsekorrektion (se "Lægetillægget og Næsekorrektion").
    - Metateksten på rynkesiden er bureauets sætning forkortet til 146 tegn (siden selv var uændret;
      siden 2/12-2026 står sætningen ikke længere på siden, se "Rettet 2/12-2026 (Albertes rettelser)"),
      og bloggen hedder "Blog om behandlinger og efterpleje" i søgeresultater.
    - Skærmlæsere kalder hver anmeldelse "dias" (før det engelske "slide"), og de to links "Hage" på
      `/priser` hedder for skærmlæsere "Hage (fillers)" og "Hage (laser hårfjerning)".
    - Syv gamle adresser for nasolabiale linjer, marionetlinjer og ansigtskonturering sender siden
      26/11-2026 videre til de nye sider `/behandlinger/linjer-og-folder` og
      `/behandlinger/ansigtskonturering` (før `/priser#fillers`), og `/fillers`, `/fillers/haender`,
      `/fillers/faq-om-fillers-behandling` og `/filler-oslo/hender` til fillersiden
      `/behandlinger/fillers` (før `/behandlinger#fillers`).
- [x] **Pris**: Skinbooster står "fra 999 kr" på forsiden i designet, men 1.499 kr alle andre
      steder — vi bruger 1.499 kr (`content/treatments.ts`, bestsellers). Afklaret: live /priser
      (ændret 17/11-2026) starter skinboosters ved Ejal 40 til 1.499 kr (Microneedling, nu 1.200 kr,
      er ikke en skinbooster).
- [ ] **Priser ændret i WordPress efter kopien** (live /priser ændret 17/11-2026; `content/prices.ts`
      er kopieret 1/10-2026). Rettet 24/11-2026 efter live: Opløsning af filler 899 → 999 kr,
      Microneedling 999 / 2.499 → 1.200 / 3.000 kr (følger med på behandlingssiden, i menuerne, på
      `/ny-hos-fillox` og i Albertes priskort). Alle 111 rækker var ellers ens. Siden 26/11-2026 har
      prislisten 108 rækker: tre laserpakker er taget ud, og to etiketter er ændret (se
      "Laserpriser for mænd og kvinder", "Hyalase" og "Botox og markedsføring" → "Priser"). Åbent:
  - [ ] Aftal et **content-freeze** på priserne i WordPress frem til lanceringen. På
        lanceringsdagen: hent https://fillox.dk/priser/ igen, sammenlign række for række med
        `content/prices.ts`, og ret afvigelser dér. Spring de tre laserpakker over, der er taget ud
        26/11-2026 ("Mave + bryst" 1.700, "Ryg + skuldre" 2.750 og "Ryg + skuldre + mave + bryst"
        3.900 kr), og læs "Laserpakker for mænd" som "Laserpakker, overkrop", "Opløsning af filler
        (Hyalase)" som "Opløsning af filler" og "Lægekonsultation før første botox" som "… før første
        rynkebehandling".
  - [ ] Live hedder overskriften nu **"Microneedling & Exosomer"**. Skal rækkerne på det nye site
        nævne exosomer? (Vi skriver ikke selv en ny etiket.) Siden 2/12-2026 nævner
        microneedlingsiden exosomer (Albertes tekst), men prislisten har ingen række med dem.
- [x] **Trustpilot-tallene** (aflæst igen 4/12-2026: 4,7 og 174 anmeldelser, rettet i `config/site.ts`;
      gør det igen, hvis der går længe før lanceringen): 4,7 og 172 anmeldelser var aflæst 1/10-2026 og står i
      forsidens hero, footer-strimlen og profilernes fakta. Aflæs score og antal på
      https://dk.trustpilot.com/review/fillox.dk, og opdatér `score`, `reviewCount` og `checked` i
      `config/site.ts` samtidig (Trustpilot afviser automatiske opslag, så det skal gøres i en browser).
- [x] **Juridisk**: registreret adresse i afsnit 1 på privatlivssiden (`content/pages/legal.ts`):
      "Cityringen 20, 242, 2630 Taastrup" er korrekt (du, 30/11-2026: "ja adresse er korrekt"); den
      står sådan på Privatlivspolitik og Handelsbetingelser. Mailadressen er afklaret (Alberte 26/11-2026: "Under content creator og kontakt oplysninger skal
      henvendelse sendes til kontakt@fillox.dk"): afsnit 1 giver nu `kontakt@fillox.dk`
      (`site.contact.email`, før `info@fillox.dk`) som resten af sitet. Sitet nævner ikke længere
      `info@` nogen steder; tjek, at `kontakt@` også modtager henvendelser om persondata.
- [x] **Privatlivspolitikken og kontaktformularen** (du, 26/11-2026: "ret det hele som du har
      skrevet til mig. alt fra punkt 1-9"): nyt afsnit "14. Kontaktformular" (`#kontaktformular`) med
      felterne, formålet, retsgrundlaget (art. 6, stk. 1, litra f, og for helbredsoplysninger i
      beskeden art. 9, stk. 2, litra h, jf. databeskyttelseslovens § 7, stk. 3; se "Helbredsoplysninger
      i formularen" nedenfor), opbevaring, Netlify, Inc. som databehandler, overførslen til
      USA via EU-U.S. Data Privacy Framework (Netlify, Inc står som "Active" på
      dataprivacyframework.gov, tjekket 26/11-2026) og retten til indsigelse; afsnit 12 har fået samme
      overførselsgrundlag. **Siden 27/11-2026 følger "Databehandler"-punktet i afsnit 12 og 14
      formularens udbyder** (`config/site.ts` → `forms`): Netlify-teksten står der kun, så længe
      formularen ligger hos Netlify (se "Formularerne væk fra Netlify" øverst). Punkterne nedenfor,
      der nævner Netlify, gælder derfor **kun, mens udbyderen er Netlify**; det står ved hvert. Formularen linker dertil med en linje over knappen ("Vi bruger dine
      oplysninger til at besvare din henvendelse. Læs mere i vores privatlivspolitik."), på mobil
      i stedet for det tidligere afkrydsningsfelt (se "Krydset på mobil" nedenfor). Opfølgning:
  - [x] **Slet besvarede beskeder i Netlify** (kontaktformularen ligger hos Formspree siden 27/11-2026; de to gamle formularer i Netlify slettes efter lanceringen, se "Efter lancering") (Forms → "kontakt"; *kun mens kontaktformularen
        ligger hos Netlify*): afsnit 14 lover, at en henvendelse slettes, når den er besvaret og
        fulgt op, og Netlify gemmer dem, til de slettes. Aftal en fast rytme, fx hver måned. Hos
        Formward sætter I i stedet en opbevaringstid på formularen (30–90 dage), så sletter den selv.
        **Ved skiftet**: slet også alle testbeskeder og -tilmeldinger, der ligger i Netlify (Forms),
        og slet de to formularer dér.
  - [x] **Helbredsoplysninger i formularen** (du, 26/11-2026: "nej du skal ikke skeive det i
        kontaktformularen. virker dumt.. ingen sender hvis der ikke er mulighed for at sende?" og
        "måske skriv kort sætning med du behøves ikke at skrive personlig oplysnigner, vi ringer til
        dig og tager en snak om det"): formularen forbyder ikke noget. Mellem "Besked" og feltet står
        nu "Du behøver ikke at skrive detaljer om dit helbred – giv os dit nummer, så ringer vi og
        tager en snak om det." (`content/pages/contact.ts` → `form.fields.message.hint`; "detaljer om
        dit helbred", ikke "personlige oplysninger", fordi navn og e-mail også er personlige
        oplysninger og skal udfyldes). Afsnit 14 (`content/pages/legal.ts`) lover ikke længere et
        samtykke, som formularen aldrig indhenter, og siger det samme som linjen. Besvarelsen hviler på
        ét retsgrundlag (art. 6, stk. 1, litra f), ikke samtykke: vi skal bruge oplysningerne for at
        kunne svare, og et felt, der skal udfyldes for at sende, er ikke et frit valg (art. 4, nr. 11;
        Datatilsynet, "Samtykke", 2021, afsnit 2.3). Helbredsoplysninger, der kommer alligevel:
        art. 9, stk. 2, litra h, jf. databeskyttelseslovens § 7, stk. 3; det, der er vigtigt for en
        behandling, skrives i journalen (afsnit 3 og 6). "Tilbagetrækning" (af samtykke) er erstattet
        af "Indsigelse" (art. 21). Ingen jurist har vurderet afsnit 14. Kilderne står i kommentaren
        over afsnittet. Åbent:
    - [x] **Hvem læser beskederne?** (du, 27/11-2026: "glem alt det med data mm"; ikke før lanceringen): § 7, stk. 3 gælder kun, når
          oplysningerne behandles af sundhedspersoner med tavshedspligt efter loven. Det gælder
          uanset udbyder: hvem kan åbne beskederne hos udbyderen (i dag Netlify → Forms, senere
          fx Formwards kontrolpanel) og i den mailboks, der får besked om nye beskeder? Er det kun
          Dr. Tom og sygeplejerskerne, tilføjer vi i afsnit 14: "Hos os er det kun vores behandlere,
          der læser og besvarer beskederne. De er sundhedspersoner og har tavshedspligt." Læser andet
          sundhedsfagligt personale med på en behandlers ansvar: "Hos os læses beskederne kun af vores
          behandlere og af sundhedsfagligt personale, der arbejder på deres ansvar. De har alle
          tavshedspligt." En receptionist, der kun booker, er næppe sundhedsperson (sundhedsloven § 6;
          vejledning nr. 10248 af 15/12/2025), og tavshedspligt i en ansættelseskontrakt er ikke
          tavshedspligt efter loven. Læser receptionen med, så begræns adgangen, før sitet går live:
          kun behandlerne må kunne se beskederne hos udbyderen og i notifikations-mailboksen. Det hjælper
          ikke at fjerne sætningen om art. 9 fra afsnit 14, for så har helbredsoplysninger i beskederne
          slet intet grundlag.
    - [x] **Udbyderens databehandleraftale og helbredsoplysninger** (du, 27/11-2026: "glem alt det med data mm"; ikke før lanceringen) er en restrisiko hos begge.
          *Netlify (i dag)*: Exhibit I, punkt 4: ingen følsomme oplysninger, medmindre aftalen
          tillader det. *Formward*: § 3: tjenesten er "not intended for" helbredsoplysninger, og
          kunden må ikke sende dem "without appropriate safeguards" (spørg dem, se mulighed A, trin
          9). Ingen af de formularudbydere, vi har set på, siger udtrykkeligt ja til
          helbredsoplysninger. Linjen ved beskedfeltet får færre til at skrive om deres helbred, men
          nogle gør det alligevel. Slet besvarede beskeder hurtigt (kort opbevaringstid), og brug
          "Link only" hos Formward, så indholdet ikke også ligger i en mailboks.
    - [x] **Krydset på mobil** (du, 26/11-2026: "ja fjern krydset"): "Jeg accepterer …" lignede et
          samtykke, som afsnit 14 ikke bygger på. Feltet er fjernet (også fra `public/__forms.html`),
          og mobil viser samme linje som fra 768 px. Afsnit 14 nævner ikke længere krydset.
  - [x] **IP-adresse i Netlify Forms** (du, 27/11-2026: "glem alt det med data mm"; ikke før lanceringen) (*kun mens en formular ligger hos Netlify*): Netlify har
        oplyst (supportforum 2020–2021, ikke i deres dokumentation), at IP-adressen gemmes med hver
        indsendelse. Åbn en indsendelse eller CSV-eksporten under Forms, og se, hvad der gemmes ud
        over felterne. Står der mere (IP-adresse, browser, henvisende side), skal afsnit 12 og 14
        nævne det. Formward oplyser, at afsenderens IP-adresse kun gemmes som en nøglet hash (og
        afkortet i serverlogs i 30 dage). For Klaviyo har vi ikke undersøgt, hvad der gemmes ud
        over e-mailadressen: se en profil efter den første testtilmelding.
  - [x] **Mailudbyderen** (du, 27/11-2026: "glem alt det med data mm"; ikke før lanceringen) (uanset udbyder): slår I e-mail-notifikationer til hos udbyderen (se
        "Formularer"), ligger beskederne også i jeres mailboks. Skal mailudbyderen nævnes som
        databehandler i afsnit 14 (og overførslen, hvis den er uden for EU)? Med Formwards "Link
        only" indeholder mailen ikke beskeden, og spørgsmålet falder væk for indholdet.
  - [x] **EU-U.S. Data Privacy Framework** (du, 27/11-2026: "glem alt det med data mm"; ikke før lanceringen) (*kun mens en formular ligger hos Netlify, eller hvis
        nyhedsbrevet lægges hos Klaviyo*) blev opretholdt af EU-Retten 3/9-2025 (T-553/23), men
        sagen er anket til EU-Domstolen (C-703/25 P, anket 31/10-2025; vi har ikke fundet en afgørelse
        26/11-2026). Netlify, Inc stod som "Active" på dataprivacyframework.gov 26/11-2026. Tjek før
        lanceringen, at rammen stadig gælder, og at Netlify stadig står på listen; ellers bruger
        Netlifys databehandleraftale EU's standardkontraktbestemmelser (DPA § 14.3), og afsnit 12 og 14
        skal rettes. Klaviyo, Inc. skriver i sin egen aftale (§ 11.2), at selskabet er certificeret;
        det har vi **ikke** tjekket på den officielle liste. Med Formward til begge formularer
        nævner afsnit 12 og 14 ingen overførsel til USA, og punktet falder væk for formularerne.
- [x] **"Tilbud" i nyhedsbrevet** (du, 26/11-2026: "ret det med priser osv osv.. det ikke
      mening"): nyhedsbrevet lover ingen tilbud. Siden 26/11-2026 står Albertes tekst i footeren og
      på `/blog` (på alle skærme): "Få nyt fra Fillox" og "Tilmeld dig vores nyhedsbrev, og få det
      seneste nyt om vores behandlinger, produktnyheder og særlige invitationer." Afsnit 12 i
      privatlivspolitikken siger det samme som formål, og kvitteringen er "Du hører fra os, så snart
      vi har nyheder." (VEJ 9319/2013 pkt. 5.1; markedsføringsloven § 10). Bloggens "Én mail om
      måneden" og "Ingen spam" er væk, fordi de ikke står i hendes tekst.
  - **Regel for nyhedsbrevet**: kun det, tilmeldingen lover. Ingen tidsbegrænsede rabatter,
    "månedens tilbud", gaver eller konkurrencer på behandlinger (heller ikke ved "særlige
    invitationer"), og aldrig rynkebehandling eller andre receptpligtige lægemidler, heller ikke som
    "produktnyheder" (lægemiddelloven § 66). Vil I senere sende tilbud, skal tilmeldingsteksterne
    (footeren, `/blog`) og afsnit 12 rettes først. Åbent: se "Nyhedsbrevets indhold" under "Albertes
    rettelser 26.–27/11-2026".
- [x] **Botox og markedsføring** (risikoen accepteret af dig 27/11-2026: "gør hvad hun skriver og det samme gælder botox"; `check:market` regel 18/19) (juridisk vurdering). Botox er receptpligtig medicin og må ikke
      reklameres for over for offentligheden. Bureauets nye tekster (oktober 2026) løser
      hovedparten: Botox-siden er erstattet af `/behandlinger/rynkebehandling` og
      `/behandlinger/andre-behandlingsmuligheder` (bureauets tekster, ordret), som handler om
      behandlingen og ikke om produktet. De gamle adresser (`/rynkebehandling`,
      `/ovrige-botox-behandlinger`, `/behandlinger/botox`, `/behandlinger/lip-flip` …) sender
      videre dertil (`content/redirects.ts`). Resten af sitet følger samme linje: kort,
      priskortets etiket og mobil-chip ("MIMISKE RYNKER M.M." og "Rynkebehandling" i stedet for
      "BOTOX" / "Botox"), metabeskrivelsen på `/priser`, sitets standardbeskrivelse og
      strukturerede data (`content/layout.ts`) siger nu "rynkebehandling" (alle markeret
      `// TODO: copy review`). Menuerne sagde det også indtil 27/11-2026 (se "Kendt § 66-risiko"
      nedenfor).
      Produktnavnet eller det aktive stof står kun, hvor bureauet selv har skrevet det: fire steder
      på rynkesiden — FAQ-spørgsmålet "Hvad er forskellen på Botox og filler?" (en synlig
      overskrift og spørgsmålets navn i de strukturerede data, FAQPage) og svaret på det, FAQ-svaret
      "Ved kosmetisk behandling med botulinumtoksin …" og afsnittet "Hvis der er tale om en
      behandling med botulinumtoksin …" under konsultationen (se "Juridisk gennemlæsning"
      nedenfor) — og siden 27/11-2026 de steder, Albertes tekster nævner det (se "Kendt § 66-risiko"
      nedenfor). Fillox Academy-afsnittet på Om os siger siden 26/11-2026 "rynkebehandling" (se "Om
      os" nedenfor; afsnittet var taget ud 1/12-2026 og står der igen siden 2/12-2026). Det samme
      gælder for de andre receptpligtige lægemidler (se "Hyalase").
      Rynkesiderne viser ingen anmeldelser eller "fra"-pris (`treatmentsWithoutReviews` i
      `content/reviews.ts`). Før/efter må vises på jeres egen hjemmeside siden 1/12-2026 (du: "de må
      gerne vises på egne hjemmesider … bare ikke på sociale medier"); der vises ingen endnu (se
      "Fotos fra Drive"). Rynkesiden
      har igen "Læs mere om rynkebehandling" med de tre rynkeartikler (nedenfor); siden om andre
      behandlingsmuligheder har ingen blogsektion. Stadig åbent:
  - [x] **Kendt § 66-risiko, som du har accepteret** (27/11-2026). Alberte bad 26/11-2026 om
        "Botox" som menupunkt, skrev afsnittet "Hvad er Botox" og nævner hyaluronidase i en
        filler-FAQ. Du fik at vide, at lægemiddellovens § 66 også gælder klinikkens egen
        hjemmeside, og svarede "gør hvad hun skriver og det samme gælder botox". Produktnavnet
        (Botox), det aktive stof (botulinumtoksin), hyaluronidase og, siden 3/12-2026, lidocain står
        nu disse steder på sitet, og kun dem (de fire første er Albertes, markeret `// TODO: copy
        review (2026-11-27, Alberte)`; lidocain er også hendes, se nederst):
    - **Menuerne**: mega-menuens kolonne for de to rynkesider hedder "Botox" med linket "Alle
      botoxbehandlinger" (før "Rynkebehandling"); mobilmenuens kategori og dens overskrift hedder
      "Botox" med "Se alle botoxbehandlinger" (`content/navigation.ts`, `content/layout.ts`).
      Siderne, deres titler, adresser, brødkrummer, kort og `/behandlinger`-afsnittet hedder stadig
      "Rynkebehandling".
    - **"Hvad er Botox?"** på rynkesiden (`#hvad-er-botox`): "Botulinumtoksin type A er det aktive
      stof i en række lægemidler …".
    - **"Vi forbedrer, vi forandrer ikke"** længere nede (`#vi-forbedrer`, hendes tekst; siden
      2/12-2026 står "Hvad er Botox?" lige under toppen og dette afsnit efter behandlingsområderne
      og "Hvilken behandling passer til dine rynker?"). Det nævner
      ikke produktet, men står på samme side som "Hvad er Botox?" og beskriver den behandling ("tilpasses
      placering og dosis til din mimik"), og det slutter med et gratis tilbud: "Cirka 14 dage efter
      behandlingen tilbyder vi en gratis opfølgning, hvor vi sammen vurderer resultatet og tager
      stilling til, om der er behov for en justering." Lægemiddelstyrelsen kan læse et gratis
      tilbud knyttet til en navngiven receptpligtig behandling som reklame for den, og "justering"
      kan læses som en gratis efterbehandling (se "Gratis justering?" under "Albertes rettelser
      26.–27/11-2026"). Hun skrev sætningen til, "hvis Fillox tilbyder gratis opfølgning efter 14
      dage"; prislisten siger allerede "Kontrol efter behandling – valgfri, ca. 14 dage efter –
      gratis", og artiklerne "cirka 14 dage … inden for 21 dage" (ingen modstrid). Vil du mindske
      risikoen og beholde hendes afsnit: lad "gratis" ud her (prislisten siger det), eller lad
      14-dages-sætningen ud på rynkesiden. Afsnittet siger også "Ved konsultationen vurderer vi …",
      mens bureauets tekst siger, at en læge vurderer: skal der stå "en læge"?
    - **Lip filler-FAQ'en** "Hvorfor vælger nogle at få opløst læbefiller?" slutter med hendes
      sætning "Efter en faglig vurdering kan hyaluronidase bruges til at nedbryde filleren
      hurtigere ved ønske om opløsning." (også i de strukturerede data, FAQPage).
    - **Bureauets tekst på rynkesiden** (fra før 27/11-2026, et åbent juridisk spørgsmål, se
      "Juridisk gennemlæsning" nedenfor): FAQ-spørgsmålet "Hvad er forskellen på Botox og filler?"
      (synlig overskrift og i FAQPage) og svaret "Botox er et handelsnavn for et lægemiddel med
      botulinumtoksin …", FAQ-svaret "Ved kosmetisk behandling med botulinumtoksin …" og afsnittet
      "Hvis der er tale om en behandling med botulinumtoksin …" under konsultationen.
    - **"Gør det ondt?" på filler-siderne** (3/12-2026, Alberte: "Erstat formuleringen 'er tilsat
      lokalbedøvende middel' med 'indeholder lidocain'"): "Vores fillers indeholder lidocain …" på
      kindben, kæbelinje, kæbelinje for mænd, tear trough og næsekorrektion, "Filleren indeholder
      lidocain …" på lip filler og "vores fillers indeholder lidocain" på siden for mænd (også i
      FAQPage). Artiklerne siger stadig "tilsat et lokalbedøvende middel".
    - `npm run check:market` tillader præcis Albertes steder (regel 19: de fire menutekster; regel
      18: hyaluronidase-sætningen, kun i lip filler-svaret, og "indeholder lidocain" i
      filler-behandlingernes og herresidens "Gør det ondt?"-svar) og afviser fortsat navnene i alt andet, reglerne tjekker (se listen under
      "Lokal udvikling"). Behandlingssidernes brødtekst og FAQ'er tjekkes kun for hyaluronidase og
      lidocain, ikke for Botox, så bureauets steder ovenfor fanges ikke. Ellers står navnene kun i
      gamle adresser, der viderestilles (fx `/ovrige-botox-behandlinger`), og i kommentarer i
      koden. Vil en jurist have dem ud igen, er det de samme steder, der skal rettes.
  - [ ] **Blogartikler om rynkebehandling** (du, 25/11-2026): de tre Botox-indlæg er skrevet om
        til artikler om selve behandlingen og udgivet: `/blog/rynkebehandling-for-foerste-gang`,
        `/blog/hvornaar-giver-rynkebehandling-mening` og
        `/blog/de-foerste-24-timer-efter-rynkebehandling` (filterknappen hedder "Rynkebehandling").
        Produktnavnet og det aktive stof står ingen steder: ikke i titel, overskrifter, adresse,
        uddrag, metatekst, alt-tekst eller billede, og heller ikke i brødteksten, som bruger
        rynkesidens egne ord ("muskelafslappende injektionsbehandling", "rynkebehandling med et
        receptpligtigt lægemiddel"). Ingen priser, intet bookingkort med "fra"-pris, ingen
        resultater og ingen navngiven behandler; de er signeret "Fillox-holdet" (en sundhedsperson,
        der anbefaler et lægemiddel i en reklame, er forbudt, BEK 253/2025 § 10, stk. 1, nr. 7). Kun
        fakta fra sitet selv og fra fillox.dk; kilden står ved hver blok i `content/blog.ts`.
        `npm run check:market` afviser et udgivet indlæg eller en filterknap, der nævner Botox
        eller et andet mærke af stoffet, og et bookingkort til rynkesiderne. De gamle
        preview-adresser `/blog/botox-…` giver 404 og har ingen viderestilling, så produktnavnet
        ikke lever videre i en adresse. Åbent:
    - [ ] **Fagligt tjek af en læge** (aftalt med ejeren 25/11-2026, afventer; alle blokke
          markeret `TODO: fagligt tjek (læge)`), især
          efterplejen, og hvornår man skal ringe til vagtlægen eller 112. fillox.dk siger kun 2
          timer før let træning og 24 timer før hård træning; det gamle udkasts råd (ikke ligge ned
          i 4 timer, ikke massere området) står ikke på fillox.dk og er udeladt. Skal lægen tilføje
          efterpleje og advarselstegn, der gælder netop den muskelafslappende behandling (fx besvær
          med at synke eller tale, et hængende øjenlåg)? I dag bruger "De første 24 timer" sitets
          generelle tegn og samme "Ring 112"-liste som artiklen om hævelse og blå mærker
          (synsforstyrrelser, vejrtræknings- eller synkebesvær, hævelse i tungen eller svælget), og
          den henviser til hævelsesartiklen for dem, der har fået filler. Akuttelefonen er et link,
          man kan trykke på (ringer op) under advarselstegnene i alle tre artikler med advarselstegn
          (også "Lip filler for første gang", 25/11-2026).
    - [ ] Har lægen ikke flere råd, der gælder netop de første 24 timer (i dag kun træningen),
          holder titlen "De første 24 timer efter en rynkebehandling" ikke helt, hvad den lover.
          Forslag: "Efter en rynkebehandling: træning, reaktioner og hvornår du skal ringe" (adressen
          bliver), i søgeresultater "Efter en rynkebehandling: hvad skal du vide?". Hvad vælger I?
    - [ ] **Juridisk gennemlæsning** af de tre artikler før lanceringen (brødteksten nævner
          "rynkebehandling med et receptpligtigt lægemiddel" og "muskelafslappende
          injektionsbehandling"). Og af rynkesiden selv: FAQ-overskriften "Hvad er forskellen på
          Botox og filler?" nævner et receptpligtigt lægemiddel i en overskrift og i de
          strukturerede data (FAQPage), som søgemaskiner viser. Forslag (bureauets tekst, så det
          kræver jeres og juristens ja): "Hvad er forskellen på muskelafslappende behandling og
          filler?", eller i det mindste at tage det spørgsmål ud af de strukturerede data.
    - [ ] Copy review. "Hvornår giver rynkebehandling mening?" er mærket "Guide" i stedet for
          designets "Forebyggelse", fordi "forebyggelse" kan læses som en påstand. OK?
    - [x] (Intet at viderestille: preview'et er noindex og `Disallow: /`, tjekket 30/11-2026.) De gamle `/blog/botox-…`-adresser lå kun på det skjulte preview og giver nu 404 uden
          viderestilling. OK?
    - [ ] Skal siden om andre behandlingsmuligheder også have en blogsektion? (De tre artikler
          handler om rynker.)
  - [ ] **Priser**: alle rækker på priskortet "Rynkebehandling" er uændrede (områder, pakker,
        tyggemuskler, hyperhidrose, Traptox). Konsultationskortets række hedder siden 26/11-2026
        "Lægekonsultation før første rynkebehandling" (live: "… før første botox"; rettet efter din
        Botox-regel som en del af punkt 1, du 26/11-2026: "ret det hele"). Kravet om en lægefaglig
        forundersøgelse gælder behandling med botulinumtoksin, men "rynkebehandling" dækker på
        rynkesiden også filler og microneedling mod linjer; bureauets ord, "Lægefaglig
        forundersøgelse før første behandling", undgår den tvetydighed. Hvilken vælger I (eller
        juristen)? Traptox nævnes ikke på nogen side og er nu en prisrække uden link: skal den have et
        afsnit?
  - [x] **"fra 799 kr" for rynkebehandling** (dækket af § 66-risikoen, du accepterede 27/11-2026; beløbene er prislistens) står stadig i menuerne, på forsiden (bestseller #01),
        på siden for mænd og i behandlernes priskort ("Rynkebehandling" lige over
        kundeanmeldelserne hos Alberte, Annika og Mike; siden 3/12-2026 også på Simones og Frederikkes
        profiler, dér uden anmeldelser; `wrinkleOffer` i `content/team.ts`). Er en
        pris ved siden af behandlingen i orden?
  - [ ] **Siden for mænd** (`content/pages/men.ts`): FAQ-svaret "Hvor lang tid tager det?" bruger
        nu rynkesidens ord (lægefaglig forundersøgelse, mindst to dages betænkningstid);
        "cirka 15 minutter" og "Den er gratis" er taget ud. Skal det igen stå, at
        lægekonsultationen er gratis? (De tre rynkeartikler siger heller ikke "gratis" om den
        lægefaglige forundersøgelse eller kontrollen.)
  - [x] **Om os** (du, 26/11-2026: "ret det hele som du har skrevet til mig"; afsnittet var taget
        ud 1/12-2026 og står der igen siden 2/12-2026, se "Rettet 2/12-2026 (Albertes rettelser)" →
        "Om os"): bureauets sætning
        siger "Det er let at finde en klinik, der tilbyder rynkebehandling, filler, laser eller
        hudforbedrende behandlinger." (før "botox"); resten af afsnittet er ordret. Rettet efter din
        Botox-regel som en del af punkt 1, så sig det til bureauet.
- [x] **Hyalase** (du, 26/11-2026: "ret det hele som du har skrevet til mig. alt fra punkt 1-9"):
      handelsnavnet står ingen steder. Undtagelse siden 27/11-2026: stoffet hyaluronidase står i
      Albertes sætning i lip filler-FAQ'en om opløsning (se "Kendt § 66-risiko" ovenfor).
      Prisrækken hedder "Opløsning af filler" (`/priser` og lip filler-sidens priskort; prisen 999 kr
      pr. område er uændret), FAQ-svaret på lip filler-siden (også i FAQPage) siger "Ja. Filler af hyaluronsyre kan opløses igen. Opløsning af filler koster
      999 kr pr. område pr. gang.", og de to blogartikler siger det samme uden navnet. Efter samme
      regel er "tilsat lidocain, et bedøvelsesmiddel" overalt blevet "tilsat et lokalbedøvende
      middel" (FAQ'en om smerter på fillersiderne, lip filler, næsekorrektion, hage og to
      artikler); punkt 1 nævnte kun Hyalase, så siger juristen, at lidocain i en CE-mærket filler er
      i orden, kan den gamle tekst komme tilbage. `npm run check:market` (regel 14 og 18) afviser nu Hyalase/hyaluronidase og
      lidocain/Xylocain i prislisten, på behandlingssiderne, hos behandlerne, i alle siders tekster og
      i hele teksten i udgivne blogindlæg.
- [x] **Løfter om resultater** (du, 26/11-2026: "ret det hele som du har skrevet til mig"): rettet
      med "kan", "mange" og "typisk" (VEJ 9319/2013 pkt. 6.2: samme resultat kan sjældent
      garanteres) på kindben, kæbelinje (også for mænd og rækken på `/behandlinger/for-maend`), tear
      trough, næsekorrektion (introen, metateksten og "Ofte kan en lille mængde filler gøre en
      tydelig forskel"), lip filler (mobilteksten), skinbooster, Profhilo, microneedling, PRF hud, PRF
      hår, Signatur ("Mange oplever en synlig forskel efter første behandling."), korttekster på
      `/behandlinger` og hos Alberte og Profhilo-afsnittet i bloggen. Profhilo er "en type
      hyaluronsyre" (uden "ny"), og sammenligningen med traditionelle fillers er taget ud.
      Faktatabellerne og "Resultatet ses med det samme" for filler er beholdt (filleren giver volumen
      med det samme). Til copy review (ikke ændret, men påstande, der skal kunne dokumenteres, VEJ
      9319/2013 pkt. 12):
  - [ ] Signatur "gel-maske, der genopbygger hudbarrieren". (Kindben "Med hyaluronsyre genskaber vi
        volumen …" og Ejal 40 "stimulerer dannelsen af nyt kollagen og elastin" er væk fra siderne
        siden 26/11-2026, erstattet af Albertes tekster, og "40 mg" har nu en kilde: hendes "40 mg
        hyaluronsyre pr. 2 ml". Kollagenpåstanden står stadig i artiklen "Skinbooster eller
        Profhilo", se "Albertes rettelser 26.–27/11-2026".)
  - [ ] Laser hårfjerning: introen "Effektiv og langvarig hårfjerning med diodelaser. Indbygget køling
        gør behandlingen behagelig …" og "den indbyggede køling beskytter huden og gør behandlingen
        behagelig". Forslag: "… Indbygget køling kan gøre behandlingen mere behagelig …".
  - Albertes priskort, skinbooster: flyttet til "Albertes rettelser 26.–27/11-2026" → "Åbent".
- [x] **Aldersgrænsen 18 år** (du, 26/11-2026: "tilføj 18 år"; BEK 834/2014 § 3: kosmetisk
      behandling må ikke foretages på personer under 18 år): "Vi udfører kun kosmetiske behandlinger
      på personer, der er fyldt 18 år." står under introen på `/booking` (`content/layout.ts` →
      `booking.ageNote`) og som svar på en ny FAQ, "Er der en aldersgrænse?", på `/ny-hos-fillox`.
      "Fyldt 18 år" i stedet for "over 18 år", fordi en 18-årig gerne må behandles. Åbent:
  - [ ] `/content-creator` (BEK 828/2013 § 5 og VEJ 9319/2013 pkt. 6.1 om markedsføring over for
        børn og unge): skal der stå "Du skal være fyldt 18, og dit indhold må ikke henvende sig til
        børn og unge."? Siden siger i dag, at der ingen krav er (jeres svar 1/10-2026), så det er
        jeres valg.
- [ ] **Ny hos Fillox?** (`/ny-hos-fillox`, `content/pages/new-here.ts`): bureauets udkast er på
      norsk, og siden er en tro dansk oversættelse (samme indhold, intet tilføjet). **Bureauet
      skal læse den igennem** før lancering. Desuden:
  - [ ] Kortet om linjer og rynker viser Rynkebehandling, Microneedling og Andre
        behandlingsmuligheder. Den sidste handler ikke om rynker (læber, sved, kæbespændinger) —
        skal den byttes ud med PRF hud? (én linje i content-filen)
  - [ ] Kortet viser ingen pris for de to rynkesider (kun på denne side, `pricesHiddenFor`;
        deres egne sider og `/priser` er uændrede). Bekræft.
  - [x] (Kun til orientering.) Gecko kan ikke forvælge en behandling, så alle "Book tid"-knapper åbner den samme
        kalender (to klik til kalenderen, ikke til behandlingen, som forfatterens anbefaling 1
        forestiller sig).
  - [x] **Behandlinger, Fillox Danmark ikke har** (du, 26/11-2026: "ret det hele som du har skrevet
        til mig"): kortet om pigmentpletter, rødme, porer og ar siger nu "Peeling, microneedling eller
        PRF kan være relevante alternativer.", og kortet "Lys- og laserbehandlinger" er blevet "Laser
        hårfjerning: Vi bruger diodelaser til hårfjerning. Laseren virker på hårsækkene, og
        indstillingerne tilpasses din hudtype og hårstruktur." (VEJ 9319/2013 pkt. 5.2.1). Sig det til
        bureauet. Til copy review: kortets første sætning gentager overskriften (de andre kort starter
        med "Bruges …" eller "En behandling …").
  - [x] **Samme problem på Om os** (rettet af os 30/11-2026 som på `/ny-hos-fillox`: "Måske er microneedling eller en injektionsbehandling mere relevant."; sig det til bureauet; hele eksemplet er taget ud 1/12-2026, se "Rettet 1/12-2026", og hele båndet 2/12-2026, se "Rettet 2/12-2026 (Albertes rettelser)" → "Om os") (bureauets tekst): båndet "Den rigtige behandling
        kræver mere end ét værktøj" siger om hudkvalitet "Måske vil en laserbehandling, microneedling
        eller en injektionsbehandling være mere relevant", men Fillox Danmark har ingen hudlaser, kun
        diodelaser til hårfjerning. Forslag: "Måske vil microneedling eller en injektionsbehandling
        være mere relevant." Retter vi, eller spørger I bureauet?
  - Siden linkes fra "Om os"-menuen (desktop og mobil) og fra footeren.
- [ ] **Tekster, bureauet ikke har leveret endnu** (intet lagt ud): polynukleotider
      ("laksesæd": kun en indledning, og forfatteren vil have produktdokumentationen tjekket før en
      kategorisk forklaring; bureauets tekst er ikke brugt, men siden 26/11-2026 beskriver Albertes
      tekst polynukleotider på `/behandlinger/skinbooster#polynukleotider`, se "Produkter, vi
      nævner" under "Albertes rettelser 26.–27/11-2026"); egne sider for de fire klinikker (kun
      billeder i Drive; `/klinikker` er uændret); hårtab & hårvækst; skinboosters, microneedling og
      laser-undersiderne (kun overskrifter).
- [ ] **Rynkesiderne** (`content/treatments.ts`): (1) ~~Linket "Andre behandlingsmuligheder →" på
      rynkesiden er vores (ikke i bureauets tekst) — ønskes det?~~ Væk 2/12-2026: kortene under
      "Behandlingsområder" linker nu til siden (se "Rettet 2/12-2026 (Albertes rettelser)").
      (2) Mega-menuen kalder den anden
      side "Andre behandlinger" (det fulde navn er for bredt til kolonnen ved 1024px); alle andre
      steder står "Andre behandlingsmuligheder". OK? (3) Sidens titel i søgeresultater er 61 tegn
      (én over vores grænse) — forslag: "Andre kosmetiske og medicinske behandlinger".
      (4) ~~Forsidens resultatbillede "rynkebehandling, 2026"~~: løst 24/11-2026 (forsiden har
      ikke længere et rynkekort, se "Fotos fra Drive" nedenfor).
      (5) Afsnittet "Find din Fillox-klinik" siger "Se den enkelte kliniks behandlere,
      behandlingstilbud og muligheder for konsultation. Find din klinik →", men `/klinikker` viser
      kun adresse, åbningstider, booking og rutevejledning. Enten viser klinikkortene "Behandlere
      her: …" (det står allerede i `clinicSlugs`, `content/team.ts`), eller bureauet ændrer
      sætningen, fx "Se adresser, åbningstider og book en konsultation." Hvad vælger I? **(5) er
      rettet af os 30/11-2026**: "Se adresser og åbningstider, og book tid i klinikken." (samme ord som
      `/klinikker`'s egen intro); sig det til bureauet.
- [x] **Mega-menuen** (du, 30/11-2026: "det med menu find ud af det": "Alle hudbehandlinger →" bliver; de fire kolonner slutter med "Alle …") (`content/navigation.ts`, ejerens design v2): hud-kolonnens link hed "Alle
      hud →" i designet ("Alle hud" er ikke korrekt dansk) og hedder siden 29/11-2026 "Alle
      hudbehandlinger →", som mobilmenuens "Se alle hudbehandlinger" (målt ved 1024 px: de fire
      kolonner er 89 / 165 / 152 / 145 px brede, og intet løber over). Rynke-kolonnen hedder siden
      27/11-2026 "Botox" med "Alle botoxbehandlinger →" (Alberte, se "Kendt § 66-risiko"), og
      "Alle fillers →" åbner fillersiden `/behandlinger/fillers`. Er "Alle hudbehandlinger →" i
      orden, eller skal der stå noget andet?
- [ ] **Om os** (`content/pages/about.ts`, bureauets nye tekst): (1) ~~"Og du behøver ikke føle
      dig hjemme i en eksklusiv luksusklinik for at føle dig hjemme hos os." lyder oversat~~:
      fjernet 1/12-2026 sammen med afsnittet "Høj kvalitet behøver ikke komme med en høj pris" (se
      "Rettet 1/12-2026"). De forkortede sætninger (siden 2/12-2026 igen dem fra 28/11; se "Rettet
      2/12-2026 (Albertes rettelser)" → "Om os") er markeret til copy review; vis bureauet dem. (2) ~~Dr. Toms titel~~: siden 30/11-2026 "Ansvarlig læge" (se "'Dr. Tom' eller 'Tom'"); før løst 25/11-2026 ("lidt mere end
      bare læge"): kortene siger nu "Æstetisk læge & grundlægger", Om os, `/behandlere` og hans
      profil "Æstetisk læge · Grundlægger & daglig leder"; profilen nævner også fagligt ansvarlig
      læge og undervisningen (fra fillox.dk og bureauets tekst). Har han en titel mere (fx
      speciallæge), så skriv den.
      (3) **Dr. Toms foto**: siden 2/12-2026 Albertes nye portræt af ham (grå uniform, lys væg; se
      "Rettet 2/12-2026 (Albertes rettelser)"), og det er stadig det eneste foto af ham.
      Lægeafsnittet viste det gamle foto i hele højden (hoved til hænder, planten og panelvæggen),
      tydeligt anderledes end behandlerkortet længere nede; det nye er et halvportræt, så de to
      udsnit nu ligner hinanden. Har I et andet billede af ham, fx fra fotograferingen i januar? (4) ~~det lille topbillede~~: løst 24/11-2026 (toppen viser
      gruppebilledet af fire behandlere, uden navne). Fillox Academy-afsnittet har stadig intet
      billede: det har ingen plads til et i sit layout, og vi har ikke opfundet et nyt. De to
      kursusbilleder i Drive kan ikke bruges, som de er: sikkerhedsbrillerne bærer fillermærket
      "croma" lige ved ansigtet. Har I et kursusbillede uden mærker, og skal afsnittet have et?
- [ ] **Behandlere** (`content/team.ts`, `// TODO: copy review`): Dr. Toms "Sådan arbejder …"-kort
      er skrevet i tredje person ud fra Om os. Nye sætninger at godkende (25/11-2026): booking-båndet
      nederst på Albertes, Annikas og Mikes profiler ("Du møder Annika i Fillox Østerbro og Fillox
      City2. Første konsultation er altid gratis."; siden 3/12-2026 også på Simones og
      Frederikkes). Frederikkes og Simones kort har siden 2/12 og
      3/12-2026 jeres tekster om dem (se "Rettet 2/12-2026 (Albertes rettelser)" → "Frederikkes
      tekst" og "Simones tekst"; de korte mobiludgaver er vores).
  - [x] **"Uddannet kosmetisk sygeplejerske i Fillox af Dr. Tom"** (Annika) og
        **Autorisationsregisteret** (du, 26/11-2026: "ja annika er sygepljesker osv så det ikke noget
        problem.. alle er udddannet korrekt mm."): Annika er sygeplejerske, og alle behandlere har den
        rette uddannelse og autorisation. Teksterne om Annika (`/om-os`, `/behandlere`, hendes profil,
        lip filler-siden, faktakortet "Uddannet af: Dr. Tom i Fillox" og sætningen på Toms profil)
        er uændrede.
  - [x] **Lægetillægget og Næsekorrektion** (du, 26/11-2026: "lad 9 bliv som det er medmindre det
        står i priserne"): prislisten siger "Næsekorrektion · op til 1 ml, v. Dr. Tom · 3.999 kr" (live
        /priser: "Udføres af Dr. Tom"), så prisen er allerede prisen hos ham. Under hans priskort (alle
        bredder) og i hans booking-bånd står derfor nu "Prisen på næsekorrektion gælder behandling
        hos læge. Ved de andre behandlinger har behandling hos læge et specialist-tillæg efter aftale."
        (før "Behandling hos læge har et specialist-tillæg efter aftale."). Siden 3/12-2026 står
        tear trough med: "Prisen på næsekorrektion og tear trough gælder behandling hos læge. …". `/priser` (rækken
        "Specialist-tillæg (behandling v. læge) · valgfrit · efter aftale") og næsekorrektionssiden er
        uændrede. Mente du, at sætningen skulle stå helt som før, er det kun `DOCTOR_SURCHARGE` i
        `content/team.ts`, der skal tilbage.
- [x] **Titler** (du, 25/11-2026: "tom er self læge mm men de andre skriver vi bare kosmetiske
      sygeplejerske"): Alberte, Annika, Mike, Simone og Frederikke er "Kosmetisk sygeplejerske"
      på kortene, profilerne, "Din behandler" på behandlingssiderne, i alt-teksterne og i de
      strukturerede data, og siden 26/11-2026 også på forsidens kort (før "Sygeplejerske"; Alberte:
      "Skift titlen Sygeplejerske til Kosmetisk sygeplejerske"). Alberte er desuden
      "Klinikansvarlig" og Annika "Fagligt ansvarlig" (Alberte 26/11-2026): på forsidens kort på en
      linje for sig, ellers efter titlen ("Kosmetisk sygeplejerske · Klinikansvarlig"); i
      søgeresultater "Annika – Kosmetisk sygeplejerske, fagligt ansvarlig · Fillox". Dr. Tom er
      uændret. Det afklarer også Albertes titel (før stod hun som "Behandler").
- [x] **Hvem arbejder hvor** (du, 25/11-2026: "Frederikke = Østerbro / Simone = city2 og Amager /
      Mike = frb og Amager / Annika = Østerbro og city2 / Alberte = FRB"; Albertes tabel 26/11-2026
      siger det samme, men giver Frederikke også Frederiksberg): det står ét sted,
      `clinicSlugs` i `content/team.ts`, og alle tekster om, hvor en behandler arbejder, bygges
      derfra: kortet med klinikkerne ("Klinik" / "Klinikker", "Arbejder i" indtil 4/12-2026) øverst
      på sygeplejerskernes profiler (med klinikkernes
      korte navne som i designet, fx "Frederiksberg & Amager Centret"), linjen med klinikkerne under
      titlen på alle behandlerkort (forsiden, Om os og `/behandlere`, siden 26/11-2026: "Vis også,
      hvilke afdelinger hver behandler er tilknyttet") og booking-båndet nederst på profilerne (med
      de fulde navne, "Fillox Frederiksberg og Fillox Amager Centret"). `npm run check:market`
      fejler, hvis en tekst om en behandler i `content/team.ts`
      eller i "Din behandler" på behandlingssiderne nævner en anden klinik (anmeldelser og andre
      sider tjekkes ikke). Designet har tre faktakort, så "Arbejder i" tog en plads:
      Alberte mistede "Fillox på Trustpilot" (det eneste kort, der ikke handlede om hende), Annika
      "Prioritet: Kundetilfredshed" (står også under "Sådan arbejder jeg") og Mike "Udvikling:
      Løbende uddannelse" (står i introen lige over). `/klinikker` siger stadig ikke "Samme
      behandlere" (`content/pages/clinics.ts`), da behandlerne arbejder på bestemte klinikker.
  - [x] **Dr. Tom**: arbejder på alle klinikker (du, 25/11-2026). Hans profil har nu "Klinikker:
        Alle klinikker" ("Arbejder i" indtil 4/12-2026), og bookingbåndet siger "Du møder Dr. Tom i alle vores klinikker." Åbner en
        ny klinik, kommer han automatisk med.
  - [x] En anmeldelse om Alberte (Jessica, Trustpilot 28/7-2025) siger "Fik lavet læber hos
        Alberte i Amager Centret", men hun arbejder på Frederiksberg i dag. Du svarede 25/11-2026
        "ok det fint" til, om hun arbejdede i Amager Centret dengang, så anmeldelsen er sat på igen
        på sin gamle plads på hendes profil og på lip filler-siden (`content/reviews.ts` →
        `reviewSets.practitioners.alberte` og `reviewSets.treatments["lip-filler"]`; seks
        anmeldelser begge steder).
- [x] **Kubra er stoppet** (du, 25/11-2026: "Kubra er også ude"): hun er fjernet overalt
      (behandlerlisten, forsiden, Om os, `/behandlere`, profilen og hendes foto), og
      `/behandlere/kubra` sender videre (308) til `/behandlere` (Om os → behandlerne indtil 4/12-2026). Ingen anmeldelse nævnte hende,
      og ingen behandlingsside viste hende som "Din behandler" (Alberte står før hende på de sider,
      de begge tilbød), så de er uændrede. Hendes udkast til tekster skal derfor ikke godkendes.
- [ ] **Nye behandlere: Simone og Frederikke** (du, 25/11-2026: "vi har fået nye profiler, Simone &
      Frederikke … afventer deres billeder. men så ved du at der skal være placeholders"; "Tommy" er
      Dr. Tom). De står på forsiden, på Om os og på `/behandlere` som kort nr. 5 og 6, så der igen er
      to hele rækker af tre, med navn, "Kosmetisk sygeplejerske" og klinikkerne; indtil 3/12-2026
      stod deres arbejdsmail (simone@fillox.dk, frederikke@fillox.dk; Alberte 26/11-2026) på
      kortene på Om os og `/behandlere`.
      Sætningen "Du møder Simone i …" er fjernet, da klinikkerne nu står på kortet. Indtil
      fotoene kom, stod der en rosa flade med forbogstavet og "Billede på vej" i samme størrelse,
      så intet flyttede sig. Intet andet er skrevet om dem end deres egne tekster og de områder,
      du har nævnt (intet efternavn, ingen uddannelse). **Siden 3/12-2026 har begge en
      profilside** (`/behandlere/simone`, `/behandlere/frederikke`), og deres kort linker dertil
      ("Se hvad Simone tilbyder →"); mailen står nu øverst på profilen i stedet for på kortet.
  - [x] Deres **fotos**: Frederikkes kom 2/12-2026 og Simones 3/12-2026 (Alberte: "Jeg har lagt
        billede op af Simone"). Begge står på kortene i stedet for pladsholderen.
  - [x] **Hvilke behandlinger de udfører** (du, 3/12-2026: "De begge udfører filler/skinbooster,
        botox, laser (når det kommer) og microneedling - så alle områder undtaget bestemt
        filler/botox og skinboster behandlinger"): profilsiderne er lavet ud fra det. Kortene
        under "Det tilbyder … dig" er **områder**, ikke enkeltbehandlinger: Fillers,
        Rynkebehandling, Skinbooster, Microneedling, Gratis konsultation og Gratis kontrol.
        Intro, fakta og "Sådan arbejder jeg" er skrevet ud fra deres egne tekster. Ingen
        behandlingsside har skiftet "Din behandler" (tjekket for alle 22 behandlingssider).
  - [ ] **Hvilke bestemte behandlinger laver de ikke?** (filler, botox og skinbooster.) Så kan
        kortene nævne de enkelte behandlinger som hos de andre (fx Lip filler og "Fillers i
        ansigtet"), og de to kan stå som "Din behandler" på flere sider. Indtil da viser kortene
        områdets laveste listepris: Fillers fra 999 kr (= Lip filler 0,3 ml), Skinbooster fra
        1.499 kr (= Ejal40) og Rynkebehandling fra 799 kr. Laver de ikke netop den behandling,
        skal prisen på kortet rettes.
  - [ ] **Laser** kommer på deres profiler, når I siger til (du: "når det kommer"; laser kan ikke
        bookes, før registreringen hos Styrelsen for Patientsikkerhed er på plads).
  - [x] **Deres tekster**: Frederikkes kom 2/12-2026 og Simones 3/12-2026 (se "Rettet 2/12-2026
        (Albertes rettelser)" → "Frederikkes tekst" og "Simones tekst"). De står ordret som
        kommentar ved hver post i `content/team.ts`.
  - **Sådan kommer et foto på** (`content/team.ts`, tre trin):
    1. Læg filen i `public/images/team/`, fx `simone-2026.jpg` (et portræt, ca. 4:5 eller mere
       kvadratisk, sRGB, uden metadata, mindst 1000 px bredt; beskær et liggende foto først).
    2. Sæt `image` på hendes post (`src`, `alt: "Simone, kosmetisk sygeplejerske hos Fillox"`,
       `width`, `height`), og tilføj hende i ansigtstabellen `faces`: åbn filen i et billedprogram,
       der viser markørens position, aflæs pixelsøjlen midt i ansigtet (`x`) og pixelrækkerne for
       pupillerne (`eyes`) og linjen mellem læberne (`mouth`), og del med billedets bredde (`x`)
       eller højde (`eyes`, `mouth`): pupiller i række 268 af 1118 → `eyes: 0.24`. Se de tre
       teamgitre ved 390 og 1440 px: øjnene skal stå på linje med de andres. Kortene viser så
       fotoet i stedet for pladsholderen (stadig uden link).
    3. Når teksterne kommer: tilføj `profile` (intro, fakta med klinikkerne, behandlinger,
       booking-bånd), `link`, `bookingHref`, `bio` og `image.share` (`og-<fil>.jpg`, et bredt udsnit
       til delinger), som hos de andre. Så får hun en profilside og en plads i sitemap'et, og
       kortene bliver links. `npm run check:market` fejler, hvis et trin er halvt gjort. Kommer
       en tekst før resten (som Frederikkes), står `bio`, `bioShort` og `quote` på kortene, og
       hele teksten venter i `profileText`; skriv profilen ud fra den, gem teksten ordret som
       kommentar ved posten, og fjern feltet (gjort for Simone og Frederikke 3/12-2026).
- [x] **Maria er stoppet** (gjort: `/behandlere/maria` sender videre; kun underpunkterne er åbne) (du, 25/11-2026: "Maria er ikke længere i Fillox … hun er ude"): hun er
      fjernet overalt (behandlerlisten, forsiden, Om os, `/behandlere`, profilen og hendes foto), og
      `/behandlere/maria` sender videre (308) til `/behandlere` (Om os → behandlerne indtil 4/12-2026). De fem anmeldelser, der
      nævner hende, er taget ud (31 tilbage); kunden "Maria" i en anmeldelse om Mike er en anden og
      står der stadig.
  - [x] Lip filler-siden viser **Annika** som "Din behandler" (hun tilbyder lip filler, og flere
        anmeldelser om læber nævner hende). Bekræftet 25/11-2026 ("ok"). Det står på selve siden
        (`content/treatments.ts` → `practitionerSlug`), så det bliver Annika, selv om Alberte og
        Mike også har lip filler på deres profiler.
  - [ ] Siden for mænd ("Du er i gode hænder") viser nu Alberte, Annika og **Mike** (i stedet for
        Maria). Er det i orden?
  - [x] Maria og Kubra er ikke med på gruppebilledet i sofaen (du, 25/11-2026). Det bliver.
  - [ ] Er Maria eller Kubra på andre behandlerbilleder (behandleren med folderen og behandleren i
        hvid kittel, fx på forsiden, `/priser`, behandlingssider og blogindlæg)? Hvis ja, skal de
        skiftes.
- [x] **Nye portrætter** (gjort: de fire 2026-portrætter ligger i `public/images/team/`; kun underpunkterne er åbne) (du, 25/11-2026): Tom (grå uniform), Alberte (sort), Annika og Mike har nye
      fotos, `public/images/team/<slug>-2026.jpg` (fra Drive, uden metadata, ikke forstørret), på
      alle sider; de gamle portrætter og stemningskopierne af de fire fotos er slettet.
      Vinduesbilledet er også Alberte: det står fortsat uden navn som stemningsbillede og aldrig ved
      siden af en anden navngiven behandler. På forsiden står Alberte nu højere (hele hovedet med
      luft over, på linje med de andre). Med seks behandlere står de igen i to hele rækker af 3, som
      du bad om 3/10-2026 (forsiden fra 768 px, Om os og `/behandlere` fra 1024 px; 2 + 2 + 2 på Om
      os og `/behandlere` fra 560 til 1023 px).
  - [ ] Annikas foto er beskåret helt tæt over håret, så det bestemmer, hvor store alle ansigter
        på teamkortene kan være (siden 3/12-2026 står alle i hendes størrelse), og øverst på hendes
        profil står hun tættere på kanten end de andre. Har I en version med mere luft over hovedet? (Alberte bad 2/12-2026
        om at zoome ud, så Fillox-logoet ses; sat i bero, du: "lad det være for nu".)
  - [ ] Større originaler: de fire portrætter er 976–1290 px brede. Toms nye portræt (2/12-2026)
        er 1024 px bredt: skarpt på kortene, men forstørret ca. 1,5× øverst på hans profil på
        store retina-skærme (det gamle ca. 1,25×); under "Din behandler" ved 640–767 px er Albertes
        og Annikas fotos zoomet ca. 1,3× (se "Toms portræt"). Send gerne de fulde originaler.
  - Profilernes topbillede viser nu hele hovedet også i smalle vinduer (480–639 px), og ansigtet
    står midt i billedet på iPad på højkant (768–1023 px).
- [ ] **Booking hos en bestemt behandler**: `/booking?behandler=<slug>` åbner Gecko-kalenderen
      med City2 valgt (Gecko læser ikke parameteren). Kan Gecko forvælge en behandler (et kalender-
      eller ressource-id pr. behandler, som `geckoCalendarId` pr. klinik)? Indtil da skriver `/booking`
      behandlerens klinikker over kalenderen (siden 30/11-2026, fx "Vælg Fillox Frederiksberg under
      “Dit behandlingssted” i kalenderen." efter "Book tid hos Alberte"; intet for Tom, der er på
      alle klinikker).
- [x] **Footer og logo** (du, 25/11-2026: "footer har den samme farve som header, lidt lysere
      beige" og logoet "ikke helt mørk … #222222 agtig"): footeren har nu headerens farve
      (offwhite) med en tynd streg øverst, og dens kort (telefon, e-mail, booking, Trustpilot) er
      lys beige. Logoet var espresso `#3B2A28` (25/11-2026) og er siden 26/11-2026 bordeaux
      `#6A242F`, den rødlige farve, I bruger på sociale medier (Alberte: "Skift det sorte
      Fillox-logo til den rødlige farve fra referencebilledet"; farven er den hyppigste i hendes
      referencebillede). Filen er `public/brand/fillox-logo-bordeaux.png`; espresso-filen er slettet.
- [x] **Båndet lige over footeren** (rettet 30/11-2026: `/behandlere` slutter også med det rosa bånd): designets lyse bånd var i ét med den beige footer (footeren er
      offwhite siden 25/11-2026, så det er ikke længere et problem). Om os slutter nu med det rosa bånd "Velkommen til Fillox" (den nye tekst),
      ligesom behandlersiderne ("Book tid hos …"). Kun `/behandlere` slutter stadig med det sand-
      farvede "Fagligt ansvarlig"-bånd (`components/about/ResponsibleBand.tsx`). Skal det også være
      rosa?
- [ ] **Fotos fra Drive (lagt på siden 24/11-2026)**. Du godkendte 24/11-2026, at klinikkens egne
      fotos bruges i stedet for stockfotos ("kunderne har givet samtykke, og klinikken må bruge alt
      sit indhold på sin egen hjemmeside"), og før/efter-billeder på behandlingssiderne. En
      gennemgang af de danske regler samme dag (ikke juridisk rådgivning) sagde: før/efter er tilladt
      for fillers og skinboosters på betingelser, ikke for Botox (receptpligtig medicin,
      lægemiddellovens § 66). Det har du ændret 1/12-2026: Botox-før/efter må vises på jeres egen
      hjemmeside ("de må gerne vises på egne hjemmesider … bare ikke på sociale medier"), aldrig på
      sociale medier. Det er gjort:
  - **Stemningsbilleder** (`public/images/fillox/`, `content/photos.ts`) i stedet for alle
    stockfotos: forsiden (top, de tre behandlingskort, anmeldelserne), `/behandlinger` og alle
    behandlingssider, Om os (gruppebilledet), Ny hos Fillox?, `/klinikker` (kun i Googles
    strukturerede data: Frederiksbergs eget foto, behandlingsrummet for de tre andre; kortene viser
    siden 7/12-2026 et kortudsnit), `/priser`,
    `/ledige-stillinger` (gruppebilledet), `/content-creator`, bloggen og delingsbillederne
    (`og-*.jpg`: et bredt udsnit af hvert foto, så ansigterne ikke skæres af, når Facebook,
    LinkedIn og X viser et link). Tom, Alberte, Annika og Mike har deres fotos som portrætter (se
    "Nye portrætter" ovenfor); som stemningsbilleder står alle **uden navn** i alt-tekster og
    filnavne, ligesom gruppebilledet og alle kunder. Botox-siderne (rynkebehandling og andre
    behandlingsmuligheder), de tre rynkeartikler og Ny hos Fillox? viser kun billeder uden
    produkt, sprøjte og behandling (vinduesbilledet, spejlet, behandlingsrummet og
    folderbilledet; siden 1/12-2026 behandleren med den hvide blyant øverst på rynkesiden og
    behandlingsrummet uden laseren øverst på andre behandlingsmuligheder). Ikke brugt: billedet med Profhilo-æsken (reklame for
    medicinsk udstyr med en behandlers anbefaling, BEK 715/2022 § 6), de enkeltbilleder af
    kunder lige efter en læbebehandling (de læses som resultater; det med fillermærket på spejlet
    står siden 3/12-2026 øverst på Lip filler efter dit ønske, beskåret under mærket), begge
    kursusbilleder (fillermærket "croma" på sikkerhedsbrillerne) og billedet
    382DC544 (en behandler giver en kunde en indsprøjtning ved øjenbrynet — det læses som en
    Botox-behandling, uanset hvor det står; det stod først på rynkesiden som "konsultation" og er
    fjernet 25/11-2026). Alt-tekster er markeret `TODO: copy review`.
  - [ ] **Juridisk tjek af selve billederne**: gennemgangen 24/11-2026 godkendte billederne til
    Botox-siderne ud fra en beskrivelse af dem, og én beskrivelse var forkert (382DC544 ovenfor).
    Lad den, der tjekker, se på billederne på rynkesiden, andre behandlingsmuligheder, de tre
    rynkeartikler og Ny hos Fillox? (vinduesbilledet, folderbilledet, spejlet, behandlingsrummet,
    og siden 1/12-2026 behandleren med den hvide blyant og behandlingsrummet uden laseren).
  - [x] "Læs også" under rynkeartiklerne viser kun billeder uden sprøjte og uden behandling
    (25/11-2026): de to andre rynkeartikler og "Lip filler for første gang" (folderbilledet).
    Sprøjtebilledet (Skinbooster eller Profhilo) og billedet af en behandling (Hævelse og blå
    mærker) står ikke længere dér; "De første 24 timer" linker i stedet til hævelsesartiklen i
    teksten (under "Vent med at træne", 25/11-2026).
  - [ ] **Hvem er på billederne?** Delvist besvaret 25/11-2026 (portrætterne, og vinduesbilledet
    er Alberte; på hudsiderne står det over "Din behandler: Alberte" eller uden navn). Stadig åbent:
    sprøjtebillederne, folderbilledet og behandlingen i hvid kittel (gruppebilledet: Maria og Kubra er
    ikke med, 25/11-2026; de fire forbliver unavngivne). Sprøjtebilledet
    med armene over kors ligner tydeligt Albertes portræt (samme fotografering, positur, handsker
    og baggrund), så det står ikke længere øverst på lip filler-siden over "Din behandler: Annika":
    toppen dér viste spejlbilledet fra 25/11-2026 og viser siden 3/12-2026 kvinden med
    håndspejlet. Næsekorrektion viser behandlingsrummet i
    stedet for billedet af en behandler, der gør en sprøjte klar, over "Din behandler: Dr. Tom".
    Siden 3/12-2026 står lip filler-behandlingsbilledet (ingen navngiven behandler) øverst på
    fillersiden, kindben, kæbelinje, hage, tindinger og Fillox Signatur og på forsidens
    kæbelinje-kort; tear trough og næsekorrektion viser behandlingsrummet (Tom udfører dem), Linjer
    og folder et andet behandlingsrum. Billedet, hvor Alberte gør sprøjten klar (du, 25/11-2026:
    "den billede af alberte lip filler"), er slettet: sprøjten er Botox (Alberte, 3/12-2026).
    Billedet med armene over kors står kun i én artikel.
    Er det også Alberte på billedet med armene over kors? (Hun er kosmetisk sygeplejerske og giver injektioner:
    skinbooster, PRF hud, lip filler, fillers og rynkebehandling står på hendes profil, se
    "Alberte" nedenfor.)
    - Behandlingen i hvid kittel (artiklen "Hævelse og blå mærker") står siden 25/11-2026 også
      under "Fra bloggen" på kindben, kæbelinje, hage, tear trough, næsekorrektion og kæbelinje for
      mænd, så advarselstegnene og akuttelefonen kan findes fra alle filler-sider (før kun lip
      filler). Er hun Maria eller Kubra, skal billedet skiftes (se "Maria er stoppet").
    - [ ] **"Skinbooster eller Profhilo"** har sprøjtebilledet med armene over kors øverst. Fra
      1024 px viser udsnittet kun ansigt og skuldre (sprøjten og handskerne sidder nederst og
      skæres væk), så toppen ligner et portræt af en bestemt behandler over en artikel, der nævner
      Profhilo, Ejal 40 og Sunekos ved navn (billedet med Profhilo-æsken blev fravalgt af samme
      grund, BEK 715/2022 § 6). Er det Alberte, ses hun desuden tre gange på
      `/behandlinger/skinbooster`: vinduesbilledet øverst, hendes portræt under "Din behandler" og
      artikelkortet under "Læs mere om skinbooster". Må en genkendelig behandler stå øverst på
      artiklen (juristen)? Har I ellers et foto uden en genkendelig person, fx en
      skinbooster-behandling uden synligt produkt? Alle stemningsbilleder undtagen det
      retoucherede behandlingsbillede (forsidens topbillede til 3/12-2026) er i brug.
  - **Før/efter på Hage** (`/behandlinger/hage`, "Før og efter"; til 26/11-2026 på Kæbelinje, men
    Alberte skrev "før/efter billede af hage", så parret er flyttet, og Kæbelinje har intet
    før/efter, til der kommer et kæbelinje-par): ét profilpar af hage og
    læber (`public/images/resultater/hage-1-*`, fra "Billede28-kopi"), skåret ud af jeres egen
    komposit med samme udsnit på begge halvdele og ingen anden redigering; teksten siger, at det er
    samme person, vist med samtykke, og at resultater varierer. Ingen ml, tid eller "uden filter".
    **Bekræft for parret** i journalen (BEK 834/2014 § 37): at før og efter er samme kunde, i den
    rækkefølge (vi har fulgt jeres komposit, øverst = før, og den synlige forskel); at
    "efter"-billedet er et opfølgningsbillede og ikke taget lige efter behandlingen; at kunden var
    mindst 18 år; at der er skriftligt samtykke, som dækker hjemmesiden (sundhedsloven § 43, GDPR
    art. 9) — billederne lå i "FØR/EFTER - Nord Magasin": bekræft, at samtykket dækker
    hjemmesiden og ikke kun magasinet; og hvilken behandling det var (vi skriver "filler" og "Hage
    og læber", fordi det er det, billederne viser; hage-siden er afklaret, billedteksten er åben,
    se "Albertes rettelser 26.–27/11-2026"). Fjern billedet, hvis samtykket trækkes tilbage.
  - **Holdt tilbage** (filerne er klar, men opfylder ikke betingelserne endnu): læbeparret fra
    "Lip Enhancement Comparison" (efter-billedet har et blankt lag på læberne, som
    før-billedet ikke har: en forskel i det behandlede område, og et tegn på, at det er taget lige
    efter behandlingen, hvor læberne typisk stadig er hævede — lip filler-siden siger selv, at det
    endelige resultat ses efter cirka en uge); IMG_7619/7633 (et stiksted på læben, og lyset er
    kraftigere på efter-billedet); herrelæberne IMG_7904/7905 (meget forskellig hvidbalance; jeres
    "Billede 2" kalder 7904 "før", men bekræft rækkefølgen i journalen); "Billede 3" (rækkefølgen kan
    ikke ses sikkert); IMG_5189 (hagen i profil: hovedet er bøjet bagover på før-billedet og
    lige på efter-billedet, så hage og læber ses fra en anden vinkel; baggrund, lys og skarphed
    er også forskellige); IMG_7689/7690 fra første gennemgang (rødme lige efter behandlingen);
    Sunekos-øjnene "Billede 11"
    (efter-billedet er lysere og jævnere belyst, hvilket i sig selv mindsker mørke rande, og
    vipperne er sminket forskelligt). Har I opfølgningsbilleder i journalen med samme udsnit og lys
    (dem, BEK 834 § 37 kræver), kan de komme på lip filler-, skinbooster- og Sunekos-siderne.
  - **Vist trods samme slags forbehold (3/12-2026, Alberte lagde dem op):** læbeparret "Billede
    28" (fjerde par på Lip filler; efter-billedet er taget lige efter behandlingen og har "Ryd
    op"-mærket, du: "du må godt bruge de billeder") og hagen i "Filler Hage" › IMG_7690.JPG
    (tredje par på Hage; introen siger, at nogle efter-billeder er taget lige efter behandlingen,
    hvor huden kan være rød og hævet).
    "Billede 4" er ikke et før/efter (begge halvdele er samme øjeblik). Botox-før/efter må vises
    på jeres egen hjemmeside siden 1/12-2026 (se næste punkt).
  - **Gennemgået 1/12-2026** (mapperne "KLINIKKEN", "BOTOX", "Filler - Læber", "Filler Hage" og
    "Filler kæbe"; "BTOX beh.png", lagt i "BOTOX" 1/12 kl. 17.30, er ikke gennemgået endnu, se
    "Rettet 2/12-2026 (Albertes rettelser)"). Lagt på siden: se "Rettet 1/12-2026". Holdt
    tilbage, til originalbillederne kommer (filerne lægges ikke på sitet):
    - Rynkerne mellem brynene (BOTOX › "Billede 11"): de løse hår på begge sider af hovedet er
      ens hår for hår, og ansigtet står på præcis samme sted i de to halvdele. "Efter" er altså en
      redigeret kopi af "før", ikke et nyt billede.
    - Gummy smile (skærmbillede): "efter" har samme porer på næsen som "før", men hvidere tænder
      med en anden form og andet tøj; det ser ud til at være lavet ud fra "før"-billedet.
    - Sunekos-øjnene: lavet med AI ifølge billedets C2PA-data.
    - Læbe-, hage- og kæbeparrene: hovedet står forskelligt på før og efter, eller "efter" er
      taget lige efter behandlingen.
    - Kursusbillederne (Facetune): fillermærket "croma" ses på dem.
    - IMG_1780 og D49354D3: vi ved ikke, hvem det er (sig til, så kan de bruges).
    - IMG_2005 (Frederikke): et nyt portræt af hende er på vej.
    Har I de originale før- og efterbilleder af rynkerne og gummy smile fra journalen, kan de
    komme på rynkesiden og andre behandlingsmuligheder (med samme tjek i journalen som parret på
    Hage).
  - Video (fx en videotop) må kun bruges på jeres egen hjemmeside, ikke på sociale medier. På
    fillox.no er før/efter-billeder forbudt: kopiér ikke afsnittet dertil.
  - [ ] **Større originaler**: filerne i Drive er 782–1548 px brede (telefon-eksporter).
    Bloggens artikeltop er 1440 px bred på store skærme, så kun spejlbilledet er skarpt dér; de
    andre forstørres op til 1,69 gange og ses lidt slørede (mest "Lip filler for første gang",
    folderbilledet på 854 px). Send gerne de fulde
    originaler fra kameraet/telefonen: de kan lægges ind uden kodeændringer.
- [x] **Farveprøver i Drive/Website** (ikke aktuelt: sitet bruger Anettes farver fra 10/10-2026, ikke plum #6B3840) (7 PNG'er lagt op 2/11-2026: 6B3840, 5C3F38, 6A2630,
      6E4038, 74483C, 7A4B51, 57353A): ikke brugt. Skal en af dem erstatte plum (#6B3840) på
      sitet? Paletten ændres kun efter din besked.
- [x] **"Profesionelle billeder" i Drive** (22/10 og 27/10-2026): lagt på siden 24/11-2026 som
      stemningsbilleder (se "Fotos fra Drive" ovenfor). Behold medarbejdernes skriftlige samtykke,
      også for dem, der ikke er navngivet.
- [x] **Lip filler-siden viste en usand påstand**: afsnittet "Resultater med lip filler" havde tre
      "før/efter"-par, hvor begge halvdele var det samme stockfoto, med teksterne "Lip filler · 0,5 ml ·
      2026" osv. under introen "Rigtige kunder … delt med samtykke og uden filtre". Afsnittet er
      fjernet (24/11-2026); lip filler-siden har stadig intet før/efter-afsnit (se "Fotos fra Drive").
- [x] **Forsidens resultatbilleder** ("Vi forbedrer, vi forandrer ikke", før "Vi fremkalder, vi
      forandrer ikke", `content/pages/home.ts` → `results`): stockfotos med "lip filler, 2026" osv.
      er erstattet (24/11-2026) af jeres egne
      stemningsbilleder med behandlingens navn som eneste tekst (Lip filler, Kæbelinje, Skinbooster;
      intet rynkekort). Ingen kunder og ingen resultater; før/efter står på behandlingssiderne.
      Kæbelinje-kortet viser nu folderbilledet (25/11-2026; Mikes foto er blevet hans portræt).
      Lip filler-kortet (du, 25/11-2026: "for højt oppe vs de andre") viser nu billedet med armene
      over kors, zoomet ind, så øjnene står i samme højde som på de to andre kort og der er luft
      over hovedet; sprøjten ses stadig nederst til højre.
- [ ] **Billeder**: der er **ingen stockfotos** tilbage på siden (de ni filer i
      `public/images/hero/` og `public/images/results/` er slettet; logovæggen "Fillox-Behandling-3"
      findes stadig i `design-reference/uploads/`). Klinikkortene på /klinikker viser siden
      7/12-2026 et kortudsnit pr. klinik i stedet for fotos (`components/clinics/ClinicLocationMap`).
      Mangler stadig: et foto pr. klinik for City2, Amager Centret og Østerbro som delingsbillede
      (`seoImage` i `content/clinics.ts`; Frederiksberg har sit eget siden 1/12-2026), og gerne
      større originaler af jeres fotos (se "Opløsning" ovenfor).
- [x] **Titler i søgeresultaterne** (skrevet 3/12-2026, ejeren: "ja skriv nye titler med
      København"): alle behandlingssider og Behandlinger, For mænd, Fillers, Priser, Klinikker, Om os,
      Kontakt, Behandlere og Booking har en titel med behandlingsform og by, højst 60 tegn, fx "Filler
      i hagen i København · Fillox", "Priser på æstetiske behandlinger i København · Fillox". Aldrig
      et receptpligtigt produkt (check:market regel 19). Forsiden havde allerede "København";
      bloggen, profilerne og de juridiske sider er uændrede.
- [ ] **Netlify Forms** (*kun for formularer, der ligger hos Netlify: i dag nyhedsbrevet, se
      "Formularerne væk fra Netlify" øverst*): formularerne ses under Forms efter
      første deploy; slå notifikationer til, kun til en mailboks, som kun behandlerne læser (se
      "Privatlivspolitikken og kontaktformularen": "Hvem læser beskederne?", slet besvarede
      beskeder, og mailudbyderen som databehandler). Det samme gælder notifikationerne hos den nye
      udbyder.
- [ ] **Blog** (du, 25/11-2026: "lave bloggen. skriv et par artikler", signeret "Fillox-holdet"):
      syv artikler, dateret 25/11-2026 — "Lip filler for første gang", "0,5 eller 1 ml?",
      "Hævelse og blå mærker", "Skinbooster eller Profhilo" og de tre rynkeartikler
      ("Rynkebehandling for første gang", "Hvornår giver rynkebehandling mening?", "De første 24
      timer efter en rynkebehandling"; se "Botox og markedsføring" ovenfor). Alle fakta (priser,
      mængder, forløb, vagttelefon) kommer fra sitets eget indhold eller fra fillox.dk; kilden står
      ved hver blok i `content/blog.ts`. Artiklerne har ingen navngiven forfatter og intet portræt
      (kun navnet "Fillox-holdet", uden ikon, siden 30/11-2026; de strukturerede data nævner Fillox
      som forfatter), og bloggen viser ingen af behandlernes portrætter: Skinbooster-artiklen har
      sprøjtebilledet, rynkeartiklerne behandlingsrummet, spejlet og vinduesbilledet. Filterknappen
      "Botox" hedder nu "Rynkebehandling".
  - [ ] **Fagligt tjek af en læge** før lancering (alle syv artikler; aftalt med ejeren 25/11-2026,
        afventer): alle blokke markeret `TODO: fagligt tjek
        (læge)` (bl.a. hævelse, blå mærker og hvornår man skal ringe; rynkeartiklerne: se "Botox og
        markedsføring"). Konkrete spørgsmål til lægen:
    - [ ] "Hævelse og blå mærker" kalder "Blå mærker eller misfarvning" normalt (fra fillox.dk's
          FAQ) og siger samtidig "ring med det samme", hvis huden bliver "hvid, bleg, plettet eller
          blålig". Det kan en læser ikke skelne. Forslag: "Blå mærker der, hvor nålen har været" som
          normalt, og som tegn på at ringe: "Huden i eller omkring området bliver hvid eller bleg,
          får et plettet, netagtigt blåligt eller lilla mønster (ikke et almindeligt blåt mærke),
          eller føles kold." Teksten er ikke ændret, før lægen har formuleret den (samme sætning
          står nu også i "Lip filler for første gang").
    - [ ] fillox.dk's FAQ siger "Undgå at tage Paracet, Aspirin, Ibux eller Voltaren"; artiklerne
          (og behandlingssidernes FAQ) nævner ikke Paracet. Må artiklerne sige, hvad man kan tage
          mod smerter (fx paracetamol)?
    - [ ] **Hastegraden**: "Lip filler for første gang" siger "hurtigst muligt kontakte en læge", hvis
          en betændelsesreaktion varer over en uge, mens hævelsesartiklens "Ring med det samme,
          hvis:" blander akutte kredsløbstegn (hvid eller bleg hud, smerter der tager til) med noget,
          der kan vente til samme dag (en reaktion, der har varet over en uge). Skal listen deles i
          "Ring med det samme" (hvid, bleg eller plettet hud, kold hud, smerter der tager til) og
          "Kontakt os samme dag" (tegn på infektion, hævelse der tager til, en reaktion over en uge),
          med samme ordlyd i begge artikler?
    - [ ] **Efterplejen efter skinbooster og Profhilo** følger nu fillox.dk (25/11-2026): "De
          første 12 timer skal du lade være med at gnide eller massere området og undgå makeup og
          hudcreme, sauna, træning og stærk kulde eller varme." (artiklen og FAQ'en "Kan jeg gå på
          arbejde dagen efter?" på begge sider; før stod der ingen tid for makeup, sauna og træning,
          og hudcreme og kulde/varme manglede). fillox.dk siger "også" om anden halvdel: gælder de
          12 timer også den?
    - "Lip filler for første gang" har nu også advarselstegnene (stærkere smerter; hvid, bleg,
      plettet eller blålig hud → akuttelefonen; syn, vejrtrækning eller synkebesvær → 112), et link
      til "Hvornår skal du kontakte os?" i hævelsesartiklen og sætningen "stop ikke selv med
      ordineret medicin" under rådet om Aspirin, Ibux og Voltaren (som hævelsesartiklen).
  - Kontrollen: alle fem artikler, der nævner den, siger nu fillox.dk's betingelser: "Kontrollen
    tilbydes én gang pr. behandling og skal ligge inden for 21 dage efter behandlingen." (Se
    "Kontrol efter behandling" nedenfor om prislisten.)
  - [ ] Copy review af artiklerne og link-teksterne under dem. Bloggens overskrift er nu **"Viden
        fra Fillox-holdet"** (før designets "Viden fra vores behandlere"), introen "Ærlige svar om
        behandlinger, forløb og efterpleje, så du ved, hvad du kan forvente.", og linjen over
        artiklerne på behandlingssiderne "Det, du gerne vil vide før og efter din behandling,
        skrevet af Fillox-holdet." Er de i orden? Rettet efter gennemgangen 25/11-2026: tre uddrag
        er forkortet til højst 160 tegn (uddraget er også metatekst og delingstekst), akuttelefonen
        er et link i "Lip filler for første gang", "Skinbooster eller Profhilo" har vagtlægen, et
        link til "Hvornår skal du kontakte os?" og et link til priserne på hudforbedring,
        konsultationen i "Lip filler for første gang" er tydeligt den samme gratis konsultation,
        formuleringer uden løfter ("for at mindske risikoen for infektion", "som regel ikke et tegn
        på, at noget er galt"), "0,5 ml" og "1 ml" deles ikke over to linjer, og kommaer og et par
        oversatte vendinger er rettet.
- [ ] **Google Tag Manager (GTM-NZFBQ6MG)** (du, 7/12-2026: ny container, "vi har ikke adgang til den
      gamle så du skal fjerne alle de gamle fra systemet"). Sitet indlæser den nye container, og alt
      om den gamle container (dens GA4- og Meta-ID'er og de to WordPress-plugins) er fjernet.
      Indsæt **ikke** GTM's kodestump nogen steder: sitet indlæser GTM selv, først når den besøgende
      har sagt ja i cookiebanneret. Containeren er tom, så målingen begynder først, når der er tags i
      den. Sådan:
    1. **GA4:** opret en ny GA4-ejendom (analytics.google.com), og læg et "Google-tag" med dens
       måle-ID (G-…) i GTM med udløseren "Initialization – All Pages". Under Avancerede
       indstillinger → Samtykkeindstillinger: "Kræv yderligere samtykke" → `analytics_storage`.
    2. **Google Ads** (hvis I annoncerer): "Conversion Linker" og jeres konverteringstag med samtykke
       `ad_storage` (og `ad_user_data`).
    3. **Meta Pixel:** brug Metas skabelon fra skabelongalleriet (ikke "Brugerdefineret HTML") med
       samtykke `ad_storage`, `ad_user_data` og `ad_personalization`.
    4. Læg **ikke** en samtykke-skabelon eller et cookiebanner ind i GTM: sitet sætter selv
       standarden (alt afvist) og opdateringen, før containeren indlæses. Slå "Aktivér
       samtykkeoversigt" til under Containerindstillinger.
    5. Test i Tag Assistant på fillox.dk: "Afvis alle" → GTM indlæses ikke; kun Statistik → kun
       GA4; kun Marketing → kun Ads/Meta; "Accepter alle" → alle. Udgiv containeren.
    6. **Booking-målingen** (7/12-2026): Geckos side "Gennemført" sender bookingen til fillox.dk
       (`integrations/gecko/gennemfoert-maaling.html`, sat ind i Gecko; se
       `integrations/gecko/README.md` → "Måling af bookinger"). Sitet sender den videre til
       dataLayer (`components/booking/GeckoEmbed.tsx` → `lib/analytics.ts` → `forwardGeckoMessage`:
       kun fra Geckos egen adresse og kun `transaction_id`, `value`, `currency` og pr. ydelse
       `item_id`, `price` og `quantity`; aldrig navn, e-mail eller behandlingens navn, for et
       behandlingsnavn knyttet til en besøgendes cookie er helbredsoplysninger). En booking
       (`custom.postMessage.purchase` fra Gecko) lægges i dataLayer som GA4's standard `purchase`
       med `ecommerce` (DKK), når GTM kører. Bookes der, før den besøgende har svaret på
       cookiebanneret, venter bookingen i hukommelsen og sendes lige efter et ja på samme
       sidevisning (ellers ser GTM den med "afvist" og sender den aldrig); uden et ja forsvinder
       den med siden. I GTM sender GA4-tagget
       "GA4 – purchase (booking)" den til GA4 (samtykke `analytics_storage`), og Meta Pixel-tagget
       gør den til "Purchase" (samtykke `ad_storage`, `ad_user_data`, `ad_personalization`). Intet
       "Brugerdefineret HTML"-tag er nødvendigt.
    7. Nyt værktøj (Hotjar, TikTok …): sig til, så kommer det i CSP'en og cookielisten.
    - **Sat op 7/12-2026 (version 5 af containeren):** "Google Analytics G-6CGPXP49PR" (alle sider,
      kræver `analytics_storage`), "GA4 – purchase (booking)" (triggeren "Booking – purchase
      (Gecko)", e-handelsdata fra dataLayer, kræver `analytics_storage`), Metas Pixel-skabelon med
      pixel 1769395847939325 (kræver `ad_storage`, `ad_user_data`, `ad_personalization`; hentet
      ind af jer via Meta) og "Tillad brug af brugergenererede data" slået fra under
      Indstillinger. GA4-ejendommen "Fillox.dk": Google-signaler og indsamling af
      brugergenererede data er slået fra. Testet på fillox.dk: "Afvis alle" → intet; kun Statistik
      → GA4 (sidevisning og en simuleret Gecko-booking som `purchase`); kun Marketing → kun Meta.
      Rigtige bookinger fra Gecko er set i GA4 7/12-2026 (se "Din testbooking" nedenfor).
      Efter rettelsen 7/12-2026 (live, simuleret Gecko-booking, alle hits stoppet før Google og
      Meta): booking før cookievalget → "Accepter alle" → GA4 `purchase` og Meta `Purchase`;
      → "Afvis alle" → intet (GTM indlæses ikke); gemt Statistik → kun GA4; gemt Marketing → kun
      Meta.
  - [x] **GA4: "automatisk registrering af brugerleverede data"** (7/12-2026): indsamlingen af
        brugerleverede data er slået fra på GA4-ejendommen "Fillox.dk", så e-mail og telefon fra
        formularer sendes ikke til Google.
  - [x] **Gecko-kalenderen** kører ingen Google-kode længere (7/12-2026). Da temaet erstattede
        Geckos header, forsvandt GTM-K388CKJQ (den sendte bookingen videre). Derfor blev bookinger
        ikke målt. Bookingen sendes nu af en tekst i Gecko direkte til fillox.dk, og de to døde
        `<noscript>`-linjer (GTM-5JMDCX4G, GTM-K388CKJQ) er fjernet
        (`integrations/gecko/README.md` → "Måling af bookinger").
    - [x] **Din testbooking** (7/12-2026): to rigtige bookinger (B6706997, SMOOTH 0 kr.; B6707063,
          999 kr.) kom frem i GA4 som `purchase`. Begge kom som 0 kr., fordi Geckos
          e-handelskoder kun viser onlinebetalinger; teksten bruger nu bookingens pris
          (`[servicesTotalPrice]`). Meta har selv begrænset "Purchase" for pixlen
          (`integrations/gecko/README.md` → "Måling af bookinger").
    - [x] **Booking med pris** (B6707124, 999 kr., 7/12-2026): ydelse 66148 med pris 999 kom med til
          GA4; beløbet tages nu fra ydelsens pris, fordi `[servicesTotalPrice]` gav 0,00 (testet
          med simulering; den næste rigtige booking med pris viser beløbet i GA4).
  - [ ] **Juristen**: banneret og "13. Cookies" (`content/consent.ts`) er nye tekster. Åbne punkter:
        overførselsgrundlaget for Google og Meta (USA, fx EU-US Data Privacy Framework), og om de
        er databehandlere eller selvstændigt dataansvarlige.
  - [ ] **Kontaktformularen** måles ikke i GA4 på det nye site (se punkt 5). Skal sitet sende et
        event til GTM, når en besked er sendt? (En lille kodeændring.)
- [ ] **Østerbro** er åben (du, 25/11-2026) på **Nordre Frihavnsgade 13A, 2100 København Ø**
      (postnummer og kortplacering tjekket mod OpenStreetMap). Den står nu som åben klinik på
      /klinikker, i menuerne, i footeren, på /kontakt, på forsiden og i de strukturerede data, og
      "Få besked"-formularen er fjernet helt. Åbningstider siden 2/12-2026 (Alberte: "Opdatér
      åbningstiderne for Frederiksberg og Østerbro til mandag–fredag kl. 9–18 og lørdag kl.
      10–17"): man–fre 9–18, lør 10–17, søn lukket, som Frederiksberg (26/11–2/12-2026 havde begge
      Frederiksbergs gamle tider, man–tir 8–20, ons–fre 8–16, lør 9–17). Ret dem også i
      Google-profilen og i Gecko (se "Gecko og Google Business-profilen" under "Albertes rettelser
      26.–27/11-2026"). **Mangler**: linket til
      klinikkens Google Maps-sted ("Rutevejledning" søger i dag på adressen) og Østerbros
      Gecko-kalender-id (behandlingsstedet "Fillox - Østerbro" har nummer 14667 i Gecko, men det
      virker ikke som kalender-id, testet 30/11-2026; se "Gecko-kalender-id'er"). Alt sættes i
      `content/clinics.ts`.
- [ ] **City2 og Amager Centret: lørdagstider, City2's adresse** (`content/clinics.ts`):
      **City2's tider er bekræftet** (du, 27/11-2026: "City2: Hverdage: 10 – 19, Weekend: 10 – 17"):
      sitet viser man–fre 10–19 og lør 10–17. **Søndag** er afgjort (du,
      28/11-2026: "Søn lukket behøvess ikke a tskriv det", se "Søndag lukket"). Stadig åbent: City2's adresse —
      fillox.dk/kontakt siger både "Cityringen 2, Plan 3" (mobil) og "Cityringen 4" (desktop,
      centrets egen adresse) — og Amager Centrets lørdagstid (sitet viser 10–17 som i City2;
      amagercentret.dk, uge 48, siger lør 10–18).
- [x] **Søndag lukket** (Alberte 26/11-2026: "City2 og Amager skal begge stå som lukket om
      søndagen"): City2 og Amager Centret viser man–fre 10–19 og lør 10–17. Søndag skrives ikke
      (du, 28/11-2026: "Søn lukket behøvess ikke a tskriv det, hvis ikke det er det så er det fordi
      det lukket"): en dag, der ikke står der, er lukket, på alle fire klinikker. ("Søn lukket" stod
      på sitet 27.–28/11.) Lørdagstiderne: se "City2 og Amager Centret: lørdagstider, City2's adresse".
- [ ] **Afbud og udeblivelse**: live /priser siger 500 kr ved udeblivelse, handelsbetingelserne 100 %
      af bookingen (også ved afbud senere end 6 timer før). Reglen på /priser om, at kun hverdage
      tæller (en mandagstid skal aflyses fredagen før), står ikke på det nye site
      (`content/pages/legal.ts`, kommentaren i `content/prices.ts`). Hvad gælder?
- [x] **Handelsbetingelserne** (du, 26/11-2026: "ret det hele som du har skrevet til mig. alt fra
      punkt 1-9"): `/handelsbetingelser` er rettet (`content/pages/legal.ts`, ikke længere ordret fra
      fillox.dk). Fortrydelsesretten følger forbrugeraftaleloven (LBK nr. 1184 af 28/09/2025, §§ 18–20,
      22 og 25, gennemlæst igen 26/11-2026; § 20 a fra lov nr. 723 af 20/06/2025 står ikke i
      lovbekendtgørelsen, se "Onlinesalg via Gecko"): køber man et gavekort eller abonnement online,
      over telefonen eller på anden måde uden for klinikkerne, kan man fortryde inden for 14 dage uden
      at give en grund; en brugt del betales, og resten refunderes inden 14 dage til det kort, man
      betalte med. Ved køb i klinikken giver loven ingen fortrydelsesret, men live-løftet om 14 dage
      ("medmindre du har taget gavekortet i brug") står der stadig, som jeres eget vilkår. "hold" →
      "behandlinger", den dobbelte overskrift og de tre gentagne gyldighedsregler er slået sammen,
      alle stave- og sætningsfejl er rettet, og teksten siger "du". Forretningsvilkårene er
      uændrede (korttyper, gebyrerne 500 kr / 100 % / 250 kr, gyldighed 6 og 12 måneder, betaling,
      refundering, abonnement, kvitteringer, opsigelse). Opfølgning:
  - [ ] **Juridisk gennemlæsning før lanceringen**: de omskrevne handelsbetingelser og det nye
        afsnit "14. Kontaktformular" (og overførselssætningen i afsnit 12) i privatlivspolitikken bør
        læses af en jurist (alle markeret `// TODO: copy review` i `content/pages/legal.ts`).
  - [ ] **Køb i klinikken**: loven giver ingen fortrydelsesret dér, men betingelserne lover stadig 14
        dage, "medmindre du har taget gavekortet i brug" (som live). Skal det løfte blive stående? Og
        undtagelsen nævner kun gavekortet (som live): kan et abonnement købt i klinikken fortrydes,
        selv om det er taget i brug, eller skal der stå "gavekortet eller abonnementet"?
  - [ ] **Gavekort**: betingelserne siger stadig (som live), at gavekort er personlige og ikke kan
        overdrages, og at de gælder i 6 måneder. Forbrug.dk kalder gavekort ihændehaverbeviser, og en
        gyldighed kortere end 3 år skal være rimelig og tydelig ved købet. Skal de to vilkår blive?
        Forbrug.dk siger også, at værdien af et elektronisk gavekort (et, der fx kan bruges online)
        som udgangspunkt kan udbetales i gyldighedsperioden (med henvisning til betalingsloven § 96),
        mens betingelserne siger, at resterende klip ikke refunderes. Gælder det jeres gavekort, når
        de kun kan bruges hos Fillox (juristen)?
  - [ ] **Abonnement**: der står nu "12 måneder fra købsdatoen" (live sagde også "12 måneder fra
        enten købsdato"): skal der stå "fra købsdato eller startdato"? Og hvad betyder "ved ophør i
        klinikken" (står uændret): når kunden stopper, eller hvis klinikken lukker? Findes
        abonnementet stadig, skal betingelserne også sige, med hvilket varsel det kan opsiges
        (forbrugeraftaleloven § 28, stk. 3; kunden kan altid opsige med 1 måneds varsel, når der er
        gået 5 måneder, § 28, stk. 1). (Se også "Premium medlemskab".)
  - [x] **Onlinesalg via Gecko** (ikke før lanceringen: sitet sælger intet, du 26/11-2026; køb sker i Geckos ramme. Tag det med juristen bagefter): sælges gavekort og abonnementer online, skal kunden have
        oplysning om fortrydelsesretten og standardfortrydelsesformularen på et varigt medium
        (forbrugeraftaleloven § 8, stk. 1, nr. 11, og § 19, stk. 3–4); ellers forlænges fristen med op
        til 12 måneder. Tjek Geckos kvittering. Sendes fysiske gavekort med posten, løber fristen fra
        modtagelsen (§ 19, stk. 2, nr. 2), ikke fra købsdagen, som betingelserne siger. Siden
        19/6-2026 skal et køb, der er lavet via en onlinegrænseflade, også kunne fortrydes med en
        fortrydelsesfunktion mærket "Fortryd aftale", som er synlig i hele fristen (forbrugeraftaleloven
        § 20 a, indsat ved lov nr. 723 af 20/06/2025), og oplysningerne skal sige, hvor den er (§ 8,
        stk. 1, nr. 11). Har Geckos køb og bookinger en sådan funktion? Så skriver vi i
        betingelserne, hvor den er; ellers skal den laves, før der sælges online.
  - [x] **Bookinger online og over telefonen** (ikke før lanceringen; tag det med juristen bagefter) (juristen): en betalt behandling, der bookes online
        (Gecko) eller over telefonen, er også fjernsalg med 14 dages fortrydelsesret (§§ 3, nr. 4, og
        18), og inden for fristen må kunden ikke pålægges andre omkostninger end efter §§ 22, 24 og 25
        (§ 19, stk. 1). Betingelserne nævner kun gavekort og abonnementer. Må afbudsgebyrerne (500 kr /
        100 % / 250 kr) kræves for en online booking, der aflyses inden for 14 dage efter, den blev
        lavet, og skal betingelserne nævne fortrydelsesretten for bookinger? (Selve gebyrerne: se
        "Afbud og udeblivelse".)
  - [ ] **Fejlbehandling og lukkedage** (juristen): betingelserne siger stadig (som live), at
        refundering ved fejlbehandling kun kan ske ved fysisk fremmøde i den klinik, hvor købet er
        foretaget (ved onlinekøb er der ingen sådan klinik), og at der ikke ydes kompensation ved
        lukkedage, ud over at behandlingen flyttes. Holder de to vilkår over for aftaleloven § 38 c og
        forbrugeraftaleloven § 27 og § 33?
- [ ] **Kontrol efter behandling**: det nye site siger "Konsultation og kontrol er altid gratis".
      Live-politikken (fillox.dk/om-os/kontrol-eftertjek, som nu sender videre til
      `/priser#konsultation`) siger også: én kontrol pr. behandling, du booker den selv ca. 14 dage
      efter, og retten bortfalder efter 21 dage. Blogartiklerne siger det nu (25/11-2026), men
      prislisten (`/priser`: introen og rækken "Kontrol efter behandling"), bookingkortet i "Lip
      filler for første gang", kortet "Gratis kontrol" hos behandlerne og siden 27/11-2026 Albertes
      sætning på rynkesiden ("Cirka 14 dage efter behandlingen tilbyder vi en gratis opfølgning …")
      gør ikke. Skal betingelserne også stå dér (og på `/handelsbetingelser`)? (Om en "justering"
      ved opfølgningen er gratis: se "Albertes rettelser 26.–27/11-2026".)
- [ ] **"Første konsultation er altid gratis"** står på alle behandlingssider, også laser, hud og
      hår, og `/priser` siger "Konsultation og kontrol er altid gratis" (siden 4/12-2026 også FAQ'en
      om pris på "Ny hos Fillox?" og bundboksen på `/behandlinger`). Live /priser nævner kun
      "Fillers konsultation" og "Lægekonsultation" som gratis og har "Sen aflysning - Konsultation kr
      250". Gælder den gratis konsultation alle behandlinger? Ellers begrænser vi løftet til fillers
      og rynkebehandling.
- [ ] **Akuttelefonen** har samme nummer som telefontiden (35 10 00 50, man–fre 10–17, lør 10–14),
      og på `/kontakt` står de to kort side om side. En kunde med en komplikation om aftenen kan
      ikke se, om opkaldet når vagtlægen. Hvordan når et opkald uden for telefontiden vagtlægen (fx
      et valg i telefonmenuen)? Så skriver vi det ved akuttelefonen, fx "Akuttelefon 35 10 00 50,
      også uden for telefontiden". Har vagtlægen et eget nummer, bruger vi det.
- [ ] **Sundhed+**: live /finansiering tilbyder finansiering via Sundhed+ (Sundhed+ Kredit). Det nye
      `/priser#finansiering` og "Priser"-menuen nævner nu Sundhed+ og kreditgodkendelsen, og
      advarslen "Advarsel! Lån med omtanke – det koster penge." står alle steder, sitet nævner
      finansiering (1/12-2026, se "Rettet 1/12-2026"; `content/prices.ts` → `financing`). ÅOP
      (markedsføringsloven § 11 a): afklaret 1/12-2026, du skrev, at det "ikke er over de 25%".
      Åbent: långiverens juridiske navn (selskabet bag Sundhed+ Kredit), hvis det skal stå i
      stedet for eller ud over "Sundhed+". (Faktakortet "Finansiering: Via Sundhed+" på fem
      behandlingssider fandtes 1/12–3/12-2026; nu nævner ingen behandlingsside finansiering, og
      siden `/finansiering` fortæller om Sundhed+.) Siden 2/12-2026 hedder boksen "Sundhed+" med Albertes tekst
      (se "Rettet 2/12-2026 (Albertes rettelser)"). Afgjort 2/12-2026 (du: "ja glem kredit grænse
      og det fint med fjerne gratis at blive medlem osv"): sitet nævner ingen kreditgrænse, og
      hendes "Det er gratis at blive medlem af Sundhed+ og at ansøge om kredit." er ude for godt.
- [ ] **Premium medlemskab**: live /medlem (500 kr/md., 6.000 kr til behandlinger om året, 20 %
      rabat) findes ikke på det nye site, og /medlem sender videre til `/priser`. Tilbydes
      medlemskabet stadig? (Handelsbetingelserne nævner stadig abonnement.)
- [x] **Laserpriser for mænd og kvinder** (du, 26/11-2026: "ret det med priser osv osv.. det ikke
      mening"): én pris pr. kombination for alle, den laveste, og ingen pris efter køn
      (ligestillingsloven, LBK nr. 5 af 06/01/2025, § 2; EU-direktiv 2004/113). "Laserpakker for mænd"
      hedder nu "Laserpakker, overkrop" (chip "Laser overkrop", `/priser#laser-overkrop`, før
      `#laser-maend`), med samme otte rækker og beløb, og rækkerne linker til laser hårfjerning.
      "Mave + bryst" 1.700, "Ryg + skuldre" 2.750 og "Ryg + skuldre + mave + bryst" 3.900 kr er taget ud
      af "Laserpakker", fordi de samme områder står til 1.500 / 2.000 / 3.500 kr. Intet beløb er ændret
      eller nyt. Laser for mænd viser pakkerne under kortets navn (før "Priser for mænd") med "Faste
      priser på kombinerede områder, de samme for alle.", laser hårfjernings FAQ siger "… og priserne
      er de samme for alle", og `/behandlinger/for-maend` siger "Der er også faste pakkepriser …" (før
      "Til mænd er der også …"). "Fra"-priserne er uændrede overalt (laser fra 500 kr, "Laserpakker,
      overkrop" fra 1.000 kr og "Laserpakker" fra 1.300 kr i Priser-menuen). Opfølgning:
  - [ ] **Gecko og fillox.dk**: bookingen i Gecko (og live /priser) har stadig de gamle laserpakker:
        listen "Mænd" og "Mave + bryst" 1.700, "Ryg + skuldre" 2.750 og "Ryg + skuldre + mave + bryst"
        3.900 kr. Ret dem i Gecko før lanceringen (pakkerne uden "mænd", de tre dyre pakker fjernet),
        så bookingen viser de samme navne og priser som sitet. Fire rækkenavne på sitets prisliste
        blev stavet ens med resten af sitet 28/11-2026 (ingen beløb ændret): "Ryg / skuldre / nakke"
        (før "Ryg / skulder / nakke"), "Tear trough" (før "Tear Trough"), "PRF hud" og "PRF hår"
        (før "PRF Hud" og "PRF Hår"). Efter gennemgangen for småfejl 29/11-2026 hedder to rækker
        det samme som på resten af sitet: "Kæbelinje" (før "Kæbelinjer") og "Brazilian" i
        laser-kortet (før "Brasil"; pakkerne ved siden af hed allerede "Brazilian"), og noten
        "pakkepris" på "Profhilo · 2 behandlinger" er væk (den stod kun på én af tretten
        pakkerækker). Skal navnene stå bogstav for bogstav som i Gecko, så sig til.
  - [ ] **Laserpakker dyrere end enkeltområderne**: tre rækker på "Laserpakker, overkrop" koster mere
        end områderne hver for sig: Ryg / skuldre / arme 3.400 kr (Ryg inkl. lænd 1.200 + Skuldre 850 +
        Hele arme 1.200 = 3.250), Ryg / skuldre / nakke 2.700 kr (1.200 + 850 + Nakke 600 = 2.650) og
        Ryg / skuldre / bryst 3.100 kr (1.200 + 850 + Bryst 900 = 2.950). Er det en fejl, eller dækker
        pakkerne mere (fx ryg uden lænd)? Beløbene er ikke ændret.
  - [x] (Afgjort 30/11-2026: etiketterne "RYG, SKULDRE, BRYST M.M." og "BEN, BIKINI, ARMHULER M.M."; titlerne bliver.) Copy review: "Laserpakker, overkrop" har også ryg, skuldre, arme, nakke og skæglinje, mens
        "Overkrop" på live /priser kun er overskriften for maven og brystet. Et bredere navn kunne være
        "Laserpakker, ryg og overkrop".
- [ ] **"Kun læger og sygeplejersker"** (trust-chippen på `/priser`, skrevet med "&" indtil
      29/11-2026) og "udført af læger og
      sygeplejersker" (sitets titel og beskrivelse, `content/layout.ts`, forsiden): gælder det også
      laser hårfjerning? Ellers skal formuleringen ændres (af jer eller bureauet). (Alberte er
      kosmetisk sygeplejerske, du 25/11-2026, så for hende passer det.)
- [ ] **Alberte** (`content/team.ts`): titel og klinik er afklaret 25/11-2026 (kosmetisk
      sygeplejerske, Fillox Frederiksberg), og hun er klinikansvarlig (hendes egen besked
      26/11-2026). Hendes arbejdsmail og Instagram står på profilen.
  - [x] **Hvad hun udfører** (du, 25/11-2026, om behandlingerne på hendes profil: "ved ikke tjek
        hvad vi har skrevet tidligere, nok det hele"): laser hårfjerning, microneedling,
        skinbooster, signatur-ansigtsbehandling og PRF hud bliver på hendes profil ud fra det svar.
        Dertil er **lip filler** og **fillers i ansigtet** kommet på, fordi hendes egne
        Trustpilot-anmeldelser nævner læber og filler (Jh nævner ikke hvilket område) ("Jeg har fået lavet læber hos Alberte", "et perfekt resultat af mine læber", "Fik lavet
        læber hos Alberte" og "Jeg har aldrig prøvet hverken filler eller microneedeling før" om
        hendes behandlinger), og **rynkebehandling** (du, 25/11-2026: "ja hun laver også
        rynkebehandling"). De har samme navn, tekst og pris som hos Annika og Mike (fra
        prislisten; rynkekortet hedder "Rynkebehandling", aldrig produktnavnet). Rækkefølgen:
        hudbehandlingerne først (hendes profils fokus i designet), så lip filler, fillers og
        rynkebehandling, og "Gratis konsultation" sidst: ni kort, tre hele rækker af tre fra 1152 px
        og rækker af to fra 768 px med konsultationen i fuld bredde. Lip filler-siden viser stadig
        Annika som "Din behandler", rynkesiden viser ingen behandler, og ingen anden
        behandlingsside har fået en ny behandler.
  - [x] (Intet på sitet venter på svaret.) Hendes **uddannelse**: designets tidslinje ("2021 kosmetolog, 2022 laser/IPL …") og specialet
        "Laser & hudforbedring" er ikke med, da intet bekræfter dem.
  - [ ] Laver Alberte også filler i **kindben, kæbelinje og hage** (kortet "Fillers i ansigtet")?
        Hendes anmeldelse nævner kun "filler" uden område; ellers fjernes kortet fra hendes profil.
- [x] **"10.000+ behandlinger"** i forsidens hero (`content/pages/home.ts` → `stats`): bekræftet
      25/11-2026 ("10.000+ behandlinger er det vi har lavet indtil videre").
- [x] **Instagram**: kontoen er @fillox.dk (tidligere @fillox_dk), bekræftet af ejeren 25/11-2026.
      `config/site.ts` → `social.instagram`; /content-creator og de strukturerede data (`sameAs`)
      læser derfra.
  - [ ] Footeren har **intet Instagram-link** (designet har ingen sociale links), men det live
        fillox.dk linker til Instagram fra forsiden. Skal footeren have et link til @fillox.dk?
- [x] `npm run build` er grønt, og de gamle URL'er redirecter: tjekket 24/11-2026 (produktionsbuild,
      `check:market` ok). Alle 45 adresser i WordPress' sitemap og de 24 menulinks på det live site,
      med og uden skråstreg til sidst, giver 200 eller ét 308-hop til en side med 200; de gamle
      adresser, der redirecter, gør det også med store bogstaver (`/FILLERS/`); alle `#ankre` findes;
      0 brudte interne links. Undtagelse (25/11-2026): de sider, der har samme adresse som før
      (`/priser`, `/om-os`, `/booking`, `/kontakt`, `/handelsbetingelser`, `/privatlivspolitik`),
      giver 404 med store bogstaver (fx `/Priser`, og `/Priser/` → 308 → `/Priser` → 404), hvor
      WordPress svarede 200. Skal det rettes, kan en lille `proxy.ts` sende enhver adresse med store
      bogstaver videre (308) til samme adresse med små.

### Gennemgang for småfejl 28.–29/11-2026

Ejerens ønske 28/11: "alt sådan noget burde ikke være der. tjek det hele igennem" (billeder med
firkantede hjørner ét sted og runde et andet, etiketter som "Ingen reel"). Hele sitet er målt på
mobil, tablet og computer. Reglerne står i `ARCHITECTURE.md` (Radius, Arrow links, Like for like).

Rettet (ingen beløb eller fakta ændret):

- **Hjørner:** kort og billeder har 18 px under 768 px og 24 px derfra på alle sider (før 16–24 px
  alt efter side).
- **Pile-links:** "Læs mere →", "Læs artiklen →" og "Se hvad Alberte tilbyder →" ser ens ud overalt
  (fed, bordeaux, uden understregning). Teamkortene på Om os og Behandlere reagerer på musen som
  forsidens.
- **Faktabokse:** "Restitution: Ingen" på laser (før "Ingen, men husk solcreme" på to linjer; rådet
  står i FAQ'en) og "20–30 min" på skinbooster (før "ca. 20–30 min").
- **Prisnavne:** "Kæbelinje", "Brazilian" (se Gecko-punktet ovenfor); pakkerne på Laser for mænd står
  fra billigst til dyrest.
- **Overskrifter og knapper:** "Rynkebehandling" på /behandlinger blev skåret af på små skærme;
  "Laser for mænd" og "Hårtab for mænd" bryder ikke længere med "mænd" alene; bookingbåndet på
  behandlerprofilerne har altid knappen til højre; "Book en konsultation" og "Dr. Tom" skrives ens.
- **Mobil:** forsidens PRF-række ("Regenerativ behandling med kroppens egne ressourcer."), ét
  før/efter-kort fylder bredden, kontaktkortenes pile, "Godt til"-listernes indrykning, 320 px.
- **Footer:** adresserne står på to linjer i alle fire kolonner; streg mellem logo og kontaktkort
  også på sider uden nyhedsbrev. **Ledige stillinger** på tablet viser hele teambilledet.

Rettet 29/11 (anden runde, tolv fund fra første gennemgang; ingen tekster, beløb eller fakta ændret):

- **Brødkrummer** ("Behandlinger → Fillers → Lip filler") ser ens ud på behandlingssider,
  behandlerprofiler og artikler: grå, almindelig vægt, den aktuelle side i bordeaux. Før var de
  bordeaux og fede på behandlingssiderne og 13 px på profilerne på mobil.
- **Menuen Behandlinger:** kolonnen "Laser & hår" slutter nu også med et link ("Se alle
  behandlinger →", samme ord som i mobilmenuen). Fra 1408 px flugter menuen med logoet og "Book
  tid" (før stod den 16 px inde ved 1440 px).
- **Footer:** "RING TIL OS", "SKRIV TIL OS" og "BOOK ONLINE" er skrevet som alle andre små
  etiketter; de juridiske links bliver bordeaux ved musen som menulinkene; på tablet står
  Trustpilot-mærket til venstre som resten af footeren.
- **Åbningstider** er bordeaux alle steder, hvor klinikkerne står på en liste (før grå i
  mobilmenuen og på forsidens klinikkort på mobil).
- **Artikler:** mellemoverskrifter på mobil har samme linjeafstand som på tekstsiderne; datoen på
  mobil skrives "25. nov. 2026" som anmeldelsernes datoer (før "25. nov 2026"); topbilledet flugter
  med logoet og "Book tid" ved 1024–1279 px.
- **Content creator** markerer ikke længere "Om os" i menuen (siden står ikke i den menu).

Rettet 29/11 (tredje runde: fire uafhængige kontroller af første gennemgang; ingen beløb eller
fakta ændret):

- **Tekst, der blev skåret af:** prisrækken "Microneedling med NCTF 135 HA" på små mobiler
  (320–375 px) bryder nu til flere linjer i stedet for at blive klippet.
- **Et ord alene på sidste linje:** overskrifter deles nu i lige lange linjer, og løbende tekst
  undgår et enkelt ord til sidst. Det gælder bl.a. forsidens "Fremhæv din / naturlige skønhed" på
  tablet, "Vi hjælper / dig gerne" på /kontakt, "Det kan du regne / med hos Dr. Tom" (før "… hos
  Dr." / "Tom"), profilernes "Tre ting, jeg / altid går efter", For mænd-overskriften ("Uden
  dikkedarer." på én linje), blogartiklernes mellemoverskrifter, 404-siden, footerens "Æstetiske
  behandlinger udført / af læger og sygeplejersker" og "172 anmeldelser" i Trustpilot-linjen.
  Også de korte tekster på behandlingssiderne (anmeldelser, pris, "Din behandler", "Klar til at
  booke?"), kortene på /behandlinger og fillersiden, /booking, /klinikker, finansieringsboksen på
  /priser og For mænd-siden: fx "… vores kunder / på Trustpilot." (før "… på / Trustpilot.") og
  "Under øjnene / (tear trough)". "Dr. Tom" deles heller ikke længere over to linjer i Annikas
  tekster.
- **Pile-links:** samme størrelse på mobil overalt (15 px; før 14 og 15 px på samme side), pilen
  står aldrig alene på en linje, og "Rutevejledning →" på /klinikker ser ud som de andre pile-links
  (før understreget). Pilen flytter sig ved musen i alle kort, også teamkortene på Om os og
  Behandlere; "For mænd →" og "Se behandlinger til mænd →" har ét mellemrum før pilen (før tre).
- **Hjørner:** forsidens kort og footerens kontaktkort skifter til 24 px ved 768 px som resten
  (før først ved 1024 px); kortene i artikler og på tekstsider (bookingkort, "Skrevet af",
  sidekort, firmakort), før/efter-kortet, faktakortene øverst på behandlingssiderne og "Din
  behandler"-billedet har 18 px på mobil; kortet på /klinikker 24 px som andre topbilleder.
  Trustpilot-kortet på behandlingssiderne følger samme regel (før 20 px).
- **Blogkort på behandlingssider** ser ud som kortene på /blog (billede, titel, luft, grå
  læsetid); "3 min" og "3 min læsning" står ikke længere på samme skærm, hverken på /blog eller
  på behandlingssiderne ("3 min" under 1180 px, "3 min læsning" derfra).
- **Priser:** på /priser står "·" ikke længere sidst på en linje ("Microneedling med NCTF 135 HA" /
  "1 behandling"), og en lang linje deles mellem navn og antal i alle bredder (før "Microneedling
  med NCTF / 135 HA · 3 behandlinger" ved 1024 px; på Skinbooster-siden stod "Sunekos Performa ·"
  alene på en linje på en stående iPad, 800–824 px). Kortenes overskrifter står ens ved
  1024–1179 px, et link i listen bliver bordeaux ved musen, og linkene viser igen den ramme, man
  ser, når man går gennem siden med tastaturet (den manglede på mobil ved navne i to dele). Laser
  hårfjerning siger "Bikinilinje og Brazilian" som prislisten (før "Bikini og brasil").
- **Ny hos Fillox:** knapperne i de to kort under "Hvad skal jeg booke første gang?" står på
  samme linje på tablet.
- **Småting:** bookingbåndet på Mikes profil er igen én linje fra 1100 px; /booking-toppen flugter
  med de andre sider på tablet; "Kun læger og sygeplejersker" skrives ens (før "&" på /priser);
  firmaoplysningerne på Privatlivspolitik og Handelsbetingelser skrives ens ("CVR-nr.:",
  "Cityringen 20, 242" — adressen venter stadig på jeres bekræftelse); billedteksterne under
  forsidens tre billeder reagerer på musen som de andre kort. På Rynkebehandling, Andre
  behandlingsmuligheder og fillersiden er der igen luft mellem overskrift og tekst på computer
  (overskriften stod helt op ad teksten, 3 px ved 1180 px). For mænd-sidens brødkrumme ser ud som
  de andre (ingen streg ved musen; på mobil kun "Behandlinger").

Åbent, kræver ejerens eller klinikkens svar (intet er gættet):

- [ ] **Billeder:** blogartiklernes topbillede og flere store billeder er uskarpe på computer og
      MacBook, fordi filerne er små (782–1135 px brede). Der skal originalfiler til: liggende
      topbilleder mindst 2880 px brede, stående mindst 1600 px.
- [ ] **Samme billede flere steder:** seks fillersider åbner med samme
      behandlingsbillede (fillersiden, kindben, kæbelinje, hage, tindinger og Fillox Signatur; det
      står også på forsidens kæbelinje-kort; tear trough og næsekorrektion viser behandlingsrummet,
      Linjer og folder et andet behandlingsrum). Gerne flere behandlingsbilleder. (Klinikkortene på
      /klinikker viser siden 7/12-2026 et kortudsnit; fotos pr. klinik som delingsbillede: se
      "Billeder".)
- [ ] **Faktabokse på fem sider** (Hage, Tindinger, Linjer og folder, Fillox Signatur, PolyPhil
      Hair): siden 3/12-2026 viser de pris, varighed, holdbarhed (PolyPhil: antal behandlinger) og
      restitution som alle andre sider (se "Sundhed+-side og ens faktakort"). Bekræft de foreslåede
      tal for Hage, Tindinger og PolyPhil Hair.
- [ ] **Udsagn, der modsiger hinanden:** (1) priskortet "Konsultation & kontrol" hedder "Altid
      gratis", men har rækken "Specialist-tillæg … Efter aftale"; (2) båndet på /priser siger "Kun
      læger og sygeplejersker" over en liste med laser og hudbehandlinger; (3) kortet "Vagtlæge 24/7"
      viser samme nummer som telefonen, der har åbningstid; (4) både Annika (titel) og Dr. Tom
      (bånd på Om os) kaldes "fagligt ansvarlig" — (4) er løst 30/11-2026: Tom hedder nu "Ansvarlig
      læge" (se "Dr. Tom" eller "Tom" nedenfor).
- [ ] **Navne:** "Traptox" uden forklaring; "Fillox Signatur" (fillerpakke) og "Signatur
      ansigtsbehandling"; "PolyPhil eye / classic" ved siden af "PolyPhil Hair"; "Grå og blød hud";
      City2-kortet nævner plan 3 to gange; "v. Dr. Tom" (siden 30/11-2026 "v. Tom (læge)")
      og "Specialist-tillæg (behandling v. læge)";
      "/" i det ene laserkort og "+" i det andet.
- [ ] **Smagssager:** priskort strækkes til nabokortets højde (tom hvid flade under korte lister);
      Albertes profil har ikke kortet "Gratis kontrol" som Annikas og Mikes; teamkortene har citat
      på Om os, men ikke på Behandlere; blogkort hedder "Guide · 3 min" på behandlingssider og
      "Filler · 3 min" på /blog; telefon- og e-mailkort står to gange på /kontakt (side og footer);
      "Udføres af: Kosmetisk sygeplejerske" fylder to linjer på Lip filler (Albertes ordlyd);
      Laser for mænd siger "fra 500 kr", mens listen på siden starter ved 1.000 kr.
- [x] **To kort hedder "Laserpakker":** i prismenuen og på /priser står "Laserpakker, overkrop" og
      "Laserpakker" ved siden af hinanden, og de små etiketter over dem, "Kombinerede områder" og
      "Flere områder", siger næsten det samme. Det første kort er ryg, skuldre, arme, mave, bryst og
      nakke; det andet er ben, bikinilinje, armhuler og hel krop. Forslag til etiketter: "Ryg,
      skuldre, bryst m.m." og "Ben, bikini, armhuler m.m." Må vi bruge dem, eller hvad skal der stå?
      **Ja** (du, 30/11-2026: "ret også 2 som du skriver"): etiketterne er nu "RYG, SKULDRE, BRYST
      M.M." og "BEN, BIKINI, ARMHULER M.M." (`content/prices.ts`), på én linje i prismenuen og på
      /priser i alle bredder (målt 390–1600 px). På /priser står kortenes etiket under titlen op til
      1215 px (før 1179 px): ved 1180–1189 px (op til 1206 px med en fast rullebjælke, fx Windows)
      var der ikke plads til "Laserpakker, overkrop" og den nye etiket på én række, og kortets
      første række stod 18 px lavere end på "Laserpakker" ved siden af.
- [x] **Linket under "Laser & hår" i menuen Behandlinger:** dit menudesign havde ikke et link dér.
      Nu står der "Se alle behandlinger →" (til oversigten), mens de tre andre kolonner siger
      "Alle fillers →", "Alle botoxbehandlinger →" og "Alle hudbehandlinger →". Skal det blive,
      hedde "Alle behandlinger →", eller væk igen? **Afgjort af os 30/11-2026:** "Alle behandlinger
      →" (til oversigten), som de tre andre kolonner (`content/navigation.ts`). Kolonnerne har igen
      designets 32 px mellemrum ved 1024–1279 px (24 px var kun til det længere link).
- [ ] **Faktabokse på behandlerprofilerne:** Toms "Specialområde: Ansigtskonturering, næse &
      hage" fylder to linjer på mobil og på bærbar op til 1430 px (Albertes boks ved 768–1190 px);
      de andre fylder én ("Arbejder i" med to klinikker deles bevidst mellem kliniknavnene på
      smalle skærme). Det kan kun løses med kortere tekst. Forslag: "Ansigtskonturering" (næse
      og hage står i hans intro og i hans tre kort) og for Alberte fx "Naturlig harmoni". Hvad
      skal der stå? **Toms er rettet 30/11-2026** til "Fokus: Ansigtskonturering" (én linje i alle
      bredder fra 320 px; "Fokus" som på de andre profiler, fordi introen lige over siger "Hans
      specialområde er …" med næse og hage); Albertes kræver hendes egne ord.
- [x] **"Dr. Tom" eller "Tom":** overskrifter og knapper siger "Dr. Tom", men sætninger siger
      "Tom" ("Næsekorrektioner udføres af Tom.", "Tom er uddannet læge i Oslo …"); på Annikas
      profil står der "Dr. Tom" midt i sætningen. Skal sætningerne også sige "Dr. Tom"?
      **"Tom"** (du, 30/11-2026: "drop dr. tom. Tom så tittlen som ansvarlig læge osv osv"): sitet
      siger "Tom" / "Tom Haugland" overalt (også i de strukturerede data), og hans titel er
      "Ansvarlig læge · Grundlægger & daglig leder" (kort: "Ansvarlig læge & grundlægger"; før
      "Æstetisk læge …"), faktakortet "Rolle: Ansvarlig læge", båndet på `/behandlere` "Ansvarlig
      læge · Tom Haugland". Næsekorrektion: "Udføres af Tom, vores ansvarlige læge.", faktaboksen
      "Udføres af: Tom (læge)" og prisrækken "op til 1 ml, v. Tom (læge)". Anmeldelserne
      er ordrette og uændrede (én siger "dr Tom"). Annikas titel "Fagligt ansvarlig" er uændret.
- [ ] **Det andet link øverst på siden, på mobil:** tre udseender. Forsidens "Se priser" er fed
      bordeaux uden streg; "Mød vores team ↓" (Om os), Ny hos Fillox og For mænd er almindelig
      tekst med streg; behandlingssidernes "Gratis konsultation" er en knap i fuld bredde. Fra
      768 px er de ens. Hvilket skal gælde på mobil?
- [ ] **Forsiden på tablet og mobil:** de tre billeder under "Vi forbedrer, vi forandrer ikke"
      passer ikke til tablet (det tredje skæres af ved 768–800 px, og ved 900–1023 px står de til
      venstre med tom flade ved siden af). Må de stå som tre lige brede kolonner fra 768 px? **Ja,
      rettet 30/11-2026** (tre lige brede kolonner, 768–1023 px). Og
      teksten under "I trygge hænder fra første møde" er centreret over 7 linjer på mobil, mens
      teksten lige under er venstrestillet. Må den venstrestilles?
- [ ] **Overskrifter og knapper, der stadig bryder skævt** (kræver et valg): "Samme kompetence.
      Uanset / hvilken Fillox du besøger." på Om os (forslag: brud mellem de to sætninger);
      "Filler hos / Fillox" ved 1024–1179 px; "Book din / konsultation" i sidekortet på
      Handelsbetingelser og Privatlivspolitik. Må vi rette dem? (Knappen "Book Signatur
      ansigtsbehandling · / fra 999 kr" er rettet 3/12-2026.) ~~De store
      sideoverskrifter har tre størrelser på tablet (52, 56 og 64 px)~~: rettet 1/12-2026, nu 52
      px (blog, booking, artikler, Om os, Priser og For mænd har deres egen), se "Rettet
      1/12-2026".
- [ ] **Samme slags element, to udseender** (alle kommer fra designet, så de er ikke rørt):
      teamkortene på Om os og Behandlere har 24 px hjørner på mobil (andre kort 18 px); det mørke
      "For mænd"-kort på /behandlinger er smallere end det rosa bånd lige under; "Find en tid →"
      i footeren er ikke bordeaux som andre pile-links; artikler slutter tættere på footeren
      (48 px) end andre sider (80–116 px). Hvilke skal ensrettes? ~~Prisernes brune versaler på
      /priser ("1.699 KR"), det brune "PRISER" over overskriften og de to skrifttyper i telefon-
      og e-mailkortene på /kontakt og i footeren~~: rettet 1/12-2026, se "Rettet 1/12-2026"
      (prisrækkerne på /priser er stadig lidt mindre end på behandlingssiderne, som i designet,
      hvor listen er tæt).

### Albertes rettelser 26.–27/11-2026

Alberte (kosmetisk sygeplejerske, klinikansvarlig) sendte 26/11-2026 rettelser til forsiden og
behandlingssiderne, som du sendte videre. Dine svar: "gør hvad hun skriver og det samme gælder
botox" (også Botox-teksterne, se "Kendt § 66-risiko, som du har accepteret"), "de tider frb har er
de rigtige tider" og ingen FDA-sætning ("det dropper vi"). Hendes tekster står ordret (kun stave-,
komma- og grammatikfejl er rettet, se "Godkend vores tekster"); det, vi selv har skrevet ud fra dem, er markeret `// TODO: copy review
(2026-11-26, Alberte)` eller `(2026-11-27, Alberte)`. Ingen pris er ændret.

**Gjort**

- [x] **Logo**: bordeaux `#6A242F` (farven fra hendes referencebillede) i header, mobilmenu, footer
      og de strukturerede data (`public/brand/fillox-logo-bordeaux.png`; espresso-filen er slettet).
- [x] **Forsiden**: "I trygge hænder fra første møde" (før "Vores bestsellers") og "Vi forbedrer, vi
      forandrer ikke" (før "Vi fremkalder, vi forandrer ikke") med hendes tekster i fuld længde på
      alle skærme. Behandlingsrækkerne og de tre billedkort står der stadig.
- [x] **Behandlere**: "Kosmetisk sygeplejerske" overalt, også på forsidens kort; Alberte er
      "Klinikansvarlig" og Annika "Fagligt ansvarlig" (se "Titler"). Alle behandlerkort viser
      klinikkerne (Frederikke: Østerbro og Frederiksberg). Arbejdsmail og Instagram står på
      Albertes, Annikas og Mikes profiler; Simones og Frederikkes profiler viser mailen
      (Instagram kommer).
- [x] **Klinikker**: Østerbro har Frederiksbergs tider (se "Østerbro"); søndag skrives ikke (lukket
      på alle fire, se "Søndag lukket").
- [x] **Nyhedsbrevet**: "Få nyt fra Fillox" og hendes tekst i footeren, på `/blog` og som formålet i
      afsnit 12 (se "'Tilbud' i nyhedsbrevet").
- [x] **kontakt@fillox.dk** på `/content-creator` (før Annikas mail) og i afsnit 1 af
      privatlivspolitikken (før `info@`).
- [x] **Fillersiden** `/behandlinger/fillers` ("Filler hos Fillox – vi forbedrer, vi forandrer
      ikke"): hendes intro, "Hvad er filler?", de ni kort med "fra"-pris og "Læs mere", og "Book en
      konsultation". "Alle fillers" i menuerne, brødkrummen på fillersiderne og forsidens
      "Filler"-række går dertil; `/behandlinger` beholder fillerafsnittet med linket "Læs om fillers".
- [x] **Tre nye sider**: Tindinger, Linjer og folder (marionetlinjer og nasolabiale folder) og
      Fillox Signatur (ansigtskonturering), med hendes korttekst og sidens fælles fillertekst;
      priserne kommer fra prislisten (fra 2.499, 1.699 og 3.999 kr). Mobilmenuen viser alle ni
      fillers, og de gamle adresser for marionet- og nasolabiale linjer og ansigtskonturering går
      dertil (se "Syv gamle adresser").
- [x] **Filler-FAQ'en på alle ti fillersider** (de ni og Kæbelinje for mænd): Infini, Belotero og
      Juvéderm er væk, og "Hvad er Revanesse®, og hvilken filler bruger I?" står med hendes svar.
      "Hvor længe holder filler?": læber 6–9 måneder, kindben og kæbelinje 9–12 (faktaboksen siger
      nu det samme; før 6–12 og 12–18), tear trough og næsekorrektion sidens egne ca. 6–12.
- [x] **Lip filler**: hendes intro, "Hvad er filler?", "Vi bruger Revanesse®" (uden FDA-sætningen)
      og "Vi starter med at lytte", 30 min, "Kosmetisk sygeplejerske", og FAQ'en "Hvorfor vælger
      nogle at få opløst læbefiller?" ordret (med hyaluronidase, se "Kendt § 66-risiko").
- [x] **Kindben**: hendes intro, 35 min, "Om behandlingen" og "Godt til dig, der ønsker".
- [x] **Kæbelinje** (og Kæbelinje for mænd): hendes "Om behandlingen" (for mænd uden den feminine
      sætning). Intro, "Godt til" og korttekster er skrevet om ud fra hendes tekst, så "slankere",
      "hoved og hals" og "slap hud" er væk. Før/efter-parret står nu på Hage (se "Før/efter på Hage").
- [x] **Skinbooster**: "Skinbooster hos Fillox" med hendes intro og tekster, også "Vores
      skinboostere" (Ejal40, Sunekos, polynukleotider; siden 2/12-2026 hendes liste "Hvilke
      behandlinger tilbyder vi hos Fillox?", se "Rettet 2/12-2026 (Albertes rettelser)").
      PolyPhil-rækkerne står nu på siden.
      "Ejal40" staves nu som hos hende og producenten (Medixa) overalt på sitet, også i prislisten
      og artiklerne (før "Ejal 40").
- [x] **Profhilo**: "Vi tilbyder også Profhilo Structura fra IBSA Derma, firmaet bag Profhilo. Det
      er et produkt med hyaluronsyre, som er beregnet til at blive injiceret i fedtvævet i siden af
      ansigtet." (fra IBSA's egne kilder, ingen påstand om virkning) og et link til polynukleotider.
      Siden 2/12-2026 erstattet af hendes "Profhilo og Profhilo Structura" (se "Rettet 2/12-2026
      (Albertes rettelser)").
- [x] **Rynkebehandling**: menuen "Botox", "Hvad er Botox?" og "Vi forbedrer, vi forandrer ikke" med
      14-dages-opfølgningen (se "Kendt § 66-risiko").
- [x] **Prislisten**: "Marionetlinjer" (før "Marionettelinjer"), "Nasolabiale folder" (før
      "Nasolabiale linjer"), "Lip filler · Revanesse® …" og "Ejal40 · …" (før "Ejal 40"). Kun
      navnene er ændret.

**Åbent** (til Alberte, medmindre der står "du")

- [ ] **Godkend vores tekster**: kæbelinjens nye intro (også metatekst), "Godt til" og korttekster
      (også for mænd og rækken på `/behandlinger/for-maend`); metateksterne på lip filler-,
      skinbooster- og fillersiden (og siden 2/12-2026 på Profhilo og Microneedling, og Profhilos
      "Godt til"). Og vores rettelser i hendes tekster:
      "et bredt udvalg af skinboostere" (hun: "bred valg af skinbooster"), "Fagligt ansvarlig" (hun:
      "Faglig ansvarlig", se "Annikas titel"), nyhedsbrevets "og få det seneste nyt" (hun: "og få
      seneste nyt") og polynukleotidernes sidste sætning "Vi tilbyder behandlingen i ansigtet, under
      øjnene og i hårbunden." (hun: "Tilbyder til ansigt, urner øjnen og hår"; vi har læst "hår" som
      hårbunden, prislistens PolyPhil Hair). Skal Structura og polynukleotider have egne menupunkter
      eller sider?
- [ ] **Revanesse®-svaret stopper midt i**: hendes svar på "Hvad er Revanesse®, og hvilken filler
      bruger I?" slutter med "… har forskellige anvendelser. Revanesse® …", og resten mangler. Hvordan
      fortsætter det? Sitet viser kun de to første sætninger, så svaret siger ikke, at I bruger
      Revanesse® (på fillersiderne ud over lip filler er FAQ'en det eneste sted, mærket står).
- [ ] **Lip filler-FAQ'en** har to spørgsmål om opløsning lige efter hinanden: "Kan filler opløses
      igen?" (ja, og prisen pr. område) og hendes "Hvorfor vælger nogle at få opløst læbefiller?".
      Skal prisen ind i hendes svar, så der kun er ét spørgsmål?
- [x] **Holdbarhed** for hage, tindinger, linjer og folder og Fillox Signatur (godkendt med SEO
      fase 2, 5/12-2026: 9–12, 9–12, 4–6 og 6–12 mdr. i deres FAQ; spørgsmålet om tear trough og
      næsekorrektion nedenfor står åbent) (de havde intet "Hvor
      længe holder filler?" i dag; faktakortene viser siden 3/12-2026 holdbarhed: Linjer og folder
      og Fillox Signatur fra det gamle site, Hage og Tindinger et forslag, se "Sundhed+-side og ens
      faktakort"). Tear trough og næsekorrektion: er ca. 6–12 måneder rigtigt? Deres
      FAQ-svar er vores ("Under øjnene holder resultatet cirka 6–12 måneder.", "Ved næsekorrektion
      holder resultatet cirka 6–12 måneder.", fra sidernes fakta).
- [ ] **De tre nye sider** har hendes korttekst, (siden 3/12-2026) faktakort med behandlingstid og
      (siden SEO fase 2, 5/12-2026) egen tekst og egne spørgsmål. Mangler stadig: hvem der udfører
      behandlingen.
- [x] **To "Signatur"-behandlinger** (besvaret af Alberte 6/12-2026: "Face Contouring med filler" og
      "Dr. Dennis Gross Signaturbehandling"; se "Albertes svar (6/12-2026)"): "Fillox Signatur" (ansigtskonturering) og "Signatur
      ansigtsbehandling" (Dr. Dennis Gross; på `/priser` "Signatur · Dr. Dennis Gross"). Siden hedder
      derfor "Fillox Signatur – ansigtskonturering". Skal en af dem omdøbes?
- [ ] **Billedteksten "Hage og læber"** på før/efter-parret (fra jeres komposit): blev læberne også
      behandlet? Ellers "Hage".
- [ ] **Gratis justering?** Rynkesiden siger nu "… tager stilling til, om der er behov for en
      justering". Er justeringen gratis? Artiklen "0,5 eller 1 ml?" og fillox.dk siger, at mere
      filler er en ny behandling med egen pris.
- [x] **Annikas titel** (ikke længere aktuelt: Tom hedder "Ansvarlig læge" siden 30/11-2026): "Fagligt ansvarlig" minder om Dr. Toms "Fagligt ansvarlig læge" (profil og
      `/behandlere`). Skal der stå fx "Fagligt ansvarlig sygeplejerske"? (Siden 30/11-2026 hedder
      Tom "Ansvarlig læge", så de to deler ikke længere "Fagligt ansvarlig"; begge titler har stadig
      ordet "ansvarlig". Sig til, hvis Annikas titel skal ændres.)
- [ ] **Forsiden**: "I trygge hænder fra første møde" står lige under USP-båndets "Du er altid i
      trygge hænder", og begge nye tekster begynder med "Når vi møder dig første gang …". Skal en af
      dem omformuleres?
- [ ] **Lip filler**: hendes overskrift "Læbefiller hos Fillox" er ikke brugt (H1: "Lip filler – vi
      forbedrer, vi forandrer ikke"), og 30 min står under sitets "Varighed" ("Behandlingstid" er for
      bredt til faktaboksen på en smal mobil). OK?
- [ ] **Produkter, vi nævner** (hun skrev: "andre steder står der produkter, vi ikke bruger hos
      Fillox"). Bruger I dem, og må teksten stå? Vi retter intet uden svar:
  - Microneedling: "NCTF 135 HA" (fire prisrækker; siden nævner "NCTF"). "Infini" er væk siden
    2/12-2026 (hendes nye tekst: Dr. Pen).
  - Signatur ansigtsbehandling: "Dr. Dennis Gross" (kort, intro, fakta, tekst, FAQ, prisrække) og
    LED-masken "DRx SpectraLite FaceWare Pro"; FAQ'en siger, at I forhandler hele serien.
  - ~~Profhilo~~: "fremstillet i Schweiz …" og "stimulerer produktionen af flere typer kollagen og
    elastin" er væk fra Profhilo-siden siden 2/12-2026 (hendes nye tekst). Kun artiklen
    "Skinbooster eller Profhilo" siger stadig "stimulerer … kollagen og elastin" (Profhilos korte
    tekst i menuer og på kort følger siden 2/12-2026 hendes intro).
  - Sunekos: prislisten siger "Sunekos Performa"; Sunekos 1200, Body og Cell fra fillox.dk er ikke med.
  - Polynukleotider: er PolyPhil eye, classic og med HA dem, hun mener (de står nu med pris på
    skinboostersiden)? Er teksten tjekket mod produktets dokumentation (bureauets forbehold)?
    Behandlingstid og holdbarhed for dem mangler i faktaboksen og FAQ'en.
  - Mesoterapi (PRF hår, Hårtab for mænd): hvilke produkter?
  - Laser hårfjerning: "diodelaser" er bekræftet 1/12-2026 (du: "Diode laser"). Passer
    "AI-genkendelse" og "indbygget køling" på jeres laser? (Påstanden om køling: se "Løfter om
    resultater".)
  - Traptox: se "Priser" under "Botox og markedsføring".
- [ ] **Artiklen "Skinbooster eller Profhilo"** siger stadig "Ejal40 … stimulerer dannelsen af nyt
      kollagen og elastin" (står ikke længere på skinboostersiden). Retter vi den efter hendes tekst?
      (Rettet 28/11-2026: "Hos Fillox bruger vi blandt andet Ejal40 og Sunekos som skinboostere",
      så sætningen ikke udelukker polynukleotider.)
- [x] **Albertes priskort "Skinbooster"** (hendes profil; rettet 28/11-2026): kortet viser nu
      skinboostersidens egen linje, "Fugt, glød og forbedring af hudens kvalitet.", som på Annikas
      profil. Før: "Dybdegående fugt med Profhilo, Sunekos eller Ejal40 for frisk, strammere hud."
      (Profhilo har sin egen side, og "strammere hud" var en påstand.)
- [x] **"Alle botoxbehandlinger"** (del af Botox-menuen, du accepterede 27/11-2026; `check:market` regel 19) (mega-menuen) og "Se alle botoxbehandlinger" (mobilmenuen): er
      linkteksten OK? Siderne hedder "Rynkebehandling" og "Andre behandlingsmuligheder".
- [ ] **Instagram for Simone og Frederikke** ("kommer snart"): sig til, når fillox.simone og
      fillox.frederikke er oprettet, så kommer de på deres profiler (`content/team.ts` → `instagram`).
- [x] **Favicon og app-ikon** (du): de var et sandfarvet "OX" på plum. Afgjort 30/11-2026 ("favicon
      skal være det fulde logo"): det fulde logo, lyst på bordeaux (`scripts/make-icons.py`).
- [ ] **Nyhedsbrevets indhold** (du): tilmeldingen lover nu "det seneste nyt om vores behandlinger,
      produktnyheder og særlige invitationer", og samtykket dækker kun det. Nyhedsbrevet må stadig
      ikke have tilbud, rabatter, gaver eller konkurrencer, og produktnyheder aldrig om receptpligtig
      medicin. Hvad bliver "særlige invitationer"? En jurist bør læse afsnit 12 sammen med teksten.
- [ ] **Gecko og Google Business-profilen** (du): ret Frederiksbergs og Østerbros tider (man–fre
      9–18, lør 10–17; Alberte 2/12-2026), "søndag lukket" på alle fire klinikker og
      behandlingsnavnene "Marionetlinjer", "Nasolabiale folder" og "Ejal40", så booking og Google
      siger det samme som sitet.
- [ ] **Billeder fra hendes drev** (kommer): før/efter af læber og hage (Kæbelinje har intet
      før/efter, til der kommer et kæbelinje-par; samme krav som parret på Hage); billeder til
      rynkebehandling (stemningsbilleder uden produkt og sprøjte; før/efter må vises på jeres egen
      hjemmeside siden 1/12-2026, men de to par fra BOTOX-mappen venter på originalerne, se "Fotos
      fra Drive"), skinbooster (hvilken) og microneedling; et billede pr. klinik (Frederiksberg er
      klar 1/12-2026; se "Billeder"); og signaturbehandlinger under "Vi forbedrer, vi forandrer
      ikke" på forsiden.
- Står som egne punkter ovenfor: City2's og Amager Centrets lørdagstider ("City2 og Amager Centret:
  lørdagstider, City2's adresse"), Østerbros Gecko-id og kortlink ("Østerbro"), og om Alberte også
  laver fillers i kindben, kæbelinje og hage ("Alberte").

## Efter lancering

- [ ] **Domæneskiftet** (lanceringsdagen, først): mailposterne (dagen før), primært domæne, nyt
      deploy, DNS, HTTPS-certifikat og tjekkene i "Domæneskiftet" ovenfor (formularerne stopper ikke
      længere skiftet, 27/11-2026). Indtil det er gjort, er hele fillox.dk blokeret for søgemaskiner.
- [ ] **Talintervaller og enheder, der deles over to linjer** (set i gennemgangen 29/11-2026, ikke
      rettet): ca. 14 tekster bryder efter tankestregen ("1–" / "2 uger" på microneedling, "12–" /
      "24 timer" på Profhilo), og 6 tekster skiller tal og enhed ("0,5" / "ml" i lip filler-
      prisintroen ved 1024 px). Holdt sammen (word joiner) er kun de to intervaller på mændenes side
      (`content/pages/men.ts`) og, siden 30/11-2026, alle intervaller i blogartiklernes brødtekst
      (`content/blog.ts`; den bredere tekst brød "12–" / "24 timer" og "1–" / "2 ugers"). En samlet
      løsning for resten skal holde sammenføjningen ude af JSON-LD, titler
      og metabeskrivelser, som flere af teksterne også bruges i (ARCHITECTURE → "Line breaks").
- [ ] **Forstørret tekstafstand (WCAG 1.4.12) ved 320 px**: /priser ruller sidelæns (355 > 320,
      `components/prices/PricesHero.tsx`), og forsidens tal-række bliver 12 px bredere end panelet.
      Begge fandtes før gennemgangen 29/11-2026 og er ikke rettet.
- [x] **Første Netlify-deploy (preview)** (målt 30/11-2026 på preview'et, build b79e7f3: hver
      sikkerheds-header én gang på en side og en fil, brotli på HTML/JS/CSS, `/_next/image` svarer
      `image/webp`, ingen konsolfejl, CSP-brud eller fejlede kald, mobil LCP 1,9–3,2 s, CLS 0. Kun
      billedernes cache er kort, se "Billedernes cache" nedenfor): alt ovenfor er målt på `next start`. På Netlify kører
      billeder gennem Netlify Image CDN og HTML/JS gennem Netlifys edge, så tjek på preview-URL'en:
      Lighthouse mobil + desktop på de vigtigste sider; at `/_next/image` svarer med `image/avif`
      eller `image/webp` (med `Accept: image/avif,image/webp`) og lang cache; at HTML og JS er
      brotli-komprimeret; ingen konsolfejl eller 404'er; og at alle seks sikkerheds-headers kommer
      præcis én gang på en side OG på en fil: `curl -sI https://fillox-dk.netlify.app/ | cut -d: -f1
      | sort | uniq -di` og det samme for `/images/fillox/spejl.jpg`. Kommandoen må kun vise
      cache-status (og `x-nextjs-prerender`, som er Next.js' egen). Netlify sætter selv HSTS og
      nosniff på sider; står en af dem to gange, så sig det.
- [ ] **CSP**: i lanceringsugen er den kun rapporterende. Lav en hel testbooking i Gecko, inkl.
      betalingstrinnet, i Safari, Chrome og Firefox, og tjek, at konsollen ikke viser CSP-brud. Gør
      det også efter "Accepter alle" (GTM, GA4, Google Ads og Meta Pixel indlæst), gerne med et
      annonceklik-id i adressen (fx `?gclid=test`): GA4-taggets Ads-link kan kalde
      `ad.doubleclick.net` og `www.googleadservices.com`, som nu står i CSP'en (25/11-2026). Sæt så
      `cspHeaderName` i `config/securityHeaders.ts` til `Content-Security-Policy`, og omdøb nøglen
      i `netlify.toml` på samme måde (`check:market` kræver begge).
- [ ] **Google Search Console**: indsend `/sitemap.xml` og `/legacy-sitemap.xml`. Slet
      `public/legacy-sitemap.xml` og de to `wp-sitemap-…`-redirects i `content/redirects.ts` ca. 3
      måneder efter lanceringen.
- [ ] **Hastighed i praksis**: se feltdata (Core Web Vitals) for fillox.dk i PageSpeed Insights ca.
      28 dage efter lanceringen.
- [ ] **Åbn for laser** (når registreringen hos Styrelsen for Patientsikkerhed er på plads; Alberte
      6/12-2026, ikke længere 1/1-2027): sæt `laserOnlineBookingNote` i `content/prices.ts` til
      `undefined` OG fjern `bookingClosed: true` fra Laser hårfjerning og Laser for mænd i
      `content/treatments.ts`. Så forsvinder "Fillox tilbyder endnu ikke laserhårfjerning …" fra de to
      laser-sider, `/priser`, siden for mænd, "Ny hos Fillox?" og `/booking`, og "Book"-knapperne
      kommer tilbage (også på behandlernes laser-kort). Åbn laser i Gecko samme dag.
- [x] **Billedernes cache** (rettet 3/12-2026: `netlify.toml` → `/images/*` og `/brand/*`): billeder i `public/` og fra `/_next/image` får
      `cache-control: public,max-age=0,must-revalidate` på Netlify, så browseren spørger igen ved hvert
      besøg (ca. 15 kald på forsiden). Tilføj i `netlify.toml` `[[headers]]` for `/images/*` og
      `/brand/*` med `Cache-Control = "public, max-age=604800, must-revalidate"` (7 dage; filnavnene
      har ingen hash), og tjek med `curl -sI` bagefter. Ret samtidig kommentarerne i `netlify.toml`,
      `config/securityHeaders.ts` og "Deploy til Netlify" ovenfor: Netlify Image CDN sender kun HSTS,
      sin egen CSP og kildebilledets Cache-Control, ikke de andre sikkerheds-headers (målt 30/11-2026;
      uskadeligt for billeder).
- [ ] **Gamle formularer i Netlify** (første uge): slet "kontakt" og "osterbro-besked" under
      Netlify → Forms (0 beskeder 30/11-2026), så en bot ikke kan gemme noget dér. Behold
      "nyhedsbrev".
- [ ] **Formularerne væk fra Formspree/Netlify** (du, når du har valgt): Formward (EU) eller
      Klaviyo (USA), én linje i `config/site.ts` (se "Formularerne væk fra Netlify", mulighed A–C).
- [ ] **Gecko-indstillinger** (du, i Gecko-admin, hvis I vil): skjul "Fillox Academy - City2" fra
      online booking, hvis kunder ikke skal kunne vælge den, og overvej at omdøbe ydelserne
      "Botox Behandling" og "Gratis Botox konsultation …" til "Rynkebehandling" som på sitet; den
      første gruppe, "SMOOTH - Tidligere kunde", viser 0,00 DKK (set 30/11-2026).

## Rebranding til fillox.no

fillox.no er et **separat repo**, der kopieres fra dette. Komponenterne er markedsneutrale:
man bytter markedsdata, ikke kode. Rør ikke `components/`, `lib/` eller `config/types.ts` —
skal du rette en tekst i en komponent, hører teksten til i `content/`.

### 1. Filer, der skal byttes

| Fil / mappe | Hvad |
|---|---|
| `config/site.ts` | `market: "no"`, `country: "NO"`, `legalName`, `domain`/`url` (`https://fillox.no`), `locale: "nb-NO"`, `lang: "nb"`, `currency: "NOK"`, `pricePattern`, telefon/e-mail, `company` (`registrationLabel: "Org.nr."`), Instagram, Trustpilot (`score`, `reviewCount`, `url` som på profilen), **booking** (se punkt 3), **`forms`** (fillox.no's egne formular-udbydere: egne Formward-endpoints / egen Klaviyo-liste, se "Formularer"), `analytics.gtmId` (fillox.no's egen GTM-container, eller `null`: så intet cookiebanner og ingen tags; cookielisten i `content/consent.ts` skal passe til containerens tags), `verification` (fillox.no's egen Meta-domænebekræftelse, eller fjern linjen) |
| `content/routes.ts` | Norske stier, fx `/om-oss`, `/personvern`, `/kontakt/takk` — **og omdøb de matchende mapper i `app/`** |
| `content/**` | Al tekst og data: navigation, klinikker, behandlinger, priser, behandlere, blog, sidetekster, UI-strenge, 404, `/booking`-tekst, `seo.ts` (dag-labels), `forms.ts` (formularnavne), `redirects.ts` (gamle fillox.no-URL'er), `reviews.ts` (kun ægte anmeldelser fra fillox.no's Trustpilot-profil, ordret; se kommentaren øverst i filen), `layout.ts` → `footer.credentials` (Styrelsen for Patientsikkerhed og Kosmetika er danske: erstat med fillox.no's egne, eller tom liste), `pages/llms.ts` (overskrifterne i `/llms.txt`; resten bygges af sidernes egne tekster) |
| `public/__forms.html` | Kun for formularer hos Netlify Forms (`config/site.ts` → `forms`): samme formularnavne som `content/forms.ts`; en formular hos en anden udbyder må ikke stå der |
| `public/__kontakt-sendt.html` | Kun med Netlify Forms: videresender til `routes.contactThanks` (fx `/kontakt/takk`); filnavnet er `content/forms.ts` → `netlifyNoJsActions.contact` |
| `public/__nyhedsbrev-tilmeldt.html` | Kun med Netlify Forms: videresender til `routes.newsletterThanks` (fx `/nyhetsbrev/takk`); filnavnet er `content/forms.ts` → `netlifyNoJsActions.newsletter` |
| `public/images/**` | Fotos; **klinikkortet** `public/images/clinics/kort.svg` er et København-kort |
| `public/legacy-sitemap.xml` | De gamle fillox.dk-adresser: slet filen (og de to `wp-sitemap-…`-redirects), eller erstat den med fillox.no's gamle URL'er |
| `config/securityHeaders.ts` + `netlify.toml` | I `netlify.toml` også 301'en fra `fillox-dk.netlify.app` (fillox.no's egen Netlify-adresse i stedet). Samme ændring i begge: CSP'en nævner Geckos værter. Til TIMMA `frame-src https://bestill.timma.no` i stedet for Geckos værter, ingen Gecko-script-vært, fillox.no's GTM-værter og formular-udbydernes værter (`connect-src`, for Formward også `form-action`). `check:market` fejler, hvis CSP'en ikke tillader TIMMA-siden eller en formular-udbyder i brug |
| `ARCHITECTURE.md`, `README.md` | Rutetabel og tekst for NO |

**Varemærket:** "Fillox®" står i `content/` (forsidens og Om os' titel og første omtale,
"Her finder du Fillox®" på klinik-siden) og som `markedName` på hver klinik i `content/clinics.ts`
("Fillox® City2", som på Google-profilerne; ejeren 8/12-2026: Fillox er et registreret mærke i
Danmark). Er mærket ikke registreret i Norge, så fjern "®" i teksterne og udelad `markedName`.

`config/types.ts` og `content/types.ts` er fælles kontrakter — TypeScript tjekker det norske
indhold mod samme typer, som komponenterne bruger. Kør `npx tsc --noEmit` og
`npm run check:market` efter hvert skridt.

### 2. Ruter

Mapperne i `app/` er de rigtige URL'er; `content/routes.ts` er kortet, som links, canonical-URL'er
og sitemap bygges af. Ændr begge — `check:market` fejler, hvis de ikke passer sammen.

| DK | NO (forslag) |
|---|---|
| `app/om-os` | `app/om-oss` |
| `app/handelsbetingelser` | fx `app/vilkar` |
| `app/privatlivspolitik` | `app/personvern` |
| `app/kontakt/tak` | `app/kontakt/takk` |
| `app/nyhedsbrev/tak` | `app/nyhetsbrev/takk` |
| `app/booking` | beslutning: behold `/booking`, eller `/book-time` som på den nuværende fillox.no |

Resten (`behandlinger`, `behandlere`, `klinikker`, `kontakt`, `priser`, `blog`,
`ledige-stillinger`, `content-creator`) er de samme ord på norsk. `app/finansiering` (samme ord
på norsk) handler om Sundhed+, en dansk långiver: skriv
`content/pages/financing.ts` om til fillox.no's finansiering (eller fjern siden, ruten og
footerens knap, `content/layout.ts` → `footer.financing`, og linket `content/prices.ts` →
`financing.more`, som `/priser`-boksen og "Priser"-menuen bruger), og tjek advarslen efter norske
regler. Sidetitler, H1'er og
sektion-id'er kommer fra `content/`. `app/behandlinger/for-maend` og `app/behandlinger/fillers`
(`routes.men`, `routes.fillers`) er faste mapper inde i behandlingerne: omdøb `for-maend` (fx
`for-menn`), og oversæt fillersidens tekst i `content/pages/fillers.ts` (Albertes danske tekster).

### 3. Booking: TIMMA i stedet for Gecko

fillox.no booker via TIMMA — én reservationsside pr. klinik. `/booking` viser da en
klinikvælger (en knap pr. åben klinik) og klinikkens TIMMA-side i fuld bredde.

```ts
// config/site.ts
booking: {
  provider: "timma",
  href: routes.booking,
  timmaBaseUrl: "https://bestill.timma.no/reservation/",
},
```

```ts
// content/clinics.ts — på hver åben klinik
booking: { timmaId: "filloxstortingsgata" },
```

TIMMA-id'erne fra den nuværende fillox.no: `filloxdrammen`, `filloxlillestrom`,
`filloxmajorstuen`, `filloxstortingsgata`, `filloxstrommen`, `filloxtheresesgate`,
`filloxtorshov`.

- `/booking?klinik=<slug>` vælger klinikken på forhånd (klinik-links i menuer og på kort bygges
  automatisk af `lib/booking.ts`). Query-parameteren er tekst: `content/layout.ts` →
  `booking.params` (fx `klinikk`).
- Vælgerens tekster: `content/layout.ts` → `booking.clinicPicker`.
- iframen får automatisk sidens højde: TIMMA-siden taler iframe-resizer-protokollen, og
  `components/booking/TimmaEmbed.tsx` svarer på den selv — der indlæses intet tredjepartsscript.
- `check:market` fejler, hvis en åben klinik mangler `timmaId`.
- Fjern Gecko-felterne (`geckoHost`, `geckoIcCode`, `geckoCalendarId`) — de bruges ikke.
- Læg redirects fra de gamle booking-URL'er ind i `content/redirects.ts`, fx
  `/book-time/stortingsgata` → `/booking?klinik=stortingsgata`.

### 4. Pas på

- **Syv klinikker**: klinik-rækkerne på forsiden, i footeren og på `/kontakt` har fire kolonner
  (designet til fire danske klinikker) og bliver 4 + 3 med syv. Kræver en designbeslutning
  (fx gruppering efter region som på den nuværende fillox.no).
- **Klinikkortet** (`/klinikker`: oversigtskortet på mobil og udsnittet på hvert klinikkort fra
  768 px) er tegnet over København: nyt kort (`public/images/clinics/kort.svg`) og nye
  pin-positioner i `content/pages/clinics.ts` → `map.pins`; har det nye kort en anden størrelse,
  skal `ART_WIDTH` / `ART_HEIGHT` og udsnittets størrelse i
  `components/clinics/ClinicLocationMap.tsx` passe til det.
- **Adresser og åbningstider**: sidste adresselinje `<postnr> <sted>` (fx `0161 Oslo`), tider
  som `10–20`, og dag-labels (`Man–fre`, `Lør–søn` …) skal stå i `content/seo.ts` →
  `openingDays` — ellers mangler de i Googles strukturerede data (`check:market` fanger det).
- **Juridiske sider**: firmakortene (navn, org.nr., telefon) hentes fra `config/site.ts`, men
  brødteksten i `content/pages/legal.ts` er skrevet til Danmark (Fillox Danmark ApS, dansk
  sundhedslovgivning, Datatilsynet, journalføring i Gecko Booking) og skal skrives om til
  norske forhold. Handelsbetingelsernes fortrydelsesret følger siden 26/11-2026 den danske
  forbrugeraftalelov, og "Databehandler"-punkterne i afsnit 12 og 14 i privatlivspolitikken
  (nyhedsbrevet, kontaktformularen) følger formularernes udbyder (`config/site.ts` → `forms`;
  teksterne i `formProcessorTexts` er danske: Netlify og EU-U.S. Data Privacy Framework, Formward,
  Klaviyo).
- **Formularnavne** er formularens `name` på siden og vises hos Netlify Forms og i
  notifikationsmails — skift dem i `content/forms.ts` og, for formularer hos Netlify, i
  `public/__forms.html` samtidig.
- **Priser**: skrives som tal i `content/**`; formatet (`1 499 kr`, `kr 1 499,-`) styres af
  `locale` og `pricePattern` i `config/site.ts`.
- **Før/efter-billeder** er forbudt i markedsføring af kosmetiske indgreb i Norge: slet
  `public/images/resultater/` og `results` / `resultsTitle` / `resultsIntro` i `content/treatments.ts`
  (`chinResults` på Hage), og brug kun billeder, I har lov til at bruge dér (`content/photos.ts`, med
  `share`-udsnittene til delingsbilleder; fotoene fra "KLINIKKEN" er Fillox Frederiksberg, og
  `public/images/clinics/frederiksberg.jpg` hører til Frederiksbergs `seoImage`). Lægens foto på Om os (`content/pages/about.ts` →
  `doctor.image`) er i dag Dr. Toms portræt, uzoomet. Uden nøglen viser afsnittet hans
  udsnit fra behandlerkortet, som så står to gange på siden.
- **Gamle URL'er**: `content/redirects.ts` er den danske WordPress-liste — erstat den med
  fillox.no's gamle sitemap, så placeringer og links overlever skiftet.
- **hreflang** mellem fillox.dk og fillox.no er ikke sat op (kræver en tabel over, hvilke
  sider der svarer til hinanden, da stierne er forskellige).
