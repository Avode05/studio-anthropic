import * as L from './logic.js';

const FILES = ['c101', 'flu', 'lim', 'cc', 'extra'];
const KEY = 'studio-anthropic-v1';
const DESC = 'studio-anthropic-progressi';
const FILE = 'progressi.json';

let carte = [];
let S = carica(); // S.c = progressi per id carta; S.cfg = impostazioni (restano sul dispositivo)
const $app = document.getElementById('app');
let sessione = null; // coda di ripasso in corso
let msgCloud = '';

function carica() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.c) return { c: s.c, cfg: s.cfg || {} };
  } catch {}
  return { c: {}, cfg: {} };
}
function salvaLocale() {
  localStorage.setItem(KEY, JSON.stringify(S));
  pianificaSync();
}

// ---------- DOM ----------
function h(tag, attrs, ...figli) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'onclick' || k === 'onsubmit' || k === 'oninput') e[k] = v;
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (const f of figli.flat()) e.append(f instanceof Node ? f : document.createTextNode(f ?? ''));
  return e;
}
const btn = (testo, onclick, cls = '') => h('button', { type: 'button', class: cls, onclick }, testo);
const vai = r => { if (location.hash === r) router(); else location.hash = r; };
const linkFonte = c =>
  c.url.startsWith('https://') ? h('a', { href: c.url, target: '_blank', rel: 'noopener noreferrer' }, c.fonte) : c.fonte;

function mostra(titolo, ...contenuto) {
  $app.replaceChildren(h('h1', { tabindex: '-1' }, titolo), ...contenuto);
  $app.querySelector('h1').focus();
}

// ---------- Viste ----------
function home() {
  const st = L.statistiche(carte, S.c);
  const nav = h('nav', { 'aria-label': 'Azioni' },
    btn(`Ripasso di oggi (${st.scadenza})`, () => avviaRipasso(), 'primario'),
    btn('Scrivi una carta nuova', () => vai('#/nuova')),
    btn('Quiz misto', () => avviaQuiz()),
    btn('Tutte le carte', () => vai('#/carte')),
    btn('Impostazioni e cloud', () => vai('#/impostazioni')),
  );
  const perCorso = Object.entries(L.CORSI).map(([k, nome]) => {
    const cs = carte.filter(c => c.corso === k);
    const scritte = cs.filter(c => L.stato(S.c[c.id]) !== 'nuova').length;
    return h('tr', null, h('th', { scope: 'row' }, nome), h('td', null, `${scritte} / ${cs.length}`));
  });
  mostra('Studio guidato',
    h('p', null, 'La risposta la scrivi tu la prima volta. Poi l\'app ti fa richiamarla a memoria dopo 1, 3 e 7 giorni.'),
    nav,
    h('h2', null, 'Dove sei'),
    h('p', null, `Carte scritte: ${st.scritte} su ${st.totale}. Consolidate: ${st.consolidate}. Da ripassare oggi: ${st.scadenza}.`),
    h('p', null, st.n7
      ? `Ripassi all'ultimo intervallo (7 giorni): ${st.ok7} giusti su ${st.n7} (${st.pct7}%). Obiettivo: almeno 80%.`
      : 'Ripassi a 7 giorni: nessuno ancora.'),
    h('table', null, h('caption', null, 'Carte scritte per corso'), h('tbody', null, perCorso)),
    h('p', { class: 'nota' }, cloudStato()),
  );
}

function cloudStato() {
  return S.cfg.token ? `Cloud collegato. ${msgCloud}` : 'Cloud non collegato: i progressi restano solo su questo dispositivo.';
}

// Carta da scrivere / modificare
function schedaScrittura(id) {
  const c = carte.find(x => x.id === id);
  if (!c) return vai('#/');
  const p = S.c[id];
  const ris = h('textarea', { id: 'ris', rows: '7', required: true }, p?.r || '');
  const kw = h('input', { id: 'kw', type: 'text', value: (p?.k || []).join(', ') });
  const form = h('form', {
    onsubmit: ev => {
      ev.preventDefault();
      if (!ris.value.trim()) return ris.focus();
      S.c[id] = L.salva(S.c[id], ris.value, L.parole(kw.value));
      salvaLocale();
      vai('#/nuova');
    },
  },
    h('label', { for: 'ris' }, 'La tua risposta, con parole tue (dopo aver letto la fonte)'),
    ris,
    h('label', { for: 'kw' }, 'Le tue parole chiave, separate da virgole (le scegli tu)'),
    kw,
    h('button', { type: 'submit', class: 'primario' }, p?.r ? 'Aggiorna' : 'Salva e programma il ripasso'),
    btn('Indietro', () => history.back()),
  );
  mostra(p?.r ? 'Modifica carta' : 'Carta nuova',
    h('p', { class: 'corso' }, L.CORSI[c.corso]),
    h('p', { class: 'domanda' }, c.domanda),
    h('p', null, 'Fonte da leggere: ', linkFonte(c)),
    form);
}

