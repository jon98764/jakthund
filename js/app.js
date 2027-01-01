// SKJERMER – viser appen og tar imot svar. Faginnhold ligger i innhold.js, regler i regler.js.
import * as I from './innhold.js';
import * as R from './regler.js';
import * as L from './lager.js';

const app = document.getElementById('app'), meny = document.getElementById('meny');
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let data, utkast = null;
try { data = L.les(); } catch { data = null; }

const hund = () => data.hunder[data.aktiv];
function lagre() {
  const h = hund();
  if (h?.klar) R.oppdaterPlan(h, R.iDag());
  try { L.skriv(data); return true; } catch { beskjed('Kunne ikke lagre. Sjekk at nettleseren tillater lagring.'); return false; }
}
let tid;
function beskjed(t) { const b = document.getElementById('beskjed'); b.textContent = t; b.classList.add('vis'); clearTimeout(tid); tid = setTimeout(() => b.classList.remove('vis'), 3200); }
const ga = h => { if (location.hash === h) tegn(); else location.hash = h; };

// ---- Små byggeklosser ----
const DAGER = ['man', 'tir', 'ons', 'tor', 'fre', 'lør', 'søn'], DAGLANG = ['mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag', 'søndag'];
const MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
const datoTekst = d => `${+d.slice(8)}. ${MND[+d.slice(5, 7) - 1]}`;
const naar = d => { const n = R.dagerMellom(R.iDag(), d); return n === 0 ? 'I dag' : n === 1 ? 'I morgen' : `${DAGLANG[R.ukedag(d)][0].toUpperCase()}${DAGLANG[R.ukedag(d)].slice(1)} ${datoTekst(d)}`; };
const valg = (navn, liste, valgt, { flere = false, loddrett = false } = {}) => `<div class="valg${loddrett ? ' loddrett' : ''}">${liste.map(([v, t, om]) =>
  `<label><input type="${flere ? 'checkbox' : 'radio'}" name="${navn}" value="${v}"${(flere ? (valgt || []).includes(v) : valgt === v) ? ' checked' : ''}><span><span style="display:contents">${e(t)}${om ? `<small>${e(om)}</small>` : ''}</span></span></label>`).join('')}</div>`;
const gruppe = (tittel, innhold, hjelp) => `<fieldset><legend>${tittel}</legend>${hjelp ? `<p class="dus liten">${hjelp}</p>` : ''}${innhold}</fieldset>`;
const felt = (tittel, innhold) => `<label class="felt"><span>${tittel}</span>${innhold}</label>`;
const par = o => Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? v : v.navn, v.om]);
const alleLogger = () => Object.values(data.hunder).flatMap(x => x.logger);
const okt = (h, p) => R.oktFor(h, p, data.steder, alleLogger());
const svarTekst = o => I.FERDIGHETER[o.ferdighet].valg.find(v => v[0] === o.svar)?.[1] || ({ ikke: 'Ikke observert', usikker: 'Usikker' }[o.svar] ?? 'Ikke besvart');
const UTKAST = '<span class="merke">Utkast, ikke faglig gjennomgått</span>';

const losFelter = (pre, o, h) => `<div data-losfelt ${o.svar && !['ikke', 'usikker', 'ingen'].includes(o.svar) ? '' : 'hidden'}>
  ${gruppe('Hva vet du om viltet?', valg(pre + 'grunnlag', par(I.GRUNNLAG), o.grunnlag))}
  ${felt('Viltslag, hvis du vet det', `<select name="${pre}vilt"><option value="">Vet ikke</option>${Object.entries(I.VILT).map(([k, v]) => `<option value="${k}"${o.vilt === k ? ' selected' : ''}>${v.navn}${h.vilt.includes(k) ? '' : ' (ikke valgt som ønsket vilt)'}</option>`).join('')}</select>`)}
  ${felt('Omtrent hvor mange minutter?', `<input name="${pre}varighet" type="number" inputmode="numeric" min="1" max="600" value="${e(o.varighet)}">`)}</div>`;
const ferdighetValg = (f, pre, o, h) => {
  const x = I.FERDIGHETER[f];
  return `<div data-ferdighet="${f}">${gruppe(e(R.startStatus(h).nivaa === 1 && x.startSpor || x.spor), valg(pre + 'svar', [...x.valg.map(v => v.slice(0, 2)), ['ikke', 'Ikke observert', 'Det skjedde ikke, eller du så det ikke'], ['usikker', 'Usikker', 'Du så noe, men vet ikke hva det betydde']], o.svar, { loddrett: true }), x.hjelp)}${f === 'los' ? losFelter(pre, o, h) : ''}</div>`;
};
const lesObs = (fd, pre, ferdighet) => {
  const svar = fd.get(pre + 'svar'); if (!svar) return null;
  const o = { ferdighet, svar };
  if (ferdighet === 'los' && !['ikke', 'usikker', 'ingen'].includes(svar)) {
    for (const k of ['grunnlag', 'vilt']) if (fd.get(pre + k)) o[k] = fd.get(pre + k);
    const v = tall(fd.get(pre + 'varighet'), 1, 600); if (v) o.varighet = v;
  }
  return o;
};
const tall = (v, min, maks) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n >= min && n <= maks ? n : null; };

// ---- Oppstart ----
function velkommen() {
  return `<h1>Bli bedre kjent med jakthunden din</h1>
  <p>Beskriv hunden og hva du har sett på tur. Du får en ukeplan, og appen forklarer hva dere bør gjøre neste gang.</p>
  <a class="knapp primar full" href="#/ny">Legg til hund</a>
  <p class="dus liten" style="margin-top:16px">Alt lagres bare i denne nettleseren på denne enheten. Du trenger ingen konto.</p>
  ${matchMedia('(display-mode: standalone)').matches ? '' : '<div class="varsel"><b>Legg appen på hjemskjermen først.</b> Velg «Del» på iPhone eller menyen på Android, og så «Legg til på Hjem-skjerm» eller «Installer». Åpne den derfra før du legger inn hunden. På iPhone deles ikke data mellom Safari og appen på hjemskjermen.</div>'}
  <button class="lenke" data-gjor="importer">Hent fra sikkerhetskopi</button>`;
}

