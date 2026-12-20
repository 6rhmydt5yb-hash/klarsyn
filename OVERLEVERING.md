# Overlevering – Klarsyn

Sist oppdatert: 20. desember 2026, kveld
Les dette først i en ny økt. Forbedringslisten ligger i `FORBEDRINGER.md`.

## Oppgaven
Klarsyn er en «anti-brainrot»-versjon av Instagram: en mobilvennlig læringsfeed på norsk. Hvert kort starter med et spørsmål man gjetter på, før kortet snur seg og forklarer. Nye kort skrives av Google Gemini med brukerens egen gratis API-nøkkel.

Eier: Sebastian, som setter retning og mål, men har lite teknisk erfaring. Han ønsker norsk, små steg, korte forklaringer i klartekst og én klar anbefaling om gangen.

## Status nå
- **Appen virker og er ute:** https://6rhmydt5yb-hash.github.io/klarsyn/ (GitHub Pages fra `main`, rotmappen). Hver endring som lagres på `main` ligger ute etter omtrent et minutt.
- **Sist testet:** 20. desember, med `node test/smoke.js`. Ingen feil, og all tekst får plass i kortene.
- **Ikke testet:** ekte kall til Gemini (testen bruker et falskt svar) og hvordan appen føles på en ekte mobil.
- **Neste steg venter på Sebastian:** han skal teste appen i rundt 10 minutter på mobilen med sin egen Gemini-nøkkel og sende funn (stikkord og skjermbilder).

## Det som er bygget
Alt ligger i `index.html`: HTML, CSS og JavaScript i én fil, uten rammeverk og uten byggesteg.
- **Feed:** kort i 4:5 med glatt vertikal scrolling.
- **Seks startkort,** ett per kategori: Psykologi, Historie, Økonomi, Teknologi, Naturvitenskap og Filosofi.
- **Spørsmålet først:** hvert kort har en forside med fire typer spørsmål:
  - `tf` (Sant eller usant?)
  - `number` (Gjett tallet)
  - `which` (Hva tror du?)
  - `poll` (Hva mener du?, uten fasit)
- **Når man svarer:** «Riktig!», «Bom!» eller «Notert.» vises over kortet. Så snur kortet seg (3D), og baksiden viser hvordan gjetningen gikk. «Bare vis meg svaret» hopper over spørsmålet.
- **Baksiden:** kategori, overskrift, forklaring på 3–4 setninger og «Visste du at…».
- **Lært:** dobbelttrykk på baksiden eller trykk «Lært». Da kommer et gullstempel, og dagens teller øker.
- **Bokmerke:** lagrer kortet varig. «Test meg» åpner en quiz med tre alternativer og gir svar med en gang.
- **Fire faner:** Feed, Temaer (filtrerer feeden og styrer hva Gemini skriver), Lagret og Fremgang.
- **Fremgang viser:**
  - lærte kort i dag mot et dagsmål på 5
  - totalt antall lærte kort
  - streak og beste streak
  - treff på quizen
  - «Magefølelse», altså treff på gjetningene
  - beste rekke med riktige gjetninger
  - de siste sju dagene og antall lærte kort per tema
- **Innstillinger (tannhjulet):** Gemini-nøkkel, foretrukne temaer og nullstilling, som krever to trykk fordi `confirm()` blokkeres i innebygde visninger.
- **Utseende:** mørkt og redaksjonelt. Overskrifter i Instrument Serif, brødtekst i Geist og små etiketter i Geist Mono. Hver kategori har sin egen gradient. Bunnmenyen er frostet glass, og man kan sveipe sidelengs mellom fanene.

## Teknisk
- **Gemini:** `POST https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`
  - Nøkkelen sendes i headeren `x-goog-api-key`.
  - Svaret er strukturert JSON gitt av `responseSchema`.
  - `thinkingBudget: 0`, slik at svaret kommer raskere.
- **Hvert kort fra Gemini:** `category`, `topic`, `hook`, `title`, `body`, `fact`, `quiz`.
  - `sanitize()` sjekker alt og fjerner gjentakelser, både av emner du har sett og av titler i feeden.
  - Er `hook` ugyldig, vises kortet uten spørsmål i stedet for å feile.
- **Unngå gjentakelser:** de siste 150 emnene sendes med til Gemini som en liste over emner den ikke skal bruke.
- **Lagring i localStorage:** alle nøkler har prefikset `klarsyn.`:
  - `key`, `topics`, `feed`, `saved`, `learned`, `seen`, `counter`, `stats`, `guesses`
  - Behold disse nøklene ved endringer, ellers forsvinner fremgangen til brukeren.
- **Gamle data:** når appen starter, får lagrede startkort fra versjon 1 spørsmålet sitt fra `SEED`.
- **Test:** `node test/smoke.js` bruker Playwright med Chromium, et falskt Gemini-svar og en emulert iPhone 13. Skjermbildene havner i `test/out/`.

## Beslutninger Sebastian har godkjent
- Én HTML-fil, mørkt design, Gemini som AI-kilde og norsk innhold.
- Hvert kort starter med et spørsmål, fordi det gir en grunn til å stoppe opp og fordi det å gjette først gjør at man husker bedre.
- Prosjektet ligger i et offentlig GitHub-repo med GitHub Pages, og det er gratis. Nøkkelen ligger aldri i koden.
- To endringer er bestemt, men **skal ikke gjøres ennå.** Sebastian vil samle flere forbedringer først:
  1. Vanskeligere quiz.
  2. Synlig streak øverst, som en rad med dager.

## Kjente begrensninger og fallgruver
- **Fra en skyøkt** når man ikke `*.github.io`, så den publiserte siden kan ikke sjekkes derfra. GitHubs API for Pages er også sperret. Innstillinger for Pages må Sebastian endre selv.
- **Den gamle private siden på claude.ai** (Klarsyn, laget før GitHub) kan ikke kalle Gemini, fordi slike sider blokkerer kall til andre nettsteder. Den brukes ikke lenger. Sebastian har ikke bedt om at den slettes.
- **Fakta fra Gemini** kan inneholde feil. Teksten vi sender ber om godt dokumenterte fakta, men det er ingen kontroll i etterkant.
- **Gemini-nøkkelen** lagres per enhet. Den må legges inn på hver telefon eller nettleser.

## Hvordan vi jobber
- Sebastian tester på mobilen, og helst på Mac når vi jobber sammen.
- Vi samler funn i `FORBEDRINGER.md`, velger 3–5 og bygger dem i én runde.
- Kjør `node test/smoke.js` før hver lagring på `main`, og si tydelig hva som er testet og hva som ikke er det.
- **Spør før:** nye kostnader, publisering til nye steder, sletting, eller å bytte bort Gemini.

## Neste tillatte handling
Vent på Sebastians testfunn. Legg dem inn i `FORBEDRINGER.md`, foreslå de 3–5 viktigste og bygg dem når han godkjenner. Ta med de to endringene som allerede er bestemt.
