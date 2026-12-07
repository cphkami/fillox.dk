# Fillox-tema til Gecko Booking

Et CSS-tema, der får den online booking på [fillox.dk/booking](https://fillox.dk/booking) til at
ligne resten af fillox.dk: Figtree med Poppins i overskrifterne, hjemmesidens farver (plum
#6B393F på knapper og valgte tilstande, Lys Rosa #E7D3CE, sandbeige og offwhite), pille-knapper,
afrundede kort, klinikker og tider som "chips" og tydelige valgte tilstande.

> **Status 7/12-2026: temaet er sat ind.** "Booking - Alle sider - Header" i Gecko er tegn for tegn
> den nuværende `indsaet-i-gecko.html` (tjekket 7/12-2026) og indeholder ikke andet. Temaet er
> gennemgået mod Geckos side (Gecko-version v1.1.3-51683-g759be9ae0b) og rettet til hjemmesiden
> (se "Rettet 2/12-2026" nederst).

**Filerne:**

| Fil | Til hvad |
|---|---|
| **`indsaet-i-gecko.html`** | **Den, du kopierer ind i Gecko.** Færdig med `<style>` og `</style>`, uden kommentarer (ca. 48 KB). |
| `fillox-booking-theme.css` | Kilden med forklaringer (til udvikleren). `npm run gecko:paste` bygger den første fil ud fra den, og bygget fejler, hvis de to ikke passer sammen. |
| **`gennemfoert-maaling.html`** | Sender en gennemført booking videre til fillox.dk's måling (se "Måling af bookinger"). |

Bookingen kører hos Gecko (i en iframe fra `filloxdanmark.app4.geckobooking.dk`), så
hjemmesidens egen CSS kan ikke nå ind i den. Temaet skal derfor lægges ind **i Gecko**. Det
gør du selv i Gecko-admin; hjemmesiden er klar.

Se hvordan det ser ud i mappen [`preview/`](preview/).

## Sådan sætter du det ind

1. Log ind i Gecko-admin.
2. Gå til **Indstillinger → Tekster og skabeloner** og vælg fanen **"Generelle skabeloner"**.
3. Find teksten **"Booking - Alle sider - Header"** og tryk **Rediger**.
4. Skift editoren til **"Kilde"**-visning (kildekode). Det er vigtigt: i den almindelige
   visning bliver koden til tekst.
5. **Kopiér det, der allerede står der**, og gem det et sikkert sted (fx i en note). Så kan du
   altid gå tilbage. Der står kun temaet (siden 7/12-2026 ligger der ingen Google Tag
   Manager-kode i Gecko; målingen af bookinger ligger i en anden tekst, se "Måling af bookinger").
6. Slet alt fra `<style>` til og med `</style>`, og indsæt **hele** indholdet af den nye
   `indsaet-i-gecko.html` samme sted (første linje er `<style>`, sidste linje er `</style>`).
7. Gem/opdatér, mens du stadig er i "Kilde"-visning. Åbn derefter teksten igen og tjek, at
   slutningen kom med: de sidste linjer er `display: none !important;`, `}`, `}` og `</style>`.

Temaet gælder med det samme for alle bookingsider (klinikker, ydelser, kalender, formularer,
log ind, venteliste).

## Sådan tester du

Åbn [fillox.dk/booking](https://fillox.dk/booking) på computer og mobil (genindlæs siden, evt.
med Cmd/Ctrl + Shift + R) og gå igennem:

- [ ] Skriften er Figtree (rund, som på hjemmesiden), ikke Arial. Er den Arial, så skriv til
      udvikleren (skrifterne hentes fra hjemmesiden)
- [ ] Menuen øverst (Book ny tid / Log ind / ...) og trin 1–4
- [ ] På en telefon: **Videre** går hele vejen over, og klinikkerne står tæt (ikke med stor luft
      imellem)
- [ ] Vælg klinik (chips) og åbn/luk nogle ydelsesgrupper. Radioknapperne (de runde
      cirkler ved klinikker og ydelser) er 24 px og får en plum prik, når de er valgt
- [ ] Tryk på **i**'et ved en ydelse: beskrivelsen i vinduet skal stå med samme skrift
      (Figtree) som resten (se "Ydelsesbeskrivelser" nedenfor)
- [ ] Vælg en ydelse, se "Du har valgt", tryk **Videre**
- [ ] Ugevisning (på mobil vises dagene under hinanden), gå en uge frem med **7 Dage frem**,
      og Månedsvisning; klik på en dato
- [ ] En ydelse med tillægsydelser (fx Botox 2. områder): siden "Vælg evt. tillægsydelser"
- [ ] **Log ind**-siden, **Glemt kode?** og **Ny kunde?** (formularen "Bestil en kode")
- [ ] **Tilmeld venteliste → Opret**: tryk i felterne **Mellem d.** og **og d.**, så
      kalenderen (datovælgeren) åbner
- [ ] Tastatur: tryk Tab gennem en formular. Knapper, felter og afkrydsningsfelter (fx
      betingelser og nyhedsbrev) skal få en plum ramme, når de har fokus
- [ ] **På en telefon inde på fillox.dk/booking**, ikke kun via det direkte link. Inde på
      hjemmesiden er bookingen kun ca. 350 px bred (ca. 280 px på en lille telefon). Tjek især
      ugevisningen på en uge efter den første (knapperne "7 Dage tilbage" og "7 Dage frem")
      og "Vælg en tid"-siden (alle tider, også i højre kolonne, skal kunne ses helt)
- [ ] **Detaljer-trinnet** (formularen efter man har valgt en tid). Det trin kunne ikke
      testes, da vi ikke må vælge en tid i den rigtige kalender. Temaet styler felter,
      afkrydsningsfelter, knapper og fejlbeskeder ud fra de samme Gecko-felter som i
      venteliste-formularen, men tjek det selv: vælg en tid, se formularen og tryk
      **Tilbage** uden at bekræfte. (At vælge en tid kan holde tiden et øjeblik, så gør det på
      en tid langt ude i kalenderen.) Tjek også felter, som kun findes dér: et felt med en
      knap ved siden af (fx rabatkode), antal-vælgeren (− 1 +), radioknapper (hvis formularen
      har et valg mellem flere muligheder) og betaling. De tre første er stylet ud fra Geckos
      kode, men kunne ikke ses i den rigtige booking. Radioknapperne skal være lige så store
      som ved ydelserne, og man skal kunne vælge en mulighed ved at trykke hvor som helst på
      linjen. Tjek også kvitteringssiden (trin 4 "Færdig") næste gang der kommer en rigtig
      booking.
- [ ] Siderne for en kunde, der er logget ind (**Dine oplysninger**, **Dine reservationer**),
      og en bekræftelsesboks med knapperne **Annuller** og **Accepter**, som Gecko fx kan vise,
      når en reservation annulleres

Direkte link til bookingen (uden hjemmesiden rundt om):
<https://filloxdanmark.app4.geckobooking.dk/site/index.php?id=8796&icCode=8e00766ca8cc633be72131fc48608e4bb8796>

## Sådan fortryder du

Gå samme vej ind (**Indstillinger → Tekster og skabeloner → Generelle skabeloner → Booking -
Alle sider - Header → Kilde**), slet alt fra `<style>` til og med `</style>` (eller sæt det
indhold ind, du gemte i trin 5) og gem. Bookingen ser ud som før med det samme.

## Godt at vide (det kan CSS ikke ændre)

- **Tekster** redigeres i Gecko under **Indstillinger → Tekster og skabeloner → Booking
  tekster** (fx "Book en ny tid", "Vælg en dato", "Tilmeld venteliste", fejlbeskeder).
  Bemærk: "Vælg en tid"-siden siger *"Du kan nu vælge en af nedenstående grønne perioder"*.
  Med temaet er de ledige tider ikke grønne længere, så ret gerne teksten til fx "Vælg en af
  de ledige tider nedenfor".
  Ret også gerne:
  - "Book en ny tid" øverst i bookingen: på fillox.dk/booking står der allerede "Book tid" lige
    over, og menupunktet hedder "Book ny tid". Fx "Vælg klinik og behandling".
  - **Priserne** står på fem måder i Gecko i dag ("2550 DKK", "999,00 DKK", "1.699,00 DKK",
    "0,00 DKK", "0.00 DKK"); hjemmesiden skriver "1.699 kr". Skriv dem ens, fx "1.699 DKK" uden
    ",00", og giv de gratis konsultationer en tekst som "Gratis", hvis Gecko kan det.
    "Hårtab & Hovedbund" viser "0 minutter".
- **Farver og skrift under "Ret småtekster mv."** i Gecko bliver overstyret af temaet. Lad dem
  stå som de er. Ændrer du dem, kan enkelte dele skifte farve igen.
- **Farver pr. ydelse** sættes på hver ydelse i Gecko og kan ikke ændres med CSS. Bookingen
  viser ikke de farver; alle ydelser vises i Fillox-farverne.
- **Kalenderfarver**: ledig tid = hvid chip, venteliste = lyserød chip (Lys Rosa), optaget/lukket = gennemstreget på en lys sandbeige.
  I datovælgeren på ventelisten har dagen i dag en plum ring, og den valgte dag er plum.
- **Ydelsesbeskrivelser** (i'et ved en ydelse): Geckos teksteditor har gemt beskrivelserne med
  skriften Times New Roman og sort tekst. Temaet overstyrer skriften, så de vises i Figtree.
  Det er alligevel en god idé at fjerne formateringen i beskrivelserne i Gecko (marker teksten og
  brug editorens knap til at fjerne formatering), så de også ser rigtige ud uden temaet.
- **Sidetitler** som "Log ind - Fillox", "Tilmelding til ventelisten" og "Bestil en kode" er
  Gecko-tekster med fed skrift. Temaet viser dem som overskrifter (Poppins). Retter du teksterne, så lad
  titlen stå som sin egen fede linje øverst.
- **Rækkefølge, grupper, priser, varighed og billeder** af behandlere styres i Gecko
  (Ydelser/Kalendere). Billederne vises runde.
- **"Log ind med Google/Facebook/MitID"-knapperne** beholder deres egne farver (MitID har
  faste regler for knappen). **"Powered by Gecko"** og sprogvælgeren (flaget) er Geckos og
  bliver stående.
- **Tastatur**: Gecko laver ydelsesrækker og tider på "Vælg en tid"-siden som klikbare felter,
  ikke som knapper, så de kan ikke nås med Tab-tasten. Det kan CSS ikke rette. Alt, der kan nås
  med Tab (knapper, links, felter, afkrydsningsfelter og radioknapper), får med temaet en synlig
  plum fokusramme. Den fjerner Gecko ellers.
- **Skrifterne Figtree og Poppins** hentes fra hjemmesiden selv (`public/fonts/`), ikke fra
  Google: besøgende kontakter ikke Google på bookingsiderne, og bookingen venter ikke på en
  fremmed server. Temaet henter dem fra `fillox-dk.netlify.app/fonts/…` (virker både før og
  efter domæneflytningen) og ellers fra `fillox.dk/fonts/…`, så det skal ikke sættes ind igen. Hjemmesiden sender den header, browseren kræver for at måtte bruge filerne fra
  Gecko (`netlify.toml`, "/fonts/*"). Virker ingen af dem, hentes samme skrift fra Googles
  skriftserver som sidste udvej (fx hvis Gecko begynder at håndhæve sine sikkerhedsregler, der
  i dag kun tillader skrifter fra Google og Gecko selv), og ellers bruges Helvetica/Arial; alt
  andet i temaet virker stadig.
- **Længde**: `indsaet-i-gecko.html` er ca. 48 KB (kilden med kommentarer er 67 KB). Tjek efter
  indsættelsen, at slutningen kom med (trin 7). Skærer Gecko teksten af, så kontakt udvikleren
  for en minificeret version (ca. 41 KB).
- **Gecko-opdateringer**: temaet bygger på Geckos klassenavne, som de så ud 2/12-2026
  (trin 1, Log ind og Ny kunde; trinnene efter **Videre** sidst set i oktober 2026).
  Ser noget forkert ud efter en opdatering hos Gecko, så slet style-blokken (se "Sådan
  fortryder du") og kontakt udvikleren.
- **Bevægelse**: temaet bruger kun korte farveovergange, og ingen hvis den besøgende har slået
  "reducér bevægelse" til på sin enhed.

## Hjemmesiden

På fillox.dk ligger bookingen i det hvide kort under "Book tid"-feltet
(`app/booking/page.tsx`, `components/booking/`). Temaet lader Geckos baggrund være
gennemsigtig, så kortet er baggrunden, og der skal ikke ændres noget på hjemmesiden.
Åbnes bookingen direkte (fx fra et link i en bekræftelsesmail), vises den på hvid baggrund.

## Måling af bookinger

Sat op 7/12-2026. Når en booking er gennemført, sender Geckos side "Gennemført" bookingen til
fillox.dk: booking-nr., bookingens pris og ydelsens nummer. Den sender aldrig navn,
e-mail, telefon eller behandlingens navn: et behandlingsnavn som "Hyperhidrose" eller en
Botox-behandling, knyttet til en besøgendes cookie hos Google eller Meta, er helbredsoplysninger
(og Metas vilkår forbyder dem). Antal bookinger pr. behandling ses i Geckos egen statistik.

fillox.dk lægger bookingen i dataLayer som GA4's `purchase` (`components/booking/GeckoEmbed.tsx`
→ `lib/analytics.ts` → `forwardGeckoMessage`, som også selv frasorterer alt andet end numre, beløb
og antal). Google Tag Manager, og dermed GA4 og Meta, indlæses kun efter et ja i cookiebanneret.
Bookes der, før den besøgende har svaret, venter bookingen og sendes lige efter et ja på samme
sidevisning. Inde i kalenderen kører ingen kode fra Google eller Meta.

- **Hvor:** Indstillinger → Tekster og skabeloner → "Booking - Gennemført - Google Ecommerce - Tag
  manager" (hele `gennemfoert-maaling.html`) og "Booking - Gennemført (side 5) - Bund" (hele
  `gennemfoert-bund-data.html`, tom før 7/12-2026). Dansk, engelsk og norsk har samme indhold. Editoren
  er kildekode; markér alt i hvert sprogfelt og erstat det. Mangler et sprog, bliver bookinger på
  det sprog ikke målt.
- **Skal være slået til:** Indsætningskoder → "default booking" (den, fillox.dk bruger) → "Google
  Ecommerce" slået til med version "Google Tag manager". Ellers viser Gecko ikke teksten.
- **Læg ikke** GTM, Google Analytics eller Meta Pixel ind i Geckos header eller andre tekster.
  Kalenderen har intet cookiebanner, så det ville måle uden samtykke og tælle bookinger to gange.
- **Modtagere:** scriptet sender kun til `https://fillox.dk`, `https://www.fillox.dk` og
  `https://fillox-dk.netlify.app` (til test). Får sitet en ny adresse, skal listen i filen rettes
  og sættes ind i Gecko igen.
- **Beløbet:** Geckos e-handelskoder (`[GAEcommerceTransactionTotal]`, produktlinjerne) viser kun
  det, der er betalt online. Uden onlinebetaling er de 0 og uden ydelser (set på tre rigtige
  bookinger 7/12-2026, fx en tid til 999 kr., der kom som 0 kr.). Bookingens egne koder fra Geckos
  guide "Erstatningskoder: Booking" (`[servicesTotalPrice]`, `[PRIS]`, `[YDELSEID]`,
  `[servicePrice]`, `[BOOKINGID]`) udfylder Gecko ikke i e-handelsteksten (heller set 7/12-2026).
  De står derfor skjult i **"Booking - Gennemført (side 5) - Bund"** (`gennemfoert-bund-data.html`,
  kode-editor, alle tre sprog), og scriptet læser dem, når siden er indlæst. Fjerde testbooking
  (B6707124, 999 kr.): `[YDELSEID]` og `[servicePrice]` kom med (ydelse 66148, 999 kr.), men
  `[servicesTotalPrice]` gav "0,00". Beløbet er derfor det første beløb over 0 af: samlet pris,
  `[PRIS]`, ydelsernes pris × antal, onlinebetaling (ellers 0).
- **Meta:** Meta har selv begrænset hændelsen "Purchase" for pixel 1769395847939325
  (pixelens konfiguration hos Meta: `restrictedEventNames: ["Purchase"]` og "Protected Data
  Mode", set 7/12-2026; Metas regler for sundhedsvirksomheder). Pixlen undertrykker derfor
  bookingen i browseren ("You are attempting to send a restricted event"); PageView kommer
  igennem. Se det i Meta Events Manager under pixlen. Det skal ikke omgås (fx med et andet
  hændelsesnavn). GA4 får alle bookinger.
- **Test:** sig ja til Statistik på fillox.dk, book en tid via fillox.dk/booking, og se bookingen
  som `purchase` i GA4 → Rapporter → Realtid (eller DebugView). Aflys tiden bagefter.
- **Fortryd:** sæt teksten fra `original/gecko-tekster-2026-12-07.json` ind igen (eller "Nulstil
  tekst" for Geckos standard). Så måles bookinger ikke.
- **"Alle sider - Skabelon"** indeholdt to gamle `<noscript>`-linjer med GTM-5JMDCX4G og
  GTM-K388CKJQ, som kun virkede uden JavaScript. De er fjernet 7/12-2026; teksten er nu kun
  `[GECKOONLINESYSTEM]` på alle sprog (før: `original/gecko-tekster-2026-12-07.json`).
- **Historik:** indtil temaet erstattede headeren, indlæste kalenderen GTM-K388CKJQ, hvis eneste
  tag sendte bookingen videre til siden. Med temaet forsvandt GTM-koden, og bookinger blev ikke
  målt, indtil denne tekst kom ind 7/12-2026.

## Filer

| Fil | Indhold |
|---|---|
| `indsaet-i-gecko.html` | Det, der indsættes i Gecko (bygget af kilden med `npm run gecko:paste`). |
| `fillox-booking-theme.css` | Kilden med kommentarer, der forklarer hver sektion. |
| `gennemfoert-maaling.html` | Teksten til "Booking - Gennemført - Google Ecommerce - Tag manager" (se "Måling af bookinger"). |
| `gennemfoert-bund-data.html` | Teksten til "Booking - Gennemført (side 5) - Bund": bookingens pris og ydelses-id, skjult, til scriptet. |
| `original/gecko-tekster-2026-12-07.json` | Geckos to tekster, som de var før 7/12-2026 (til at fortryde). |
| `preview/` | Skærmbilleder af den rigtige booking med temaet: desktop 1280 px (vist i 75 %), mobil 390 px, 350 og 280 px (så bred er bookingen inde på fillox.dk på en telefon på 390 og 320 px) og fillox.dk/booking. `11-...-simuleret` viser antal-vælgeren (Geckos egen kode, som normalt er skjult) og et rabatkodefelt bygget efter Geckos mønster, uden for den rigtige formular. Opdateret med det nye tema i oktober 2026: trin 1, log ind og Ny kunde er taget på den rigtige booking; trinnene efter **Videre** (uge, måned, tider, venteliste, datovælger) er gemte kopier af de rigtige sider fra 1. oktober med det nye tema, så der ikke blev valgt en ydelse i den rigtige kalender. I `3b` er "7 Dage tilbage" slået til i kopien, så begge knapper ses. **Anettes farver (11. oktober 2026):** `1-tjenester-*`, `1c`, `2`, `8`, `9` og `fillox-dk-booking-*` er taget igen på den rigtige booking med de nye farver. Billederne `3`–`7`, `10` og `11` er stadig fra før farveskiftet (plum-brun, varm creme, lyse feltkanter): kopierne af siderne efter **Videre** findes ikke længere, og vi vælger ikke en ydelse i den rigtige kalender for at tage dem igen. Layoutet er det samme; kun farverne er ændret. |

## Rettet 2/12-2026

Gennemgået mod Geckos side i dag (trin 1, Log ind, Ny kunde ved 1280, 768, 390, 350 og 280 px
bredde, uden at vælge noget i den rigtige kalender) og mod hjemmesiden, som den er nu:

- **Skrifterne** kommer fra hjemmesiden i stedet for Google Fonts. Med Googles `@import` stod hele
  bookingen tom, så længe Google var langsom (målt: over 4 sekunder uden indhold).
- **Priser** i overskriftsfarven (mørkebrun), som på /priser siden 1/12; ydelsesnavnene i normal
  vægt. Før var priserne taupe.
- **Knapper, menu og klinik-chips** i samme vægt (400) og samme hvide tekst som hjemmesidens
  knapper.
- **Videre** går hele vejen over på en telefon (før en lille knap i højre hjørne), uden de ca.
  77 px luft over den.
- **Klinik-chips** står 52 px fra hinanden på en telefon i stedet for 60 px: ydelserne starter
  ca. 40 px højere oppe.
- **Felter** som på /kontakt: pilleformede på en telefon, 59 px høje på computer; de hopper ikke
  længere 2 px, når man klikker i dem, og pilen i en rulleliste bliver ikke grå.
- **Trykflader** på mindst 44 × 44 px: afkrydsningsfeltet ved betingelserne, Google/Facebook/
  MitID-knapperne (før 28 px høje med 12 px tekst), sprogvælgeren, "i"'et ved en ydelse og
  Ugevisning/Månedsvisning.
- **"Dine oplysninger" / "Dine reservationer"** i menuen kan læses (før 2,8:1 kontrast, nu 7:1).
- **Røde Gecko-knapper** ("LÆS MERE"), log ind/log ud og den valgte visning (uge/måned) får
  temaets farver; Geckos egne regler vandt før over temaet.
- Markeret tekst er Lys Rosa, links i tekst har samme understregning som på hjemmesiden, og
  pilene ("7 Dage frem") er de samme som på hjemmesiden.
- Kunne ikke ses i dag (kræver, at man vælger en ydelse): uge-, måneds- og dagsvisning, tider,
  detaljer-formularen, venteliste, kvittering. Gå dem igennem med "Sådan tester du", når temaet
  er sat ind, på en tid langt ude i kalenderen og uden at bekræfte.

## Mails fra Gecko (4.–5/12-2026)

Geckos mails til kunderne (bekræftelse, nulstilling af kode osv.) redigeres i Gecko-admin under
**Indstillinger → Tekster og skabeloner**. Mappen [`mails/`](mails/) har dem i Fillox' udseende:
logo, plum, Figtree med Arial som reserve (de fleste mailprogrammer viser ikke webskrifter), et
kort med behandling, tid, behandler og klinik, og en knap til `fillox.dk/booking`. Kun tabeller og
`style`-attributter (ingen `<style>`-blok), så de virker i Gmail, Outlook og Apple Mail og overlever
Geckos editor. Logoet hentes fra `https://fillox.dk/brand/fillox-logo-bordeaux.png`.

Alle syv ligger i Gecko siden 5/12-2026, på dansk og engelsk (den norske tekst er urørt), og
gemt i **Kode editor**. Fil = dansk, `-en.html` = engelsk. Emnelinjerne står i tabellen.

| Fil | Skabelon i Gecko (`teksterId`) | Emne | Geckos felter i den |
|---|---|---|---|
| `bekraeftelse.html` | Booking - Bekræftende e-mail (48) | Din tid hos Fillox er bekræftet | `[BOOKINGID]`, `[NAVN]`, `[YDELSE]`, `[WEEKDAY]`, `[DATO]`, `[KLOKKEN]`, `[KALENDERNAVN]`, `[BOOKINGSERVICE_CUSTOMERGROUPDESCRIPTION]` (klinikkens beskrivelse = adressen), `[YDELSEBESKRIVELSE]`, `[bookingFirmaNavn]` |
| `paamindelse.html` | Påmindelse 1 - E-mail (55) og Påmindelse 2 - E-mail (1726) | Påmindelse om din tid hos Fillox | som bekræftelsen, men `[CUSTOMERNAME]` og ingen `[YDELSEBESKRIVELSE]` |
| `aendret.html` | Bekræftende e-mail - Booking ændret (4067) | Din tid hos Fillox er ændret | som bekræftelsen + `[CHANGEDBOOKING_FROMDATE]`, `[CHANGEDBOOKING_FROMTIME]`, `[CHANGEDBOOKING_FROMCALENDARNAME]` (den gamle tid) |
| `aflyst.html` | Bekræftende e-mail - Booking slettet (553) | Din tid hos Fillox er aflyst | `[BOOKINGID]`, `[NAVN]`, `[YDELSE]`, `[WEEKDAY]`, `[DATO]`, `[KLOKKEN]`, `[KALENDERNAVN]`, `[bookingFirmaNavn]` |
| `nulstil-adgangskode.html` | Safetycode - Email - Customer (5178), mailen fra "Glemt kode?" | Nulstil din adgangskode hos Fillox | `[NAVN]`, `[FIRMANAVN]`, `[safetyCode]` |
| `kode.html` | Popup kode - E-mail m. kode ifbm. kundeopret online (36) | Din kode til booking hos Fillox | `[NAVN]`, `[KODE]`, `[EMAIL]`, `[bookingFirmaNavn]` (engelsk: `[CUSTOMERNAME]`, `[CUSTOMERPASSWORD]`, `[CUSTOMEREMAIL]`, `[COMPANYNAME]`, som Geckos egen engelske tekst) |

Felterne for hver skabelon står i Gecko under info-ikonet øverst på skabelonens side. De gamle
tekster (dansk og engelsk, med emner) er gemt i
[`mails/original/gecko-mails-2026-12-04.json`](mails/original/gecko-mails-2026-12-04.json), så de kan
sættes tilbage.

Ikke lavet om (bruges sjældent eller er interne): bekræftelsen ved flere bookinger på én gang
("Multi Top/midt/bund"), ventelisten, "Ekstra felter ændret", "Egen kopi"-mails til klinikken og
alle SMS'er.

**Ret en mail:** filerne har ét fælles skelet, og [`mails/build.py`](mails/build.py) bygger dem alle
(`python3 integrations/gecko/mails/build.py`). Ret teksten dér, byg, og sæt filen ind i Gecko: åbn
skabelonen, vælg **Kode editor** (står den på "Visuel editor", så vælg Kode editor og gem én gang
først), markér alt i feltet, indsæt filens indhold, og gem. Den visuelle editor omskriver HTML'en,
så brug den ikke til disse mails. Felterne i firkantede parenteser skal stå præcis, som de er.

Det, der står i mailen, men kommer fra Gecko selv (ret det dér, så er det rigtigt overalt):
- **Behandlingens navn** (`[YDELSE]`): ydelsernes navne i Gecko, fx "Gratis Fillers & skinbooster
  konsultation lovpligtig forud for første behandling".
- **Klinikkens adresse** (`[BOOKINGSERVICE_CUSTOMERGROUPDESCRIPTION]`): behandlingsstedets
  beskrivelse i Gecko, i dag "City2 Shopping center, Cityringen 2. - Plan 3, 2630 Høje Taastrup".
  Hjemmesiden skriver "Cityringen 2, Plan 3, 2630 Taastrup".
- **Behandlerens navn** (`[KALENDERNAVN]`): kalenderens navn, fx "Annika - Kosmetisk sygeplejerske"
  (derfor står titlen ikke også i skabelonen; den gamle skrev "Hos kosmetisk sygeplejerkse, …").
