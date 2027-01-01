// TIPS – generelle råd til jakthundeiere. STATUS: UTKAST.
// Treningsråd skal gjennomgås av instruktør, og råd om helse av veterinær, før appen selges.
// mal: hovedmålene tipset særlig gjelder (tomt = alle). ovelser: økter tipset hører til.
// fra/til: alder i måneder der tipset foreslås.

export const KATEGORIER = {
  start: 'Kom i gang',
  grunn: 'Grunntrening',
  drivende: 'Drivende hund',
  fugl: 'Fuglehund',
  storvilt: 'Elg og hjort',
  spor: 'Blodspor',
  form: 'Kondisjon og helse',
  trygg: 'Sikkerhet og utstyr',
  problem: 'Når noe er vanskelig',
};

export const TIPS = [
  { id: 'valp', kat: 'start', tittel: 'Valpens første måneder', kort: 'Trygghet og gode opplevelser er viktigere enn jakttrening.', til: 7,
    gjor: ['La valpen bli kjent med ulike underlag, lyder, mennesker, dyr og bilkjøring i rolig tempo.', 'Gå korte turer i skogen, og la den utforske selv mens du står stille.', 'Beløn hver gang den kommer til deg av seg selv.', 'Øv på å være alene, ligge rolig i bur eller bil og bli håndtert på poter, ører og tenner.'],
    unnga: 'Ikke press en usikker valp. Gå litt unna det som er skummelt, og la den se på til den slapper av.' },
  { id: 'unghund', kat: 'start', tittel: 'Unghunden', kort: 'Hormoner og jaktlyst kan gjøre at det den kunne i går, er borte i dag.', fra: 6, til: 18,
    gjor: ['Hold øktene korte, og gå tilbake til noe enklere når det stopper opp.', 'Bruk langline der du ikke er sikker på at hunden kommer.', 'Øk belastningen gradvis. Kroppen er ikke ferdig utvokst.', 'Gi den noen få, gode jaktopplevelser i stedet for mange lange dager.'],
    unnga: 'Ikke gjenta et signal hunden ikke følger. Da lærer den at det kan overses.' },
  { id: 'forste-slipp', kat: 'start', tittel: 'De første slippene', kort: 'Sett deg ned, vær stille og la hunden finne ut av skogen selv.', ovelser: ['sittesok', 'sokstur'],
    gjor: ['Velg et trygt område langt fra vei, med god sjanse for vilt.', 'Gå rolig inn, slipp hunden og sett deg i 15–20 minutter.', 'Flytt deg litt hvis hunden blir hos deg.', 'Avslutt mens hunden fortsatt har lyst på mer.'],
    unnga: 'Ikke prat, rop eller pek hele tiden. Da følger hunden med på deg i stedet for å søke.' },
  { id: 'slik-laerer', kat: 'start', tittel: 'Slik lærer hunden', kort: 'Korte økter, tydelig belønning og én ting om gangen.',
    gjor: ['Beløn med en gang hunden gjør rett, innen et sekund eller to.', 'Øk bare én ting om gangen: avstand, varighet eller forstyrrelser.', 'Tren det samme på flere steder. Hunder overfører ikke automatisk fra stua til skogen.', 'Avslutt med noe den får til.'],
    unnga: 'Ikke tren når du er irritert eller har dårlig tid.' },

  { id: 'innkalling', kat: 'grunn', tittel: 'Innkalling som virker', kort: 'Hunden skal tro at det beste alltid skjer hos deg.', ovelser: ['innkalling'],
    gjor: ['Velg ett signal, for eksempel fløyte eller horn, og bruk det bare til innkalling.', 'Kall én gang. Kommer ikke hunden, går du nærmere eller bruker langlina.', 'Bruk en belønning den ellers ikke får.', 'Slipp den ofte fri igjen etterpå, så innkalling ikke betyr at turen er over.'],
    unnga: 'Aldri kjeft på en hund som kommer, selv om det tok lang tid.' },
  { id: 'ro', kat: 'grunn', tittel: 'Ro før og under jakt', kort: 'En hund som klarer å vente, sparer krefter og hører bedre etter.', ovelser: ['ro'],
    gjor: ['Vent til hunden er rolig før du åpner bildøra eller tar av båndet.', 'Sitt stille ute sammen noen minutter hver tur.', 'Beløn når den puster ut, legger seg eller ser på deg.'],
    unnga: 'Ikke slipp en hund som hyler og drar. Da lønner det seg å stresse.' },
  { id: 'samarbeid', kat: 'grunn', tittel: 'Kontakt og samarbeid', kort: 'Kontakt på tur bygges i hverdagen, ikke på jaktdagen.', ovelser: ['samarbeid'],
    gjor: ['Beløn når hunden ser på deg eller kommer innom av seg selv.', 'Skift retning uten å si noe, så den lærer å følge med.', 'La den søke etter godbiter, leker eller personer sammen med deg.'],
    unnga: 'Ikke mas for å få kontakt. Gjør deg heller interessant å følge med på.' },
  { id: 'bufe', kat: 'grunn', tittel: 'Sau, rein og andre husdyr', kort: 'Øv i bånd lenge før hunden skal være løs i beiteområder.',
    gjor: ['La hunden se beitedyr på avstand i bånd, og beløn når den velger å være rolig.', 'Sjekk om det går beitedyr i området før du slipper.', 'Kontakt jeger- og fiskerforeningen eller hundeklubben om kurs med godkjent instruktør.'],
    unnga: 'Ikke slipp hunden for å se hvordan det går. En hund som jager bufe, kan gjøre stor skade på kort tid.' },
  { id: 'skudd', kat: 'grunn', tittel: 'Venne hunden til skudd', kort: 'Begynn langt unna, og la hunden gjøre noe hyggelig samtidig.',
    gjor: ['Få hjelp av én som skyter langt unna mens hunden leker, søker eller spiser.', 'Gå bare nærmere hvis hunden knapt bryr seg.', 'Ta få skudd per gang, og gjenta på en annen dag.'],
    unnga: 'Ikke ta med en uerfaren hund rett på skytebanen. Blir den redd, stopper du og søker hjelp hos instruktør.' },

  { id: 'sok', kat: 'drivende', mal: ['drivende'], tittel: 'Bedre søk', kort: 'Hunden må lære at det er den som finner viltet, ikke du.', ovelser: ['sok'],
    gjor: ['Gå sakte, og stopp ofte. Da får hunden tid til å gå ut.', 'Slipp der det finnes vilt. Uten vilt blir søket kjedelig.', 'Varier terrenget når hunden er trygg i det dere kjenner.', 'Ros rolig når den kommer innom, og la den gå igjen.'],
    unnga: 'Ikke gå fort langs veier og stier hele turen. Mange hunder blir da gående like bak deg.' },
  { id: 'spor-uttak', kat: 'drivende', mal: ['drivende'], tittel: 'Fra spor til uttak', kort: 'Gi hunden tid til å løse oppgaven selv.', ovelser: ['spor', 'uttak'],
    gjor: ['Bruk snø eller fuktig mark når du kan. Da ser du selv hva hunden arbeider med.', 'Stå stille når den jobber på ett sted.', 'Går den bakspor ofte, starter du den riktig vei i line på et spor du har lest selv.', 'Prøv tidlig på dagen, mens sporene fra natta er ferske.'],
    unnga: 'Ikke flytt hunden til nye spor hele tiden. Den trenger å erfare at det lønner seg å fullføre.' },
  { id: 'los-tap', kat: 'drivende', mal: ['drivende'], tittel: 'Los og tap', kort: 'Når losen stopper, er tålmodighet det viktigste du har.', ovelser: ['los', 'tap'],
    gjor: ['Stå stille og lytt når losen går. Noter tid og retning.', 'Vent minst 15 minutter når det blir stille, før du vurderer å hjelpe.', 'Viltet kan ha hoppet til side, fulgt vei eller bekk, eller gått tilbake i eget spor.', 'Se etter hvordan hunden leter. Gode ringer er fremgang, selv om den ikke finner sporet.'],
    unnga: 'Ikke kall inn hver gang det blir stille. Da lærer hunden å gi opp når det blir vanskelig.' },
  { id: 'tilbakekomst', kat: 'drivende', mal: ['drivende'], tittel: 'Når hunden blir lenge borte', kort: 'Bli der hunden forventer å finne deg.', ovelser: ['tilbake'],
    gjor: ['Vent ved slippstedet eller der den sist så deg, så lenge det er trygt.', 'Beløn godt når den kommer, uansett hvor lang tid det tok.', 'Bruk peiler, og dra mot hunden hvis den nærmer seg vei, bebyggelse eller jernbane.', 'Må du dra, kan du legge igjen et plagg med din lukt og komme tilbake.'],
    unnga: 'Ikke kjør rundt uten plan hvis hunden er på vei tilbake. Da kan dere gå forbi hverandre.' },

  { id: 'fugl-sok', kat: 'fugl', mal: ['fugl'], tittel: 'Stående fuglehund: søk og stand', kort: 'Bygg lyst og kontakt før du stiller store krav.', ovelser: ['sok'],
    gjor: ['Slipp mot vinden, så hunden får best mulig lukt.', 'Hold korte slipp med høy fart og god kontakt.', 'Gå rolig frem når hunden har stand, og gi den tid.', 'Tren stopp og ro uten fugl først.'],
    unnga: 'Ikke la hunden jage fugl om og om igjen. Det blir fort en vane.' },
  { id: 'apport', kat: 'fugl', mal: ['fugl'], tittel: 'Apportering', kort: 'Rolig grep og glad innlevering kommer før lange kast.',
    gjor: ['Begynn inne med en lett gjenstand, og beløn at hunden kommer til deg med den.', 'Bytt mot noe godt i stedet for å dra gjenstanden ut av munnen.', 'Gå gradvis over til vilt, først kaldt og helt, når grunnlaget sitter.', 'Tren søk etter gjemte gjenstander i dekning.'],
    unnga: 'Ikke kast mange ganger på rad. Da øker stresset, og grepet blir dårligere.' },
  { id: 'stotende', kat: 'fugl', mal: ['fugl'], tittel: 'Støkkende hund', kort: 'Hunden må arbeide innenfor skuddhold.',
    gjor: ['Tren et jevnt søk fra side til side foran deg.', 'Beløn når hunden snur på signal.', 'Lær inn stopp når fugl letter, først uten fugl.'],
    unnga: 'Ikke la hunden jobbe seg lenger og lenger ut. Gå tilbake til tettere dekning og kortere avstand.' },
  { id: 'skogsfugl', kat: 'fugl', mal: ['fugl'], tittel: 'Trehund på skogsfugl', kort: 'Hunden skal finne fuglen, følge den og holde den i treet med los.',
    gjor: ['Velg stille morgener i områder med mye fugl.', 'Gå rolig, og la hunden søke i store ringer rundt deg.', 'Nærm deg rolig og i skjul når hunden gir los ved treet.'],
    unnga: 'Ikke skynd deg frem. Skremmer du opp fuglen, får ikke hunden øvd på å holde losen.' },

  { id: 'loshund', kat: 'storvilt', mal: ['storvilt'], tittel: 'Løshund på elg og hjort', kort: 'Søk, selvstendighet og evne til å holde på dyret.', ovelser: ['sok'],
    gjor: ['Start i områder med rolige dyr og lite trafikk.', 'Gi en ung hund korte dager og god tid alene med dyret.', 'Nærm deg mot vinden og stille når hunden har stålos.', 'Avtal med jaktlaget hvem som gjør hva før dere slipper.'],
    unnga: 'Ikke slipp flere uerfarne hunder sammen. De lærer lett hverandres uvaner.' },
  { id: 'bandhund', kat: 'storvilt', mal: ['storvilt'], tittel: 'Bandhund', kort: 'Du må lære å lese hunden like mye som den må lære å jobbe.',
    gjor: ['Bruk sele og lang line, og gå i hundens tempo.', 'Legg merke til hvordan hode, ører og drag endrer seg nær vilt.', 'Stopp og vent når hunden blir ivrig, så dere kommer stille frem.', 'Tren på ferskt spor uten å gå helt frem til dyret hver gang.'],
    unnga: 'Ikke styr med lina. Da lærer hunden å vente på deg i stedet for å bruke nesa.' },
  { id: 'jaktlag', kat: 'storvilt', mal: ['storvilt'], tittel: 'Trygg jakt i lag', kort: 'God ettersøksplan skal være klar før første post.',
    gjor: ['Avklar tilgang til godkjent ettersøkshund før jakta. Det er et krav på elg, hjort og rådyr.', 'Gi beskjed til postene når hunden er løs og når den er koblet.', 'Kjenn igjen hunden på avstand, for eksempel med dekken i signalfarge.'],
    unnga: 'Ikke løp etter et påskutt dyr med egen, uerfaren hund. Merk skuddplassen og kontakt ettersøksekvipasjen.' },

  { id: 'blodspor', kat: 'spor', tittel: 'De første blodsporene', kort: 'Korte, lette spor med tydelig slutt gir trygg hund.', ovelser: ['blodspor'],
    gjor: ['Legg et kort og rett spor, og merk det så du alltid vet hvor det går.', 'Bruk den samme selen hver gang. Da skjønner hunden hva den skal gjøre.', 'La hunden gå først, og hold deg rolig bak i lang line.', 'Gjør slutten til det beste på hele sporet.', 'Når det går bra, øker du bare én ting: lengde, liggetid eller vinkler.'],
    unnga: 'Ikke vis hunden hvor sporet går hver gang den stopper. Vent, og la den prøve å rette seg selv.' },
  { id: 'nesearbeid', kat: 'spor', tittel: 'Nesearbeid når dere ikke kan jakte', kort: 'Godt for konsentrasjonen, også i båndtvangstiden.', ovelser: ['nesearbeid'],
    gjor: ['Kast en håndfull fôr i gresset, og la hunden søke i ro.', 'Dra en godbitpose bak deg, og la hunden følge sporet i line.', 'Gjem en leke, og la den søke på et lite område.'],
    unnga: 'Ikke gjør det for vanskelig for fort. Hunden skal finne det nesten hver gang i starten.' },

  { id: 'kondisjon', kat: 'form', tittel: 'I form til sesongen', kort: 'Begynn i god tid, og øk litt om gangen.', ovelser: ['tur', 'jogg'],
    gjor: ['Start minst to til tre måneder før jakta, med turer i jevnt tempo.', 'Bytt mellom rolige og lengre turer, og legg inn hviledager.', 'Bruk kupert og ujevnt terreng for å styrke ledd, muskler og poter.', 'Varm opp med rask gange før slipp, og gå rolig til slutt.'],
    unnga: 'Ikke jogg langt med valp og ung hund, og ikke tren hardt når det er varmt.' },
  { id: 'etter-jakt', kat: 'form', tittel: 'Stell etter jakt', kort: 'Ti minutter etter turen kan spare dere for en uke uten jakt.', ovelser: ['rolig'],
    gjor: ['Tørk hunden, og hold den varm når den er våt eller kald.', 'Sjekk poter, klør, øyne, ører, mage og mellom tærne for sår, kvister, is og flått.', 'Gi vann med en gang, og vent med et stort måltid til hunden har roet seg.', 'Gå en kort og rolig tur dagen etter, og se om den er stiv eller halt.'],
    unnga: 'Ikke la en våt og sliten hund ligge lenge i kald bil.' },
  { id: 'mat-vann', kat: 'form', tittel: 'Mat og vann på jaktdager', kort: 'Hunden bruker mye energi, men bør ikke jobbe med full mage.',
    gjor: ['Gi hovedmåltidet kvelden før, eller i god tid før dere starter.', 'Ta med vann, og tilby små mengder ofte.', 'Gi litt ekstra mat i perioder med mye jakt, og følg med på vekten.'],
    unnga: 'Ikke gi hunden sjokolade, druer, rosiner, løk eller noe med xylitol. Det kan være giftig.' },
  { id: 'varme-kulde', kat: 'form', tittel: 'Varme, kulde og skare', kort: 'Hunden sier sjelden fra selv når den bør stoppe.',
    gjor: ['Jakt tidlig på dagen når det er varmt, og ta pauser ved vann.', 'Bruk potesokker eller potevoks hvis skare og is sliter på potene.', 'Bruk dekken i pauser når det er kaldt og vått.'],
    unnga: 'Ved kraftig pesing, sløvhet eller ustø gange: stopp, få hunden i skygge, kjøl den med vann og ring veterinær.' },
  { id: 'nodhjelp', kat: 'form', tittel: 'Når hunden blir skadet', kort: 'Ha nummeret til veterinærvakta lagret før du trenger det.',
    gjor: ['Hold hunden rolig, og koble den.', 'Trykk fast på sår som blør, med rent tøy eller kompress.', 'Ring veterinær ved dype sår, hoggormbitt, pustevansker, oppblåst mage, kraftige smerter eller hvis hunden er slapp.', 'Bær hunden hvis du kan. Det gjelder særlig ved hoggormbitt.'],
    unnga: 'Ikke gi smertestillende beregnet på mennesker. Det kan være farlig for hunden.' },

  { id: 'utstyr', kat: 'trygg', tittel: 'Utstyrsliste', kort: 'Pakk det samme hver gang, så glemmer du mindre.',
    gjor: ['Peiler med fullt batteri, og halsbånd med telefonnummer.', 'Synlig dekken eller halsbånd i signalfarge.', 'Kobbel, langline og fløyte eller horn.', 'Vann, skål, litt mat, kompresser, bandasje, pinsett, flåttfjerner og potesokker.', 'Håndkle, varmt dekken og tørt liggeunderlag i bilen.'],
    unnga: 'Ikke ta i bruk nytt utstyr første gang på en lang jaktdag. Prøv det hjemme først.' },
  { id: 'vei-peiler', kat: 'trygg', tittel: 'Vei, jernbane og peiler', kort: 'Peiler hjelper deg å finne hunden, men stopper den ikke.',
    gjor: ['Se på kartet før slipp, og tenk over hvor langt hunden kan gå.', 'Slipp så langt fra vei og jernbane som mulig, og i retning bort fra dem.', 'Sjekk at peileren har dekning der dere skal være.', 'Avtal hvem som kan kjøre mot veien hvis det trengs.'],
    unnga: 'Ikke stol bare på mobildekning. Ha en plan for hva du gjør hvis signalet forsvinner.' },
  { id: 'rovdyr-is', kat: 'trygg', tittel: 'Rovdyr, is og bratt terreng', kort: 'Noen dager er det riktige å la være å slippe.',
    gjor: ['Sjekk ferske meldinger om rovdyr, og spør lokalkjente.', 'Hold deg unna regulerte vann og usikker is.', 'Velg et annet sted ved isete skrenter og stup.'],
    unnga: 'Ikke gå ut på usikker is etter hunden. Ring 110 hvis noen er i fare.' },
  { id: 'lover', kat: 'trygg', tittel: 'Lov og grunneier', kort: 'Avklar dette før du slipper.',
    gjor: ['Båndtvang gjelder i hele landet fra 1. april til og med 20. august. Kommunen kan ha flere regler.', 'Skaff tillatelse fra grunneier til trening med løs hund.', 'Sjekk jakttid og regler for viltet du skal jakte på.', 'Registrer stedene dine i appen med tillatelse og sluttdato.'],
    unnga: 'Ikke gå ut fra at fjorårets avtale fortsatt gjelder.' },

  { id: 'gar-ikke-ut', kat: 'problem', tittel: 'Hunden går ikke ut', kort: 'Vanlig hos ferske hunder, og ofte vår egen feil.', ovelser: ['sittesok'],
    gjor: ['Sitt stille lenger enn du tror er nødvendig.', 'Bytt til et sted med mer vilt.', 'Gå alene med hunden, uten andre folk og hunder som forstyrrer.', 'Noen hunder har nytte av noen få turer med en rolig, erfaren hund.'],
    unnga: 'Ikke send hunden ut med stemmen igjen og igjen.' },
  { id: 'kommer-ikke', kat: 'problem', tittel: 'Hunden kommer ikke når du kaller', kort: 'Gå tilbake til der det virker, og bygg opp på nytt.',
    gjor: ['Bruk langline i noen uker, så hunden ikke får øvd på å overse deg.', 'Bytt til et nytt signal hvis det gamle er utslitt.', 'Tren mange korte innkallinger uten forstyrrelser.', 'Ikke forvent at en hund midt i losen kommer. Kall når den tar en pause.'],
    unnga: 'Ikke løp etter hunden. Gå heller andre veien, eller sett deg ned.' },
  { id: 'feil-vilt', kat: 'problem', tittel: 'Hunden går på feil vilt', kort: 'Gjør det lett å velge riktig, og gi ingen ros for resten.',
    gjor: ['Velg områder med mye av ønsket vilt og lite av det andre.', 'Koble rolig når du kan nå hunden, og gå et annet sted.', 'Gjør ekstra stas på den når den jobber med riktig vilt.'],
    unnga: 'Ikke straff hunden når den kommer tilbake. Den knytter straffen til deg, ikke til viltet.' },
  { id: 'stopp-opp', kat: 'problem', tittel: 'Når fremgangen stopper', kort: 'Alle hunder har dårlige dager og flate perioder.',
    gjor: ['Se etter enkle årsaker først: føre, varme, lite vilt, slitne poter eller for mange turer.', 'Ta noen dager fri, og start igjen med noe lett.', 'Undersøk helsen hvis hunden plutselig mister lysten.', 'Spør en instruktør eller erfaren hundefolk i klubben om å bli med én dag.'],
    unnga: 'Ikke sammenlign med andres hunder. Sammenlign med din egen for to måneder siden.' },
];

