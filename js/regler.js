// REGLER – bestemmer vurdering, fokus, ukeplan og råd om neste steg.
// Ingen lagring og ingen skjerm her, bare rene funksjoner som kan testes (se test/regler.test.js).
import { FERDIGHETER, FERDIGHETER_FOR_MAL, OVELSER, VILT } from './innhold.js';

// ---- Grenser som en instruktør kan justere (utkast) ----
export const GRENSER = {
  godeForOpprykk: 3,        // så mange gode, sammenlignbare observasjoner
  dagerForOpprykk: 2,       // fordelt på minst så mange dager
  krevendeForNedtrinn: 2,   // så mange krevende på rad gir enklere trinn
  minAlderSlippMnd: 8,      // yngre hunder får ikke forslag om slipp
  ungHundMnd: 15,           // yngre hunder får kortere økter og ikke jogg
  kortTidUng: 30,           // maks foreslåtte minutter for ung hund
  hardTurMin: 90,           // slipp på minst så mange minutter gir rolig dag etterpå
  maksKondisjonMin: 120,
  startEgetSok: 3,          // startnivå: turer der hunden søkte selv ...
  startDager: 2,            // ... fordelt på minst så mange dager
  startVilt: 2,             // ... og turer med vilt eller ferske spor, før spor og uttak åpnes
  startUttak: 2,            // turer med sikkert eller trolig uttak før los og tap åpnes
  liteViltDager: 21,        // så lenge regnes «lite vilt» på et sted som ferskt
};

