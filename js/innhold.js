// INNHOLDSBANK – alt faglig innhold i appen ligger her.
// STATUS: UTKAST. Skal gjennomgås av en instruktør før det brukes som fasit.
// Filen kan leses og endres uten å kunne programmere: endre tekst mellom fnuttene.

export const INNHOLD_STATUS = 'Utkast';

export const HUNDETYPER = {
  drivende: 'Drivende hund',
  loshund: 'Løshund på elg og hjort',
  bandhund: 'Bandhund',
  staende: 'Stående fuglehund',
  stotende: 'Støkkende eller apporterende hund',
  treskaller: 'Spisshund på skogsfugl',
  annet: 'Annet eller vet ikke',
};

export const HOVEDMAL = {
  drivende: { navn: 'Drivende jakthund', full: true, om: 'Søk, sporarbeid, uttak, los, arbeid ved tap og tilbakekomst.' },
  storvilt: { navn: 'Hund på elg og hjort', full: false, om: 'Foreløpig bare søk, samarbeid, ro og innkalling.' },
  fugl: { navn: 'Fuglehund', full: false, om: 'Foreløpig bare søk, samarbeid, ro og innkalling.' },
  grunn: { navn: 'Grunntrening for jakthund', full: false, om: 'Samarbeid, ro, innkalling og kondisjon.' },
};

export const TILLEGGSMAL = {
  kondisjon: { navn: 'Bedre kondisjon', om: 'Flere turer og joggeøkter i bånd når det er plass i uka.' },
  blodspor: { navn: 'Blodspor', om: 'Enkel øktlogg. Full progresjonsplan kommer senere.' },
};

// driv:true = viltet er unntatt fra forbudet mot drivende hund under jakt (forskrift om utøvelse av jakt § 22).
export const VILT = {
  hare: { navn: 'Hare', driv: true, tid: '10. september–28./29. februar (til 15. mars i Troms, Finnmark og deler av Nordland)' },
  radyr: { navn: 'Rådyr', driv: true, maks41: true, tid: '25. september–23. desember der kommunen har åpnet. Voksen bukk fra 10. august, men drivende hund først fra 25. september' },
  rev: { navn: 'Rødrev', driv: true, tid: '15. juli–15. april, men drivende hund er ikke tillatt i båndtvangstiden' },
  hjort: { navn: 'Hjort', driv: true, maks41: true, tid: '1. september–23. desember der kommunen har åpnet' },
  elg: { navn: 'Elg', driv: true, maks41: true, tid: '25. september–23. desember der kommunen har åpnet (fra 1. september i Finnmark)' },
  gaupe: { navn: 'Gaupe', driv: true, tid: 'Kun innenfor fastsatt kvote og område' },
  skogsfugl: { navn: 'Skogsfugl', driv: false },
  rype: { navn: 'Rype', driv: false },
  vannfugl: { navn: 'Ender og gjess', driv: false },
  fugl: { navn: 'Annen fugl', driv: false },
  villsvin: { navn: 'Villsvin', driv: false },
  annet: { navn: 'Annet vilt', driv: false },
};

export const LENKER = [
  ['Hundeloven (båndtvang § 6, unntak § 9)', 'https://lovdata.no/dokument/NL/lov/2003-07-04-74'],
  ['Forskrift om utøvelse av jakt (drivende hund § 22)', 'https://lovdata.no/dokument/SF/forskrift/2002-03-22-313'],
  ['Jakttider 2022–2028', 'https://lovdata.no/dokument/SF/forskrift/2022-01-21-128'],
  ['Ettersøkshund, Landbruksdirektoratet', 'https://www.landbruksdirektoratet.no/nb/jakt-og-fangst/bruk-av-hund-ved-jakt/ettersokshund'],
];
export const REGLER_SJEKKET = '1. januar 2027';