function profilSkjema(h, ny) {
  const a = h.fodt ? R.alderMnd(h, R.iDag()) : null;
  return `${ny ? '<div class="fremdrift"><i style="width:20%"></i></div>' : ''}<h1>${ny ? 'Legg til hund' : 'Endre hund'}</h1>
  <form data-skjema="profil" novalidate>
  ${felt('Navn', `<input name="navn" maxlength="40" autocomplete="off" value="${e(h.navn)}">`)}
  ${felt('Fødselsdato', `<input name="fodt" type="date" max="${R.iDag()}" value="${h.omtrentlig ? '' : e(h.fodt)}">`)}
  ${felt('Eller omtrentlig alder i år', `<input name="alder" inputmode="decimal" placeholder="For eksempel 2,5" value="${h.omtrentlig ? String(Math.round(a / 1.2) / 10).replace('.', ',') : ''}">`)}
  ${felt('Rase eller blanding', `<input name="rase" maxlength="60" autocomplete="off" value="${e(h.rase)}">`)}
  ${gruppe('Hundetype', valg('type', par(I.HUNDETYPER), h.type))}
  ${gruppe('Hvor mye jakterfaring har hunden?', valg('erfaring', par(I.ERFARING), h.erfaring, { loddrett: true }), 'En helt fersk drivende hund starter med å søke selv. Resten åpnes når den er klar.')}
  ${felt('Mankehøyde i cm (valgfritt)', `<input name="hoyde" type="number" inputmode="numeric" min="15" max="100" value="${e(h.hoyde)}">`)}
  ${gruppe('Hvor mange økter vil du ha per uke?', valg('okter', [1, 2, 3, 4, 5, 6].map(n => [String(n), String(n)]), h.okter ? String(h.okter) : null), 'Turer og jogg i bånd teller med.')}
  ${gruppe('Hvor lang tur i raskt tempo går hunden uten å bli sliten?', valg('kondisjon', [...par(I.KONDISJON), ['', 'Usikker']], h.kondisjon ?? (ny ? null : '')))}
  <p class="feil" role="alert" hidden></p>
  <button class="primar full">${ny ? 'Neste: mål' : 'Lagre'}</button></form>`;
}

function malSkjema(h, ny) {
  return `${ny ? '<div class="fremdrift"><i style="width:40%"></i></div>' : ''}<h1>Mål for ${e(h.navn)}</h1>
  <form data-skjema="mal" novalidate>
  ${gruppe('Hovedmål', valg('mal', Object.entries(I.HOVEDMAL).map(([k, v]) => [k, v.navn + (v.full ? '' : ' (begrenset tilbud)'), v.om]), h.mal, { loddrett: true }))}
  ${gruppe('Ønsket vilt', valg('vilt', par(I.VILT), h.vilt, { flere: true }), 'Velg alt hunden skal jobbe med. Los på annet vilt regnes ikke som fremgang.')}
  ${gruppe('Tilleggsmål (valgfritt)', valg('tillegg', par(I.TILLEGGSMAL), h.tillegg, { flere: true, loddrett: true }), 'Ettersøk kommer i en senere versjon.')}
  <p class="feil" role="alert" hidden></p>
  <button class="primar full">${ny ? 'Neste: kartlegging' : 'Lagre'}</button>
  ${ny && Object.values(data.hunder).some(x => x.klar) ? '<button type="button" class="lenke" data-gjor="avbryt-ny">Avbryt og gå tilbake til hundene mine</button>' : ''}</form>`;
}

function kartlegging(h, nr, enkelt) {
  const liste = R.ferdigheterFor(h), f = enkelt || liste[nr], x = I.FERDIGHETER[f];
  const o = h.kartlegging.filter(k => k.ferdighet === f).at(-1) || {};
  const ny = !enkelt;
  return `${ny ? `<div class="fremdrift"><i style="width:${40 + 60 * nr / liste.length}%"></i></div><p class="dus liten">Kartlegging, ${nr + 1} av ${liste.length}</p>` : ''}
  <h1>${x.navn}</h1>${ny && nr === 0 ? '<p class="dus">Svar ut fra det du faktisk har sett. Det er helt greit å ikke vite.</p>' : ''}
  <form data-skjema="kart" data-f="${f}" data-nr="${nr}" ${enkelt ? 'data-enkelt="1"' : ''}>
  ${ferdighetValg(f, '', ny ? o : {}, h)}
  ${felt('Beskriv en konkret observasjon (valgfritt)', `<textarea name="tekst" maxlength="1000">${ny ? e(o.tekst) : ''}</textarea>`)}
  <p class="dus liten">Teksten lagres som notat. Svaret du velger over, er det som styrer planen.</p>
  <p class="feil" role="alert" hidden></p>
  <button class="primar full">${enkelt ? 'Lagre' : nr + 1 < liste.length ? 'Neste' : 'Lag ukeplan'}</button>
  ${ny ? `<div class="rad"><a class="knapp lenke" href="${nr ? '#/kart/' + (nr - 1) : '#/mal'}">Tilbake</a><button type="button" class="lenke" data-gjor="hopp-kart" data-nr="${nr}">Hopp over</button></div>` : '<a class="knapp lenke" href="#/fremgang">Avbryt</a>'}
  </form>`;
}

// ---- I dag ----
const stedLinje = o => o.sted ? `<div class="hvorfor"><p><b>Foreslått sted: ${e(o.sted.navn)}</b></p>${o.stedHvorfor ? `<p>${e(o.stedHvorfor)}</p>` : ''}</div>` : '';
const viltKnapp = (o, p) => p.lite ? `<button class="full" style="margin-bottom:10px" data-gjor="lite-angre" data-id="${p.id}">Det er vilt her likevel</button>` : o.krever || (o.ovelse === 'sittesok' && o.sted) ? `<button class="full" style="margin-bottom:10px" data-gjor="lite" data-id="${p.id}">Lite vilt her nå</button>` : '';
const oktInnhold = o => `${stedLinje(o)}<p><b>Mål:</b> ${e(o.mal)}</p><p>${e(o.gjor)}</p>
  ${o.se.length ? `<h3>Legg merke til</h3><ul>${o.se.map(s => `<li>${e(s)}</li>`).join('')}</ul>` : ''}
  <div class="hvorfor"><p><b>Hvorfor denne økta?</b></p><p>${e(o.hvorfor || 'Den gir variasjon og grunnlag for jakttreningen.')}</p></div>
  ${o.type === 'slipp' ? `<details><summary>Sjekk før du slipper</summary><div><ul>${I.SJEKKLISTE.map(s => `<li>${s}</li>`).join('')}</ul></div></details>` : ''}
  ${o.videre ? `<details><summary>Hva avgjør neste steg?</summary><div><p>${e(o.videre)}</p></div></details>` : ''}`;

function varsler(h) {
  const stopp = R.helsestopp(h), inn = R.ferdigheterFor(h).includes('innkalling') && R.vurder(h, 'innkalling').nivaa === 0;
  return `${stopp ? `<div class="fare"><p><b>Trening på pause.</b> Du registrerte ${datoTekst(stopp.dato)} at ${e(h.navn)} var halt, sår eller hadde vondt. Kontakt veterinær hvis det ikke går over.</p><button data-gjor="frisk">${e(h.navn)} er frisk igjen</button></div>` : ''}
  ${inn && !stopp ? '<div class="varsel"><b>Innkalling er krevende nå.</b> Slipp bare i trygt terreng langt fra vei, og ha peiler på.</div>' : ''}
  ${R.regelvarsler(h).map(t => `<div class="varsel">${e(t)} <a href="#/hund">Endre</a></div>`).join('')}`;
}