// ---- Datoer (ÅÅÅÅ-MM-DD) ----
const iso = d => d.toISOString().slice(0, 10);
export const pluss = (dato, n) => { const d = new Date(dato + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
export const ukedag = dato => (new Date(dato + 'T12:00:00Z').getUTCDay() + 6) % 7; // 0 = mandag
export const dagerMellom = (a, b) => Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5);
export const iDag = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const alderMnd = (hund, dato) => {
  const [a, m, d] = hund.fodt.split('-').map(Number), [b, n, e] = dato.split('-').map(Number);
  return (b - a) * 12 + (n - m) - (e < d ? 1 : 0);
};
// Hundeloven § 6: 1. april til og med 20. august.
export const baandtvang = dato => { const md = dato.slice(5); return md >= '04-01' && md <= '08-20'; };
export const kanSlippes = (hund, dato) => !baandtvang(dato) && alderMnd(hund, dato) >= GRENSER.minAlderSlippMnd;

// ---- Startnivå for helt ferske drivende hunder ----
// 1 = bare søke selv, 2 = spor og uttak er åpnet, 3 = alt er åpent. Regnes ut fra historikken.
export function startStatus(hund) {
  if (hund.mal !== 'drivende' || hund.erfaring !== 'fersk') return { nivaa: 3 };
  const turer = hund.logger.filter(l => l.type === 'slipp'), har = (l, f, svar) => (l.observasjoner || []).some(o => o.ferdighet === f && svar.includes(o.svar));
  const egne = turer.filter(l => har(l, 'sok', ['egne', 'utenkontakt'])), sok = egne.length, dager = new Set(egne.map(l => l.dato)).size;
  const vilt = turer.filter(l => l.ferskt === 'ja').length, uttak = turer.filter(l => har(l, 'uttak', ['ja', 'trolig'])).length;
  const to = sok >= GRENSER.startEgetSok && dager >= GRENSER.startDager && vilt >= GRENSER.startVilt;
  return { nivaa: !to ? 1 : uttak >= GRENSER.startUttak ? 3 : 2, sok, dager, vilt, uttak };
}
const APNES = { 1: ['sok', 'tilbake', 'innkalling'], 2: ['sok', 'spor', 'uttak', 'tilbake', 'innkalling'] };
export const ferdigheterFor = hund => {
  const alle = FERDIGHETER_FOR_MAL[hund.mal], apne = APNES[startStatus(hund).nivaa];
  return apne ? alle.filter(f => apne.includes(f)) : alle;
};

// ---- Observasjoner ----
// En los teller bare som «fungerer» når viltet er kjent og ønsket. Lang los alene er ikke nok.
export function nivaaFor(hund, obs) {
  const valg = FERDIGHETER[obs.ferdighet]?.valg.find(v => v[0] === obs.svar);
  if (!valg) return null; // ikke observert, usikker eller tomt
  if (obs.ferdighet === 'los' && valg[2] === 2) {
    const sikkert = obs.grunnlag === 'sett' || obs.grunnlag === 'spor';
    if (!sikkert || !hund.vilt.includes(obs.vilt)) return 1;
  }
  return valg[2];
}

// Alle observasjoner for én ferdighet, eldste først. Første kartlegging er alltid utgangspunktet.
export function observasjoner(hund, ferdighet) {
  const kart = hund.kartlegging.filter(o => o.ferdighet === ferdighet).map((o, i) => ({ ...o, kilde: 'kartlegging', start: i === 0 }));
  const logg = hund.logger.filter(l => l.type !== 'blodspor').flatMap(l => (l.observasjoner || [])
    .filter(o => o.ferdighet === ferdighet)
    .map(o => ({ ...o, kilde: 'logg', loggId: l.id, dato: l.dato, opprettet: l.opprettet, miljo: l.miljo, fore: l.fore, hjelp: l.hjelp })));
  return [...kart, ...logg].sort((a, b) =>
    (b.start ? 1 : 0) - (a.start ? 1 : 0) || a.dato.localeCompare(b.dato) || (a.opprettet || 0) - (b.opprettet || 0));
}

const forhold = o => `${o.miljo || '?'}|${o.fore || '?'}`;

// Vurdering = nivå nå + trinn (vanskelighetsgrad). Regnes alltid ut på nytt fra historikken.
export function vurder(hund, ferdighet) {
  const alle = observasjoner(hund, ferdighet);
  const medNivaa = alle.map(o => ({ ...o, nivaa: nivaaFor(hund, o) })).filter(o => o.nivaa !== null);
  let trinn = 1, vindu = [];
  for (const o of medNivaa) {
    if (o.kilde === 'kartlegging') { trinn = o.nivaa === 2 ? 2 : 1; vindu = []; continue; }
    vindu.push(o);
    const krevende = vindu.slice(-GRENSER.krevendeForNedtrinn);
    if (krevende.length === GRENSER.krevendeForNedtrinn && krevende.every(x => x.nivaa === 0)) {
      trinn = Math.max(1, trinn - 1); vindu = []; continue;
    }
    const gode = vindu.filter(x => x.nivaa === 2 && x.hjelp !== 'mye' && forhold(x) === forhold(o));
    if (o.nivaa === 2 && gode.length >= GRENSER.godeForOpprykk && new Set(gode.map(x => x.dato)).size >= GRENSER.dagerForOpprykk) {
      if (trinn < 3) trinn++;
      vindu = [];
    }
  }
  const siste = medNivaa.slice(-3).map(o => o.nivaa).sort((a, b) => a - b);
  const nivaa = siste.length === 0 ? null : siste.length === 2 ? Math.floor((siste[0] + siste[1]) / 2) : siste[Math.floor(siste.length / 2)];
  return {
    ferdighet, nivaa, trinn, antall: medNivaa.length,
    sikkerhet: medNivaa.length === 0 ? 'ingen' : medNivaa.length < 3 ? 'forelopig' : 'flere',
    siste: medNivaa.at(-1) || null, alle,
  };
}

export const vurderingstekst = v =>
  v.nivaa === null ? 'Ikke nok grunnlag' : ['Krevende nå', 'På vei', 'Fungerer'][v.nivaa];

// ---- Hva er viktigst nå? ----
// Krevende først, så «på vei», så det vi ikke vet, til slutt det som fungerer. Innen samme gruppe følges jaktens gang.
export function prioriter(hund) {
  const vekt = v => v.nivaa === 0 ? 0 : v.nivaa === 1 ? 1 : v.nivaa === null ? 2 : 3;
  return ferdigheterFor(hund).filter(f => FERDIGHETER[f].jakt).map((f, i) => ({ v: vurder(hund, f), i }))
    .sort((a, b) => vekt(a.v) - vekt(b.v) || a.i - b.i).map(x => x.v);
}

const HENGER_SAMMEN = { sok: ['spor'], spor: ['uttak'], uttak: ['spor'], los: ['tap', 'uttak'], tap: ['los'], tilbake: ['innkalling'] };

function begrunn(hund, v) {
  const navn = FERDIGHETER[v.ferdighet].navn.toLowerCase();
  const svar = v.siste && FERDIGHETER[v.ferdighet].valg.find(x => x[0] === v.siste.svar)[1];
  if (v.nivaa === null) return `Vi vet ennå ikke nok om ${navn}. Derfor er dette en observasjonsoppgave, ikke en prøve hunden skal bestå.`;
  const sist = `Siste observasjon av ${navn}: «${svar}».`;
  if (v.siste.nivaa === 0) return `${sist} Derfor gjør vi oppgaven enklere.`;
  if (v.nivaa === 2) return `${sist} Det fungerer, så vi prøver det videre på trinn ${v.trinn} av 3.`;
  let t = `${sist} Vi holder samme vanskelighetsgrad til du har flere gode observasjoner under like forhold.`;
  if (v.ferdighet === 'los' && ['jevn', 'pauser'].includes(v.siste.svar)) t += ' Losen teller ikke som sikker fremgang før du vet at hunden gikk på ønsket vilt.';
  return t;
}

// Bygger en konkret økt ut fra øvelse og vurdering.
export function lagOkt(hund, ovelseId, dato, ekstraHvorfor) {
  const o = OVELSER[ovelseId], ferdighet = FERDIGHETER[ovelseId] ? ovelseId : null;
  const v = ferdighet ? vurder(hund, ferdighet) : null;
  const ung = alderMnd(hund, dato) < GRENSER.ungHundMnd;
  const forenkle = v?.siste?.nivaa === 0;
  const observer = v && v.nivaa === null;
  const se = [...o.se]; let hvorfor = ekstraHvorfor ? ekstraHvorfor + ' ' : '';
  if (v) {
    hvorfor += begrunn(hund, v);
    const ukjent = (HENGER_SAMMEN[ferdighet] || []).filter(f => ferdigheterFor(hund).includes(f) && vurder(hund, f).nivaa === null);
    if (ukjent.length) {
      hvorfor += ` Vi vet heller ikke nok om ${ukjent.map(f => FERDIGHETER[f].navn.toLowerCase()).join(' og ')}, så følg med på det også.`;
      for (const f of ukjent) se.push(OVELSER[f].se[0]);
    }
  }
  let min = o.min;
  if (o.type === 'tur' || o.type === 'jogg') {
    const k = kondisjon(hund, dato); min = k.min; hvorfor += k.hvorfor;
  } else if (ung) min = Math.min(min, GRENSER.kortTidUng);
  return {
    ovelse: ovelseId, type: o.type, ferdighet, dato, min,
    tittel: observer && o.type === 'slipp' ? `Observasjonstur: ${FERDIGHETER[ferdighet].navn.toLowerCase()}` : o.tittel,
    merke: observer ? 'Observer' : forenkle ? 'Enklere variant' : v ? `Trinn ${v.trinn} av 3` : null,
    mal: o.mal, gjor: forenkle && o.enklere ? o.enklere : o.trinn[Math.min((v?.trinn || 1), o.trinn.length) - 1],
    se: [...new Set(se)], hvorfor: hvorfor.trim(),
    videre: v ? `Går det bra ${GRENSER.godeForOpprykk} ganger, på minst ${GRENSER.dagerForOpprykk} ulike dager og under like forhold, øker vi vanskelighetsgraden. Er det krevende, holder vi igjen eller forenkler.` : null,
  };
}

// ---- Kondisjon ----
// Øker med omtrent 10 % når siste tre turer gikk fint, og reduseres når hunden var uvanlig sliten.
export function kondisjon(hund, dato) {
  const turer = hund.logger.filter(l => (l.type === 'tur' || l.type === 'jogg') && l.min > 0 && l.dato <= dato)
    .sort((a, b) => a.dato.localeCompare(b.dato) || a.opprettet - b.opprettet);
  const ung = alderMnd(hund, dato) < GRENSER.ungHundMnd;
  const tak = ung ? GRENSER.kortTidUng : GRENSER.maksKondisjonMin;
  const rund = n => Math.max(10, Math.min(tak, Math.round(n / 5) * 5));
  const start = { kort: 20, middels: 35, lang: 50 }[hund.kondisjon] || 25;
  const siste = turer.slice(-3);
  if (!siste.length) return { min: rund(start), jogg: !ung && hund.kondisjon === 'lang', hvorfor: 'God kondisjon gjør at hunden orker å arbeide konsentrert lenger. Vi starter rolig.' };
  const sist = siste.at(-1);
  if (sist.form === 'sliten') return { min: rund(sist.min * 0.8), jogg: false, hvorfor: 'Hunden var uvanlig sliten sist, så vi tar en kortere og roligere tur.' };
  const snitt = siste.reduce((s, l) => s + l.min, 0) / siste.length;
  const alleFine = siste.length === 3 && siste.every(l => !l.form || l.form === 'fin');
  const jogg = !ung && (alleFine || hund.kondisjon === 'lang');
  const min = alleFine ? Math.max(snitt * 1.1, snitt + 3) : snitt;
  if (jogg && !turer.some(l => l.type === 'jogg')) return { min: rund(min * 0.6), jogg, hvorfor: 'Turene har gått fint, så hunden kan prøve rolig jogg. Den første joggeøkta er kortere enn turene.' };
  return {
    min: rund(min), jogg,
    hvorfor: alleFine ? 'De siste tre kondisjonsøktene gikk fint, så vi øker litt.' : 'Vi holder samme lengde til tre økter på rad har gått fint.',
  };
}

// ---- Helse og belastning ----
export function helsestopp(hund) {
  const s = [...hund.logger].filter(l => l.form).sort((a, b) => a.dato.localeCompare(b.dato) || a.opprettet - b.opprettet).at(-1);
  return s && s.form === 'vondt' && !(hund.friskmeldt >= s.opprettet) ? s : null;
}
const erHard = l => (l.type === 'slipp' && (l.min || 0) >= GRENSER.hardTurMin) || l.form === 'sliten';
const hardDagenFor = (hund, dato) => hund.logger.some(l => l.dato === pluss(dato, -1) && erHard(l));

// ---- Ukeplan ----
// Nøkkel = ukedag (0 = mandag). Lørdag er hoveddag, og dagen etter en planlagt slipp er fri.
const MONSTER = {
  1: { 5: 'hoved' },
  2: { 2: 'kond', 5: 'hoved' },
  3: { 1: 'innkalling', 3: 'kond', 5: 'hoved' },
  4: { 0: 'kond', 2: 'nr2', 4: 'innkalling', 5: 'hoved' },
  5: { 0: 'kond', 1: 'innkalling', 2: 'nr2', 4: 'ekstra', 5: 'hoved' },
  6: { 0: 'kond', 1: 'ekstra', 2: 'innkalling', 3: 'kond', 4: 'grunn', 5: 'hoved' },
};
export function roller(hund) {
  const m = { ...MONSTER[hund.okter] };
  // Blodspor får én plass i uka når det er minst tre økter.
  if (hund.tillegg.includes('blodspor')) {
    if (hund.okter === 3) m[1] = 'blodspor';
    if (hund.okter === 4) m[4] = 'blodspor';
    if (hund.okter >= 5) m[hund.okter === 5 ? 4 : 1] = 'blodspor';
  }
  // Krevende innkalling går foran det meste når hunden skal slippes.
  if (vurder(hund, 'innkalling').nivaa === 0 && !Object.values(m).includes('innkalling')) {
    const dag = { 2: 2, 3: 1, 4: 4 }[hund.okter]; if (dag !== undefined) m[dag] = 'innkalling';
  }
  return m;
}

export function velgOvelse(hund, rolle, dato) {
  if (helsestopp(hund)) return ['rolig', 'Du har registrert at hunden er halt, sår eller har vondt. Vent med trening til den er frisk, og kontakt veterinær ved behov.'];
  const rang = prioriter(hund);
  const jakt = f => {
    if (OVELSER[f].type !== 'slipp') return [f];
    if (hardDagenFor(hund, dato)) return ['rolig', 'Dagen før var krevende, så kroppen trenger å hente seg inn.'];
    if (kanSlippes(hund, dato)) return [f];
    const grunn = baandtvang(dato) ? 'Det er båndtvang fra 1. april til og med 20. august.' : 'Hunden er for ung til slipp i denne planen.';
    return [rolle === 'hoved' ? 'nesearbeid' : 'innkalling', `${grunn} Vi bygger grunnlaget i bånd nå, og tar opp jaktarbeidet igjen senere.`];
  };
  switch (rolle) {
    case 'hoved': return jakt(rang[0].ferdighet);
    case 'nr2': return jakt((rang[1] || rang[0]).ferdighet);
    case 'innkalling': return ['innkalling'];
    case 'blodspor': return ['blodspor', 'Du har valgt blodspor som tilleggsmål. Dette loggføres for seg og påvirker ikke vurderingen av jaktarbeidet.'];
    case 'ekstra': return hund.tillegg.includes('kondisjon') ? [kondisjon(hund, dato).jogg ? 'jogg' : 'tur'] : ['ro'];
    case 'grunn': return ['ro'];
    default: return [kondisjon(hund, dato).jogg ? 'jogg' : 'tur'];
  }
}

// Oppdaterer planen. Gjennomførte, hoppede og flyttede økter røres aldri. Bare urørte økter fremover byttes ut.
export function oppdaterPlan(hund, dato) {
  const p = hund.plan || { start: dato, okter: [] };
  if (dagerMellom(p.start, dato) >= 7) p.start = dato;
  const fyll = () => {
    const behold = p.okter.filter(x => x.status !== 'planlagt' || x.flyttet || x.dato < dato);
    const brukt = new Set(behold.map(x => x.opprinnelig));
    const m = roller(hund), nye = [];
    for (let d = dato; d <= pluss(p.start, 6); d = pluss(d, 1)) {
      const rolle = m[ukedag(d)];
      if (!rolle || brukt.has(d)) continue;
      const [ovelse, hvorfor] = velgOvelse(hund, rolle, d);
      const lite = p.okter.some(x => x.id === 'p' + d && x.lite);
      nye.push({ ...(lite && { lite }), id: 'p' + d, opprinnelig: d, dato: d, rolle, ovelse, hvorfor: hvorfor || '', status: 'planlagt', flyttet: false });
    }
    p.okter = [...behold, ...nye].sort((a, b) => a.dato.localeCompare(b.dato));
  };
  fyll();
  if (!p.okter.some(x => x.status === 'planlagt' && x.dato >= dato)) { p.start = pluss(p.start, 7); fyll(); }
  hund.plan = p;
  return p;
}

export const nesteOkt = (hund, dato) => hund.plan.okter.find(x => x.status === 'planlagt' && x.dato >= dato) || null;

// ---- Tilbakemelding etter en logg ----
export function radEtter(hund, logg, dato) {
  const ut = [];
  if (logg.form === 'vondt') ut.push('Gi hunden ro til den går normalt og potene er hele. Kontakt veterinær hvis det ikke går over, eller hvis den har tydelige smerter.');
  else if (logg.form === 'sliten') ut.push('Hunden var uvanlig sliten. Ta en rolig dag i morgen, og kort ned neste kondisjonsøkt.');
  if (logg.type === 'blodspor') {
    if (logg.hjelp === 'mye') ut.push('Hunden trengte mye hjelp. Gjør neste blodspor kortere eller ferskere.');
    else if (logg.hjelp) ut.push('Gjenta et lignende spor. Endre bare én ting om gangen når det går bra: lengde, liggetid eller terreng.');
    ut.push('Blodsporet er lagret for seg, og vurderingen av jaktarbeidet er ikke endret.');
  }
  if (logg.type === 'slipp' && logg.ferskt === 'nei') ut.push('Dere fant ikke ferske spor. Det sier lite om hvor flink hunden er, så vurderingen av spor, uttak, los og tap er ikke endret.');
  const start = startStatus(hund), forrige = startStatus({ ...hund, logger: hund.logger.filter(l => l.id !== logg.id) });
  if (logg.type === 'slipp' && start.nivaa > forrige.nivaa) ut.push(start.nivaa === 2
    ? 'Nytt nivå: Hunden søker selv og har begynt å finne vilt. Nå tar vi med sporarbeid og uttak.'
    : 'Nytt nivå: Hunden har fått vilt på beina flere ganger. Nå tar vi med los og arbeid ved tap.');
  for (const o of logg.observasjoner || []) {
    if (start.nivaa === 1 && o.ferdighet === 'sok') {
      if (o.svar === 'naer') ut.push('Det er helt vanlig at en fersk hund holder seg hos deg. Sitt stille litt lenger neste gang, og ikke send den ut.');
      else if (o.svar === 'egne') ut.push('Hunden gikk ut på egen hånd og kom innom igjen. Det er akkurat dette vi vil ha. Gjør det samme neste gang.');
      else if (o.svar === 'utenkontakt') ut.push('Hunden gikk ut på egen hånd, men kom ikke innom. Bli mest mulig på samme sted, så den vet hvor du er, og ha peiler på.');
      else if (o.svar === 'varierer') ut.push('Hunden er på vei ut på egen hånd. Gjør det samme neste gang, og gi den god tid.');
      continue;
    }
    const navn = FERDIGHETER[o.ferdighet].navn, n = nivaaFor(hund, o), v = vurder(hund, o.ferdighet);
    if (o.ferdighet === 'los' && o.vilt && !hund.vilt.includes(o.vilt)) {
      ut.push(`Losen gikk på ${VILT[o.vilt].navn.toLowerCase()}, som ikke er ønsket vilt. Ikke beløn den, ta hunden rolig inn når du kan, og velg et terreng med mer av ønsket vilt neste gang.`);
      continue;
    }
    if (o.svar === 'bakspor') ut.push('Hunden gikk bakspor. Neste gang: finn et spor der du vet retningen, og start hunden riktig vei i line.');
    else if (n === 0) ut.push(`${navn}: krevende denne gangen. ${OVELSER[o.ferdighet].enklere}`);
    else if (n === 1) ut.push(`${navn}: på vei. Gjenta omtrent samme oppgave neste gang.`);
    else if (n === 2) {
      const like = v.alle.filter(x => x.kilde === 'logg' && nivaaFor(hund, x) === 2 && x.hjelp !== 'mye' && forhold(x) === forhold(logg)).length;
      ut.push(like >= GRENSER.godeForOpprykk ? `${navn}: fungerer over flere økter. Du er på trinn ${v.trinn} av 3.` : `${navn}: fungerte bra. Én god økt er ikke nok til å øke vanskelighetsgraden, så bekreft det under like forhold.`);
    }
    if (n === 0 && logg.fore === 'skare' && FERDIGHETER[o.ferdighet].jakt) ut.push('Det var skare eller is. Det holder dårlig på lukt og sliter på potene, så prøv på nytt på bedre føre før du legger for mye i det.');
  }
  if (logg.type === 'tur' || logg.type === 'jogg') { if (!logg.form || logg.form === 'fin') ut.push(`Neste kondisjonsøkt: omtrent ${kondisjon(hund, dato).min} minutter. ${kondisjon(hund, dato).hvorfor}`); }
  if (!ut.length) ut.push('Økta er lagret. Du registrerte ingen sikre observasjoner, så vurderingene er uendret.');
  return [...new Set(ut)];
}

// ---- Varsler om regler ----
export function regelvarsler(hund) {
  const ut = [], maks = hund.vilt.filter(v => VILT[v].maks41).map(v => VILT[v].navn.toLowerCase());
  if (hund.mal === 'drivende') {
    if (maks.length && hund.hoyde > 41) ut.push(`Hunden er over 41 cm i mankehøyde og kan derfor ikke brukes som drivende hund under jakt på ${maks.join(', ')}.`);
    else if (maks.length && !hund.hoyde) ut.push(`Drivende hund under jakt på ${maks.join(', ')} kan ikke være over 41 cm i mankehøyde. Legg gjerne inn høyden.`);
    const ulov = hund.vilt.filter(v => !VILT[v].driv).map(v => VILT[v].navn.toLowerCase());
    if (ulov.length) ut.push(`Drivende hund er ikke tillatt under jakt på ${ulov.join(', ')}.`);
  }
  return ut;
}

export function ukeoppsummering(hund, dato) {
  const l = hund.logger.filter(x => x.dato > pluss(dato, -7) && x.dato <= dato);
  if (l.length < 2) return null;
  const min = f => l.filter(f).reduce((s, x) => s + (x.min || 0), 0);
  const obs = l.flatMap(x => x.observasjoner || []).map(o => ({ o, n: nivaaFor(hund, o) })).filter(x => x.n !== null);
  const navn = n => [...new Set(obs.filter(x => x.n === n).map(x => FERDIGHETER[x.o.ferdighet].navn.toLowerCase()))];
  return { okter: l.length, minutter: min(() => true), kondisjon: min(x => x.type === 'tur' || x.type === 'jogg'), fungerte: navn(2), krevende: navn(0) };
}

// ---- Steder ----
const kortDato = d => `${+d.slice(8)}.${+d.slice(5, 7)}.`;
export const harTillatelse = (sted, dato) => sted.tillatelse === 'ja' && (!sted.tillatTil || sted.tillatTil >= dato);

// Nyeste opplysning gjelder, enten eieren satte den selv eller den kom fra en logg.
export function stedStatus(sted, logger, dato) {
  const besok = logger.filter(l => l.stedId === sted.id && l.dato <= dato).sort((a, b) => a.dato.localeCompare(b.dato) || a.opprettet - b.opprettet);
  const svar = besok.filter(l => l.type === 'slipp' && ['ja', 'nei'].includes(l.ferskt)), sist = svar.at(-1);
  let tomme = 0; for (const l of [...svar].reverse()) { if (l.ferskt !== 'nei') break; tomme++; }
  const nyest = sist && (sist.dato > sted.mengdeDato || (sist.dato === sted.mengdeDato && sist.opprettet > sted.mengdeTid));
  let mengde = nyest ? (sist.ferskt === 'ja' ? (sted.mengde === 'mye' ? 'mye' : 'litt') : 'lite') : sted.mengde;
  const per = nyest ? sist.dato : sted.mengdeDato;
  if (mengde === 'lite' && dagerMellom(per, dato) > GRENSER.liteViltDager) mengde = 'ukjent';
  return { mengde, per, fraLogg: !!nyest, tomme, besok: besok.length, sistBesok: besok.at(-1)?.dato || null };
}

// status: 'ok' = bruk stedet, 'lite' = ingen steder med vilt nå, 'ingen' = ingen lovlige og trygge steder, 'mangler' = ikke lagt inn.
export function velgSted(hund, ovelse, dato, steder, logger) {
  const o = OVELSER[ovelse], bruk = { slipp: 'slipp', ovelse: 'band', tur: 'band', jogg: 'jogg', blodspor: 'blodspor' }[o.type];
  const passer = steder.filter(s => s.bruk.includes(bruk));
  if (!passer.length) return { status: 'mangler' };
  const daarligInnkalling = vurder(hund, 'innkalling').nivaa === 0;
  const ok = passer.filter(s => (o.type === 'slipp' || o.type === 'blodspor' ? harTillatelse(s, dato) : s.tillatelse !== 'nei')
    && (o.type !== 'slipp' || s.trygt === 'ja' || (s.trygt === 'forsiktig' && !daarligInnkalling)));
  if (!ok.length) return { status: 'ingen' };
  const sistLogg = hund.logger.filter(l => l.stedId).sort((a, b) => a.dato.localeCompare(b.dato) || a.opprettet - b.opprettet).at(-1);
  const rang = ok.map(s => {
    const st = stedStatus(s, logger, dato); let poeng = sistLogg?.stedId === s.id ? -1 : 0;
    if (o.type === 'slipp') {
      poeng += { mye: 6, litt: 4, ukjent: 2, lite: 0 }[st.mengde];
      if (s.vilt.length) poeng += s.vilt.some(v => hund.vilt.includes(v)) ? 1 : -3;
    }
    return { s, st, poeng };
  }).sort((a, b) => b.poeng - a.poeng || a.st.besok - b.st.besok);
  const { s, st } = rang[0], t = [];
  if (o.type === 'slipp') {
    if (st.fraLogg && st.mengde !== 'lite' && st.mengde !== 'ukjent') t.push(`Dere fant ferske spor der ${kortDato(st.per)}`);
    else if (st.mengde === 'mye' || st.mengde === 'litt') t.push(`Du har notert at det er ${st.mengde} vilt der.`);
    for (const x of rang.slice(1)) if (x.st.tomme >= 2 && x.st.mengde === 'lite') t.push(`${x.s.navn} har vært uten ferske spor de ${x.st.tomme} siste gangene.`);
    if (s.trygt === 'forsiktig') t.push('Vær forsiktig der, slik du har notert.');
  }
  if (sistLogg && sistLogg.stedId !== s.id) t.push('Det gir også variasjon fra forrige tur.');
  return { status: o.krever && rang.every(x => x.st.mengde === 'lite') ? 'lite' : 'ok', sted: s, hvorfor: t.join(' ') };
}

// Økta slik den vises: tilpasset stedene og om det er lite vilt nå. Selve planen endres ikke.
export function oktFor(hund, p, steder, logger) {
  let id = p.ovelse, hvorfor = p.hvorfor;
  if (OVELSER[id].type === 'slipp' && startStatus(hund).nivaa === 1) {
    id = 'sittesok'; hvorfor = 'Hunden er fersk og trenger først og fremst å få være i skogen og lete selv. Spor, los og resten venter vi med.';
  }
  if (OVELSER[id].type === 'hvile') return lagOkt(hund, id, p.dato, hvorfor);
  let valgt = velgSted(hund, id, p.dato, steder, logger);
  if (OVELSER[id].type === 'slipp' && valgt.status === 'ingen') {
    id = 'nesearbeid'; hvorfor = 'Ingen av stedene dine passer til slipp akkurat nå, fordi tillatelse mangler eller stedet ikke er trygt nok. Derfor trener dere i bånd.';
    valgt = velgSted(hund, id, p.dato, steder, logger);
  } else if (OVELSER[id].krever && (p.lite || valgt.status === 'lite')) {
    hvorfor = `Det er lite vilt nå, så vi venter med økta for ${FERDIGHETER[id].navn.toLowerCase()}. En søkstur er nyttig uansett, og det er helt greit om dere ikke finner noe.`;
    id = 'sokstur';
  }
  return { ...lagOkt(hund, id, p.dato, hvorfor), krever: !!OVELSER[id].krever, byttet: id === 'sokstur', sted: valgt.sted || null, stedHvorfor: valgt.hvorfor || '' };
}