// nivå: 2 = fungerer, 1 = på vei, 0 = krevende.
// «Ikke observert» og «Usikker» finnes alltid i tillegg og gir aldri et nivå.
export const FERDIGHETER = {
  sok: {
    navn: 'Søk', jakt: true,
    spor: 'Hvordan lette hunden etter vilt?', startSpor: 'Gikk hunden ut på egen hånd?',
    hjelp: 'Se etter hvor langt ut den går, og om den kommer innom deg igjen uten at du kaller.',
    valg: [
      ['egne', 'Gikk egne runder og kom innom meg', 2],
      ['varierer', 'Litt av hvert', 1],
      ['naer', 'Holdt seg nesten bare hos meg', 0],
      ['utenkontakt', 'Gikk langt ut uten å komme innom', 0],
    ],
  },
  spor: {
    navn: 'Sporarbeid', jakt: true,
    spor: 'Fulgte hunden et viltspor?',
    hjelp: 'Tegn på det er nesa mot bakken, jevn fart og samme vei som sporene går. Bakspor betyr at den går dit viltet kom fra.',
    valg: [
      ['malrettet', 'Ja, den fulgte sporet godt', 2],
      ['mister', 'Litt, men den slapp det fort', 1],
      ['bakspor', 'Den gikk feil vei på sporet (bakspor)', 0],
      ['lite', 'Nei, den brydde seg lite om sporet', 0],
    ],
  },
  uttak: {
    navn: 'Uttak', jakt: true,
    spor: 'Fikk hunden vilt på beina?',
    hjelp: 'Det betyr at viltet reiste seg eller stakk fordi hunden fant det. Dette kalles uttak.',
    valg: [
      ['ja', 'Ja, det er jeg sikker på', 2],
      ['trolig', 'Kanskje, men jeg så det ikke', 1],
      ['ikkefatt', 'Nei, den jobbet på spor uten å finne viltet', 0],
    ],
  },
  los: {
    navn: 'Los', jakt: true,
    spor: 'Hørte du los?',
    hjelp: 'Los er jevn bjeffing mens hunden forfølger vilt. En pause betyr ikke nødvendigvis at den mistet sporet.',
    valg: [
      ['jevn', 'Ja, den holdt på lenge', 2],
      ['pauser', 'Ja, med pauser, men den kom i gang igjen', 2],
      ['kort', 'Ja, men bare kort', 1],
      ['ingen', 'Nei, selv om den gikk på ferskt spor', 0],
    ],
  },
  tap: {
    navn: 'Arbeid ved tap', jakt: true,
    spor: 'Hva gjorde hunden da sporet ble borte?',
    hjelp: 'Dette kalles tap. Se om den går i ringer og leter, eller gir seg.',
    valg: [
      ['fant', 'Lette rundt og fant det igjen', 2],
      ['provde', 'Lette en stund, men fant det ikke', 1],
      ['gaopp', 'Ga seg nesten med en gang', 0],
    ],
  },
  tilbake: {
    navn: 'Tilbakekomst', jakt: true,
    spor: 'Hvordan kom hunden tilbake?',
    hjelp: 'Tenk på når den kom av seg selv, uten at du kalte.',
    valg: [
      ['selv', 'Kom selv innen rimelig tid', 2],
      ['lenge', 'Kom selv, men var lenge borte', 1],
      ['hentes', 'Måtte hentes eller peiles inn', 0],
    ],
  },
  samarbeid: {
    navn: 'Samarbeid', jakt: true,
    spor: 'Holder hunden kontakt med deg når dere er ute sammen?',
    valg: [
      ['god', 'Sjekker inn av seg selv', 2],
      ['varierer', 'Det varierer', 1],
      ['lite', 'Tar sjelden kontakt', 0],
    ],
  },
  ro: {
    navn: 'Ro', jakt: true,
    spor: 'Klarer hunden å være rolig når det skjer noe spennende?',
    valg: [
      ['rolig', 'Roer seg raskt', 2],
      ['hjelp', 'Roer seg med hjelp fra meg', 1],
      ['stresset', 'Klarer ikke å roe seg', 0],
    ],
  },
  innkalling: {
    navn: 'Innkalling', jakt: false,
    spor: 'Hva skjedde da du kalte på hunden?',
    hjelp: 'At en drivende hund ikke kommer midt i losen, er vanlig. Da finnes det et eget svar for det.',
    valg: [
      ['raskt', 'Kom med en gang', 2],
      ['flere', 'Kom etter flere forsøk', 1],
      ['ilos', 'Kom ikke, men den var i los eller på ferskt spor', 1],
      ['ikke', 'Kom ikke', 0],
    ],
  },
};

export const FERDIGHETER_FOR_MAL = {
  drivende: ['sok', 'spor', 'uttak', 'los', 'tap', 'tilbake', 'innkalling'],
  storvilt: ['sok', 'samarbeid', 'ro', 'innkalling'],
  fugl: ['sok', 'samarbeid', 'ro', 'innkalling'],
  grunn: ['samarbeid', 'ro', 'innkalling'],
};

