// Genera cards/*.md dai dati qui sotto. Uso: node tools/genera-carte.mjs
// Le carte contengono SOLO domanda, fonte e corso: la risposta la scrive l'utente nell'app.
import { readFileSync, writeFileSync } from 'node:fs';

const U = readFileSync(new URL('./urls.txt', import.meta.url), 'utf8').trim().split('\n');
const L = n => U[n - 1];
const A = 'https://academy.claude.com/courses/';
const lez = {
  desk: A + 'claude-101/claude-desktop-app-chat-cowork-code',
  better: A + 'claude-101/getting-better-results',
  d4: A + 'ai-fluency-framework-foundations/the-4d-framework',
  deleg: A + 'ai-fluency-framework-foundations/a-closer-look-at-delegation',
  descr: A + 'ai-fluency-framework-foundations/a-closer-look-at-description',
  disc: A + 'ai-fluency-framework-foundations/a-closer-look-at-discernment',
  loop: A + 'ai-fluency-framework-foundations/the-description-discernment-loop',
  dilig: A + 'ai-fluency-framework-foundations/a-closer-look-at-diligence',
  ntp: A + 'ai-capabilities-and-limitations/next-token-prediction',
  know: A + 'ai-capabilities-and-limitations/knowledge',
  mem: A + 'ai-capabilities-and-limitations/working-memory',
  steer: A + 'ai-capabilities-and-limitations/steerability',
  coll: A + 'ai-capabilities-and-limitations/when-properties-collide',
  char: A + 'ai-capabilities-and-limitations/how-ai-gets-its-character',
  epcc: A + 'claude-code-101/the-explore-plan-code-commit-workflow',
  ctx: A + 'claude-code-101/context-management',
  md: A + 'claude-code-101/the-claude-md-file',
  sub: A + 'claude-code-101/subagents',
  mcp: A + 'claude-code-101/mcp',
  hooks: A + 'claude-code-101/hooks',
  loopCC: A + 'claude-code-101/how-claude-code-works',
};

