# Jakthund

Norsk mobilapp for å kartlegge en jakthund, få en ukeplan og loggføre økter. Appen forklarer hva dere bør gjøre neste gang, og hvorfor.

## Åpne på mobilen

1. Åpne https://jon98764.github.io/jakthund/ i Safari (iPhone) eller Chrome (Android).
2. Legg den på hjemskjermen: «Del» og «Legg til på Hjem-skjerm» på iPhone, eller menyen og «Installer app» på Android.
3. Åpne den fra hjemskjermen **før** du legger inn hunden. På iPhone deles ikke data mellom Safari og appen på hjemskjermen.
4. Etter første åpning virker den uten dekning.

## Kjør på egen maskin

Krever Python (eller en annen enkel webserver). Kjør `python -m http.server 8080` i mappen, og åpne http://localhost:8080. Testene kjøres med `node --test`.

## Test som ny bruker

Åpne appen i et privat vindu eller en ny nettleserprofil. Du kan også velge Hund → «Slett alt og start på nytt», men da forsvinner alt.

## Hvor ligger dataene?

Bare i nettleseren på enheten. Ingenting sendes ut. Under «Hund» kan du lagre og hente en sikkerhetskopi.

## Oppdatere appen

Åpne appen med dekning, lukk den helt og åpne den på nytt. Det du har lagret, blir værende.

## Filene

| Fil | Innhold |
| --- | --- |
| `js/innhold.js` | Spørsmål, øvelser, vilt og jakttider. Kan gjennomgås av en instruktør. |
| `js/tips.js` | Generelle tips. Kan gjennomgås av instruktør og veterinær. |
| `js/regler.js` | Regler for vurdering, ukeplan og neste steg. Grensene står øverst. |
| `js/app.js` | Skjermene |
| `js/lager.js` | Lagring og kontroll av sikkerhetskopi |
| `sw.js` | Bruk uten dekning. Øk `VERSJON` når appen endres. |
| `test/` | Automatiske tester av reglene |

## Utkast og gjenstår

- Alt faginnhold er utkast og må gjennomgås av en instruktør. Det gjelder også grensene for alder, belastning og opprykk.
- Bare «Drivende jakthund» har full kartlegging. Andre hovedmål har et begrenset tilbud.
- Blodspor har enkel logg, ikke progresjonsplan. Ettersøk er ikke med ennå.
- «Mine steder» har ikke kart eller GPS.
- Fritekst lagres som notat og tolkes ikke.
- Konto, synkronisering, påminnelser og GPS er ikke med.
- Jakttider og regler er sjekket mot Lovdata 1. januar 2027. Jakttidene gjelder til 31. mars 2028.