// Øvelser. type styrer hvilke felter loggen viser:
// slipp = løs jakttrening, ovelse = øvelse hjemme eller i line, tur/jogg = kondisjon, blodspor, hvile.
// trinn = tre vanskelighetsgrader. enklere = brukes når siste forsøk var krevende.
export const OVELSER = {
  sok: {
    tittel: 'Slipp med fokus på søk', type: 'slipp', min: 60,
    mal: 'Hunden tar egne runder og kommer innom deg igjen.',
    trinn: [
      'Slipp i kjent terreng. Ferske spor er en fordel, men ikke nødvendig. Gå rolig, stopp ofte og si lite. La hunden finne ut av ting selv.',
      'Slipp i kjent terreng, men velg en ny rute. Stå stille i 5–10 minutter når hunden er ute på en runde.',
      'Slipp i nytt terreng. La hunden velge retning, og følg rolig etter.',
    ],
    enklere: 'Velg et lite, kjent område. Stopp helt opp flere steder, og gi hunden god tid før du går videre.',
    se: ['Hvor lenge er hunden ute på hver runde?', 'Kommer den innom deg uten at du kaller?'],
  },
  spor: {
    tittel: 'Slipp på ferskt spor', type: 'slipp', krever: true, min: 60,
    mal: 'Hunden holder seg til sporet og følger det riktig vei.',
    trinn: [
      'Finn et ferskt spor av ønsket vilt, helst på snø eller fuktig mark. Slipp hunden ved sporet og gå rolig etter.',
      'Slipp et stykke unna sporet, og la hunden finne det selv.',
      'Slipp der sporene er eldre eller krysser hverandre, og se om hunden velger ut det ferskeste.',
    ],
    enklere: 'Gå sammen med hunden i line på et ferskt spor du er sikker på retningen til. Slipp først når den følger riktig vei.',
    se: ['Går hunden samme vei som viltet gikk?', 'Hva gjør den når sporet svinger?'],
  },
  uttak: {
    tittel: 'Slipp der det er ferskt vilt', type: 'slipp', krever: true, min: 75,
    mal: 'Hunden arbeider seg fra spor til vilt på beina.',
    trinn: [
      'Slipp tidlig på dagen nær ferske beitespor. Stå i ro når hunden begynner å arbeide, og gi den tid.',
      'Slipp i samme type terreng, men la hunden gjøre hele jobben fra første spor uten hjelp.',
      'Slipp i et terreng dere kjenner mindre. Vent med å gå videre til hunden har gjort seg ferdig.',
    ],
    enklere: 'Velg en morgen med godt føre og helt ferske spor. Kort tur, ett område, og avslutt mens hunden fortsatt har lyst.',
    se: ['Så du viltet, eller friske spor etter flukt?', 'Hvor lenge arbeidet hunden før noe skjedde?'],
  },
  los: {
    tittel: 'Slipp med fokus på los', type: 'slipp', krever: true, min: 90,
    mal: 'Forstå hva som skjer når losen starter og stopper.',
    trinn: [
      'Slipp der du venter å finne ønsket vilt. Når losen går, stå stille og lytt. Noter omtrent når den starter og stopper.',
      'Samme opplegg i kjent terreng. Vent minst 15 minutter etter at losen stopper før du gjør noe.',
      'Slipp i et mer krevende terreng, for eksempel med mye variasjon i høyde, tetthet eller bekker.',
    ],
    enklere: 'Velg en dag med godt føre og et terreng med lite forstyrrelser. Ikke rop eller flytt deg mot hunden mens den arbeider.',
    se: ['Omtrent hvor lenge varte losen?', 'Hva gjorde hunden rett etter at losen stoppet?'],
  },
  tap: {
    tittel: 'Slipp med fokus på tap', type: 'slipp', krever: true, min: 90,
    mal: 'Hunden søker videre selv når sporet blir borte.',
    trinn: [
      'Når losen stopper, stå stille i 15 minutter. Ikke kall. Følg med på peiler eller lytt etter hvor hunden søker.',
      'Gjør det samme, men vent i opptil 25 minutter før du hjelper.',
      'Slipp i terreng der viltet lett lager bukter, som ved veier, bekker og stier.',
    ],
    enklere: 'Gå rolig mot stedet der losen stoppet, og søk i en sirkel sammen med hunden. Ros når den finner sporet igjen.',
    se: ['Går hunden i ringer der den mistet sporet?', 'Hvor lenge prøver den før den gir seg?'],
  },
  tilbake: {
    tittel: 'Slipp med fokus på tilbakekomst', type: 'slipp', min: 60,
    mal: 'Hunden kommer tilbake til deg eller slippstedet av seg selv.',
    trinn: [
      'Ta en kort slipp i kjent terreng. Bli ved slippstedet når hunden er ferdig, og gi en god belønning når den kommer.',
      'Flytt deg litt fra slippstedet, og se om hunden finner deg.',
      'Ta en lengre slipp i nytt terreng. Gi samme belønning hver gang.',
    ],
    enklere: 'Hold slippen kort og velg et oversiktlig område uten vei i nærheten. Ha peiler på, og beløn hver gang hunden kommer innom.',
    se: ['Hvor lang tid gikk det fra arbeidet sluttet til hunden kom?', 'Kom den til deg, slippstedet eller bilen?'],
  },
  samarbeid: {
    tittel: 'Kontakttur i langline', type: 'ovelse', min: 25,
    mal: 'Hunden velger å ta kontakt med deg.',
    trinn: [
      'Gå i rolig terreng med langline. Skift retning uten å si noe, og beløn hver gang hunden følger med.',
      'Gjør det samme der det er flere lukter og mer som skjer.',
      'Gå et nytt sted. Beløn bare når hunden tar kontakt helt av seg selv.',
    ],
    enklere: 'Tren 10 minutter et kjedelig sted, og beløn all frivillig kontakt.',
    se: ['Hvor ofte tar hunden kontakt selv?'],
  },
  ro: {
    tittel: 'Ro ute', type: 'ovelse', min: 15,
    mal: 'Hunden klarer å vente rolig før den får gå.',
    trinn: [
      'Sitt stille ute sammen med hunden i bånd. Beløn når den legger seg eller puster ut.',
      'Gjør det samme ved skogkanten eller der hunden lukter vilt.',
      'Be om ro før du åpner bilen, tar av båndet eller slipper.',
    ],
    enklere: 'Tren i hagen i fem minutter, på en tid der lite skjer.',
    se: ['Hvor lang tid bruker hunden på å roe seg?'],
  },
  innkalling: {
    tittel: 'Innkalling', type: 'ovelse', min: 15,
    mal: 'Hunden kommer på første signal.',
    trinn: [
      'Tren 8–10 korte innkallinger i langline. Kall én gang, og gi svært god belønning. Bruk samme signal eller horn hver gang.',
      'Tren der det er lukter og forstyrrelser. Fortsatt langline, og avslutt mens det går bra.',
      'Kall inn på tur, belønn og slipp eller gå videre. Da lærer hunden at innkalling ikke betyr at moroa er over.',
    ],
    enklere: 'Gå tilbake til hage eller stue med kort avstand. Ikke gjenta signalet. Gå heller nærmere og prøv på nytt.',
    se: ['Kom hunden på første signal?', 'Hva var i nærheten da du kalte?'],
  },
  nesearbeid: {
    tittel: 'Nesearbeid i bånd', type: 'ovelse', min: 20,
    mal: 'Holde nesa og konsentrasjonen i gang uten å slippe hunden.',
    trinn: ['Legg et kort spor med godbiter eller en gjenstand, og la hunden følge det i line. Gå rolig bak, og la den løse oppgaven selv.'],
    enklere: 'Gjør sporet kortere og rettere.',
    se: ['Holder hunden konsentrasjonen hele veien?'],
  },
  tur: {
    tittel: 'Tur i bånd', type: 'tur', min: 40,
    mal: 'Bygge jevn grunnkondisjon.',
    trinn: ['Gå i jevnt, raskt tempo, gjerne i kupert terreng. Begynn og avslutt rolig.'],
    se: ['Er hunden like lett i steget mot slutten?', 'Er potene hele etterpå?'],
  },
  jogg: {
    tittel: 'Jogg i bånd', type: 'jogg', min: 30,
    mal: 'Bygge utholdenhet til lengre jaktdager.',
    trinn: ['Gå fem minutter først. Jogg deretter i et tempo der hunden traver avslappet, helst på mykt underlag. Ta gåpauser, og avslutt med fem minutter gange.'],
    se: ['Traver hunden avslappet?', 'Henter den seg raskt inn etterpå?'],
  },
  blodspor: {
    tittel: 'Blodspor', type: 'blodspor', min: 30,
    mal: 'Hunden følger et lagt spor rolig fra start til slutt.',
    trinn: ['Legg et kort, enkelt spor i rolig terreng, og merk det så du vet hvor det går. Bruk sporsele og lang line, og la hunden bestemme tempoet.'],
    enklere: 'Gjør sporet kortere og ferskere.',
    se: ['Hvor trengte hunden hjelp?', 'Hva gjorde den i vinklene?'],
  },
  rolig: {
    tittel: 'Rolig dag', type: 'hvile', min: 20,
    mal: 'La kroppen hente seg inn.',
    trinn: ['Ta bare korte, rolige lufteturer. Kjenn over poter, ledd og muskler.'],
    se: ['Går hunden normalt?', 'Er potene hele?'],
  },
};