function startKort(h) {
  const s = R.startStatus(h), G = R.GRENSER, av = (n, m) => `${Math.min(n, m)} av ${m}`; if (s.nivaa === 3) return '';
  return s.nivaa === 1 ? `<div class="kort"><b>Startnivå: søke på egen hånd</b><p>Spor og uttak åpnes når dere har hatt:</p><ul><li>${av(s.sok, G.startEgetSok)} turer der hunden gikk ut selv${s.sok >= G.startEgetSok && s.dager < G.startDager ? ', men det må være på minst to ulike dager' : ''}</li><li>${av(s.vilt, G.startVilt)} turer med vilt eller ferske spor</li></ul></div>`
    : `<div class="kort"><b>Nivå 2: spor og uttak</b><p>Los og arbeid ved tap åpnes når hunden har fått vilt på beina på ${G.startUttak} turer. Nå: ${av(s.uttak, G.startUttak)}.</p></div>`;
}
function idag(h) {
  const d = R.iDag(), p = R.nesteOkt(h, d), fokus = R.prioriter(h)[0];
  if (R.helsestopp(h)) {
    const r = R.lagOkt(h, 'rolig', d);
    return `<h1>${e(h.navn)}</h1>${varsler(h)}<section class="hoved"><p class="dus">Nå</p><h2>${r.tittel}</h2><p>${r.gjor}</p></section>`;
  }
  const o = p && okt(h, p);
  const glemt = h.plan.okter.filter(x => x.status === 'planlagt' && x.dato < d && R.dagerMellom(x.dato, d) <= 7);
  return `<h1>${e(h.navn)}</h1>${startKort(h) || `<p class="dus">Ukens fokus: <b>${I.FERDIGHETER[fokus.ferdighet].navn}</b>, ${R.vurderingstekst(fokus).toLowerCase()}</p>`}
  ${varsler(h)}
  ${h.mal === 'drivende' && !h.erfaring ? `<div class="kort"><b>Er ${e(h.navn)} helt fersk på jakt?</b><p>Da starter dere enkelt: Sett deg i skogen og la hunden søke. Spor, los og resten kommer senere. Det du har lagret, blir værende.</p><div class="knapper"><button class="primar" data-gjor="erfaring" data-v="fersk">Ja, start enkelt</button><button data-gjor="erfaring" data-v="noe">Nei</button></div></div>` : ''}
  ${o ? `<section class="hoved"><div class="rad"><span class="dus">${naar(p.dato)}</span>${o.merke ? `<span class="merke">${o.merke}</span>` : ''}</div>
  <h2>${e(o.tittel)}</h2><p class="dus">Omtrent ${o.min} minutter</p>${oktInnhold(o)}${viltKnapp(o, p)}
  <a class="knapp primar full" href="#/logg/plan/${p.id}">Loggfør økta</a></section>` : ''}
  <a class="knapp full" href="#/logg/ny">Loggfør noe annet</a>
  ${data.steder.length ? '' : '<div class="kort" style="margin-top:12px"><b>Hvor trener dere?</b><p>Legg inn stedene dine, så kan appen foreslå hvor dere bør dra.</p><a class="knapp" href="#/sted/ny">Legg til sted</a></div>'}
  ${glemt.length ? `<h2>Ikke loggført</h2>${glemt.map(x => `<div class="kort rad"><span>${okt(h, x).tittel}<br><span class="dus liten">${naar(x.dato)}</span></span><span><a class="knapp" href="#/logg/plan/${x.id}">Loggfør</a> <button class="lenke" data-gjor="hopp" data-id="${x.id}">Hopp over</button></span></div>`).join('')}` : ''}
  <p style="margin-top:18px">${UTKAST}</p>`;
}

// ---- Plan ----
function plan(h) {
  const d = R.iDag(), p = h.plan, vis = p.okter.filter(x => x.dato >= p.start || (x.status === 'planlagt' && x.dato >= d));
  const rad = x => {
    const o = okt(h, x), l = x.loggId && h.logger.find(y => y.id === x.loggId);
    const tittel = l && l.type !== o.type ? I.OKTTYPER[l.type].navn : x.tittel || o.tittel;
    return `<section class="kort okt${x.status === 'planlagt' ? '' : ' ferdig'}"><div class="dag"><span class="liten">${DAGER[R.ukedag(x.dato)]}</span><b>${+x.dato.slice(8)}</b><span class="liten dus">${MND[+x.dato.slice(5, 7) - 1].slice(0, 3)}</span></div><div>
    <b>${e(tittel)}</b><p class="dus liten">${x.status === 'gjort' ? 'Gjennomført' : x.status === 'hoppet' ? 'Hoppet over' : `Omtrent ${o.min} minutter${x.flyttet ? ', flyttet av deg' : ''}${x.dato < d ? ', ikke loggført' : ''}`}</p>
    ${x.status === 'planlagt' ? `<details><summary>Se og endre</summary><div>${oktInnhold(o)}${viltKnapp(o, x)}
      ${felt('Flytt til', `<input type="date" data-flytt="${x.id}" min="${d}" value="${x.dato}">`)}
      <div class="knapper"><a class="knapp primar" href="#/logg/plan/${x.id}">Loggfør</a><button data-gjor="hopp" data-id="${x.id}">Hopp over</button></div></div></details>`
      : x.status === 'gjort' ? `<a href="#/logg/rediger/${x.loggId}">Se eller rediger loggen</a>` : `<button class="lenke" data-gjor="angre" data-id="${x.id}">Angre</button>`}
    </div></section>`;
  };
  return `<h1>Plan</h1><p class="dus">${datoTekst(p.start)}–${datoTekst(R.pluss(p.start, 6))}, ${h.okter} ${h.okter === 1 ? 'økt' : 'økter'} per uke</p>
  ${varsler(h)}${R.baandtvang(d) ? '<div class="varsel">Det er båndtvang til og med 20. august. Planen har derfor bare økter i bånd eller hjemme. Lokale regler kan gjelde lenger.</div>' : ''}
  ${vis.map(rad).join('')}
  <p class="dus liten">Når du loggfører noe nytt, kan kommende økter endre seg. Økter du har flyttet, står fast.</p>${UTKAST}`;
}