function prossimaNuova() {
  const nuove = L.alterna(carte.filter(c => L.stato(S.c[c.id]) === 'nuova'));
  return nuove[0];
}

function nuova() {
  const c = prossimaNuova();
  if (!c) return mostra('Carte nuove', h('p', null, 'Hai scritto tutte le carte.'), btn('Home', () => vai('#/')));
  schedaScrittura(c.id);
}

// Ripasso e quiz
function avviaRipasso() {
  const coda = L.alterna(carte.filter(c => L.inScadenza(S.c[c.id])));
  sessione = { coda, i: 0, titolo: 'Ripasso di oggi' };
  vai('#/sessione');
}
function avviaQuiz() {
  const scritte = carte.filter(c => L.stato(S.c[c.id]) !== 'nuova');
  sessione = { coda: L.alterna(L.mescola(scritte)).slice(0, 10), i: 0, titolo: 'Quiz misto' };
  vai('#/sessione');
}

function sessioneVista() {
  if (!sessione) return vai('#/');
  const { coda, i, titolo } = sessione;
  if (i >= coda.length) {
    const vuota = !coda.length;
    sessione = null;
    return mostra(titolo, h('p', null, vuota ? 'Niente da ripassare adesso.' : 'Sessione finita.'), btn('Home', () => vai('#/'), 'primario'));
  }
  const c = coda[i];
  const p = S.c[c.id];
  const ric = h('textarea', { id: 'ric', rows: '6' });
  const area = h('div', { 'aria-live': 'polite' });
  const mostraBtn = btn('Mostra la mia risposta', () => {
    const t = ric.value;
    const contr = t.trim() && p.k?.length
      ? h('ul', null, L.controllaParole(p.k, t).map(([w, ok]) => h('li', null, `${ok ? '✔' : '✘'} ${w}`)))
      : null;
    area.replaceChildren(
      h('h2', null, 'La tua risposta scritta'),
      h('p', { class: 'risposta' }, p.r),
      contr ? h('h3', null, 'Le tue parole chiave nel tuo ripasso') : '',
      contr || '',
      h('p', null, 'Fonte: ', linkFonte(c)),
      h('p', null, 'Confronta e decidi tu:'),
      h('div', { class: 'esiti' },
        ...[['ok', 'Giusta'], ['meta', 'A metà'], ['no', 'Sbagliata']].map(([e, t]) =>
          btn(t, () => {
            S.c[c.id] = L.valuta(S.c[c.id], e);
            salvaLocale();
            sessione.i++;
            sessioneVista();
          }))),
    );
    mostraBtn.disabled = true;
    area.querySelector('h2').setAttribute('tabindex', '-1');
    area.querySelector('h2').focus();
  });
  mostra(titolo,
    h('p', { class: 'corso' }, `${L.CORSI[c.corso]} · ${i + 1} di ${coda.length}`),
    h('p', { class: 'domanda' }, c.domanda),
    h('label', { for: 'ric' }, 'Rispondi a memoria, senza appunti (facoltativo ma consigliato)'),
    ric, mostraBtn, area,
    btn('Esci', () => { sessione = null; vai('#/'); }),
  );
}

function elenco() {
  const righe = carte.map(c => {
    const s = L.stato(S.c[c.id]);
    const p = S.c[c.id];
    return h('li', null,
      h('a', { href: '#/carta/' + c.id }, c.domanda),
      h('span', { class: 'meta' }, ` ${L.CORSI[c.corso]} · ${s}${s === 'in ripasso' ? ' · ripasso ' + p.due : ''}`));
  });
  mostra('Tutte le carte', btn('Home', () => vai('#/')), h('ul', { class: 'elenco' }, righe));
}