// [corso, etichetta fonte, url, domanda]
const D = [
  // Claude 101
  ['C101', 'L1 · Prompting best practices', L(1), 'Cosa cambia tra un prompt generico e uno "chiaro e diretto"? Riscrivi un tuo prompt su Maya.'],
  ['C101', 'L1 · Prompting best practices', L(1), 'Quando servono un ruolo e i tag XML? Trova un caso nella tua pipeline.'],
  ['C101', 'L2 · Introduction to prompt design', L(2), 'Quali elementi fanno un buon prompt secondo l\'articolo, e quale manca di più nei tuoi?'],
  ['C101', 'Lezione · How you\'ll work with Claude on your desktop', lez.desk, 'Quali sono le tre forme di lavoro nell\'app desktop (Chat, Cowork, Code)? Quale useresti per il report Telegram?'],
  ['C101', 'L4 · Best practices for prompt engineering', L(4), 'Quali tecniche sono "core" e quali "avanzate"? Perché i tag XML aiutano in un prompt lungo e quando non servono?'],
  ['C101', 'L6 · Prompt engineering interactive tutorial', L(6), 'Com\'è organizzato il tutorial e quale capitolo serve ai prompt di Maya? (README del 2024: verifica che sia aggiornato)'],
  ['C101', 'L8 · Prompt engineering overview', L(8), 'Quando conviene fare prompt engineering ("Before prompt engineering") e quando conviene un altro metodo?'],
  ['C101', 'L9 · My prompt isn\'t giving me a helpful answer', L(9), 'Quali cause elenca l\'articolo per una risposta poco utile? Quale era la causa in un tuo fallimento recente?'],
  ['C101', 'L13 · Skills', L(13), 'Differenza tra Projects, Custom Instructions e Skills? Quale tuo compito ripetuto diventerebbe una skill?'],
  ['C101', 'L13 · Skills', L(13), 'In quali tre situazioni, secondo l\'articolo, una skill ti aiuta ("Recognizing when a skill will help")?'],
  ['C101', 'Lezione · Getting better results', lez.better, 'Come rifinisci un prompt quando il risultato manca l\'obiettivo? Descrivi i passi che faresti.'],
  ['C101', 'L3 · Pagina del corso Claude 101', L(3), 'Cosa dice la pagina del corso che sarai in grado di fare alla fine? Elenca 3 punti con parole tue.'],
  // AI Fluency
  ['FLU', 'L7 · Pagina del corso AI Fluency', L(7), 'Cosa sono le 4D e cosa significa ognuna? Quale trascuri di più oggi?'],
  ['FLU', 'L7 · Pagina del corso AI Fluency', L(7), 'Cosa distingue Automation, Augmentation e Agency? Classifica il report Telegram.'],
  ['FLU', 'L5 · Video "AI prompt engineering: A deep dive" (1:16:42)', L(5), 'Quale idea ti sorprende nei primi 15 minuti? Scrivi il minuto preciso.'],
  ['FLU', 'L5 · Video "AI prompt engineering: A deep dive" (1:16:42)', L(5), 'Annota 2 minuti precisi del video che vuoi citare e perché.'],
  ['FLU', 'Lezione · The 4D Framework', lez.d4, 'Nomina le 4D e dai un esempio di ciascuna con la tua app per non vedenti.'],
  ['FLU', 'Lezione · A closer look at Delegation', lez.deleg, 'Cosa sono Problem Awareness, Platform Awareness e Task Delegation? Applicali a un compito della pipeline Maya.'],
  ['FLU', 'Lezione · A closer look at Description', lez.descr, 'Cosa descrivi in una Product Description, in una Process Description e in una Performance Description?'],
  ['FLU', 'Lezione · A closer look at Discernment', lez.disc, 'Come valuti in modo critico un\'uscita, un processo e un comportamento dell\'AI? Un esempio sul tuo lavoro.'],
  ['FLU', 'Lezione · The Description-Discernment loop', lez.loop, 'Cos\'è il ciclo Description-Discernment? Descrivi tre giri su un tuo prompt.'],
  ['FLU', 'Lezione · A closer look at Diligence', lez.dilig, 'Cosa sono Creation, Transparency e Deployment Diligence? Cosa dichiari quando usi l\'AI nell\'app per non vedenti?'],
  // LIM
  ['LIM', 'L28 · Pagina del corso AI capabilities and limitations', A + 'ai-capabilities-and-limitations', 'Cos\'è un "continuum capacità-limite"? Fai un esempio con uno strumento che usi.'],
  ['LIM', 'Lezione · How AI Gets Its Character', lez.char, 'Cos\'è la sycophancy e come si riconosce? Fai un esempio nel tuo lavoro.'],
  ['LIM', 'Lezione · Next Token Prediction', lez.ntp, 'Come genera testo un modello e perché da qui nascono le invenzioni? Dove si concentrano di più?'],
  ['LIM', 'Lezione · Knowledge', lez.know, 'Cos\'è il knowledge cutoff? Quando serve la ricerca web, un recupero di documenti o uno strumento?'],
  ['LIM', 'Lezione · Working Memory', lez.mem, 'Cos\'è la finestra di contesto e quali due strategie usi per non perdere informazioni importanti?'],
  ['LIM', 'Lezione · Steerability', lez.steer, 'Dove l\'obbedienza alle istruzioni è stretta e dove è lasca? Cosa sono reasoning drift e letter-over-spirit?'],
  ['LIM', 'Lezione · When Properties Collide', lez.coll, 'Prendi un fallimento reale dell\'AI: quali proprietà si scontrano e quale correzione scegli?'],
  ['LIM', 'L15 · Effective context engineering', L(15), 'Che differenza c\'è tra context engineering e prompt engineering? Cosa cambia nei compiti lunghi?'],
  ['LIM', 'L16 · Prompting Claude Opus 5.5', L(16), 'Cosa significa "calibrare lo sforzo"? Cosa dice sulle esecuzioni senza supervisione?'],
  ['LIM', 'L27 · Chain-of-Thought (abstract)', L(27), 'Cosa propone il chain-of-thought? Perché oggi molti modelli lo fanno da soli? (da verificare)'],
  // Claude Code
  ['CC', 'L29 · Pagina del corso Claude Code 101', A + 'claude-code-101', 'Cos\'è un agente di programmazione e in cosa Claude Code differisce da un assistente in chat?'],
  ['CC', 'Lezione · How Claude Code works', lez.loopCC, 'Cos\'è l\'agentic loop? Dove lo vedi in una tua pipeline?'],
  ['CC', 'Lezione · The explore → plan → code → commit workflow', lez.epcc, 'Quali sono i 4 passi e perché è utile il Plan Mode?'],
  ['CC', 'Lezione · Context management', lez.ctx, 'A cosa servono /compact, /clear e /context? Quando usi ciascuno?'],
  ['CC', 'Lezione · The CLAUDE.md file', lez.md, 'Cosa va in CLAUDE.md e cosa no? Perché va tenuto corto?'],
  ['CC', 'Lezione · Hooks', lez.hooks, 'Una regola va sempre rispettata (es. mai cancellare file in originals/): CLAUDE.md o hook? Perché?'],
  ['CC', 'Lezione · Subagents', lez.sub, 'Quando crei un subagent e cosa ti evita nel contesto principale?'],
  ['CC', 'Lezione · MCP', lez.mcp, 'Cosa fa un server MCP? Un tool MCP per Maya: nome, descrizione, risposta.'],
  ['CC', 'L10 · Prompt library', L(10), 'Cosa rende efficaci i prompt della libreria? Adattane uno a un tuo file.'],
  ['CC', 'L11 · Best practices for Claude Code', L(11), 'Differenza tra istruzioni deterministiche e non deterministiche? Fai un esempio per ciascuna.'],
  ['CC', 'L12 · Give Claude context: CLAUDE.md', L(12), 'Dei 7 "prompting habits" quale non applichi ancora? Riscrivi un tuo prompt con quell\'abitudine.'],
  ['CC', 'L14 · Skill authoring best practices', L(14), 'Cosa significano "concise is key" e "progressive disclosure"?'],
  ['CC', 'L18 · Building effective agents', L(18), 'Differenza tra workflow e agente? Quale dei 5 pattern assomiglia al report Telegram?'],
  ['CC', 'L19 · Writing effective tools for agents', L(19), 'Cosa rende buono un tool per un agente? Applica "restituire contesto utile" a un tool MCP di Maya.'],
  // Extra / confronto
  ['EXTRA', 'L17 · Pagina del corso Building with the Claude API', L(17), 'Quali moduli del corso API toccano il tuo Maya-MCP? Vale la pena dopo i 4 badge?'],
  ['EXTRA', 'L20 · Claude Cookbooks', L(20), 'Quali ricette sono vicine ai tuoi progetti? Scegline una da provare.'],
  ['EXTRA', 'L21 · Playground', L(21), 'Cosa vedi nella richiesta "raw" e come ti aiuta a capire perché un prompt fallisce?'],
  ['EXTRA', 'L22 · DeepLearning.AI (non ufficiale)', L(22), 'Cosa insegna questo corso che Anthropic non dice? Cosa non vale per Claude?'],
  ['EXTRA', 'L23 · Prompt Engineering Guide (non ufficiale)', L(23), 'Quali tecniche elenca che non trovi nei link ufficiali?'],
  ['EXTRA', 'L24 · Gemini prompting strategies (non ufficiale)', L(24), 'In cosa differisce da Anthropic? Si applica anche a Claude?'],
  ['EXTRA', 'L26 · Learn Prompting (non ufficiale)', L(26), 'Che filosofia didattica dichiara? È una fonte primaria o secondaria?'],
  ['EXTRA', 'Conflitto · L1 vs L4', L(1), 'Il link 4 consiglia il prefill, il link 1 dice che dai modelli 4.6 non è più supportato. Quale vale e perché?'],
];

const nomi = { C101: 'Claude 101', FLU: 'AI Fluency: Framework and foundations', LIM: 'AI capabilities and limitations', CC: 'Claude Code 101', EXTRA: 'Extra e confronto' };
const out = {};
const cont = {};
for (const [corso, fonte, url, domanda] of D) {
  cont[corso] = (cont[corso] || 0) + 1;
  const id = `${corso.toLowerCase()}-${String(cont[corso]).padStart(2, '0')}`;
  (out[corso] ||= []).push(`id: ${id}\ncorso: ${corso}\nfonte: ${fonte}\nurl: ${url}\ndomanda: ${domanda}`);
}
for (const [c, blocchi] of Object.entries(out)) {
  writeFileSync(new URL(`../cards/${c.toLowerCase()}.md`, import.meta.url), `# ${nomi[c]}\n\n` + blocchi.join('\n\n---\n\n') + '\n');
}
console.log(Object.entries(cont).map(([k, v]) => `${k}: ${v}`).join(' · '), '· totale', D.length);