// ---- Logg ----
function nyLogg(h, planId) {
  const p = planId && h.plan.okter.find(x => x.id === planId), o = p && okt(h, p), d = R.iDag();
  return { dato: p && p.dato < d ? p.dato : d, type: o ? o.type : null, planId: p?.id || null, fokus: o?.ferdighet || (o && I.OVELSER[o.ovelse].loggFokus) || null, stedId: o?.sted?.id || null, observasjoner: [] };
}
// Ferdighetene loggen spør om, den viktigste først. Uten ferske spor droppes alt som krever vilt.
function loggFerdigheter(h, l) {
  // Svar som allerede ligger i loggen, vises alltid, også om ferdigheten ikke er åpnet ennå.
  const apne = R.ferdigheterFor(h).filter(x => l.type !== 'slipp' || x !== 'innkalling' || R.startStatus(h).nivaa > 1);
  const alle = I.FERDIGHETER_FOR_MAL[h.mal].filter(x => apne.includes(x) || l.observasjoner.some(o => o.ferdighet === x));
  let f = l.type === 'slipp' ? alle : l.type === 'ovelse' ? I.OKTTYPER.ovelse.ferdigheter.filter(x => alle.includes(x) || x === l.fokus || x === 'innkalling') : [];
  if (l.ferskt === 'nei') f = f.filter(x => !I.OVELSER[x].krever);
  const fokus = f.includes(l.fokus) ? l.fokus : l.type === 'ovelse' ? 'innkalling' : (l.ferskt === 'nei' || R.startStatus(h).nivaa === 1) && f.includes('sok') ? 'sok' : R.prioriter(h).map(v => v.ferdighet).find(x => f.includes(x));
  return f.length ? [fokus, ...f.filter(x => x !== fokus)] : [];
}
function loggSkjema(h, l) {
  const t = l.type, hode = `<h1>${l.id ? 'Rediger logg' : 'Loggfør'}</h1>`;
  const typer = gruppe('Hva gjorde dere?', valg('type', par(I.OKTTYPER), t));
  if (!t) return `${hode}<form data-skjema="logg">${typer}</form>`;
  const f = loggFerdigheter(h, l), delt = f.length > 0, steg = utkast.steg = Math.min(utkast.steg || 0, delt ? f.length + 1 : 0);
  const b = l.blod || {}, sist = !delt || steg === f.length + 1;
  const start = `${typer}
  ${felt('Dato', `<input type="date" name="dato" max="${R.iDag()}" value="${l.dato}">`)}
  ${t === 'hvile' ? '' : data.steder.length ? felt('Sted (valgfritt)', `<select name="stedId"><option value="">Ikke valgt</option>${data.steder.map(s => `<option value="${s.id}"${l.stedId === s.id ? ' selected' : ''}>${e(s.navn)}</option>`).join('')}</select>`) : ''}
  ${felt('Omtrent hvor mange minutter? (valgfritt)', `<input name="min" type="number" inputmode="numeric" min="1" max="1440" value="${e(l.min)}">`)}
  ${t === 'slipp' ? gruppe('Fant dere ferske spor, eller gikk hunden på vilt?', valg('ferskt', par(I.FERSKT), l.ferskt), 'Svarer du nei, slipper du spørsmålene om spor, uttak, los og tap.') : ''}
  ${t === 'blodspor' ? `<h2>Sporet</h2>${felt('Lengde i meter', `<input name="lengde" type="number" inputmode="numeric" min="1" max="10000" value="${e(b.lengde)}">`)}
    ${felt('Liggetid i timer', `<input name="liggetid" inputmode="decimal" value="${e(String(b.liggetid ?? '').replace('.', ','))}">`)}
    ${felt('Terreng', `<input name="terreng" maxlength="100" value="${e(b.terreng)}">`)}
    ${felt('Hva var krevende?', `<textarea name="krevende" maxlength="500">${e(b.krevende)}</textarea>`)}` : ''}`;
  const slutt = `${['slipp', 'ovelse', 'blodspor'].includes(t) ? gruppe('Hvor mye hjelp trengte hunden?', valg('hjelp', par(I.HJELP), l.hjelp)) : ''}
  ${(t === 'slipp' || t === 'ovelse') && !l.stedId ? gruppe('Hvor var dere?', valg('miljo', par(I.MILJO).filter(x => t !== 'slipp' || x[0] !== 'hjemme'), l.miljo)) : ''}
  ${t === 'slipp' || t === 'blodspor' ? gruppe('Føre', valg('fore', par(I.FORE), l.fore)) : ''}
  ${gruppe('Hvordan var hunden etterpå?', valg('form', par(I.FORM), l.form))}
  ${felt('Notat (valgfritt)', `<textarea name="tekst" maxlength="2000">${e(l.tekst)}</textarea>`)}`;
  const x = f[steg - 1];
  const midt = x && !sist ? `<p class="dus liten">Spørsmål ${steg} av ${f.length}. Du kan gå videre uten å svare.</p>${ferdighetValg(x, x + '_', l.observasjoner.find(o => o.ferdighet === x) || {}, h)}` : '';
  return `${delt ? `<div class="fremdrift"><i style="width:${100 * (steg + 1) / (f.length + 2)}%"></i></div>` : ''}${hode}<form data-skjema="logg" novalidate>
  ${!delt ? start + slutt : steg === 0 ? start : sist ? slutt : midt}
  <p class="feil" role="alert" hidden></p>
  <button class="primar full">${sist ? 'Lagre' : 'Neste'}</button>
  ${delt ? `<div class="rad">${steg ? '<button type="button" class="lenke" data-gjor="logg-tilbake">Tilbake</button>' : '<span></span>'}${!sist ? '<button type="button" class="lenke" data-gjor="logg-slutt">Hopp til slutten</button>' : ''}</div>` : ''}
  ${l.id ? '<button type="button" class="lenke slett" data-gjor="slett-logg">Slett loggen</button>' : ''}</form>`;
}
function lesLogg(form, h, l) {
  const fd = new FormData(form), ut = { ...l, type: fd.get('type') || l.type };
  for (const k of ['dato', 'tekst', 'hjelp', 'miljo', 'fore', 'form', 'stedId', 'ferskt']) if (form.elements[k]) ut[k] = fd.get(k) || null;
  if (form.elements.min) ut.min = tall(fd.get('min'), 1, 1440);
  // Behold svar for ferdigheter som ikke vises akkurat nå, til lagring.
  const vist = [...form.querySelectorAll('[data-ferdighet]')].map(x => x.dataset.ferdighet);
  ut.observasjoner = [...l.observasjoner.filter(o => !vist.includes(o.ferdighet)), ...vist.map(f => lesObs(fd, f + '_', f)).filter(Boolean)];
  if (form.elements.lengde) ut.blod = { lengde: tall(fd.get('lengde'), 1, 10000), liggetid: tall(fd.get('liggetid'), 0, 1000), terreng: fd.get('terreng').trim(), krevende: fd.get('krevende').trim() };
  return ut;
}
function resultat(h, l) {
  const p = R.nesteOkt(h, R.iDag()), o = p && okt(h, p);
  // Etter en hard tur er neste økt ofte hvile. Vis da også hva dere skal trene på etterpå.
  const p2 = p?.ovelse === 'rolig' && h.plan.okter.find(x => x.status === 'planlagt' && x.dato > p.dato && okt(h, x).type === 'slipp'), o2 = p2 && okt(h, p2);
  const obs = l.observasjoner || [];
  return `<h1>Økta er lagret</h1>
  ${obs.length ? `<h2>Dette observerte du</h2><ul>${obs.map(x => `<li><b>${I.FERDIGHETER[x.ferdighet].navn}:</b> ${e(svarTekst(x))}</li>`).join('')}</ul>` : ''}
  <h2>Råd til neste gang</h2><div class="kort"><ul>${R.radEtter(h, l, R.iDag()).map(t => `<li>${e(t)}</li>`).join('')}</ul></div>
  ${o ? `<section class="hoved"><p class="dus">Neste økt: ${naar(p.dato).toLowerCase()}</p><h2>${e(o.tittel)}</h2>${o.sted ? `<p><b>Sted:</b> ${e(o.sted.navn)}. ${e(o.stedHvorfor)}</p>` : ''}<p>${e(o.gjor)}</p><div class="hvorfor"><p><b>Hvorfor?</b></p><p>${e(o.hvorfor)}</p></div></section>` : ''}
  ${o2 ? `<section class="kort"><p class="dus">Neste slipp: ${naar(p2.dato).toLowerCase()}</p><h3>${e(o2.tittel)}</h3><p>${e(o2.gjor)}</p><div class="hvorfor"><p><b>Hvorfor?</b></p><p>${e(o2.hvorfor)}</p></div></section>` : ''}
  <div class="knapper"><a class="knapp primar" href="#/idag">Ferdig</a><a class="knapp" href="#/logg/rediger/${l.id}">Rediger</a></div><p style="margin-top:16px">${UTKAST}</p>`;
}