// ---------- Impostazioni, esporta/importa, cloud ----------
function impostazioni() {
  const tok = h('input', { id: 'tok', type: 'password', autocomplete: 'off', placeholder: S.cfg.token ? '(già impostato)' : 'ghp_…' });
  const file = h('input', { id: 'imp', type: 'file', accept: 'application/json' });
  file.onchange = async () => {
    try {
      const j = JSON.parse(await file.files[0].text());
      if (!j.c) throw new Error();
      S.c = L.unisci(S.c, j.c);
      salvaLocale();
      alert('Progressi importati e uniti ai tuoi.');
      impostazioni();
    } catch { alert('File non valido.'); }
  };
  mostra('Impostazioni e cloud',
    btn('Home', () => vai('#/')),
    h('h2', null, 'Sincronizzazione cloud (GitHub Gist)'),
    h('p', null, 'I progressi restano sul dispositivo e, se colleghi il cloud, vengono copiati in un Gist segreto del tuo GitHub e uniti tra i tuoi dispositivi. Per ogni carta vince la modifica più recente.'),
    h('p', { class: 'nota' }, 'Serve un token GitHub "classic" con il solo permesso gist. Il token resta solo su questo dispositivo e non viene mai incluso nell\'esportazione. Un Gist segreto non è elencato, ma chi ne conosce l\'indirizzo può leggerlo: contiene le tue risposte, non dati personali.'),
    h('label', { for: 'tok' }, 'Token GitHub (gist)'),
    tok,
    btn('Collega e sincronizza', async () => {
      if (tok.value.trim()) { S.cfg.token = tok.value.trim(); S.cfg.gist = null; salvaLocale(); }
      await sync(true);
      impostazioni();
    }, 'primario'),
    S.cfg.token ? btn('Scollega il cloud (i dati locali restano)', () => { delete S.cfg.token; delete S.cfg.gist; salvaLocale(); impostazioni(); }) : '',
    h('p', { 'aria-live': 'polite' }, cloudStato()),
    h('h2', null, 'Copia di sicurezza'),
    btn('Esporta i progressi (file)', () => {
      const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ c: S.c }, null, 1)], { type: 'application/json' })), download: 'progressi-studio.json' });
      a.click();
    }),
    h('label', { for: 'imp' }, 'Importa un file di progressi'),
    file,
  );
}

let timer;
function pianificaSync() {
  if (!S.cfg.token) return;
  clearTimeout(timer);
  timer = setTimeout(() => sync(false), 2500);
}
async function gh(path, opt = {}) {
  const r = await fetch('https://api.github.com' + path, {
    ...opt,
    headers: { Authorization: 'Bearer ' + S.cfg.token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
  });
  if (!r.ok) throw new Error('GitHub ha risposto ' + r.status);
  return r.json();
}
async function sync(verboso) {
  if (!S.cfg.token) return;
  try {
    if (!S.cfg.gist) {
      const lista = await gh('/gists?per_page=100');
      let g = lista.find(x => x.description === DESC && x.files[FILE]);
      if (!g) g = await gh('/gists', { method: 'POST', body: JSON.stringify({ description: DESC, public: false, files: { [FILE]: { content: '{"c":{}}' } } }) });
      S.cfg.gist = g.id;
    }
    const g = await gh('/gists/' + S.cfg.gist);
    const f = g.files[FILE];
    let remoto = {};
    try { remoto = JSON.parse(f.truncated ? await (await fetch(f.raw_url)).text() : f.content).c || {}; } catch {}
    S.c = L.unisci(S.c, remoto);
    localStorage.setItem(KEY, JSON.stringify(S));
    await gh('/gists/' + S.cfg.gist, { method: 'PATCH', body: JSON.stringify({ files: { [FILE]: { content: JSON.stringify({ c: S.c }) } } }) });
    msgCloud = 'Ultima sincronizzazione: ' + new Date().toLocaleTimeString('it-IT');
  } catch (e) {
    msgCloud = 'Sincronizzazione non riuscita (' + e.message + '). I dati locali sono al sicuro; riprova più tardi.';
  }
  if (verboso) router();
}

// ---------- Avvio ----------
function router() {
  const r = location.hash.slice(1) || '/';
  if (r === '/') home();
  else if (r === '/nuova') nuova();
  else if (r === '/sessione') sessioneVista();
  else if (r === '/carte') elenco();
  else if (r === '/impostazioni') impostazioni();
  else if (r.startsWith('/carta/')) schedaScrittura(decodeURIComponent(r.slice(7)));
  else home();
}

async function avvio() {
  try {
    const testi = await Promise.all(FILES.map(f => fetch(`cards/${f}.md`).then(r => { if (!r.ok) throw new Error(f); return r.text(); })));
    carte = testi.flatMap(L.parseCarte);
  } catch {
    $app.textContent = 'Impossibile caricare le carte. Controlla la connessione e riapri l\'app.';
    return;
  }
  addEventListener('hashchange', router);
  router();
  if (navigator.storage?.persist) navigator.storage.persist();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
  sync(true);
}
avvio();
