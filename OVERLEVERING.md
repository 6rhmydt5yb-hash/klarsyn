# Overlevering – Klarsyn

Sist oppdatert: 20. desember 2026, sen kveld
Les dette først i en ny økt. Forbedringslisten ligger i `FORBEDRINGER.md`.

## Oppgaven
Klarsyn er en «anti-brainrot»-versjon av Instagram: en mobilvennlig læringsfeed på norsk. Hvert kort starter med et spørsmål man gjetter på, før kortet snur seg og forklarer. Nye kort skrives av Google Gemini med brukerens egen gratis API-nøkkel.

Eier: Sebastian, som setter retning og mål, men har lite teknisk erfaring. Han ønsker norsk, små steg, korte forklaringer i klartekst og én klar anbefaling om gangen.

## Status nå
- **Appen virker og er ute:** https://6rhmydt5yb-hash.github.io/klarsyn/ (GitHub Pages fra `main`, rotmappen). Hver endring som lagres på `main` ligger ute etter omtrent et minutt.
- **Mobiltest 20. des.:** Sebastian syntes appen ikke var gripende, og at det føltes som et tiltak å begynne å lese. Han ville ha det mer visuelt. Etter en skisse med fem varianter valgte han **A (fullskjerm-foto) med C (stort tall) som reserve.**
- **Versjon 3 er bygget** på grenen `claude/vigilant-lovelace-mhvt0l`, men **ikke lagt på `main`** og dermed ikke publisert. Den inneholder bilder, svaret først og streak-rad.
- **Sist testet:** 20. desember, med `node test/smoke.js`, med falsk Gemini og falsk Wikipedia. Ingen feil, og all tekst får plass. Jeg tok også skjermbilder med ekte Wikimedia-bilder.
- **Ikke testet:**
  - ekte kall til Wikipedia, som er sperret fra skyøkten
  - om Gemini velger artikler som faktisk har gode bilder
  - ekte Gemini med de nye feltene
  - mobil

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
- **Bilde (versjon 3):** Gemini foreslår en engelsk Wikipedia-artikkel i feltet `image`. Appen henter hovedbildet fra `en.wikipedia.org/api/rest_v1/page/summary/…`. Bildet lagres på kortet som `img` (`src`, `small`, `page`), og kortet merkes `imgTried`. SVG-bilder, som kart og logoer, hoppes over. Mangler bildet, eller feiler det, vises `big` (stort tall), og ellers fargeovergangen. Teksten «Bilde: Wikipedia» lenker til artikkelen.
- **Baksiden (versjon 3):** svaret først (`answer`), med overskriften som liten etikett, deretter `body` på cirka 2 setninger. «Visste du at» ligger bak et trykk. Eldre kort uten `answer` vises som før.
- **Streak-rad** øverst i feeden: flamme, antall dager og de siste sju dagene.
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
- **Hvert kort fra Gemini:** `category`, `topic`, `hook`, `title`, `answer`, `body`, `image`, `big`, `fact`, `quiz`.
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
- **Mer visuelt:** variant A (fullskjerm-foto fra Wikipedia) med C (stort tall) som reserve. Video og AI-bilder er valgt bort inntil videre.
- **Bestemt, men ikke bygget:** vanskeligere quiz og små lydeffekter.

## Kjente begrensninger og fallgruver
- **Fra en skyøkt** når man ikke `*.github.io`, så den publiserte siden kan ikke sjekkes derfra. GitHubs API for Pages er også sperret. Innstillinger for Pages må Sebastian endre selv.
- **Den gamle private siden på claude.ai** (Klarsyn, laget før GitHub) kan ikke kalle Gemini, fordi slike sider blokkerer kall til andre nettsteder. Den brukes ikke lenger. Sebastian har ikke bedt om at den slettes.
- **Bilder:** Wikipedia-bildene har ulike lisenser. Appen viser bare «Bilde: Wikipedia» med lenke, ikke fotograf og lisens. Det holder til privat bruk, men må forbedres før appen deles med andre.
- **Fakta fra Gemini** kan inneholde feil. Teksten vi sender ber om godt dokumenterte fakta, men det er ingen kontroll i etterkant.
- **Gemini-nøkkelen** lagres per enhet. Den må legges inn på hver telefon eller nettleser.

## Hvordan vi jobber
- Sebastian tester på mobilen, og helst på Mac når vi jobber sammen.
- Vi samler funn i `FORBEDRINGER.md`, velger 3–5 og bygger dem i én runde.
- Kjør `node test/smoke.js` før hver lagring på `main`, og si tydelig hva som er testet og hva som ikke er det.
- **Spør før:** nye kostnader, publisering til nye steder, sletting, eller å bytte bort Gemini.

## Neste tillatte handling
1. Når Sebastian godkjenner det, flettes grenen inn i `main` og publiseres.
2. Sebastian tester på mobilen. Viktigste spørsmål: får han lyst til å scrolle, og hvor ofte mangler kortene bilde?
3. Deretter bygges vanskeligere quiz og lydeffekter. Hvis det fortsatt føles tungt, vurderes variant D (stories).