// ---- Fremgang ----
function fremgang(h) {
  const s = R.ukeoppsummering(h, R.iDag());
  const logger = [...h.logger].sort((a, b) => b.dato.localeCompare(a.dato) || b.opprettet - a.opprettet);
  return `<h1>Fremgang</h1>
  ${s ? `<section class="kort"><b>Siste sju dager</b><p>${s.okter} økter${s.minutter ? ` og ${s.minutter} minutter` : ''}${s.kondisjon ? `, av dette ${s.kondisjon} minutter kondisjon` : ''}.</p>
    ${s.fungerte.length ? `<p>Observert at det fungerte: ${s.fungerte.join(', ')}.</p>` : ''}${s.krevende.length ? `<p>Observert som krevende: ${s.krevende.join(', ')}.</p>` : ''}</section>` : '<p class="dus">Ukeoppsummeringen kommer når du har loggført minst to økter på sju dager.</p>'}
  <h2>Ferdigheter</h2>
  ${R.ferdigheterFor(h).map(f => {
    const v = R.vurder(h, f), x = I.FERDIGHETER[f], o = R.lagOkt(h, f, R.iDag());
    return `<details><summary>${x.navn}: ${R.vurderingstekst(v)}</summary><div>
      <h3>Vurdering</h3><p>${{ ingen: 'Det finnes ingen observasjoner å vurdere ut fra ennå.', forelopig: `Foreløpig. Bygger på ${v.antall} ${v.antall === 1 ? 'observasjon' : 'observasjoner'}.`, flere: `Bygger på de siste av ${v.antall} observasjoner.` }[v.sikkerhet]}</p>
      ${v.nivaa === null ? '' : `<p class="liten dus">Trinn ${v.trinn} av 3</p><div class="nivaa" aria-hidden="true">${[1, 2, 3].map(n => `<i class="${n <= v.trinn ? 'pa' : ''}"></i>`).join('')}</div>`}
      <h3>Observasjoner</h3>${v.alle.length ? `<ul class="tidslinje">${[...v.alle].reverse().slice(0, 12).map(y => `<li>${e(svarTekst(y))}${y.varighet ? `, omtrent ${y.varighet} minutter` : ''}${y.vilt ? `, ${I.VILT[y.vilt].navn.toLowerCase()}` : ''}${y.tekst ? `<br>«${e(y.tekst)}»` : ''}<br><span class="dus liten">${datoTekst(y.dato)}, ${y.kilde}${y.loggId ? ` <a href="#/logg/rediger/${y.loggId}">Rediger</a>` : ''}</span></li>`).join('')}</ul>` : '<p class="dus">Ingen ennå.</p>'}
      <h3>Anbefaling</h3><p>${e(o.gjor)}</p>
      <a class="knapp" href="#/kartlegg/${f}">Oppdater status</a></div></details>`;
  }).join('')}
  ${R.startStatus(h).nivaa < 3 ? `<p class="dus">Kommer senere: ${I.FERDIGHETER_FOR_MAL[h.mal].filter(f => !R.ferdigheterFor(h).includes(f)).map(f => I.FERDIGHETER[f].navn.toLowerCase()).join(', ')}. Tidligere svar er lagret.</p>` : ''}
  <h2>Alle økter</h2>${logger.length ? `<div class="kort"><ul class="tidslinje">${logger.map(l => `<li><a href="#/logg/rediger/${l.id}"><b>${I.OKTTYPER[l.type].navn}</b></a> ${[l.min && `${l.min} minutter`, l.blod?.lengde && `${l.blod.lengde} meter`, l.blod?.liggetid != null && `${String(l.blod.liggetid).replace('.', ',')} timer gammelt`].filter(Boolean).join(', ')}<br><span class="dus liten">${datoTekst(l.dato)}${l.stedId && stedNavn(l.stedId) ? ', ' + e(stedNavn(l.stedId)) : ''}</span>${l.tekst ? `<br>${e(l.tekst)}` : ''}</li>`).join('')}</ul></div>` : '<p class="dus">Du har ikke loggført noen økter ennå.</p>'}
  ${UTKAST}`;
}

// ---- Steder ----
const stedNavn = id => data.steder.find(s => s.id === id)?.navn;
function stederSide() {
  const d = R.iDag(), logger = alleLogger();
  return `<h1>Mine steder</h1><p class="dus">Appen foreslår sted ut fra hva dere skal trene på, tillatelse, trygghet og hvor dere fant spor sist.</p>
  ${data.steder.map(s => {
    const st = R.stedStatus(s, logger, d), ok = R.harTillatelse(s, d);
    return `<section class="kort"><h3 style="margin-top:0">${e(s.navn)}</h3><p class="dus liten">${s.bruk.map(b => I.STEDBRUK[b]).join(', ')}</p>
    ${s.bruk.includes('slipp') ? `<p>Vilt nå: <b>${I.MENGDE[st.mengde].toLowerCase()}</b>${st.mengde === 'ukjent' ? '' : ` <span class="dus liten">(${st.fraLogg ? 'fra loggen' : 'notert av deg'} ${datoTekst(st.per)})</span>`}</p>` : ''}
    <p>${ok ? `Tillatelse: ja${s.tillatTil ? `, til ${datoTekst(s.tillatTil)} ${s.tillatTil.slice(0, 4)}` : ''}` : s.tillatelse === 'ja' ? 'Tillatelsen er gått ut' : `Tillatelse: ${I.TILLATELSE[s.tillatelse].toLowerCase()}`}${!ok && s.bruk.some(b => b === 'slipp' || b === 'blodspor') ? '. Foreslås ikke til slipp eller blodspor.' : ''}</p>
    ${s.notat ? `<p>${e(s.notat)}</p>` : ''}<p class="dus liten">${st.besok ? `${st.besok} ${st.besok === 1 ? 'økt' : 'økter'} loggført, sist ${datoTekst(st.sistBesok)}` : 'Ingen økter loggført her ennå'}</p>
    <a class="knapp" href="#/sted/${s.id}">Endre</a></section>`;
  }).join('') || '<p>Du har ikke lagt inn noen steder ennå.</p>'}
  <a class="knapp primar full" href="#/sted/ny">Legg til sted</a>`;
}
function stedSkjema(s) {
  return `<h1>${s.id ? 'Endre sted' : 'Legg til sted'}</h1><form data-skjema="sted" data-id="${s.id || ''}" novalidate>
  ${felt('Navn på stedet', `<input name="navn" maxlength="60" autocomplete="off" value="${e(s.navn)}">`)}
  ${gruppe('Hva bruker du stedet til?', valg('bruk', par(I.STEDBRUK), s.bruk, { flere: true }))}
  ${gruppe('Har du tillatelse til å jakte eller trene der?', valg('tillatelse', par(I.TILLATELSE), s.tillatelse), 'Trening med løs hund og annen hundetrening utover vanlig lufting krever tillatelse fra grunneier.')}
  ${felt('Tillatelsen varer til (valgfritt)', `<input type="date" name="tillatTil" value="${e(s.tillatTil)}">`)}
  ${gruppe('Er det trygt å slippe hunden der?', valg('trygt', par(I.TRYGT), s.trygt, { loddrett: true }), 'Tenk på vei, jernbane, bufe, rein og usikker is.')}
  ${gruppe('Hvor mye vilt er det der nå?', valg('mengde', par(I.MENGDE), s.id ? R.stedStatus(s, alleLogger(), R.iDag()).mengde : s.mengde), 'Dette oppdateres når du loggfører turer der.')}
  ${gruppe('Hvilket vilt har du sett der? (valgfritt)', valg('vilt', par(I.VILT), s.vilt, { flere: true }))}
  ${gruppe('Har hunden vært der før?', valg('kjent', [['ja', 'Ja'], ['nei', 'Nei']], s.kjent))}
  ${felt('Notat (valgfritt)', `<textarea name="notat" maxlength="500" placeholder="For eksempel hvor du parkerer eller slipper">${e(s.notat)}</textarea>`)}
  <p class="feil" role="alert" hidden></p><button class="primar full">Lagre</button>
  <div class="rad"><a class="knapp lenke" href="#/steder">Avbryt</a>${s.id ? '<button type="button" class="lenke slett" data-gjor="slett-sted">Slett stedet</button>' : ''}</div></form>`;
}

