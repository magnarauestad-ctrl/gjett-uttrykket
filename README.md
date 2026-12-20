# Gjett uttrykket

En mobiltilpasset lagspill-prototype. Lagene forklarer og gjetter på tur; laget som bruker minst samlet tid på alle rundene, vinner.

## Spille

Kjør en lokal webserver fra denne mappen (ES-modulene kan ikke åpnes direkte som en `file://`-side):

```sh
python3 -m http.server 8000
```

Gå deretter til `http://localhost:8000`. På mobil kan appen installeres fra nettleserens meny når den er publisert over HTTPS. Nettappen kan brukes uten nett etter første innlasting.

Velg 2–6 lag ved å legge til eller fjerne lagnavn, og velg 1–20 runder per lag. Hvert lag får like mange turer. Når laget er klart, trykker forklareren «Trekk uttrykk og start tiden». Klokka går mens laget gjetter; trykk «Riktig» først når hele frasen er sagt nøyaktig, inkludert sted og riktig rekkefølge. Tiden for turen legges til lagets samlede tid. «Nytt uttrykk» trekker et annet uttrykk uten å stoppe eller nullstille klokka. Etter hver fullførte tur går spillet videre til neste lag. Når alle har spilt alle rundene, vinner laget med kortest samlet tid.

## Uttrykksbibliotek

Biblioteket administreres på en egen side via **Åpne biblioteket**. Det inneholder som standard 27 personer/figurer, 40 aktiviteter og 38 steder — over 41 000 mulige kombinasjoner. Legg til eller fjern valg i hver liste; appen setter sammen fraser fra de tre listene. Den samme kombinasjonen trekkes ikke på nytt før mulighetene er brukt opp. Eldre lagrede bibliotek får de nye standardvalgene automatisk én gang, uten at egne valg eller tidligere slettinger av gamle standardvalg blir overskrevet.

Illustrasjoner genereres lokalt som SVG-er når et nytt valg legges til og når et uttrykk trekkes. Appen bruker gjenkjente symboler når den finner et passende, ellers lager den en enkel standardillustrasjon med farger valgt fra teksten. Dette krever ikke AI-konto eller nettforbindelse. De automatiske symboltreffene er enkle; personlige figurer eller ord som ikke gjenkjennes, får en mer generell illustrasjon.

Bibliotek, lagnavn og antall runder lagres automatisk i nettleserens lokale lagring. De er tilgjengelige fra begge appsidene i samme nettleser på samme adresse, men synkroniseres ikke til andre enheter. Hvis nettleserens lagrede nettstedsdata slettes, forsvinner også oppsettet. Ingen konto eller nettverkstilkobling er nødvendig for selve spillet.

## Tester

Kjør logikktestene med:

```sh
node --test game-logic.test.mjs
```
