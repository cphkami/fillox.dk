# Search Console-analyse 8/12-2026

**Status: udkast til ejeren.** Data: Search Console for fillox.dk (domæne-ejendom), kun 4.–6/12-2026 (ejendommen er oprettet 5/12), 2.240 visninger, 147 klik, 441 søgninger. Ejerens filter for lange søgninger (`^\S+(\s+\S+){4,}$`) gav 24 søgninger, 54 visninger, 0 klik. Rapporten "Generativ AI-funktioner": 214 visninger, 4 klik. Rådata: scratchpad `gsc/` (ikke i repoet). Analysen: tre spor (lange/AI-søgninger, søgninger på position 4–20, gamle adresser), hvert tjekket af en skeptiker mod data og sitets regler.

## Kort fortalt

Search Console har kun 3 dages data (4.–6/12, lige efter lanceringen: 2.240 visninger, 147 klik). Hvert enkelt tal er derfor usikkert, og det sikre er de strukturelle huller. Redirects og sitemaps er i orden: ingen 404, altid ét hop, og begge sitemaps blev sendt ind 5/12, så de skal ikke sendes ind igen. Tre rettelser giver mest: en FAQ på filler-oversigten (den gamle FAQ-side sender dertil), ordet 'PRP' på PRF-siden og et direkte prissvar på lip filler. Mange af de lange spørgsmål ligner testkørsler fra et værktøj, ikke kunder.

## Ændringer på sitet (udvikleren)

### 1. Tilføj 'Ofte stillede spørgsmål' med 5 spørgsmål på /behandlinger/fillers, efter 'Læs mere om fillers' og før booking-båndet (samme rækkefølge som på behandlingssiderne).

Tilføj 'Ofte stillede spørgsmål' med 5 spørgsmål på /behandlinger/fillers, efter 'Læs mere om fillers' og før booking-båndet (samme rækkefølge som på behandlingssiderne).

To nye spørgsmål:
- 'Hvem udfører filler hos Fillox?' → 'Vores kosmetiske sygeplejersker og Tom Haugland, vores ansvarlige læge. Tear trough og næsekorrektion udføres kun af Tom.'
- 'Hvad koster filler?' → 'Lip filler fra 999 kr. Kindben, kæbelinje, hage og linjer og folder koster 1.699 kr for op til 1 ml. Konsultationen er gratis.' Beløbene hentes fra content/prices.ts.

Tre eksisterende svar genbruges ordret: fillerFaq.longevity(`${LIPS_LAST} ${CHEEKS_JAW_LAST}`), fillerFaq.sideEffects og fillerFaq.aftercare.

Ikke med:
- fillerFaq.pain, fordi check:market regel 18 afviser 'lidocain' uden for en behandlingsside.
- FAQPage-markup, fordi tre af svarene allerede står på behandlingssiderne og markup næppe giver rich results. Værdien er den synlige tekst, som Googles AI kan citere.

- **Hvor:** content/treatments.ts (eksportér fillerFaq, LIPS_LAST, CHEEKS_JAW_LAST); content/pages/fillers.ts (nyt felt faq); app/behandlinger/fillers/page.tsx (<FaqSection items={copy.faq} /> mellem <RelatedPosts> og <BookingBand>)
- **Hvorfor:** Alle tre analyser fandt det her uafhængigt af hinanden. Den gamle /fillers/faq-om-fillers-behandling/ havde 51 visninger, 2 klik og position 10,4, plus 8 AI-visninger og 1 af kun 4 AI-klik. Den sender (308) nu til en side uden FAQ, uden ordene sygeplejerske og læge og uden priser, og det kan Google behandle som en soft 404. Søgninger siden skal svare på:
- 'hvor kan jeg booke tid til fillers hos en læge eller sygeplejerske i københavn?' 5 visninger, position 5,0
- 'filler pris' 6 visninger, position 15,8
- 'sol efter filler' 4 visninger, position 20,8
Alberte har bedt om samme opbygning som på rynkebehandling-siden, og den har en FAQ. Sikkerhed: middel.
- **Indsats:** Mellem (ca. 1 time inkl. npm run check:market)

### 2. PRF hud, to ændringer:

PRF hud, to ændringer:

