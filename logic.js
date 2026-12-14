// Logica pura (senza DOM): testabile con `node tools/test.mjs`.
export const GAPS = [1, 3, 7]; // giorni di ripasso: predefiniti, modificabili qui
export const CORSI = {
  C101: 'Claude 101',
  FLU: 'AI Fluency',
  LIM: 'AI capabilities and limitations',
  CC: 'Claude Code 101',
  EXTRA: 'Extra e confronto',
};

const pad = n => String(n).padStart(2, '0');
export const fmt = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const oggi = () => fmt(new Date());
export function addDays(s, n) {
  const [y, m, d] = s.split('-').map(Number);
  return fmt(new Date(y, m - 1, d + n));
}

// Una carta: blocchi "chiave: valore" separati da una riga "---".
export function parseCarte(md) {
  return md
    .split(/\n---\n/)
    .map(b => {
      const o = {};
      for (const riga of b.split('\n')) {
        const i = riga.indexOf(': ');
        if (i > 0 && /^[a-z]+$/.test(riga.slice(0, i))) o[riga.slice(0, i)] = riga.slice(i + 2).trim();
      }
      return o;
    })
    .filter(o => o.id && o.domanda);
}

export function stato(p) {
  if (!p || !p.r) return 'nuova';
  return p.s >= GAPS.length ? 'consolidata' : 'in ripasso';
}

export const inScadenza = (p, data = oggi()) => stato(p) === 'in ripasso' && p.due <= data;

// Prima risposta scritta dall'utente: il primo ripasso è dopo GAPS[0] giorni.
export function salva(p, risposta, parole, data = oggi(), ora = Date.now()) {
  const nuovo = !p || !p.r;
  return {
    ...(p || { h: [] }),
    r: risposta.trim(),
    k: parole,
    s: nuovo ? 0 : p.s,
    due: nuovo ? addDays(data, GAPS[0]) : p.due,
    t: ora,
  };
}

// esito: 'ok' | 'meta' | 'no'. Lo schedule cambia solo se la carta era in scadenza.
export function valuta(p, esito, data = oggi(), ora = Date.now()) {
  const q = { ...p, h: [...(p.h || []), [data, esito, p.s]], t: ora };
  if (!inScadenza(p, data)) return q;
  if (esito === 'ok') {
    q.s = p.s + 1;
    q.due = q.s >= GAPS.length ? null : addDays(data, GAPS[q.s]);
  } else if (esito === 'meta') {
    q.due = addDays(data, 1);
  } else {
    q.s = 0;
    q.due = addDays(data, 1);
  }
  return q;
}

// Mette le carte in giri: una per corso alla volta, così gli argomenti si alternano.
export function alterna(carte) {
  const per = {};
  for (const c of carte) (per[c.corso] ||= []).push(c);
  const code = Object.values(per);
  const out = [];
  while (code.some(q => q.length)) for (const q of code) if (q.length) out.push(q.shift());
  return out;
}

export function mescola(a, rnd = Math.random) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export const parole = testo =>
  testo.split(',').map(s => s.trim()).filter(Boolean);

// Quali parole chiave scelte dall'utente compaiono nel suo ripasso a memoria.
export function controllaParole(k, ripasso) {
  const t = ripasso.toLowerCase();
  return k.map(w => [w, t.includes(w.toLowerCase())]);
}

// % di esiti "ok" nei ripassi fatti dopo l'intervallo più lungo (cioè a step = GAPS.length-1).
export function statistiche(carte, S) {
  let n = 0, ok = 0, scritte = 0, consolidate = 0, scadenza = 0;
  for (const c of carte) {
    const p = S[c.id];
    if (stato(p) !== 'nuova') scritte++;
    if (stato(p) === 'consolidata') consolidate++;
    if (inScadenza(p)) scadenza++;
    for (const [, e, s] of (p && p.h) || []) if (s === GAPS.length - 1) { n++; if (e === 'ok') ok++; }
  }
  return { totale: carte.length, scritte, consolidate, scadenza, n7: n, ok7: ok, pct7: n ? Math.round((100 * ok) / n) : null };
}

// Unisce due insiemi di progressi: per ogni carta vince la modifica più recente.
export function unisci(a, b) {
  const out = { ...a };
  for (const [id, p] of Object.entries(b || {})) if (!out[id] || (p.t || 0) > (out[id].t || 0)) out[id] = p;
  return out;
}
