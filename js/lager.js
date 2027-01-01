// LAGRING – alt ligger i nettleseren på denne enheten. Ingenting sendes ut.
import { HOVEDMAL, TILLEGGSMAL, HUNDETYPER, VILT, OKTTYPER, FERDIGHETER, OVELSER, STEDBRUK, MENGDE, TRYGT, TILLATELSE, ERFARING } from './innhold.js';
const NOKKEL = 'jakthund.v1';
const TOM = { versjon: 1, aktiv: null, hunder: {}, steder: [] };

export function les() {
  const r = localStorage.getItem(NOKKEL);
  return r ? kontroller(JSON.parse(r)) : structuredClone(TOM);
}
export function skriv(data) { localStorage.setItem(NOKKEL, JSON.stringify(data)); }
export function slett() { localStorage.removeItem(NOKKEL); }
export const nyId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// Kaster feil hvis en fil ikke er en gyldig sikkerhetskopi.
export function kontroller(d) {
  const dato = x => /^\d{4}-\d{2}-\d{2}$/.test(x), id = x => /^[a-z0-9-]+$/i.test(x);
  const krev = ok => { if (!ok) throw new Error('Ugyldig fil'); };
  krev(d?.versjon === 1 && d.hunder && typeof d.hunder === 'object');
  const tall = x => x == null || typeof x === 'number', obs = o => FERDIGHETER[o.ferdighet] && tall(o.varighet) && (!o.vilt || VILT[o.vilt]);
  for (const [k, h] of Object.entries(d.hunder)) {
    krev(id(k) && h.id === k && typeof h.navn === 'string' && dato(h.fodt) && HOVEDMAL[h.mal] && HUNDETYPER[h.type] && (h.erfaring == null || ERFARING[h.erfaring]) && Number.isInteger(h.okter) && h.okter >= 1 && h.okter <= 6);
    krev(h.bilde == null || (typeof h.bilde === 'string' && h.bilde.length < 1e6 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(h.bilde)));
    krev([h.vilt, h.tillegg, h.kartlegging, h.logger].every(Array.isArray) && h.vilt.every(v => VILT[v]) && h.tillegg.every(t => TILLEGGSMAL[t]));
    krev(h.kartlegging.every(o => obs(o) && dato(o.dato)));
    krev(h.logger.every(l => id(l.id) && dato(l.dato) && OKTTYPER[l.type] && tall(l.min) && tall(l.blod?.lengde) && (l.observasjoner || []).every(obs)));
    krev(!h.plan || (dato(h.plan.start) && h.plan.okter.every(o => id(o.id) && dato(o.dato) && OVELSER[o.ovelse])));
  }
  d.steder ??= []; // finnes ikke i sikkerhetskopier fra første versjon
  krev(Array.isArray(d.steder) && d.steder.every(s => id(s.id) && typeof s.navn === 'string' && Array.isArray(s.bruk) && s.bruk.every(b => STEDBRUK[b]) && Array.isArray(s.vilt) && s.vilt.every(v => VILT[v])
    && MENGDE[s.mengde] && dato(s.mengdeDato) && TRYGT[s.trygt] && TILLATELSE[s.tillatelse] && (!s.tillatTil || dato(s.tillatTil))));
  if (d.tur && !(d.hunder[d.tur.hundId] && Number.isFinite(d.tur.start) && OKTTYPER[d.tur.type])) delete d.tur;
  if (!d.hunder[d.aktiv]) d.aktiv = Object.keys(d.hunder)[0] || null;
  return d;
}