(a) Nyt spørgsmål i prfFaq, kun brugt på prf-hud, efter prfFaq.how: 'Er PRF det samme som PRP?' → 'De minder om hinanden: begge laves af en lille blodprøve fra dig selv. Ved PRP (platelet-rich plasma) tilsættes som regel et middel, så blodet ikke størkner. Ved PRF (platelet-rich fibrin) tilsættes intet. Hos Fillox bruger vi PRF.' Markér det 'TODO: copy review', indtil Alberte eller Tom har godkendt.

(b) Skift titel og H1 sammen, ellers ingen af dem:
- metaTitle → 'PRF-behandling af huden med eget blod i København'
- detail.heading → 'PRF-behandling', så H1 bliver 'PRF-behandling – hudbehandling med eget blod'

Navn, menu og prisliste forbliver 'PRF hud'. PRF hår røres ikke.

- **Hvor:** content/treatments.ts → prfFaq (ca. linje 566) og slug prf-hud (metaTitle linje 2382, detail.heading, faq ca. linje 2417)
- **Hvorfor:** PRF/PRP er den største søgeklynge uden firmanavn: 169 visninger og 7 klik. 'prp behandling' 48 visninger på position 13,6, 'prp' 28 visninger og 2 klik, 'prf' 45 visninger på position 14,4. Ordet 'PRP' står ingen steder på sitet, selv om det gamle site brugte PRP-adresser, og ingen søger på 'PRF hud'. De gamle PRF-adresser (282 visninger) sender til siden. Sikkerhed: middel for selve ordhullet, lav for effekten.
- **Indsats:** Lille (15 min) + Albertes eller Toms godkendelse

### 3. Lip filler, to ændringer:

Lip filler, to ændringer:

(a) Nyt første spørgsmål i detail.faq: 'Hvad koster lip filler?' → '0,3 ml koster 999 kr, 0,5 ml 1.199 kr, 0,7 ml 1.399 kr og 1 ml 1.599 kr. Mange starter med 0,5 ml. Prisen er den samme i alle fire klinikker, og konsultationen er gratis.' Beløbene laves med priceInText(listPrice(FILLERS, 'Lip filler · Revanesse® 0,3 ml')) osv. Bemærk, at mærkatet i prices.ts hedder '1,0 ml'.

(b) metaTitle → `Lip filler i København – pris ${from(lowestListPrice('lip-filler'))}`, som bliver til 'Lip filler i København – pris fra 999 kr · Fillox'.

Prisoverskriften 'Vælg din mængde' bliver stående, fordi den er designets.

- **Hvor:** content/treatments.ts → slug lip-filler (metaTitle linje 1044, detail.faq)
- **Hvorfor:** Lip filler-søgningerne har 169 visninger og 0 klik. Prisspørgsmålene giver ca. 25 visninger på position 5–11:
- 'lip filler pris' 10 visninger, position 6,8
- 'hvad koster lip filler' 4 visninger, position 8,0
- 'læbefiller pris' 3 visninger, position 5,3
Dertil kommer 9 visninger om 0,3, 0,5 og 1 ml. Priserne står kun som rækker, der er ingen sætning, der svarer på spørgsmålet, og titlen mangler 'pris'. Sikkerhed: lav til middel, fordi vi ikke ved, hvilken side der rangerede. Sandsynligvis var det den gamle /priser/.
- **Indsats:** Lille (15 min)

### 4. Ny meta description på forsiden: 'Fillox: æstetisk medicin ved læger og sygeplejersker i City2 Taastrup, Amager Centret, Frederiksberg og Østerbro. 4,7 på Trustpilot. Gratis konsultation.' Scoren hentes med formatDecimal(site.trustpilot.score) og kliniknavnene fra openClinics. Ingen ® (titlen har det allerede) og ingen AggregateRating-markup. Ejeren godkender teksten først.

Ny meta description på forsiden: 'Fillox: æstetisk medicin ved læger og sygeplejersker i City2 Taastrup, Amager Centret, Frederiksberg og Østerbro. 4,7 på Trustpilot. Gratis konsultation.' Scoren hentes med formatDecimal(site.trustpilot.score) og kliniknavnene fra openClinics. Ingen ® (titlen har det allerede) og ingen AggregateRating-markup. Ejeren godkender teksten først.

