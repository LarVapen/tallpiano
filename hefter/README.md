# Robos hefter

Nettapp for iPad og iPhone der aktivitetsheftene løses digitalt: Tallreisen, Sudoku, Mattenøtter, Bokstavreisen, Kryssord, Fargereisen og Mini-heftene for de minste.

**Adresse:** https://larvapen.github.io/tallpiano/hefter/
Åpne i Safari, trykk Del og velg «Legg til på Hjem-skjerm». Etter første åpning virker appen uten nett.

## Valg
- Trykk og dra der det finnes fasit (sjekkes med en gang), finger eller Pencil der barnet skal spore, tegne og fargelegge.
- Én oppgave om gangen. Ingen tidtaking. Feil svar gir «prøv igjen», og etter to forsøk kan barnet få hjelp.
- Navn, svar og tegninger lagres bare på enheten. Ingenting sendes noe sted.
- Vurdert og valgt bort: PDF-sidene med penn oppå (ingen retting, for lite på iPhone) og App Store-app (krever Mac eller skybygging og årsavgift).

## Filer
- `books.js` innholdet i heftene, `data.js` genererte oppgaver, `art.js` bilder, `app.js` motoren, `style.css` utseende.
- `sw.js` gjør at appen virker uten nett. **Øk `V` ved hver endring**, ellers får enhetene ikke den nye utgaven.
- Nye sider legges sist i et hefte: framdriften lagres på sidenummer.
- `verktoy/gen_puzzles.py` gjenskaper sudoku, mattenøtter og kryssord med samme frø som i papirheftene.
- `verktoy/make_art.py` henter bildene ut av PDF-heftene. `verktoy/check.js` regner over fasiten, `verktoy/test.py` løser alle oppgavene på skjermen, og `verktoy/layout.py` finner elementer som ligger oppå hverandre. Kjør alle tre før push.

Skriftene Lilita One, Andika og Baloo 2 er lisensiert under SIL Open Font License 1.1.

## Opplesning

Robo leser fra ferdig innspilte klipp: `lyd.js` kobler tekst til fil i `lyd/`. Stemmen i enheten brukes bare hvis et klipp mangler.
Når en tekst er ny eller endret: kjør `verktoy/tekster.py` (finner tekster uten klipp) og `verktoy/lag_lyd.py` (spiller inn det som mangler, hører gjennom og velger beste forsøk). Fart og pauser står øverst i `lag_lyd.py`.
Stemmen er laget med VoxCPM2 (Apache 2.0) ut fra en beskrivelse, ikke et opptak av en ekte person. `verktoy/stemme/robo.flac` er referansen som gjør at nye klipp får samme stemme.
