# Soglia

Un gioco che si gioca a occhi chiusi, in italiano. Ti siedi, chiudi gli occhi, una voce ti porta in un corridoio pieno di porte: quello che trovi dall'altra parte lo decidi tu.

Versione italiana, pensata per giocare con gli amici, di **The First Door** di [Sleepy Planet](https://sleepyplanet.studio/play/passage) (Mike Marrotte). Stessa struttura del viaggio; testi riscritti da zero in italiano, grafica e suoni rifatti.

## Avvio

```bash
npm install
npm run dev        # http://localhost:3000
```

## Pubblicarlo

È un export statico (`output: "export"`): nessun server, nessun database.

- **Easypanel**: nuova App › Source GitHub (`zuckkkkkk/soglia`, branch `main`, build path `/`) › Build: **Dockerfile** › porta **80**. In alternativa con Nixpacks funziona anche il buildpack Node: `npm run build` poi `npm start` (porta da `$PORT`, default 3000).
- **Vercel**: importa la repo, zero configurazione.
- **Ovunque**: `npm run build` crea la cartella `out/`, da caricare su Netlify, GitHub Pages, un bucket o il tuo hosting.

Serve HTTPS (o localhost) perché voce, dettatura e condivisione funzionino.

## Le pagine

| Percorso | Cosa fa |
| --- | --- |
| `/` | Home, con il diario dei tuoi passaggi |
| `/passaggio/` | La prima porta: il gioco completo |
| `/seconda-porta/?k=…` | La seconda porta, che parte dalla chiave lasciata da un amico (senza `k` ne pesca una a caso) |
| `/custode/` | Il copione da leggere dal vivo: uno fa la voce, gli altri chiudono gli occhi |

## Come funziona il gioco

- **Da solo / in compagnia**: tutto il copione ha la versione al singolare e al plurale.
- **Voce**: sintesi vocale del dispositivo in italiano (Web Speech API). Nelle impostazioni si sceglie la voce e la velocità. Se il dispositivo non ha una voce italiana, il gioco va avanti coi sottotitoli.
- **Sottotitoli** parola per parola, sincronizzati con la voce quando il browser lo permette.
- **Rintocco**: quando serve una risposta suona una campanella (sintetizzata, nessun file audio).
- **Scelte**: nome di viaggio, apri o no la porta (due finali), tocca la lanterna per tornare, due domande finali a voce (dettatura) o scritte.
- **Cartolina** finale da salvare come immagine, e **chiave** da mandare a un amico: il link apre la seconda porta con quella chiave.
- **Comandi**: ferma, pausa, salta scena. Spazio = pausa, freccia destra = salta. Il telefono non va in standby durante la partita e si mette in pausa da solo se lo blocchi.
- **Privacy**: tutto resta nel browser (localStorage). Le chiavi viaggiano dentro il link.

## Modificare il copione

Tutto il testo sta in `lib/script.ts`. Ogni scena ha:

```ts
{
  id: "porta",
  title: "UNA PORTA",               // etichetta in alto
  beats: [
    say(sp("La vedi?", "La vedete?"), 2200),   // singolare, plurale, pausa dopo (ms)
    pause(7000),                               // silenzio
    { fx: "brighten" },                        // brighten | dim | white | unwhite
  ],
  ask: { type: "door", label: "LA PORTA", yes: "oltre", no: "calma" },
}
```

Segnaposto: `{nome}`, `{chiave}`, `{da}`. Tipi di domanda: `name`, `door`, `touch`, `question`. Le scene con `branch: true` si raggiungono solo da una scelta.

## Struttura

```
app/                 pagine (Next.js App Router)
components/
  Player.tsx         schermata di gioco
  Custode.tsx        modalità gobbo per chi legge dal vivo
  AsciiField.tsx     sfondo animato a caratteri
  Lantern.tsx        la lanterna
  Steps.tsx          nome, sì/no, lanterna, domande, "non oggi"
  EndCard.tsx        cartolina e chiave da condividere
lib/
  script.ts          copione di prima e seconda porta
  engine.ts          motore: scene, voce, pause, salti
  voice.ts           sintesi vocale
  listen.ts          dettatura
  sound.ts           suoni con Web Audio
  key.ts             chiavi nei link
```
