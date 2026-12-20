# Gjett uttrykket

En mobiltilpasset lagspill-prototype. Lagene forklarer og gjetter på tur; laget som bruker minst samlet tid på alle rundene, vinner.

## Spille

Kjør en lokal webserver fra denne mappen (ES-modulene kan ikke åpnes direkte som en `file://`-side):

```sh
python3 -m http.server 8000
```

Gå deretter til `http://localhost:8000`. På mobil kan appen installeres fra nettleserens meny når den er publisert over HTTPS. Nettappen kan brukes uten nett etter første innlasting.

Velg 2–6 lag ved å legge til eller fjerne lagnavn. Trykk på et lagnavn i listen for å endre det. Velg også 1–20 runder per lag. Hvert lag får like mange turer. Når laget er klart, trykker forklareren «Trekk uttrykk og start tiden». Klokka går mens laget gjetter; trykk «Riktig» først når hele frasen er sagt nøyaktig, inkludert sted og riktig rekkefølge. Tiden for turen legges til lagets samlede tid. «Nytt uttrykk» trekker et nytt uttrykk uten å stoppe eller nullstille klokka, og prøver å unngå de samme personene, aktivitetene og stedene som nettopp er brukt. Underveis vises rundestatus, mens samletidene først avsløres i resultatet. Etter hver fullførte tur går spillet videre til neste lag. Når alle har spilt alle rundene, vinner laget med kortest samlet tid.

I oppsettet kan dere velge om barn, ungdom eller voksne spiller. Merk bibliotekvalg med en aldersgruppe på bibliotekssiden; valg merket «Alle aldre» er alltid med. Uten valgte grupper brukes hele biblioteket.

I oppsettet under **Skjerm og tilgjengelighet** kan dere slå på større tekst, høyere kontrast og redusert bevegelse. Spillvisningen viser samlet rundefremdrift, skjuler hjelpetekst mens klokka går og forsøker å holde skjermen våken der nettleseren støtter det. Hvis skjermvåken-funksjonen ikke er tilgjengelig, vises en melding.

Under **Lyd og varsler** kan spilllydene og tidspresslyden slås av hver for seg. Korte toner genereres lokalt i nettleseren med Web Audio; tidspresslyden starter etter 20 sekunder og kommer gradvis oftere. Lydene krever at nettleseren tillater lyd etter en brukerhandling.

## Uttrykksbibliotek

Biblioteket administreres på en egen side via **Åpne biblioteket**. Standardlisten inneholder 89 navngitte personer og figurer, 76 aktiviteter og 74 steder — 500 536 mulige kombinasjoner. Legg til eller fjern valg i hver liste; appen setter sammen fraser fra de tre listene. Den samme kombinasjonen trekkes ikke på nytt før mulighetene er brukt opp. Appen husker også de siste 18 uttrykkene på enheten og prøver å unngå at person, aktivitet eller sted går igjen fra spill til spill. Hvis et lite eller aldersfiltrert bibliotek ikke har nok alternativer, lempes begrensningen gradvis. Merk hvert valg som «Alle aldre», «Barn», «Ungdom» eller «Voksne» for å tilpasse spillet til gruppen. Nye standardvalg legges til ved oppgradering uten å fjerne egne tilpassede valg.

Trykk **Bilde** ved et bibliotekvalg for å velge et bilde fra enheten. Bildet skaleres ned og lagres lokalt sammen med oppsettet, og brukes både i biblioteklisten og på uttrykkskortet. Du kan for eksempel lage et bilde i Gemini, laste det ned og velge filen her. Direkte Gemini-generering er ikke koblet til; det ville kreve en sikker backend for API-nøkkelen.

Illustrasjoner genereres lokalt som SVG-er når et nytt valg legges til og når et uttrykk trekkes. Appen bruker gjenkjente symboler når den finner et passende, ellers lager den en enkel standardillustrasjon med farger valgt fra teksten. Opplastede bilder begrenses til 480 piksler og komprimeres før de lagres i nettleseren. Dette krever ikke AI-konto eller nettforbindelse.

Bibliotek, bilder, aldersmerking, aldersfilter, lagnavn og antall runder lagres automatisk i nettleserens lokale lagring. De er tilgjengelige fra begge appsidene i samme nettleser på samme adresse, men synkroniseres ikke til andre enheter. Hvis nettleserens lagrede nettstedsdata slettes, forsvinner også oppsettet. Ingen konto eller nettverkstilkobling er nødvendig for selve spillet. Grensesnittet bruker et mørkt tema med fargerike, rolige bakgrunnsdetaljer.

Appikonet brukes i nettleserfanen og på hjemskjermen når nettappen installeres. iPhone/iPad får et eget 180 × 180 PNG-ikon via `apple-touch-icon`; Android og andre nettlesere bruker SVG-ikonet fra manifestet.

## Tester

Kjør testene med:

```sh
node --test
```
