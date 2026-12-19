# Soglia

Un gioco che si gioca a occhi chiusi, in italiano. Ti siedi, chiudi gli occhi, una voce ti porta in un corridoio pieno di porte. Il Custode della lanterna ha bisogno di te: la sua luce si sta spegnendo, e solo chi ha un nome può attraversare le porte per trovare una scintilla. Dall'altra parte scegli dove sei (una città sotto la pioggia, un bosco di lanterne, una spiaggia di notte o un posto tuo) e chi ti aspetta (un bambino con un aquilone, una vecchia che vende chiavi, una volpe che parla), e ognuno ti chiede qualcosa. Poi torni, riaccendi la lanterna, e il Custode si ricorda chi era.

Ogni tanto un rintocco ti fa aprire gli occhi: cerchi la porta con la lanterna, la disegni, bussi, giri la maniglia, scegli, rispondi, soffi sulla lanterna.

Versione italiana, pensata per giocare con gli amici, di **The First Door** di [Sleepy Planet](https://sleepyplanet.studio/play/passage) (Mike Marrotte). Struttura del viaggio ispirata all'originale; testi, interazioni, grafica e suoni sono nuovi.

## Avvio

```bash
npm install
npm run dev        # http://localhost:3000
```

Non serve nessuna chiave: la voce narrante è gratuita. Per provare il giro della voce senza rete: `VOCE_PROVIDER=mock npm run dev` (una voce finta fatta di toni).

## La voce narrante

Di default la voce la genera il server con le **voci neurali italiane di Microsoft Edge** (quelle di "Leggi ad alta voce"): gratis, senza account, con i tempi di ogni parola per i sottotitoli. Voce di default: **Giuseppe** (`it-IT-GiuseppeMultilingualNeural`), maschile e calda; in gioco, in "voce e suoni", si può passare a Diego, Isabella, Elsa e alle altre voci italiane.

Attenzione: è un servizio Microsoft non ufficiale (lo stesso che usa il browser Edge). Funziona da anni, ma Microsoft potrebbe cambiarlo. Se smette di rispondere, il gioco passa da solo alla voce del telefono; e le battute già generate restano nella cache su disco.

Ogni battuta si genera una volta sola e poi si serve dalla cache. Se un giorno vuoi una voce ancora più espressiva, puoi mettere una chiave **ElevenLabs** o **OpenAI**: se c'è, ha la precedenza.

| Variabile | Cosa fa |
| --- | --- |
| `EDGE_VOICE` | Voce Edge di default. Default `it-IT-GiuseppeMultilingualNeural`. Altre: `it-IT-DiegoNeural`, `it-IT-IsabellaNeural`, `it-IT-ElsaNeural`… |
| `EDGE_RATE` / `EDGE_PITCH` | Velocità e tono (default `-8%` / `-2%`: un po' più lento e basso, da racconto). |
| `ELEVENLABS_API_KEY` | Attiva ElevenLabs. |
| `ELEVENLABS_VOICE_ID` | Voce da usare. Default: George (premade, caldo). Meglio una voce italiana madrelingua presa dalla Voice Library e aggiunta a "My Voices". Tutte le voci del tuo account compaiono anche in gioco, in "voce e suoni". |
| `ELEVENLABS_MODEL` | Default `eleven_multilingual_v2`. Si può provare `eleven_v3` (più espressivo). |
| `ELEVENLABS_SPEED` / `ELEVENLABS_STABILITY` / `ELEVENLABS_STYLE` | Ritocchi della voce (default 0.94 / 0.5 / 0.15). |
| `OPENAI_API_KEY` | Alternativa a ElevenLabs. `gpt-4o-mini-tts` viene spento da OpenAI il 6 gennaio 2027: dopo quella data restano solo le battute già in cache. |
| `OPENAI_TTS_VOICE` | Default `cedar`. |
| `VOCE_CACHE_DIR` | Dove salvare l'audio. Nel Dockerfile: `/app/data/voce`. |
| `VOCE_LIMITE_GIORNO` / `VOCE_LIMITE_ORA_IP` | Tetto alle battute con nomi e chiavi (default 400 al giorno, 40 all'ora per IP). |
| `VOCE_PROVIDER` | Forza `edge`, `elevenlabs`, `openai` o `mock`; `off` usa solo la voce del telefono. |

Con ElevenLabs/OpenAI: le battute fisse (tutti i rami, da soli e in compagnia) sono circa 24.000 caratteri, generati una volta sola per voce. Con Edge non costa niente.

Sicurezza: il server non legge mai testo libero. Il client manda l'id della battuta del copione (più nome e chiave, ripuliti e corti), e il server ricostruisce la frase. Così nessuno può usare la tua chiave per far dire altro alla voce.

## Pubblicarlo

**Easypanel**: App › Source Git (`https://github.com/zuckkkkkk/soglia.git`, branch `main`, build path `/`) › Build **Dockerfile** › porta **80**.
- Environment: niente di obbligatorio. Facoltativo: `EDGE_VOICE=...`, oppure `ELEVENLABS_API_KEY=...` se vuoi la voce a pagamento.
- Mounts: aggiungi un volume su `/app/data`, così la voce generata sopravvive ai deploy.
- Dominio con HTTPS: senza, microfono, dettatura e movimento del telefono non funzionano.

Senza Docker: `npm run build && npm start` (porta da `$PORT`, default 3000).

## Le pagine

| Percorso | Cosa fa |
| --- | --- |
| `/` | Home, con il diario dei tuoi passaggi |
| `/passaggio/` | La prima porta: il gioco completo |
| `/seconda-porta/?k=…` | La seconda porta, che parte dalla chiave (e dal disegno) lasciati da un amico |
| `/custode/` | Il copione da leggere dal vivo, con i suoni dal telefono di chi legge |
| `/api/voce/*` | Voce narrante: stato, generazione, file audio, preparazione in anticipo |

## Cosa c'è nel gioco

- **Una storia con un inizio e una fine**: la lanterna che si spegne, la porta, le scelte dall'altra parte (4 luoghi × 3 incontri), una domanda diversa per ogni incontro, il ritorno che si ricorda dove sei stato e cosa ti hanno dato, e il Custode che ritrova la sua memoria.
- **Da solo / in compagnia**: tutto il copione ha la versione al singolare e al plurale. In compagnia le scelte si fanno insieme.
- **Suoni binaurali** (meglio in cuffia), sintetizzati dal vivo: battito nel buio, vento dalle finestre, orologio lontano, passi sul pavimento, fiamma della lanterna accanto a te, la porta che risponde da dietro; pioggia con un pianoforte da una finestra, bosco con grilli e gufo, onde e fuoco sulla spiaggia. Riverbero sulla voce diverso per ogni scena. Vibrazione su Android.
- **Respiro guidato** con la lanterna che cresce e cala.
- **Cerca la porta**: un corridoio buio da esplorare con la luce della lanterna, trascinando il dito o girando il telefono. Si può fare anche a occhi chiusi: la porta giusta "canta" più forte quando ti avvicini.
- **Disegna la porta**: il disegno finisce sulla cartolina e viaggia insieme alla chiave.
- **Bussa** tre volte: qualcuno risponde.
- **Gira la maniglia** con un mezzo giro del dito, con lo scricchiolio che segue la mano.
- **Soffia sulla lanterna** (microfono) per tornare indietro; senza microfono si tiene premuta.
- **Due domande** finali, a voce o scritte. **Cartolina** da salvare e **chiave** da mandare a un amico.
- Pausa che riprende dal punto esatto, salta scena, telefono che non va in standby.

## Modificare il copione

Tutto il testo sta in `lib/script.ts`:

```ts
{
  id: "porta2",
  title: "UNA PORTA",
  amb: ["room", "crackle"],      // ambienti sonori della scena
  reverb: 0.22,                  // riverbero sulla voce
  tone: "curioso, sottovoce",    // indicazione di tono (OpenAI)
  beats: [
    say(sp("La vedi?", "La vedete?"), 2200),   // singolare, plurale, pausa dopo (ms)
    pause(5500),
    { fx: "steps" },                           // inhale, exhale, steps, whoosh, brighten, white…
  ],
  ask: { type: "knock", label: "BUSSA", title: sp("Bussa tre volte.", "Bussate tre volte.") },
}
```

Interazioni: `name`, `door`, `choice`, `touch`, `question`, `seek`, `draw`, `knock`, `knob`, `blow`. I luoghi e gli incontri, con le frasi che tornano nel ritorno (`{eco}`, `{dono}`), stanno in `lib/types.ts` (`LUOGHI`, `FIGURE`). Se cambi un testo, la voce di quella battuta si rigenera da sola (la cache è per contenuto).

## Struttura

```
app/                   pagine e API (Next.js App Router)
components/
  Player.tsx           schermata di gioco
  Interactions.tsx     cerca, disegna, bussa, maniglia, soffia
  Custode.tsx          gobbo per chi legge dal vivo
  AsciiField.tsx       sfondo animato a caratteri
  EndCard.tsx          cartolina e chiave da condividere
lib/
  script.ts            copione
  engine.ts            motore: scene, voce, suoni, pause, salti
  narrator.ts          voce generata, con sottotitoli sincronizzati e prefetch
  sound.ts             audio sintetizzato e binaurale
  voce/server.ts       Edge (gratis) / ElevenLabs / OpenAI, cache, limiti
  voce/lines.ts        id delle battute
```