// ---- Hund og innstillinger ----
function hundSide(h) {
  const a = R.alderMnd(h, R.iDag()), klare = Object.values(data.hunder);
  return `<h1>${e(h.navn)}</h1><p class="dus">${[h.rase, a < 24 ? `${a} måneder` : `${Math.floor(a / 12)} år`, I.HUNDETYPER[h.type]].filter(Boolean).map(e).join(', ')}</p>
  <div class="kort"><p><b>Hovedmål:</b> ${I.HOVEDMAL[h.mal].navn}</p>${h.erfaring ? `<p><b>Jakterfaring:</b> ${I.ERFARING[h.erfaring].navn}</p>` : ''}<p><b>Ønsket vilt:</b> ${h.vilt.map(v => I.VILT[v].navn).join(', ') || 'Ikke valgt'}</p><p><b>Tilleggsmål:</b> ${h.tillegg.map(t => I.TILLEGGSMAL[t].navn).join(', ') || 'Ingen'}</p>
  <div class="knapper"><a class="knapp" href="#/profil">Endre hund</a><a class="knapp" href="#/mal">Endre mål</a></div></div>
  ${R.regelvarsler(h).map(t => `<div class="varsel">${e(t)}</div>`).join('')}
  <h2>Mine steder</h2><a class="knapp full" href="#/steder">${data.steder.length ? `Se steder (${data.steder.length})` : 'Legg inn steder'}</a>
  <h2>Hunder</h2>${klare.length > 1 ? klare.filter(x => x.id !== h.id).map(x => `<button class="full" style="margin-bottom:8px" data-gjor="bytt" data-id="${x.id}">Bytt til ${e(x.navn)}</button>`).join('') : ''}
  <a class="knapp full" href="#/ny">Legg til en hund til</a>
  <h2>Jakttid og regler</h2><div class="kort"><p>Båndtvang gjelder i hele landet fra 1. april til og med 20. august. Kommunen kan ha flere regler. Trening med løs hund krever tillatelse fra grunneier.</p>
  ${h.vilt.filter(v => I.VILT[v].tid).map(v => `<p><b>${I.VILT[v].navn}:</b> ${I.VILT[v].tid}.</p>`).join('')}
  <p class="dus liten">Sjekket ${I.REGLER_SJEKKET}. Reglene kan endre seg, så sjekk alltid kilden før jakt.</p><ul>${I.LENKER.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul></div>
  <h2>Dine data</h2><div class="kort"><p>Alt ligger bare i denne nettleseren. Sletter du nettleserdata eller bytter telefon, blir det borte. Ta derfor en sikkerhetskopi av og til.</p>
  <div class="knapper"><button data-gjor="eksporter">Lagre sikkerhetskopi</button><button data-gjor="importer">Hent sikkerhetskopi</button></div>
  <div class="knapper"><button class="lenke slett" data-gjor="slett-hund">Slett ${e(h.navn)}</button><button class="lenke slett" data-gjor="slett-alt">Slett alt og start på nytt</button></div></div>
  <h2>Om innholdet</h2><p class="dus">Øvelser, spørsmål og regler for neste steg er et utkast. De er ikke gjennomgått av en instruktør, og erstatter ikke råd fra instruktør eller veterinær.</p>`;
}

