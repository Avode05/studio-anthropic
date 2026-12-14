import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as L from '../logic.js';

// Date
assert.equal(L.addDays('2026-12-30', 3), '2027-01-02');

// Ciclo 1-3-7: scrittura, 3 ripassi giusti → consolidata
let p = L.salva(null, ' risposta ', ['a'], '2026-12-14', 1);
assert.equal(L.stato(p), 'in ripasso');
assert.equal(p.due, '2026-12-15');
assert.equal(L.inScadenza(p, '2026-12-14'), false);
p = L.valuta(p, 'ok', '2026-12-15');
assert.deepEqual([p.s, p.due], [1, '2026-12-18']);
p = L.valuta(p, 'ok', '2026-12-18');
assert.deepEqual([p.s, p.due], [2, '2026-12-25']);
p = L.valuta(p, 'ok', '2026-12-25');
assert.equal(L.stato(p), 'consolidata');
assert.equal(p.due, null);

// Errore: si torna all'inizio. A metà: si ripete domani, step invariato.
let q = L.salva(null, 'x', [], '2026-12-14', 1);
q = L.valuta(q, 'ok', '2026-12-15');
assert.equal(L.valuta(q, 'no', '2026-12-18').s, 0);
const m = L.valuta(q, 'meta', '2026-12-18');
assert.deepEqual([m.s, m.due], [1, '2026-12-19']);

// Ripasso fuori scadenza: registra ma non sposta la data
const f = L.valuta(q, 'ok', '2026-12-16');
assert.equal(f.due, q.due);
assert.equal(f.h.length, 2);

// Riscrivere la risposta non azzera il calendario
const r = L.salva(q, 'nuova risposta', ['b'], '2026-12-20', 2);
assert.deepEqual([r.s, r.due, r.r], [q.s, q.due, 'nuova risposta']);

// Alternanza fra corsi
const al = L.alterna([{ corso: 'A', id: 1 }, { corso: 'A', id: 2 }, { corso: 'B', id: 3 }, { corso: 'B', id: 4 }]);
assert.deepEqual(al.map(c => c.id), [1, 3, 2, 4]);

// Parole chiave
assert.deepEqual(L.controllaParole(['Token', 'ciclo'], 'il token è…'), [['Token', true], ['ciclo', false]]);

// Statistiche: solo i ripassi fatti all'ultimo intervallo (step 2) contano per il 7 giorni
const st = L.statistiche([{ id: 'a' }], { a: { r: 'x', s: 3, due: null, h: [['d', 'ok', 0], ['d', 'ok', 2], ['d', 'no', 2]] } });
assert.deepEqual([st.n7, st.ok7, st.pct7], [2, 1, 50]);

// Unione cloud: vince la modifica più recente
assert.equal(L.unisci({ a: { t: 1, r: 'old' } }, { a: { t: 2, r: 'new' }, b: { t: 1, r: 'b' } }).a.r, 'new');

// Carte: formato, id unici, https, corsi noti
const carte = readdirSync(new URL('../cards/', import.meta.url))
  .filter(n => n.endsWith('.md'))
  .flatMap(n => L.parseCarte(readFileSync(new URL('../cards/' + n, import.meta.url), 'utf8')));
assert.ok(carte.length >= 50, 'poche carte: ' + carte.length);
assert.equal(new Set(carte.map(c => c.id)).size, carte.length, 'id duplicati');
for (const c of carte) {
  assert.ok(c.url.startsWith('https://'), c.id + ': url');
  assert.ok(c.fonte && c.domanda && L.CORSI[c.corso], c.id + ': campi');
  assert.ok(!('risposta' in c), c.id + ': la risposta non va nelle carte');
}
console.log('OK:', carte.length, 'carte, test superati');