// Tips som passer hunden akkurat nå, det mest relevante først.
export function foreslaTips(hund, ovelse, alder) {
  const passer = t => (!t.mal || t.mal.includes(hund.mal)) && (t.fra == null || alder >= t.fra) && (t.til == null || alder <= t.til);
  const poeng = t => (t.ovelser?.includes(ovelse) ? 4 : 0) + (t.til != null ? 3 : 0) + (t.id === 'forste-slipp' && hund.erfaring === 'fersk' ? 3 : 0) + (t.mal ? 1 : 0);
  return TIPS.filter(t => passer(t) && poeng(t) > 1).sort((a, b) => poeng(b) - poeng(a)).slice(0, 3);
}
export const tipsForOvelse = (hund, ovelse) => TIPS.find(t => t.ovelser?.includes(ovelse) && (!t.mal || t.mal.includes(hund.mal)));
export function sokTips(tekst) {
  const ord = tekst.toLowerCase().split(/\s+/).filter(Boolean).map(o => o.replace(/(?<=.{3})(ene|er|en|et|e)$/, '')); // «poter» finner også «potene»
  return TIPS.filter(t => { const alt = [t.tittel, t.kort, KATEGORIER[t.kat], ...t.gjor, t.unnga].join(' ').toLowerCase(); return ord.every(o => alt.includes(o)); });
}
