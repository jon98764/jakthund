import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../js/regler.js';
import { FERDIGHETER, FERDIGHETER_FOR_MAL, OVELSER } from '../js/innhold.js';

const D = '2027-01-01'; // fredag
const hund = (o = {}) => ({ id: 'h', navn: 'Test', fodt: '2024-01-01', type: 'drivende', mal: 'drivende', tillegg: [], vilt: ['hare'], okter: 3, hoyde: null, kondisjon: null, kartlegging: [], logger: [], plan: null, ...o });
let n = 0;
const kart = (ferdighet, svar, x = {}) => ({ ferdighet, svar, dato: D, opprettet: ++n, ...x });
const logg = (dato, obs, x = {}) => ({ id: 'l' + ++n, opprettet: n, dato, type: 'slipp', observasjoner: obs, miljo: 'kjent', fore: 'sno', ...x });
const god = { ferdighet: 'sok', svar: 'egne' }, daarlig = { ferdighet: 'sok', svar: 'naer' };

test('alle ferdigheter har øvelse', () => {
  for (const f of Object.values(FERDIGHETER_FOR_MAL).flat()) { assert.ok(FERDIGHETER[f]); assert.ok(OVELSER[f]?.enklere); }
});

test('tom kartlegging gir plan med observasjonsoppgave', () => {
  const h = hund(); R.oppdaterPlan(h, D);
  assert.equal(h.plan.okter.length, 3);
  const o = h.plan.okter.find(x => x.rolle === 'hoved');
  assert.equal(R.lagOkt(h, o.ovelse, o.dato).merke, 'Observer');
});

test('korte loser og ukjent tap: fokus på los, ingen vurdering av tap', () => {
  const h = hund({ kartlegging: [kart('sok', 'egne'), kart('spor', 'malrettet'), kart('uttak', 'ja'), kart('los', 'kort'), kart('tap', 'usikker'), kart('tilbake', 'selv')] });
  R.oppdaterPlan(h, D);
  assert.equal(h.plan.okter.find(x => x.rolle === 'hoved').ovelse, 'los');
  assert.equal(R.vurder(h, 'tap').nivaa, null);
  assert.match(R.lagOkt(h, 'los', D).hvorfor, /arbeid ved tap/);
});

test('én god økt gir ikke opprykk, tre sammenlignbare over to dager gjør', () => {
  const h = hund({ logger: [logg('2027-01-02', [god])] });
  assert.equal(R.vurder(h, 'sok').trinn, 1);
  h.logger.push(logg('2027-01-02', [god]), logg('2027-01-02', [god]));
  assert.equal(R.vurder(h, 'sok').trinn, 1, 'samme dag');
  h.logger.push(logg('2027-01-05', [god]));
  assert.equal(R.vurder(h, 'sok').trinn, 2);
});

test('ulike forhold og mye hjelp teller ikke som sammenlignbart', () => {
  const h = hund({ logger: [logg('2027-01-02', [god]), logg('2027-01-03', [god], { fore: 'bar' }), logg('2027-01-04', [god], { hjelp: 'mye' }), logg('2027-01-05', [god])] });
  assert.equal(R.vurder(h, 'sok').trinn, 1);
});

test('krevende gir enklere variant, to på rad gir lavere trinn', () => {
  const h = hund({ kartlegging: [kart('sok', 'egne')] });
  assert.equal(R.vurder(h, 'sok').trinn, 2);
  h.logger.push(logg('2027-01-02', [daarlig]));
  assert.equal(R.vurder(h, 'sok').trinn, 2);
  assert.equal(R.lagOkt(h, 'sok', D).merke, 'Enklere variant');
  h.logger.push(logg('2027-01-03', [daarlig]));
  assert.equal(R.vurder(h, 'sok').trinn, 1);
});

test('lang los uten kjent eller ønsket vilt teller ikke som fungerer', () => {
  const h = hund(), los = x => R.nivaaFor(h, { ferdighet: 'los', svar: 'jevn', varighet: 90, ...x });
  assert.equal(los({}), 1);
  assert.equal(los({ grunnlag: 'sett', vilt: 'radyr' }), 1);
  assert.equal(los({ grunnlag: 'sett', vilt: 'hare' }), 2);
});

test('blodspor endrer ikke jaktvurderingen', () => {
  const h = hund({ kartlegging: [kart('spor', 'mister')] });
  const for_ = JSON.stringify(R.prioriter(h));
  h.logger.push(logg('2027-01-02', [{ ferdighet: 'spor', svar: 'lite' }], { type: 'blodspor', hjelp: 'mye' }));
  assert.equal(JSON.stringify(R.prioriter(h)), for_);
});