// ---- Navigasjon ----
const IKON = { idag: '<path d="M4 11l8-7 8 7v9H4z"/>', plan: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', logg: '<path d="M12 5v14M5 12h14"/>', fremgang: '<path d="M4 19l5-6 4 3 7-9"/>', hund: '<path d="M6 4v7a6 6 0 0012 0V4l-4 3h-4zM10 11v.1M14 11v.1"/>' };
function tegnMeny(aktiv) {
  const h = hund(); meny.hidden = !h?.klar || aktiv === 'ny' || aktiv === 'kart'; if (meny.hidden) return;
  meny.innerHTML = [['idag', 'I dag'], ['plan', 'Plan'], ['logg', 'Logg'], ['fremgang', 'Fremgang'], ['hund', 'Hund']].map(([k, t]) => `<a class="${k}" href="#/${k === 'logg' ? 'logg/ny' : k}"${aktiv === k ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${IKON[k]}</svg>${t}</a>`).join('');
}
function tegn(beholdRulling) {
  if (!data) {
    app.innerHTML = '<h1>Lagrede data kan ikke leses</h1><p>Appen har ikke endret eller slettet noe. Du kan hente en sikkerhetskopi eller starte på nytt.</p><div class="knapper"><button class="primar" data-gjor="importer">Hent sikkerhetskopi</button><button class="slett" data-gjor="slett-alt">Slett og start på nytt</button></div>';
    meny.hidden = true; return;
  }
  const [s = '', a, b] = location.hash.replace(/^#\//, '').split('/'); let h = hund(), side = s;
  if (!h && s !== 'ny') side = '';
  else if (h && !h.klar && !['ny', 'mal', 'kart', 'profil'].includes(s)) side = h.mal ? 'kart' : 'mal';
  if (side !== 'logg') utkast = null;
  let html;
  switch (side) {
    case 'ny': html = profilSkjema({}, true); break;
    case 'profil': html = profilSkjema(h, !h.klar); break;
    case 'mal': html = malSkjema({ ...h, mal: h.mal || (h.type === 'drivende' ? 'drivende' : ['staende', 'stotende', 'treskaller'].includes(h.type) ? 'fugl' : h.type === 'annet' ? 'grunn' : 'storvilt') }, !h.klar); break;
    case 'kart': { if (!h.mal) { ga('#/mal'); return; } html = kartlegging(h, Math.min(Math.max(0, parseInt(a) || 0), R.ferdigheterFor(h).length - 1)); break; }
    case 'kartlegg': html = R.ferdigheterFor(h).includes(a) ? kartlegging(h, 0, a) : fremgang(h); break;
    case 'plan': html = plan(h); break;
    case 'fremgang': html = fremgang(h); break;
    case 'steder': html = stederSide(); side = 'hund'; break;
    case 'sted': { const s = data.steder.find(x => x.id === a); html = a === 'ny' ? stedSkjema({}) : s ? stedSkjema(s) : stederSide(); side = 'hund'; break; }
    case 'hund': html = hundSide(h); break;
    case 'resultat': { const l = h.logger.find(x => x.id === a); html = l ? resultat(h, l) : idag(h); break; }
    case 'logg': {
      const nokkel = `${h.id}/${a}/${b || ''}`;
      if (utkast?.nokkel !== nokkel) {
        const l = a === 'rediger' && h.logger.find(x => x.id === b);
        utkast = { nokkel, l: l ? structuredClone({ observasjoner: [], ...l }) : nyLogg(h, a === 'plan' ? b : null) };
      }
      html = loggSkjema(h, utkast.l); break;
    }
    default: html = h ? idag(h) : velkommen(); side = 'idag';
  }
  app.innerHTML = html; tegnMeny(h && !h.klar ? 'kart' : side);
  if (!beholdRulling) { scrollTo(0, 0); app.focus({ preventScroll: true }); }
}
const feil = (form, t) => { const p = form.querySelector('.feil'); p.textContent = t; p.hidden = false; p.scrollIntoView({ block: 'center' }); };

// ---- Lagre skjema ----
const SKJEMA = {
  profil(form, fd) {
    const navn = fd.get('navn').trim(), alder = tall(fd.get('alder'), 0.1, 25), d = R.iDag(), fodtInn = fd.get('fodt');
    if (!navn) return feil(form, 'Skriv inn navnet på hunden.');
    if (!fodtInn && !alder) return feil(form, 'Fyll inn fødselsdato eller omtrentlig alder.');
    if (fodtInn && (fodtInn > d || fodtInn < R.pluss(d, -365 * 25))) return feil(form, 'Sjekk fødselsdatoen.');
    if (!fd.get('type')) return feil(form, 'Velg hundetype.');
    if (!fd.get('erfaring') && (location.hash === '#/ny' || !hund()?.klar)) return feil(form, 'Velg hvor mye jakterfaring hunden har.');
    if (!fd.get('okter')) return feil(form, 'Velg antall økter per uke.');
    const felter = { navn, fodt: fodtInn || R.pluss(d, -Math.round(alder * 365.25)), omtrentlig: !fodtInn, rase: fd.get('rase').trim(), type: fd.get('type'), erfaring: fd.get('erfaring') || undefined, hoyde: tall(fd.get('hoyde'), 15, 100), okter: +fd.get('okter'), kondisjon: fd.get('kondisjon') || null };
    const ny = location.hash === '#/ny' || !hund();
    if (ny) {
      const id = L.nyId();
      // mal settes til grunn til eieren har valgt, slik at lagrede data alltid er gyldige.
      data.hunder[id] = { id, ...felter, mal: felter.type === 'drivende' ? 'drivende' : 'grunn', vilt: [], tillegg: [], kartlegging: [], logger: [], plan: null, klar: false, opprettet: Date.now() };
      data.aktiv = id;
    } else Object.assign(hund(), felter);
    if (!lagre()) return;
    navigator.storage?.persist?.();
    ga(hund().klar ? '#/hund' : '#/mal');
  },
  mal(form, fd) {
    if (!fd.getAll('vilt').length && fd.get('mal') !== 'grunn') return feil(form, 'Velg minst ett viltslag.');
    Object.assign(hund(), { mal: fd.get('mal'), vilt: fd.getAll('vilt'), tillegg: fd.getAll('tillegg') });
    if (lagre()) ga(hund().klar ? '#/hund' : '#/kart/0');
  },
  kart(form, fd) {
    const h = hund(), f = form.dataset.f, o = lesObs(fd, '', f), tekst = fd.get('tekst').trim();
    if (!o && (tekst || form.dataset.enkelt)) return feil(form, 'Velg et av svarene også. Passer ingen, velg «Usikker».');
    if (o) {
      // Under oppstart kan svaret rettes. Senere legges nye svar til i historikken.
      if (!h.klar) h.kartlegging = h.kartlegging.filter(k => k.ferdighet !== f);
      h.kartlegging.push({ ...o, tekst, dato: R.iDag(), opprettet: Date.now() });
    }
    if (form.dataset.enkelt) { if (lagre()) { beskjed('Status er oppdatert'); ga('#/fremgang'); } } else videreKart(+form.dataset.nr);
  },
  sted(form, fd) {
    const navn = fd.get('navn').trim(), gammel = data.steder.find(x => x.id === form.dataset.id);
    if (!navn) return feil(form, 'Skriv inn et navn på stedet.');
    if (!fd.getAll('bruk').length) return feil(form, 'Velg hva du bruker stedet til.');
    if (!fd.get('tillatelse')) return feil(form, 'Svar på om du har tillatelse.');
    if (fd.getAll('bruk').includes('slipp') && !fd.get('trygt')) return feil(form, 'Svar på om det er trygt å slippe hunden der.');
    const s = gammel || { id: L.nyId(), opprettet: Date.now() }, mengde = fd.get('mengde') || 'ukjent';
    const endret = !gammel || R.stedStatus(gammel, alleLogger(), R.iDag()).mengde !== mengde;
    Object.assign(s, { navn, bruk: fd.getAll('bruk'), vilt: fd.getAll('vilt'), tillatelse: fd.get('tillatelse'), tillatTil: fd.get('tillatTil') || null, trygt: fd.get('trygt') || 'nei', kjent: fd.get('kjent'), notat: fd.get('notat').trim() },
      endret && { mengde, mengdeDato: R.iDag(), mengdeTid: Date.now() });
    if (!gammel) data.steder.push(s);
    if (lagre()) { beskjed('Stedet er lagret'); ga('#/steder'); }
  },
  logg(form) {
    const h = hund(), l = lesLogg(form, h, utkast.l), antall = loggFerdigheter(h, l).length;
    if (l.dato && l.dato <= R.iDag() && antall && (utkast.steg || 0) <= antall) { utkast.l = l; utkast.steg = (utkast.steg || 0) + 1; return tegn(); }
    if (!l.dato || l.dato > R.iDag()) return feil(form, 'Velg en dato som ikke er fram i tid.');
    const gjelder = l.type === 'slipp' ? I.FERDIGHETER_FOR_MAL[h.mal].filter(f => l.ferskt !== 'nei' || !I.OVELSER[f].krever) : l.type === 'ovelse' ? I.OKTTYPER.ovelse.ferdigheter : [];
    l.observasjoner = l.observasjoner.filter(o => gjelder.includes(o.ferdighet));
    if (l.type !== 'blodspor') delete l.blod;
    if (!['slipp', 'blodspor'].includes(l.type)) delete l.fore;
    if (!['slipp', 'ovelse'].includes(l.type)) delete l.miljo;
    if (!['slipp', 'ovelse', 'blodspor'].includes(l.type)) delete l.hjelp;
    if (l.type !== 'slipp') delete l.ferskt;
    if (l.type === 'hvile') delete l.stedId;
    const s = data.steder.find(x => x.id === l.stedId);
    if (s && ['slipp', 'ovelse'].includes(l.type)) l.miljo = s.kjent === 'ja' || h.logger.some(x => x.stedId === s.id && x.id !== l.id && x.dato < l.dato) ? 'kjent' : 'nytt';
    l.tekst = (l.tekst || '').trim();
    if (l.id) h.logger[h.logger.findIndex(x => x.id === l.id)] = l;
    else {
      l.id = L.nyId(); l.opprettet = Date.now(); h.logger.push(l);
      const p = l.planId && h.plan.okter.find(x => x.id === l.planId);
      if (p) { p.tittel = okt(h, p).tittel; p.status = 'gjort'; p.loggId = l.id; }
    }
    if (lagre()) { utkast = null; ga('#/resultat/' + l.id); }
  },
};
function videreKart(nr) {
  const h = hund();
  if (nr + 1 < R.ferdigheterFor(h).length) { lagre(); return ga('#/kart/' + (nr + 1)); }
  h.klar = true; if (lagre()) { beskjed('Den første ukeplanen er klar'); ga('#/plan'); }
}

const GJOR = {
  'hopp-kart': b => videreKart(+b.dataset.nr),
  'logg-tilbake'(b) { utkast.l = lesLogg(b.form, hund(), utkast.l); utkast.steg--; tegn(); },
  'logg-slutt'(b) { utkast.l = lesLogg(b.form, hund(), utkast.l); utkast.steg = 99; tegn(); },
  lite(b) {
    const h = hund(), p = h.plan.okter.find(x => x.id === b.dataset.id), s = okt(h, p).sted;
    // Er et sted foreslått, noteres det der. Da kan et annet sted bli foreslått i stedet.
    if (s) Object.assign(s, { mengde: 'lite', mengdeDato: R.iDag(), mengdeTid: Date.now() }); else p.lite = true;
    lagre(); const o = okt(h, p);
    beskjed(o.byttet ? 'Økta er byttet til en rolig søkstur' : s && o.sted === s ? 'Notert. Legg gjerne inn flere steder.' : o.sted ? `Prøv ${o.sted.navn} i stedet` : 'Lagret'); tegn();
  },
  erfaring(b) { hund().erfaring = b.dataset.v; lagre(); tegn(); },
  'lite-angre'(b) { delete hund().plan.okter.find(x => x.id === b.dataset.id).lite; lagre(); tegn(); },
  'slett-sted'() {
    const id = document.querySelector('form').dataset.id, s = data.steder.find(x => x.id === id);
    if (!confirm(`Vil du slette ${s.navn}? Loggene dine blir værende.`)) return;
    data.steder = data.steder.filter(x => x.id !== id); lagre(); beskjed('Stedet er slettet'); ga('#/steder');
  },
  hopp(b) { hund().plan.okter.find(x => x.id === b.dataset.id).status = 'hoppet'; lagre(); beskjed('Hoppet over'); tegn(true); },
  angre(b) { hund().plan.okter.find(x => x.id === b.dataset.id).status = 'planlagt'; lagre(); tegn(true); },
  frisk() { hund().friskmeldt = Date.now(); lagre(); tegn(); },
  bytt(b) { data.aktiv = b.dataset.id; lagre(); ga('#/idag'); },
  'avbryt-ny'() { delete data.hunder[data.aktiv]; data.aktiv = Object.values(data.hunder).find(x => x.klar).id; lagre(); ga('#/idag'); },
  'slett-logg'() {
    if (!confirm('Vil du slette loggen? Dette kan ikke angres.')) return;
    const h = hund(), id = utkast.l.id; h.logger = h.logger.filter(x => x.id !== id);
    const p = h.plan.okter.find(x => x.loggId === id); if (p) { p.status = 'planlagt'; delete p.loggId; }
    utkast = null; lagre(); beskjed('Loggen er slettet'); ga('#/fremgang');
  },
  'slett-hund'() {
    const h = hund(); if (!confirm(`Vil du slette ${h.navn} og all historikk? Dette kan ikke angres.`)) return;
    delete data.hunder[h.id]; data.aktiv = Object.keys(data.hunder)[0] || null; lagre(); ga('#/idag');
  },
  'slett-alt'() {
    if (!confirm('Vil du slette alle hunder og all historikk? Dette kan ikke angres.')) return;
    L.slett(); data = L.les(); ga('#/');
  },
  async eksporter() {
    const navn = `jakthund-${R.iDag()}.json`, fil = new File([JSON.stringify(data, null, 1)], navn, { type: 'application/json' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [fil] })) { try { return await navigator.share({ files: [fil] }); } catch (x) { if (x.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(fil); a.download = navn; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
  importer() {
    const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = async () => {
      try {
        const ny = L.kontroller(JSON.parse(await i.files[0].text()));
        if (data && Object.keys(data.hunder).length && !confirm('Sikkerhetskopien erstatter alt som ligger i appen nå. Vil du fortsette?')) return;
        data = ny; if (lagre()) { beskjed('Sikkerhetskopien er hentet'); ga('#/idag'); }
      } catch { beskjed('Filen er ikke en gyldig sikkerhetskopi.'); }
    };
    i.click();
  },
};

document.addEventListener('click', ev => { const b = ev.target.closest('[data-gjor]'); if (b) GJOR[b.dataset.gjor](b); });
document.addEventListener('submit', ev => { ev.preventDefault(); SKJEMA[ev.target.dataset.skjema]?.(ev.target, new FormData(ev.target)); });
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset.flytt) {
    if (!t.value || t.value < R.iDag()) { beskjed('Velg i dag eller en senere dato.'); return tegn(true); }
    const p = hund().plan.okter.find(x => x.id === t.dataset.flytt); p.dato = t.value; p.flyttet = true; lagre(); beskjed(`Flyttet til ${datoTekst(t.value)}`); return tegn(true);
  }
  if (t.name?.endsWith('svar')) { const l = t.closest('[data-ferdighet]')?.querySelector('[data-losfelt]'); if (l) l.hidden = ['ikke', 'usikker', 'ingen'].includes(t.value); }
  if (t.form?.dataset.skjema === 'logg' && utkast) { utkast.l = lesLogg(t.form, hund(), utkast.l); if (t.name === 'type') { utkast.steg = 0; tegn(true); } }
});
addEventListener('hashchange', () => tegn());
// Ny dag mens appen har ligget i bakgrunnen, eller endringer fra en annen fane.
let sistDag = R.iDag();
document.addEventListener('visibilitychange', () => { if (!document.hidden && sistDag !== R.iDag()) { sistDag = R.iDag(); if (data && hund()?.klar) { lagre(); if (!utkast) tegn(); } } });
addEventListener('storage', () => { try { data = L.les(); if (!utkast) tegn(true); } catch { /* vent til neste åpning */ } });

if (data && hund()?.klar) lagre();
tegn();
if ('serviceWorker' in navigator && (location.protocol === 'https:')) {
  // Last inn på nytt når en ny versjon er klar, men ikke midt i et skjema.
  const hadde = navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadde && !document.querySelector('form')) location.reload(); });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
