import type { Beat, Line, Script } from "./types";

// Testi originali in italiano. Struttura e meccaniche partono da "The First Door"
// di Sleepy Planet; parole, interazioni e suoni sono nostri.

const say = (line: Line, hold?: number): Beat => ({ say: line, hold });
const sp = (s: string, p: string): Line => ({ s, p });
const pause = (ms: number): Beat => ({ pause: ms });

const TONO_BASE = "calmo e vicino, come chi parla piano a qualcuno che ha gli occhi chiusi";

export const primaPorta: Script = {
  id: "prima",
  title: "LA PRIMA PORTA",
  scenes: [
    {
      id: "messaggio",
      title: "UN MESSAGGIO",
      amb: ["drone"],
      reverb: 0.08,
      tone: "accogliente, sorridente, sottovoce",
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
        say(
          sp(
            "Se hai le cuffie, mettile: i suoni ti gireranno intorno.",
            "Mettete il telefono in mezzo e alzate il volume: i suoni vi gireranno intorno."
          ),
          500
        ),
        say(
          sp(
            "Ogni tanto sentirai un rintocco: apri gli occhi, solo per un attimo.",
            "Ogni tanto sentirete un rintocco: aprite gli occhi, solo per un attimo."
          )
        ),
        say(
          sp(
            "Vorrà dire che la porta ti chiede di fare qualcosa: toccare, disegnare, bussare.",
            "Vorrà dire che la porta vi chiede di fare qualcosa: toccare, disegnare, bussare."
          ),
          1200
        ),
      ],
    },
    {
      id: "buio",
      title: "IL BUIO",
      amb: ["drone", "heart"],
      reverb: 0.15,
      tone: "lento, sommesso, con lunghe pause",
      beats: [
        say("Bene.", 600),
        say(sp("Chiudi gli occhi.", "Chiudete gli occhi."), 900),
        say(sp("Facciamo due respiri insieme. Inspira...", "Facciamo due respiri insieme. Inspirate..."), 200),
        { fx: "inhale", ms: 3800 },
        say(sp("...ed espira.", "...ed espirate."), 200),
        { fx: "exhale", ms: 5200 },
        say("Ancora una volta.", 200),
        { fx: "inhale", ms: 3800 },
        { fx: "exhale", ms: 5200 },
        say(
          sp(
            "Adesso immagina di trovarti in un buio totale.",
            "Adesso immaginate di trovarvi in un buio totale."
          ),
          1500
        ),
        say(sp("Non vedi niente.", "Non vedete niente."), 400),
        say(sp("Non senti niente. Solo un battito, lontano.", "Non sentite niente. Solo un battito, lontano."), 600),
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
          2400
        ),
        say("Niente di niente.", 1800),
      ],
    },
    {
      id: "corridoio",
      title: "IL CORRIDOIO",
      amb: ["room", "wind", "clock"],
      reverb: 0.3,
      tone: TONO_BASE,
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
        say("Sull'altra, finestre altissime. Fuori soffia un vento che non si vede.", 900),
        say("Oltre i vetri non c'è un paesaggio: solo un cielo bianco e immobile, come un foglio ancora da scrivere.", 1400),
        say("Eppure da lì entra una luce calda, che disegna dei rettangoli sul pavimento.", 1000),
        say(
          sp(
            "Abbassi lo sguardo, e vedi due piedi. Sono i tuoi.",
            "Abbassate lo sguardo, e vedete dei piedi. Sono i vostri."
          ),
          700
        ),
        say(sp("Fai qualche passo.", "Fate qualche passo."), 200),
        { fx: "steps" },
        pause(2600),
        say(sp("Il pavimento scricchiola. Hai di nuovo un corpo.", "Il pavimento scricchiola. Avete di nuovo un corpo."), 500),
        say(sp("Ma chi sei, ancora non lo sai.", "Ma chi siete, ancora non lo sapete."), 1600),
      ],
    },
    {
      id: "lanterna",
      title: "LA LANTERNA",
      amb: ["room", "wind", "crackle"],
      reverb: 0.25,
      tone: "caldo, complice, un filo di sorriso",
      beats: [
        say(
          sp(
            "Ti guardi intorno, e mi vedi: sono qui accanto a te, con una lanterna in mano.",
            "Vi guardate intorno, e mi vedete: sono qui accanto a voi, con una lanterna in mano."
          ),
          900
        ),
        say("La senti? La fiamma crepita piano."),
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
      amb: ["room", "wind", "crackle"],
      reverb: 0.25,
      tone: "caldo, complice, un filo di sorriso",
      beats: [
        say(sp("{nome}. Mi piace.", "{nome}. Mi piacciono."), 800),
        say("Ah, una cosa su questa lanterna: la sua luce a volte cala, e a volte cresce.", 500),
        say(
          sp(
            "Non so bene perché. So solo che dovevo dirtelo.",
            "Non so bene perché. So solo che dovevo dirvelo."
          ),
          1200
        ),
        say("In questo corridoio ci sono tante porte, ma una sola è quella giusta."),
        say(sp("Per trovarla ti serve la lanterna.", "Per trovarla vi serve la lanterna."), 600),
        say(
          sp(
            "Al rintocco apri gli occhi e muovi la luce lungo la parete. Oppure tienili chiusi, e segui il suono: più ti avvicini, più la porta si fa sentire.",
            "Al rintocco aprite gli occhi e muovete la luce lungo la parete. Oppure teneteli chiusi, e seguite il suono: più vi avvicinate, più la porta si fa sentire."
          )
        ),
      ],
      ask: {
        type: "seek",
        label: "CERCA LA PORTA",
        title: sp(
          "Muovi la lanterna lungo la parete: trascina il dito, o gira il telefono.",
          "Muovete la lanterna lungo la parete: trascinate il dito, o girate il telefono."
        ),
      },
    },
    {
      id: "porta",
      title: "UNA PORTA",
      amb: ["room", "crackle"],
      reverb: 0.22,
      tone: "curioso, meravigliato, sottovoce",
      beats: [
        say("Eccola.", 900),
        say(sp("Chiudi di nuovo gli occhi, e guardala bene.", "Chiudete di nuovo gli occhi, e guardatela bene."), 1500),
        say("Com'è fatta?", 1200),
        say("Di che cosa è fatta?", 1200),
        say(
          sp(
            "Se ti va, puoi descriverla ad alta voce.",
            "Se vi va, descrivetela ad alta voce. Anche a turno."
          )
        ),
        pause(6500),
        say("Sì.", 300),
        say("Va bene.", 700),
        say(
          sp(
            "Adesso, al rintocco, disegnala. Con il dito, come viene. Non serve che sia bella.",
            "Adesso, al rintocco, disegnatela. Con il dito, chi tiene il telefono, come viene. Non serve che sia bella."
          )
        ),
      ],
      ask: {
        type: "draw",
        label: "DISEGNA LA PORTA",
        title: sp("Disegna la porta che hai visto.", "Disegnate la porta che avete visto."),
      },
    },
    {
      id: "porta2",
      title: "UNA PORTA",
      amb: ["room", "crackle"],
      reverb: 0.22,
      tone: "curioso, meravigliato, sottovoce",
      beats: [
        say(sp("Bene. Chiudi gli occhi.", "Bene. Chiudete gli occhi."), 1200),
        say("E la maniglia? Com'è?", 900),
        say("Fredda? Liscia? Consumata?"),
        pause(5500),
        say("Ecco.", 300),
        say("Sì, adesso la vedo anch'io.", 900),
        say(sp("Prima di aprire, però, bussa. Tre colpi.", "Prima di aprire, però, bussate. Tre colpi.")),
      ],
      ask: {
        type: "knock",
        label: "BUSSA",
        title: sp("Bussa tre volte: tocca la porta.", "Bussate tre volte: toccate la porta."),
      },
    },
    {
      id: "porta3",
      title: "LA PORTA",
      amb: ["room", "crackle"],
      reverb: 0.22,
      tone: "sottovoce, quasi un segreto",
      beats: [
        say(sp("Hai sentito?", "Avete sentito?"), 900),
        say("Qualcuno, o qualcosa, ha risposto.", 1600),
        say(sp("Allora te lo chiedo: la apri?", "Allora ve lo chiedo: la aprite?")),
      ],
      ask: { type: "door", label: "LA PORTA", yes: "maniglia", no: "calma" },
    },
    {
      id: "maniglia",
      title: "LA MANIGLIA",
      amb: ["room", "crackle"],
      reverb: 0.22,
      tone: TONO_BASE,
      beats: [
        say(sp("Metti la mano sulla maniglia.", "Mettete la mano sulla maniglia."), 700),
        say(sp("Al rintocco, girala. Piano.", "Al rintocco, giratela. Piano.")),
      ],
      ask: {
        type: "knob",
        label: "GIRA LA MANIGLIA",
        title: sp("Gira la maniglia: fai un mezzo giro con il dito.", "Girate la maniglia: un mezzo giro con il dito."),
      },
      next: "oltre",
    },
    {
      id: "oltre",
      title: "OLTRE LA PORTA",
      amb: ["pad"],
      reverb: 0.4,
      tone: "lento, aperto, pieno di spazio",
      beats: [
        say(sp("Stavolta non posso venire con te.", "Stavolta non posso venire con voi."), 500),
        say(
          sp(
            "Ma ti basta attraversare la porta, e fidarti di quello che immagini.",
            "Ma vi basta attraversare la porta, e fidarvi di quello che immaginate."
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
            "Prenditi tutto il tempo che vuoi. Quando hai finito, torna qui da me e tocca la lanterna.",
            "Prendetevi tutto il tempo che volete. Quando avete finito, tornate qui da me e toccate la lanterna."
          ),
          600
        ),
      ],
      ask: {
        type: "touch",
        label: "OLTRE LA PORTA",
        title: sp(
          "Attraversa la porta. Fidati di quello che immagini.",
          "Attraversate la porta. Fidatevi di quello che immaginate."
        ),
        button: "TOCCA LA LANTERNA PER TORNARE",
      },
      next: "ritorno",
    },
    {
      id: "ritorno",
      title: "DI NUOVO QUI",
      amb: ["room", "wind", "crackle"],
      reverb: 0.25,
      tone: "contento, affettuoso",
      beats: [
        say(sp("Ah, eccoti.", "Ah, eccovi."), 700),
        say(
          sp(
            "Muoio dalla curiosità di sapere cosa hai trovato, ma me lo racconterai dopo.",
            "Muoio dalla curiosità di sapere cosa avete trovato, ma me lo racconterete dopo."
          ),
          700
        ),
        say(
          sp(
            "C'è qualcos'altro che noti? Un suono, un odore, una sensazione?",
            "C'è qualcos'altro che notate? Un suono, un odore, una sensazione?"
          )
        ),
        pause(7000),
        say("Bene.", 700),
        { fx: "brighten" },
        say("Guarda: la lanterna vuole crescere. Credo che sia ora di andare.", 600),
        say(
          sp(
            "Al rintocco, soffiaci sopra. Piano, come su una candela che non vuoi spegnere.",
            "Al rintocco, soffiateci sopra. Piano, come su una candela che non volete spegnere."
          )
        ),
      ],
      ask: {
        type: "blow",
        label: "SOFFIA SULLA LANTERNA",
        title: sp(
          "Soffia piano verso il telefono, o tieni premuta la lanterna.",
          "Soffiate piano verso il telefono, o tenete premuta la lanterna."
        ),
      },
    },
    {
      id: "bianco",
      title: "LA LUCE",
      amb: [],
      reverb: 0.5,
      tone: "quasi sussurrato, pieno di luce",
      beats: [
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
      amb: ["pad"],
      reverb: 0.12,
      tone: "grato, sereno, colloquiale",
      beats: [
        say("Grazie per averci provato davvero.", 500),
        say(
          sp(
            "Mi piacerebbe tanto sapere cosa hai visto, quindi ti faccio solo due domande.",
            "Mi piacerebbe tanto sapere cosa avete visto, quindi vi faccio solo due domande."
          ),
          600
        ),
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
      amb: ["pad"],
      reverb: 0.12,
      tone: "grato, sereno, colloquiale",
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
      amb: ["pad"],
      reverb: 0.12,
      tone: "grato, sereno",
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
      amb: ["room", "crackle"],
      reverb: 0.22,
      tone: "comprensivo, morbido",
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
        amb: ["drone"],
        reverb: 0.08,
        tone: "accogliente, sorridente, sottovoce",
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
        amb: ["drone", "heart"],
        reverb: 0.15,
        tone: "lento, sommesso",
        beats: [
          say(sp("Chiudi gli occhi. Un respiro lungo.", "Chiudete gli occhi. Un respiro lungo."), 200),
          { fx: "inhale", ms: 3800 },
          { fx: "exhale", ms: 5200 },
          say("Di nuovo il buio. Niente da vedere, niente da sentire.", 2000),
        ],
      },
      {
        id: "corridoio",
        title: "IL CORRIDOIO",
        amb: ["room", "wind", "clock", "crackle"],
        reverb: 0.3,
        tone: TONO_BASE,
        beats: [
          say("Poi, lentamente, il corridoio torna.", 700),
          say("Le porte da una parte. Le finestre dall'altra. Quella luce calda sul pavimento.", 1200),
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
        amb: ["room", "crackle"],
        reverb: 0.25,
        tone: "sottovoce, come chi consegna un regalo",
        beats: [
          say(sp("{nome}. Va bene.", "{nome}. Va bene."), 700),
          say("Oggi però c'è una cosa diversa.", 600),
          say(
            sp(
              "Ai piedi di una delle porte, qualcuno ha lasciato qualcosa per te.",
              "Ai piedi di una delle porte, qualcuno ha lasciato qualcosa per voi."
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
              "Adesso cerca la porta a cui appartiene. Al rintocco, muovi la lanterna.",
              "Adesso cercate la porta a cui appartiene. Al rintocco, muovete la lanterna."
            )
          ),
        ],
        ask: {
          type: "seek",
          label: "CERCA LA PORTA",
          title: sp(
            "Muovi la lanterna lungo la parete: trascina il dito, o gira il telefono.",
            "Muovete la lanterna lungo la parete: trascinate il dito, o girate il telefono."
          ),
        },
      },
      {
        id: "porta",
        title: "LA PORTA",
        amb: ["room", "crackle"],
        reverb: 0.22,
        tone: "curioso, meravigliato",
        beats: [
          say("Eccola.", 800),
          say(
            sp(
              "Chiudi gli occhi. È cambiata, per via di quello che stringi?",
              "Chiudete gli occhi. È cambiata, per via di quello che stringete?"
            )
          ),
          pause(6000),
          say(sp("Al rintocco, gira la maniglia.", "Al rintocco, girate la maniglia.")),
        ],
        ask: {
          type: "knob",
          label: "GIRA LA MANIGLIA",
          title: sp("Gira la maniglia: fai un mezzo giro con il dito.", "Girate la maniglia: un mezzo giro con il dito."),
        },
      },
      {
        id: "oltre",
        title: "OLTRE LA PORTA",
        amb: ["pad"],
        reverb: 0.4,
        tone: "lento, aperto",
        beats: [
          say(
            sp(
              "Porta con te quello che ti hanno lasciato, e guarda dove ti porta.",
              "Portate con voi quello che vi hanno lasciato, e guardate dove vi porta."
            ),
            600
          ),
          say(
            sp(
              "Quando hai finito, torna qui e tocca la lanterna.",
              "Quando avete finito, tornate qui e toccate la lanterna."
            ),
            600
          ),
        ],
        ask: {
          type: "touch",
          label: "OLTRE LA PORTA",
          title: sp(
            "Attraversa la porta. Fidati di quello che immagini.",
            "Attraversate la porta. Fidatevi di quello che immaginate."
          ),
          button: "TOCCA LA LANTERNA PER TORNARE",
        },
      },
      {
        id: "ritorno",
        title: "DI NUOVO QUI",
        amb: ["room", "crackle"],
        reverb: 0.25,
        tone: "contento, affettuoso",
        beats: [
          say(sp("Eccoti di nuovo.", "Eccovi di nuovo."), 700),
          { fx: "brighten" },
          say(
            sp(
              "Guardati intorno un'ultima volta. Cosa ti porti via?",
              "Guardatevi intorno un'ultima volta. Cosa vi portate via?"
            )
          ),
          pause(6000),
          say(sp("Adesso soffia sulla lanterna, piano.", "Adesso soffiate sulla lanterna, piano.")),
        ],
        ask: {
          type: "blow",
          label: "SOFFIA SULLA LANTERNA",
          title: sp(
            "Soffia piano verso il telefono, o tieni premuta la lanterna.",
            "Soffiate piano verso il telefono, o tenete premuta la lanterna."
          ),
        },
      },
      {
        id: "bianco",
        title: "LA LUCE",
        amb: [],
        reverb: 0.5,
        tone: "quasi sussurrato",
        beats: [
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
        amb: ["pad"],
        reverb: 0.12,
        tone: "grato, colloquiale",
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
        amb: ["pad"],
        reverb: 0.12,
        tone: "grato, colloquiale",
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
        id: "disegno",
        title: "UN DISEGNO",
        amb: ["pad"],
        reverb: 0.12,
        tone: "grato, colloquiale",
        beats: [
          say(
            sp(
              "Un'ultima cosa: al rintocco, disegna quello che hai trovato. Viaggerà insieme alla tua chiave.",
              "Un'ultima cosa: al rintocco, disegnate quello che avete trovato. Viaggerà insieme alla vostra chiave."
            )
          ),
        ],
        ask: {
          type: "draw",
          label: "UN DISEGNO",
          title: sp("Disegna quello che hai trovato.", "Disegnate quello che avete trovato."),
        },
      },
      {
        id: "fine",
        title: "ALLA PROSSIMA",
        amb: ["pad"],
        reverb: 0.12,
        tone: "grato, sereno",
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