// Brukes i stedet for økter som krever vilt, når det er lite ferske spor.
OVELSER.sokstur = {
  tittel: 'Rolig søkstur', type: 'slipp', min: 50, loggFokus: 'sok',
  mal: 'Hunden får lete på egen hånd, selv om dere ikke finner vilt.',
  trinn: ['Slipp i det beste terrenget du har tilgang til, gjerne langs skogkanter, tett ungskog eller bekker. Gå rolig, og stopp i 5–10 minutter av gangen. Ikke led hunden mot noe.'],
  se: ['Hvor lenge er hunden ute på hver runde?', 'Kommer den innom deg av seg selv?'],
};

// Den eneste slippøkta på startnivået for helt ferske drivende hunder.
OVELSER.sittesok = {
  tittel: 'Sett deg i skogen og la hunden søke', type: 'slipp', min: 60, loggFokus: 'sok',
  mal: 'Hunden tør og vil gå ut og lete på egen hånd.',
  trinn: ['Gå rolig inn et stykke, slipp hunden og sett deg i 15–20 minutter. Vær stille, og la den gå ut når den vil. Blir den hos deg, går du 100–200 meter og setter deg igjen. Er den ute og jobber, blir du der du er. Ros den rolig når den kommer innom, og avslutt mens den fortsatt har lyst.'],
  se: ['Går hunden ut uten at du ber den om det?', 'Kommer den innom eller tilbake av seg selv?'],
};
export const ERFARING = {
  fersk: { navn: 'Helt fersk', om: 'Har knapt vært sluppet på jakt eller funnet vilt selv.' },
  noe: { navn: 'Litt erfaring', om: 'Søker selv og har funnet vilt noen ganger.' },
  erfaren: { navn: 'Erfaren', om: 'Har jaktet en eller flere sesonger.' },
};

