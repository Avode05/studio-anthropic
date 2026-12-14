# Studio guidato Anthropic

App web (PWA) per allenare la memoria sui corsi **Anthropic Academy**: Claude 101, AI Fluency: Framework and foundations, AI capabilities and limitations, Claude Code 101.

Non è un riassunto: **le risposte, le parole chiave e gli schemi li scrivi tu**. L'app propone la domanda, ti fa richiamare a memoria, ti mostra la tua risposta e la fonte, e programma i ripassi a **1, 3 e 7 giorni**, alternando i corsi. Niente notifiche, streak o ricompense.

## Come si usa
1. **Scrivi una carta nuova**: leggi la fonte indicata, scrivi la risposta con parole tue e le tue parole chiave.
2. **Ripasso di oggi**: rispondi a memoria, poi confronta con ciò che avevi scritto e con la fonte. Giudichi tu: giusta, a metà, sbagliata.
3. **Quiz misto**: 10 carte già scritte, argomenti alternati.
4. Obiettivo del percorso: almeno **80% di ripassi giusti dopo 7 giorni** (l'app lo calcola in "Dove sei").

## Dove stanno i dati
- Sul dispositivo (`localStorage`), anche offline.
- **Cloud (facoltativo):** in *Impostazioni e cloud* inserisci un token GitHub classic con solo il permesso `gist`. I progressi si uniscono tra i tuoi dispositivi (per ogni carta vince la modifica più recente) in un Gist segreto del tuo account. Il token resta sul dispositivo. Un Gist segreto non è elencato ma è leggibile da chi ne conosce l'indirizzo.
- Copia di sicurezza: Esporta/Importa file.

## Struttura
- `cards/*.md`: carte (domanda, fonte, corso). **Nessuna risposta**: sono tue.
- `logic.js`: calendario dei ripassi, alternanza, statistiche, unione cloud (testata).
- `app.js`, `index.html`, `style.css`: interfaccia. `sw.js`, `manifest.webmanifest`, `icons/`: installazione e uso offline.
- `percorso/`: tabella dei 27 link, test di partenza (15 domande), calendario di 6 settimane.
- `tools/`: `genera-carte.mjs` (rigenera le carte), `test.mjs` (test), `icone.mjs`, `serve.mjs` (server locale).

## Sviluppo
```
node tools/test.mjs        # test della logica e controllo delle carte
node tools/serve.mjs 8765  # prova in locale su http://127.0.0.1:8765
```
Quando cambi i file dell'app, aumenta `VERSIONE` in `sw.js`.

## Limiti noti
- L'app **non può dire se una risposta è corretta**: confronta con ciò che hai scritto e con la fonte.
- Gli intervalli 1-3-7 e il quiz da 10 carte sono valori predefiniti (`logic.js`, `app.js`).
- Il badge di Academy si ottiene superando i quiz sul sito Academy, non con quest'app.