test('ny observasjon endrer plan, mens flyttet økt står og ikke blir gjennomført', () => {
  const h = hund(); R.oppdaterPlan(h, D);
  const k = h.plan.okter.find(x => x.rolle === 'kond'); k.dato = '2027-01-04'; k.flyttet = true;
  const for_ = h.plan.okter.find(x => x.rolle === 'hoved').ovelse;
  h.kartlegging.push(kart('sok', 'egne'), kart('tap', 'gaopp')); R.oppdaterPlan(h, D);
  const k2 = h.plan.okter.find(x => x.id === k.id);
  assert.deepEqual([k2.dato, k2.status], ['2027-01-04', 'planlagt']);
  const etter = h.plan.okter.find(x => x.rolle === 'hoved').ovelse;
  assert.equal(for_, 'sok'); assert.equal(etter, 'tap');
  assert.equal(new Set(h.plan.okter.map(x => x.opprinnelig)).size, h.plan.okter.length);
});

test('båndtvang og ung hund gir aldri slipp', () => {
  for (const [h, d] of [[hund({ okter: 5 }), '2027-04-01'], [hund({ okter: 5 }), '2027-08-14'], [hund({ okter: 5, fodt: '2026-08-01' }), D]]) {
    R.oppdaterPlan(h, d);
    for (const o of h.plan.okter.filter(x => x.dato <= '2027-08-20')) assert.notEqual(OVELSER[o.ovelse].type, 'slipp');
  }
  assert.equal(R.baandtvang('2027-08-20'), true); assert.equal(R.baandtvang('2027-08-21'), false); assert.equal(R.baandtvang('2027-03-31'), false);
});

test('halthet stopper trening til hunden friskmeldes', () => {
  const h = hund({ logger: [logg(D, [], { form: 'vondt' })] }); R.oppdaterPlan(h, D);
  assert.ok(h.plan.okter.every(x => x.ovelse === 'rolig'));
  h.friskmeldt = n + 1; R.oppdaterPlan(h, D);
  assert.ok(h.plan.okter.some(x => x.ovelse !== 'rolig'));
});

test('hard tur gir rolig dag etterpå', () => {
  const h = hund({ logger: [logg(D, [], { min: 120 })] }); R.oppdaterPlan(h, D);
  assert.equal(h.plan.okter.find(x => x.dato === '2027-01-02').ovelse, 'rolig');
});

test('kondisjon øker etter tre fine turer og påvirker ikke jaktarbeid', () => {
  const t = (d, form = 'fin') => logg(d, [], { type: 'tur', min: 40, form });
  const h = hund({ logger: [t('2027-01-02')] });
  assert.equal(R.kondisjon(h, '2027-01-09').min, 40);
  h.logger.push(t('2027-01-04'), t('2027-01-06'));
  assert.deepEqual([R.kondisjon(h, '2027-01-09').min, R.kondisjon(h, '2027-01-09').jogg], [25, true], 'første jogg er kort');
  const erfaren = hund({ logger: ['2027-01-02', '2027-01-04', '2027-01-06'].map(d => logg(d, [], { type: 'jogg', min: 40, form: 'fin' })) });
  assert.equal(R.kondisjon(erfaren, '2027-01-09').min, 45);
  h.logger.push(t('2027-01-08', 'sliten'));
  assert.ok(R.kondisjon(h, '2027-01-09').min < 40);
  assert.ok(R.prioriter(h).every(v => v.nivaa === null));
  assert.equal(R.kondisjon(hund({ fodt: '2026-03-01', kondisjon: 'lang' }), D).jogg, false);
});

test('planen går videre når alt er gjort eller hoppet over', () => {
  for (const okter of [1, 2, 3, 4, 5, 6]) {
    const h = hund({ okter, tillegg: ['blodspor', 'kondisjon'] }); R.oppdaterPlan(h, D);
    assert.equal(h.plan.okter.length, okter);
    h.plan.okter.forEach(x => x.status = 'hoppet'); R.oppdaterPlan(h, D);
    assert.ok(R.nesteOkt(h, D));
    R.oppdaterPlan(h, '2027-03-01'); assert.ok(R.nesteOkt(h, '2027-03-01'));
  }
});

test('mankehøyde over 41 cm gir varsel for rådyr, ikke hare', () => {
  assert.equal(R.regelvarsler(hund({ hoyde: 50 })).length, 0);
  assert.match(R.regelvarsler(hund({ hoyde: 50, vilt: ['radyr'] }))[0], /over 41/);
});
