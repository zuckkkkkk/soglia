import type { Beat, Line, Script } from "./types";

// Testi originali in italiano. Struttura e meccaniche seguono "The First Door"
// di Sleepy Planet; le parole sono riscritte da zero.

const say = (line: Line, hold?: number): Beat => ({ say: line, hold });
const sp = (s: string, p: string): Line => ({ s, p });
const pause = (ms: number): Beat => ({ pause: ms });

export const primaPorta: Script = {
  id: "prima",
  title: "LA PRIMA PORTA",
  scenes: [
    {
      id: "messaggio",
      title: "UN MESSAGGIO",
      beats: [
        say("Ciao.", 500),
        say(
          sp(
            "Io sono soltanto una voce, quindi stavolta il grosso del lavoro tocca a te.",
            "Io sono soltanto una voce, quindi stavolta il grosso del lavoro tocca a voi."
          )
        ),
        say(
          sp(
            "C'è una regola sola: quello che immagini va bene così com'è.",
            "C'è una regola sola: quello che immaginate va bene così com'è."
          )
        ),
        say(
          sp(
            "Se c'è qualcuno con te, vale anche per quello che immagina l'altro.",
            "E vale anche per quello che immaginano gli altri. Niente correzioni."
          )
        ),
        say(sp("Puoi fermarti quando vuoi.", "Potete fermarvi quando volete."), 600),
        say(
          sp(
            "Ogni tanto sentirai un rintocco: apri gli occhi, solo per un attimo.",
            "Ogni tanto sentirete un rintocco: aprite gli occhi, solo per un attimo."
          )
        ),
        say(
          sp(
            "Vuol dire che la pagina ti chiede di scrivere o di toccare qualcosa.",
            "Vuol dire che la pagina vi chiede di scrivere o di toccare qualcosa."
          ),
          1200
        ),
      ],
    },
    {
      id: "buio",
      title: "IL BUIO",
      beats: [
        say("Bene.", 700),
        say(
          sp(
            "Chiudi gli occhi, e immagina di trovarti in un buio totale.",
            "Chiudete gli occhi, e immaginate di trovarvi in un buio totale."
          ),
          1800
        ),
        say(sp("Non vedi niente.", "Non vedete niente."), 400),
        say(sp("Non senti niente.", "Non sentite niente."), 400),
        say(sp("Non hai un corpo.", "Non avete un corpo."), 1800),
        say("Niente.", 1600),
        say(
          sp(
            "E proprio mentre te ne accorgi, capisci che non hai nemmeno un ricordo.",
            "E proprio mentre ve ne accorgete, capite che non avete nemmeno un ricordo."
          ),
          900
        ),
        say(
          sp(
            "Non sai come ti chiami. Non sai da dove vieni, né chi ti aspetta a casa.",
            "Non sapete come vi chiamate. Non sapete da dove venite, né chi vi aspetta a casa."
          ),
          2600
        ),
        say("Niente di niente.", 1800),
      ],
    },
    {
      id: "corridoio",
      title: "IL CORRIDOIO",
      beats: [
        say("Poi, piano piano, il buio comincia a schiarirsi.", 900),
        say(
          sp(
            "Davanti a te si apre un corridoio. Lungo, lunghissimo.",
            "Davanti a voi si apre un corridoio. Lungo, lunghissimo."
          ),
          900
        ),
        say("Su una parete, una fila di porte. Nessuna uguale all'altra.", 900),
        say("Sull'altra, finestre altissime.", 500),
        say(
          "Fuori non c'è un paesaggio: solo un cielo bianco e immobile, come un foglio ancora da scrivere.",
          1500
        ),
        say("Eppure da lì entra una luce calda, che disegna dei rettangoli sul pavimento.", 1000),
        say(
          sp(
            "Abbassi lo sguardo sul pavimento, poi ancora più giù, e vedi due piedi. Sono i tuoi.",
            "Abbassate lo sguardo sul pavimento, poi ancora più giù, e vedete dei piedi. Sono i vostri."
          ),
          900
        ),
        say(sp("Hai di nuovo un corpo.", "Avete di nuovo un corpo."), 500),
        say(sp("Ma chi sei, ancora non lo sai.", "Ma chi siete, ancora non lo sapete."), 1600),
      ],
    },
    {
      id: "lanterna",
      title: "LA LANTERNA",
      beats: [
        say(
          sp(
            "Ti guardi intorno, e mi vedi: sono qui accanto a te, con una lanterna in mano.",
            "Vi guardate intorno, e mi vedete: sono qui accanto a voi, con una lanterna in mano."
          ),
          900
        ),
        say("Nemmeno io mi ricordo come mi chiamo."),
        say(
          sp(
            "Chiamami pure il Custode. Il Custode della lanterna.",
            "Chiamatemi pure il Custode. Il Custode della lanterna."
          ),
          900
        ),
        say(sp("E tu? Come posso chiamarti?", "E voi? Come posso chiamarvi?"), 400),
        say(
          sp(
            "Il primo nome che ti viene in mente.",
            "Il primo nome che vi viene in mente. Uno a testa."
          )
        ),
      ],
      ask: { type: "name", label: "UN NOME DI VIAGGIO" },
    },
    {
      id: "lanterna2",
      title: "LA LANTERNA",
      beats: [
        say(sp("{nome}. Mi piace.", "{nome}. Mi piacciono."), 800),
        say("Ah, una cosa su questa lanterna:"),
        say("la sua luce a volte cala, e a volte cresce.", 500),
        say(
          sp(
            "Non so bene perché. So solo che dovevo dirtelo.",
            "Non so bene perché. So solo che dovevo dirvelo."
          ),
          1600
        ),
      ],
    },
    {
      id: "porta",
      title: "UNA PORTA",
      beats: [
        say(
          sp(
            "Senti, qui alla nostra sinistra c'è una porta. La vedi?",
            "Sentite, qui alla nostra sinistra c'è una porta. La vedete?"
          ),
          2200
        ),
        say("Sì?", 300),
        say("Bene.", 700),
        say("Com'è fatta?", 1200),
        say("Di che cosa è fatta?", 1200),
        say(
          sp(
            "Se ti va, puoi descriverla ad alta voce.",
            "Se vi va, descrivetela ad alta voce. Anche a turno."
          )
        ),
        pause(7000),
        say("Sì.", 300),
        say("Va bene.", 700),
        say("E la maniglia? Com'è?", 900),
        say("Fredda? Liscia? Consumata?"),
        pause(6000),
        say("Ecco.", 300),
        say("Sì, adesso la vedo anch'io.", 1000),
        say(sp("Allora te lo chiedo: la apri?", "Allora ve lo chiedo: la aprite?")),
      ],
      ask: { type: "door", label: "LA PORTA", yes: "oltre", no: "calma" },
    },
    {
      id: "oltre",
      title: "OLTRE LA PORTA",
      beats: [
        say(sp("Stavolta non posso venire con te.", "Stavolta non posso venire con voi."), 500),
        say(
          sp(
            "Ma ti basta aprire la porta, e fidarti di quello che immagini.",
            "Ma vi basta aprire la porta, e fidarvi di quello che immaginate."
          ),
          900
        ),
        say(
          sp(
            "Puoi raccontarlo ad alta voce, oppure tenerlo per te.",
            "Potete raccontarvelo ad alta voce, oppure tenerlo per voi."
          )
        ),
        say(
          sp(
            "Guarda cosa c'è dall'altra parte, e poi torna qui da me.",
            "Guardate cosa c'è dall'altra parte, e poi tornate qui da me."
          ),
          600
        ),
      ],
      ask: {
        type: "touch",
        label: "OLTRE LA PORTA",
        title: sp(
          "Apri la porta. Fidati di quello che immagini.",
          "Aprite la porta. Fidatevi di quello che immaginate."
        ),
        button: "TOCCA LA LANTERNA PER TORNARE",
      },
      next: "ritorno",
    },
    {
      id: "ritorno",
      title: "DI NUOVO QUI",
      beats: [
        say(sp("Ah, eccoti.", "Ah, eccovi."), 700),
        say(
          sp(
            "Muoio dalla curiosità di sapere cosa hai trovato,",
            "Muoio dalla curiosità di sapere cosa avete trovato,"
          )
        ),
        say(sp("ma me lo racconterai dopo.", "ma me lo racconterete dopo."), 700),
        { fx: "brighten" },
        say("Oh. La lanterna si sta facendo più luminosa.", 600),
        say("Credo che ci resti poco tempo.", 700),
        say(
          sp(
            "C'è qualcos'altro che noti? Un suono, un odore, una sensazione?",
            "C'è qualcos'altro che notate? Un suono, un odore, una sensazione?"
          )
        ),
        pause(8000),
        say("Bene.", 900),
        { fx: "white" },
        say("Adesso la luce è fortissima.", 400),
        say("È bianca, accecante.", 400),
        say("Bianca, senza fine.", 1600),
        say(
          sp(
            "E all'improvviso senti di nuovo il tuo corpo, nella stanza in cui sei.",
            "E all'improvviso sentite di nuovo il vostro corpo, nella stanza in cui siete."
          ),
          900
        ),
        say(
          sp(
            "Senti i rumori intorno, l'aria, il peso sulla sedia.",
            "Sentite i rumori intorno, l'aria, il peso sulla sedia."
          ),
          900
        ),
        say(sp("E tu sei tu.", "E voi siete voi."), 2200),
        say(sp("Puoi aprire gli occhi.", "Potete aprire gli occhi."), 1500),
        { fx: "unwhite" },
      ],
    },
    {
      id: "domande",
      title: "DUE DOMANDE",
      beats: [
        say("Grazie per averci provato davvero.", 500),
        say(
          sp(
            "Mi piacerebbe tanto sapere cosa hai visto.",
            "Mi piacerebbe tanto sapere cosa avete visto."
          )
        ),
        say(sp("Quindi ti faccio solo due domande.", "Quindi vi faccio solo due domande."), 600),
        say(
          sp(
            "In tutto questo viaggio, qual è la cosa che ti ha sorpreso di più?",
            "In tutto questo viaggio, qual è la cosa che vi ha sorpreso di più?"
          )
        ),
      ],
      ask: {
        type: "question",
        label: "PRIMA DOMANDA",
        field: "sorpresa",
        title: sp("Cosa ti ha sorpreso di più?", "Cosa vi ha sorpreso di più?"),
      },
    },
    {
      id: "domande2",
      title: "DUE DOMANDE",
      beats: [
        say("Grazie.", 600),
        say("E adesso, l'altra domanda.", 600),
        say(
          sp(
            "Se potessi lasciare a qualcun altro una cosa che hai incontrato,",
            "Se poteste lasciare a qualcun altro una cosa che avete incontrato,"
          )
        ),
        say("una specie di chiave, e non per forza una chiave vera,"),
        say("ma qualcosa che possa aprire il viaggio di un'altra persona,"),
        say(sp("cosa lasceresti?", "cosa lascereste?")),
      ],
      ask: {
        type: "question",
        label: "SECONDA DOMANDA",
        field: "lasciato",
        title: sp("Cosa lasceresti a qualcun altro?", "Cosa lascereste a qualcun altro?"),
      },
    },
    {
      id: "fine",
      title: "ALLA PROSSIMA",
      beats: [
        say("Grazie davvero.", 500),
        say("È stato bello fare questo pezzo di strada insieme.", 500),
        say("Ci vediamo alla prossima porta.", 1400),
      ],
      end: "card",
    },
    {
      id: "calma",
      title: "CON CALMA",
      branch: true,
      beats: [
        say("Va bene. Ci sta.", 600),
        say(
          sp(
            "Se vuoi esplorare ancora un po' il corridoio, fai pure.",
            "Se volete esplorare ancora un po' il corridoio, fate pure."
          ),
          900
        ),
        say("Io resto qui, con la lanterna accesa.", 600),
        say(
          sp(
            "Quando te la senti, torna e raccontami cosa hai trovato.",
            "Quando ve la sentite, tornate e raccontatemi cosa avete trovato."
          )
        ),
        say(sp("Anche ad alta voce, se ti va.", "Anche ad alta voce, se vi va."), 2000),
      ],
      end: "notToday",
    },
  ],
};