- **Hvor:** content/pages/home.ts → meta.description (linje 37)
- **Hvorfor:** Forsiden er den side med flest AI-visninger (91 visninger, 1 klik) og har 33 visninger fra lange søgninger på position 2,3. Spørgsmål af typen 'er fillox god til …' ligger allerede på position 1,0–1,2. Det, der mangler, er snippet-teksten: den nuværende ('Hos Fillox får du trygge, professionelle behandlinger …') nævner hverken sted, score eller gratis konsultation. Sikkerhed: lav.
- **Indsats:** Lille (10 min)

### 5. To korte tekstrettelser, med kliniknavnene hentet fra openClinics:

To korte tekstrettelser, med kliniknavnene hentet fra openClinics:
(a) Intro på /booking: 'Vælg klinik (City2 i Taastrup, Amager Centret, Frederiksberg eller Østerbro), behandling og tidspunkt i kalenderen herunder. Du starter altid med en konsultation.'
(b) Intro på /priser: tilføj 'Priserne er de samme i alle fire klinikker.' Det står allerede på /klinikker. Tilføj det kun til introShort, hvis det stadig passer på mobil.
Indtil videre kommer der ikke kliniklinjer på alle behandlingssider.

- **Hvor:** content/layout.ts → booking.intro (linje 272); content/prices.ts → pricesPage.intro (linje 430) og evt. introShort
- **Hvorfor:** Områdenavne i søgningerne: Amager 31 visninger fordelt på 9 søgninger, Taastrup/City2 12, Frederiksberg 9, Østerbro 5. Kun rynkebehandling-siden nævner områderne i selve teksten. /priser/ har 12 visninger fra lange søgninger på position 4,7, og /booking/ har 12 AI-visninger. Sikkerhed: lav, fordi en del af Amager-spørgsmålene ligner testkørsler.
- **Indsats:** Lille (10 min)

### 6. Linjer og folder: lad første sætning i about[0] lyde 'Nasolabiale folder (også kaldet nasolabiale linjer) og marionetlinjer opstår ofte, når ansigtet mister volumen med alderen.' Lead, titel og H1 bliver uændrede. Stavemåden 'marionettelinjer' bruges ikke, fordi prislisten skriver 'Marionetlinjer'. Alberte godkender sætningen.

Linjer og folder: lad første sætning i about[0] lyde 'Nasolabiale folder (også kaldet nasolabiale linjer) og marionetlinjer opstår ofte, når ansigtet mister volumen med alderen.' Lead, titel og H1 bliver uændrede. Stavemåden 'marionettelinjer' bruges ikke, fordi prislisten skriver 'Marionetlinjer'. Alberte godkender sætningen.

- **Hvor:** content/treatments.ts → slug linjer-og-folder → about[0]
- **Hvorfor:** 41 visninger og 0 klik. De søgende skriver 'linjer':
- 'nasolabiale linjer' 6 visninger, position 24,7
- 'marionettelinjer behandling' 6 visninger, position 20,3
- 'marionette linjer' 7 visninger, position 1,9
Siden siger kun 'nasolabiale folder' og 'marionetlinjer'; 'nasolabiale linjer' står der 0 gange. De gamle adresser (78 visninger) sender hertil. Sikkerhed: middel for ordet, lav for effekten.
- **Indsats:** Lille (5 min) + Albertes godkendelse

### 7. Blogindlægget '0,5 eller 1 ml?':

Blogindlægget '0,5 eller 1 ml?':
- Ny første sætning (body[0]): `Lip filler fås i 0,3, 0,5, 0,7 og 1 ml. Mange starter med 0,5 ml (${lipFillerPrice('0,5')}) og bygger på senere. Din behandler anbefaler mængden ved konsultationen.`
- Ny excerpt: 'Mange starter med 0,5 ml og bygger på senere. Her er, hvad der afgør mængden, og hvad 0,3–1 ml koster.'

- **Hvor:** content/blog.ts → slug 'lip-filler-0-5-eller-1-ml' → excerpt, body[0]
- **Hvorfor:** '0,5 ml eller 1 ml' har 2 visninger på position 6,0, og varianter med ml har ca. 9 visninger. Artiklen har i alt 25 visninger og 2 klik på position 8,7. Svaret ('Mange starter med 0,5 ml') kommer først under anden overskrift. Sikkerhed: lav, men ændringen er lille.
- **Indsats:** Lille (10 min)