// ---- Steder ----
export const STEDBRUK = { slipp: 'Slipp og jakt', band: 'Trening eller tur i bånd', jogg: 'Jogg', blodspor: 'Blodspor' };
export const MENGDE = { mye: 'Mye', litt: 'Litt', lite: 'Lite eller ingenting', ukjent: 'Vet ikke' };
export const TRYGT = { ja: 'Ja, god avstand til vei og bufe', forsiktig: 'Ja, men jeg må være forsiktig', nei: 'Nei' };
export const TILLATELSE = { ja: 'Ja', usikker: 'Må avklares', nei: 'Nei' };
export const FERSKT = { ja: 'Ja', nei: 'Nei', usikker: 'Usikker' };

// Hvilke ferdigheter loggen kan spørre om for hver økttype.
export const OKTTYPER = {
  slipp: { navn: 'Slipp eller jakttur', los: true },
  ovelse: { navn: 'Øvelse', ferdigheter: ['innkalling', 'samarbeid', 'ro'] },
  tur: { navn: 'Tur i bånd', kondisjon: true },
  jogg: { navn: 'Jogg i bånd', kondisjon: true },
  blodspor: { navn: 'Blodspor' },
  hvile: { navn: 'Rolig dag' },
};

export const MILJO = { hjemme: 'Hjemme', kjent: 'Kjent terreng', nytt: 'Nytt terreng' };
export const FORE = { bar: 'Bar mark', vatt: 'Vått', tort: 'Tørt', sno: 'Snø', skare: 'Skare eller is' };
export const HJELP = { ingen: 'Ingen', litt: 'Litt', mye: 'Mye' };
export const FORM = { fin: 'Fin', sliten: 'Uvanlig sliten', vondt: 'Halt, sår eller vondt' };
export const GRUNNLAG = { sett: 'Så viltet', spor: 'Så ferske spor', vetikke: 'Vet ikke' };
export const KONDISJON = { kort: 'Under 30 minutter', middels: '30–60 minutter', lang: 'Over 60 minutter' };

export const SJEKKLISTE = [
  'Jeg har tillatelse fra grunneier, og det er ikke båndtvang her.',
  'Jeg har sett etter vei, jernbane, bufe, rein og usikker is i nærheten.',
  'Peiler er ladet og testet, og hunden har halsbånd med telefonnummer.',
  'Jeg har sjekket om det er meldt om rovdyr i området.',
  'Hunden er frisk, og potene er hele.',
];