export function secondaPorta(hasFrom: boolean): Script {
  return {
    id: "seconda",
    title: "LA SECONDA PORTA",
    scenes: [
      {
        id: "messaggio",
        title: "UN MESSAGGIO",
        beats: [
          say("Ciao.", 500),
          say(
            sp(
              "Stavolta qualcuno ha lasciato qualcosa per te.",
              "Stavolta qualcuno ha lasciato qualcosa per voi."
            ),
            600
          ),
          say(
            sp(
              "La regola è sempre la stessa: quello che immagini va bene.",
              "La regola è sempre la stessa: quello che immaginate va bene."
            )
          ),
          say(
            sp(
              "E al rintocco, apri gli occhi per un attimo.",
              "E al rintocco, aprite gli occhi per un attimo."
            ),
            1200
          ),
        ],
      },
      {
        id: "buio",
        title: "IL BUIO",
        beats: [
          say(sp("Chiudi gli occhi.", "Chiudete gli occhi."), 1400),
          say("Di nuovo il buio. Niente da vedere, niente da sentire.", 2000),
          say("Poi, lentamente, il corridoio torna.", 700),
          say(
            "Le porte da una parte. Le finestre dall'altra. Quella luce calda sul pavimento.",
            1200
          ),
          say(
            sp(
              "E io, qui accanto a te, con la lanterna.",
              "E io, qui accanto a voi, con la lanterna."
            ),
            900
          ),
          say(sp("Come posso chiamarti, stavolta?", "Come posso chiamarvi, stavolta?")),
        ],
        ask: { type: "name", label: "UN NOME DI VIAGGIO" },
      },
      {
        id: "chiave",
        title: "UNA CHIAVE",
        beats: [
          say(sp("{nome}. Va bene.", "{nome}. Va bene."), 700),
          say("Oggi però c'è una cosa diversa.", 600),
          say(
            sp(
              "Davanti a una delle porte, qualcuno ha lasciato qualcosa per te.",
              "Davanti a una delle porte, qualcuno ha lasciato qualcosa per voi."
            ),
            700
          ),
          say(hasFrom ? "Viene da {da}." : "Non so chi l'abbia lasciato.", 600),
          say("È questo:", 1000),
          { say: "{chiave}", hold: 2600, key: true },
          say(
            sp(
              "Raccoglilo. Tienilo in mano. Com'è al tatto?",
              "Raccoglietelo. Passatevelo di mano in mano. Com'è al tatto?"
            )
          ),
          pause(6000),
          say(
            sp(
              "Adesso guarda la porta lì davanti. È cambiata, per via di quello che stringi?",
              "Adesso guardate la porta lì davanti. È cambiata, per via di quello che stringete?"
            )
          ),
          pause(6000),
          say(
            sp(
              "Aprila. Porta con te quello che ti hanno lasciato, e guarda dove ti porta.",
              "Apritela. Portate con voi quello che vi hanno lasciato, e guardate dove vi porta."
            ),
            600
          ),
        ],
        ask: {
          type: "touch",
          label: "OLTRE LA PORTA",
          title: sp(
            "Apri la porta. Fidati di quello che immagini.",
            "Aprite la porta. Fidatevi di quello che immaginate."
          ),
          button: "TOCCA LA LANTERNA PER TORNARE",
        },
      },
      {
        id: "ritorno",
        title: "DI NUOVO QUI",
        beats: [
          say(sp("Eccoti di nuovo.", "Eccovi di nuovo."), 700),
          { fx: "brighten" },
          say("La lanterna si sta già accendendo. Non abbiamo molto tempo.", 700),
          say(
            sp(
              "Guardati intorno un'ultima volta. Cosa ti porti via?",
              "Guardatevi intorno un'ultima volta. Cosa vi portate via?"
            )
          ),
          pause(7000),
          { fx: "white" },
          say("La luce cresce, bianca, fino a riempire tutto.", 1600),
          say(
            sp(
              "E di nuovo senti la stanza, la sedia, il tuo respiro.",
              "E di nuovo sentite la stanza, la sedia, il vostro respiro."
            ),
            1200
          ),
          say(sp("Puoi aprire gli occhi.", "Potete aprire gli occhi."), 1500),
          { fx: "unwhite" },
        ],
      },
      {
        id: "domande",
        title: "DUE DOMANDE",
        beats: [
          say("Bene. Eccoci qui.", 600),
          say(
            sp(
              "Cosa hai trovato, dall'altra parte di quella porta?",
              "Cosa avete trovato, dall'altra parte di quella porta?"
            )
          ),
        ],
        ask: {
          type: "question",
          label: "PRIMA DOMANDA",
          field: "trovato",
          title: sp("Cosa hai trovato dall'altra parte?", "Cosa avete trovato dall'altra parte?"),
        },
      },
      {
        id: "domande2",
        title: "DUE DOMANDE",
        beats: [
          say("Grazie.", 600),
          say(
            sp(
              "E adesso tocca a te: cosa lasceresti al prossimo che passa di qui?",
              "E adesso tocca a voi: cosa lascereste al prossimo che passa di qui?"
            )
          ),
        ],
        ask: {
          type: "question",
          label: "SECONDA DOMANDA",
          field: "lasciato",
          title: sp("Cosa lasceresti al prossimo?", "Cosa lascereste al prossimo?"),
        },
      },
      {
        id: "fine",
        title: "ALLA PROSSIMA",
        beats: [
          say("Quello che hai lasciato aspetterà qualcun altro, davanti a una porta.", 600),
          say("Ci vediamo alla prossima.", 1400),
        ],
        end: "card",
      },
    ],
  };
}

// Chiavi di riserva, se si apre la seconda porta senza il link di un amico.
export const chiaviDiRiserva = [
  "Un fischietto d'ottone che suona una nota sola.",
  "L'odore del pane appena sfornato, alle sei del mattino.",
  "Una conchiglia che dentro ha il rumore di una città.",
  "Un biglietto del treno per una stazione che non esiste.",
  "Una tazza ancora calda, lasciata a metà.",
  "Una chiave piccola e arrugginita, legata a un nastro rosso.",
  "Il suono di qualcuno che ride nella stanza accanto.",
  "Un sasso liscio, tiepido, come se qualcuno lo avesse appena stretto.",
  "Una mappa disegnata a matita, con una sola croce.",
  "Un ombrello giallo che non si chiude più.",
];