### 8. Peg de gamle redirects /skinbooster/ejal-40 og /skinbooster/sunekos på '/behandlinger/skinbooster#ejal-40' og '/behandlinger/skinbooster#sunekos'. Det forbedrer kun oplevelsen for den besøgende; Google ser bort fra #. Øjenområdet nævnes kun i Sunekos-punktet, hvis Alberte bekræfter det.

Peg de gamle redirects /skinbooster/ejal-40 og /skinbooster/sunekos på '/behandlinger/skinbooster#ejal-40' og '/behandlinger/skinbooster#sunekos'. Det forbedrer kun oplevelsen for den besøgende; Google ser bort fra #. Øjenområdet nævnes kun i Sunekos-punktet, hvis Alberte bekræfter det.

- **Hvor:** content/redirects.ts linje 79–80
- **Hvorfor:** Den gamle Ejal 40-side havde 52 visninger og 2 klik, Sunekos-siden 28 visninger. 'ejal 40 behandling' 12 visninger på position 8,8, 'sunekos' 14 visninger på position 24,1. Ankrene findes allerede på siden. Sikkerhed: lav.
- **Indsats:** Lille (5 min)

## Til ejeren

- Search Console → URL-inspektion. Klik kun 'Anmod om indeksering', når der står 'URL'en er ikke på Google', og tag højst ca. 10 om dagen.
- Nu (sider, der ikke ændres): https://fillox.dk/ (et åbent punkt i README), /behandlinger/tear-trough, /behandlinger/profhilo, /behandlinger/naesekorrektion, /behandlere/tom, /behandlinger/microneedling.
- Når udviklerens rettelser er live: /behandlinger/fillers, /behandlinger/prf-hud, /behandlinger/lip-filler, /priser, /behandlinger/linjer-og-folder.
- Dagen efter: /behandlinger/signatur-ansigtsbehandling, /behandlinger/kindben, /behandlinger/andre-behandlingsmuligheder, /behandlinger/laser-harfjerning.
De gamle adresser skal ikke anmodes; legacy-sitemap dækker dem. Grunden: de nye sider havde 0 visninger, mens de gamle stadig fik dem (fx /priser/ 354, PRF 282, /fillers/tear-trough/ 162). 'tom haugland …' giver ca. 22 visninger på position 7–10, men /behandlere/tom har ingen.
- Google Business Profile for alle fire klinikker: skift booking-/aftalelinket fra https://fillox.dk/booking/ til https://fillox.dk/booking?klinik=city2, ?klinik=amager-centret, ?klinik=frederiksberg og ?klinik=osterbro. Tjek samtidig, at hjemmesidelinket er https://fillox.dk/. Lige nu ender hvert 'Reserve with Google'-klik på den gamle adresse med skråstreg (152 adresser, 152 visninger), og det koster en ekstra redirect. Desuden får en kunde fra Østerbro-profilen City2 forvalgt uden nogen hjælpetekst.
- Amager Centret og Østerbro: tjek, om de har en bekræftet Google Business Profile. Hvis ikke, så opret den efter SEO-PLAN Fase 4.1: samme navn som på sitet, åbningstider fra content/clinics.ts og ingen Botox-kategori eller -ydelse. Send derefter linket til kortet til udvikleren, så pinnen i content/clinics.ts kan erstattes. Amager er det område, der søges mest på (31 visninger), og 'filler amager' ligger på position 29. Lokale søgninger afgøres af profilen.
- Ret Kosmetika-profilen for City2, som viser 0/5 og gammel tekst (SEO-PLAN Fase 4.3). Googles AI bruger sådanne kilder, når nogen spørger 'er fillox god til …'.
- Svar på: kører I eller et bureau et værktøj til rank tracking eller AI-synlighed? De samme lange spørgsmål kom 3–6 gange på 3 dage, alle på position 1, og 8 søgninger ender på 'dk3'–'dk8'. Hvis ja, bruger vi dem som et fast testsæt og ikke som tal for efterspørgsel.
- Svar på: kommer trådløft tilbage? Der er reel efterspørgsel: 'trådløft' 24 visninger på position 7,9, 'hvad er et trådløft?' 9 visninger på position 7,4, i alt ca. 50 visninger på 3 dage. Hvis ja, laves en ny side med pris, og redirecten fra /tradloft peges om. Hvis nej, gør vi ingenting, og placeringen forsvinder af sig selv.
- Bekræft, at alle fire klinikker tilbyder filler. Så kan FAQ'en på /behandlinger/fillers også få spørgsmålet 'Hvor kan jeg få filler?' → 'I alle fire klinikker: City2 i Taastrup, Amager Centret, Frederiksberg og Østerbro. Priserne er de samme overalt.'
- Godkend tekster:
- Ejeren: forsidens nye meta description.
- Alberte eller Tom: svaret om PRF/PRP.
- Alberte: 'nasolabiale linjer' og eventuelt øjenområdet for Sunekos.
- Alberte: vil hun have ordet 'læbeforstørrelse' på lip filler-siden? Søgningen 'læbeforstørrelse københavn' har 8 visninger, og ordet står der 0 gange.
- Find Gecko-kalender-id'erne i Gecko admin og send dem til udvikleren (TODO i content/clinics.ts). Skift derefter de fire profillinks til /booking?geckoCalendarId=<id>, så klinikken også er forvalgt i selve kalenderen.

## Tjek igen senere

- Om ca. 2 uger (omkring 22/12): åbn Performance → Sider for perioden fra 7/12. Er de gamle adresser (/priser/, /hudforbedring/prf-behandling/, /fillers/tear-trough/, /fillers/faq-om-fillers-behandling/) afløst af de nye? Tjek også rapporten 'Generativ AI-funktioner': i dag ligger ca. halvdelen af visningerne (126 af 253) og 3 af 4 klik stadig på gamle adresser. Kør kun URL-inspektion igen på sider, der stadig mangler.
- Om ca. 4 uger (omkring 5/1-2027): kør samme regex-eksport (^\S+(\s+\S+){4,}$) igen og sammenlign søgning for søgning. Træk også en Query + Page-eksport via API eller Looker Studio (Search Console-skærmen eksporterer de to hver for sig) for søgninger uden firmanavn på position 4–20. Mål effekten af PRF/PRP, lip filler-prisen, filler-FAQ'en og linjer og folder. Fjern søgninger på 'dk3'–'dk8' og rwg_token-adresser fra opgørelsen.
- Samme tidspunkt (omkring 5/1), tjek om sider konkurrerer med hinanden:
- 'hårtab': skifter Google mellem /behandlinger/prf-har og /behandlinger/hartab-for-maend? Så får mænd-siden 2–3 egne FAQ-svar skrevet af Alberte, uden løfter om resultater.
- 'filler kæbelinje': kaebelinje mod kaebelinje-for-maend.
- 'rynkebehandling': slår blogindlægget 'Hvornår giver rynkebehandling mening?' behandlingssiden? Så linkes ordet i indlægget til behandlingssiden.
- 'lip filler' og 'lip filler pris': tager et af de tre blogindlæg over? Så linkes første 'lip filler' i hvert indlæg til siden.
- Samme tidspunkt: sammenlign områdesøgninger pr. klinik (SEO-PLAN Fase 3, punkt 0). Hvis Amager stadig fører, bygges /klinikker/amager-centret først:
- med ægte lokale fakta
- med 'rynkebehandling', aldrig mærkenavnet, i titel, H1, meta og alt-tekst
- uden Jessicas anmeldelse, fordi Alberte nu er på Frederiksberg
Først derefter kommer kliniklinjer på behandlingssiderne.
- Norske søgninger (ca. 123 visninger på position ~66, fx 'filler under øynene', 'nesekorreksjon', 'tear trough oslo') hører til fillox.no. Læs tallene for tear trough og næsekorrektion uden dem, og giv listen videre til fillox.no-projektet. Der skal ikke ændres noget på .dk, og hreflang kommer kun på tale, hvis .no får tilsvarende sider.
- Ingen handling, bare til orientering: adresser for behandlinger, I ikke tilbyder længere (/tradloft/, /morpheus8/, /medlem/, /fillers/haender/ og de gamle skinbooster-mærker), forsvinder fra Google, muligvis som soft 404. Det svarer til ca. 6,6 % af visningerne og 1,4 % af klikkene, og det er det rigtige udfald.
Bevidst fravalgt: ingen AggregateRating, intet mærkenavn i titler, H1, meta eller alt-tekst, ingen sider om Morpheus8 eller Faxe, og robots.txt skal fortsat tillade de gamle stier.
