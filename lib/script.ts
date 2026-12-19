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
            "Vorrà dire che la storia ha bisogno di te: di una scelta, di un gesto, di una parola.",
            "Vorrà dire che la storia ha bisogno di voi: di una scelta, di un gesto, di una parola."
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
      tone: "caldo, poi preoccupato, confidenziale",
      beats: [
        say(sp("{nome}. Mi piace.", "{nome}. Mi piacciono."), 900),
        say(
          sp(
            "Adesso ti dico una cosa, e tu non spaventarti.",
            "Adesso vi dico una cosa, e voi non spaventatevi."
          ),
          600
        ),
        { fx: "dim" },
        say("Questa lanterna si sta spegnendo. Guarda la fiamma: trema.", 1200),
        say("Ogni porta di questo corridoio custodisce il ricordo di qualcuno che è passato di qui.", 500),
        say("Ma il corridoio, piano piano, dimentica. E ogni volta che dimentica, la mia luce si fa più piccola.", 900),
        say("Per riaccenderla serve una scintilla. E le scintille si trovano solo dall'altra parte delle porte.", 700),
        say("Io non posso attraversarle: le porte si aprono soltanto per chi ha un nome.", 500),
        say(sp("E tu, adesso, un nome ce l'hai.", "E voi, adesso, un nome ce l'avete."), 1200),
        say(sp("Una sola di queste porte è la tua.", "Una sola di queste porte è la vostra."), 600),
        say(
          sp(
            "Al rintocco apri gli occhi e cercala con la lanterna. Oppure tienili chiusi, e segui il suono: più ti avvicini, più la porta si fa sentire.",
            "Al rintocco aprite gli occhi e cercatela con la lanterna. Oppure teneteli chiusi, e seguite il suono: più vi avvicinate, più la porta si fa sentire."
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
        say("Qualcuno, o qualcosa, ha risposto.", 1200),
        say(
          sp(
            "Non aver paura. Chi bussa dall'altra parte è solo curioso, come te.",
            "Non abbiate paura. Chi bussa dall'altra parte è solo curioso, come voi."
          ),
          900
        ),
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
      next: "soglia",
    },
    {
      id: "soglia",
      title: "LA SOGLIA",
      amb: ["wind", "pad"],
      reverb: 0.35,
      tone: "solenne ma affettuoso, lento",
      beats: [
        say("La porta si apre, e dall'altra parte arriva un'aria diversa.", 300),
        { fx: "whoosh" },
        pause(1400),
        say(sp("Prima che tu vada, ascoltami bene.", "Prima che andiate, ascoltatemi bene."), 700),
        say(
          sp(
            "Dall'altra parte il tempo scorre in un altro modo. Io ti aspetto qui, con la lanterna.",
            "Dall'altra parte il tempo scorre in un altro modo. Io vi aspetto qui, con la lanterna."
          ),
          700
        ),
        say(
          sp(
            "Se ti perdi, cerca la mia luce: la vedrai sempre, anche a occhi chiusi.",
            "Se vi perdete, cercate la mia luce: la vedrete sempre, anche a occhi chiusi."
          ),
          900
        ),
        say(sp("Fai un passo oltre la soglia.", "Fate un passo oltre la soglia."), 200),
        { fx: "steps" },
        pause(2800),
        say(sp("Ecco. Sei dall'altra parte. Ma dove?", "Ecco. Siete dall'altra parte. Ma dove?"), 800),
        say(
          sp(
            "Al rintocco, scegli che cosa vedi per primo.",
            "Al rintocco, scegliete insieme che cosa vedete per primo."
          )
        ),
      ],
      ask: {
        type: "choice",
        label: "DALL'ALTRA PARTE",
        key: "luogo",
        title: sp("Che cosa vedi per primo?", "Che cosa vedete per primo?"),
        options: [
          { value: "pioggia", label: "Una città sotto la pioggia", goto: "pioggia" },
          { value: "bosco", label: "Un bosco pieno di lanterne", goto: "bosco" },
          { value: "mare", label: "Una spiaggia, di notte", goto: "mare" },
          { value: "mio", label: sp("Un posto che conosco solo io", "Un posto tutto nostro"), goto: "mio" },
        ],
      },
    },
    {
      id: "pioggia",
      title: "LA CITTÀ",
      branch: true,
      amb: ["rain"],
      reverb: 0.35,
      tone: "notturno, avvolgente, con calma",
      beats: [
        say("Una città, di notte. Sta piovendo.", 900),
        say(
          sp(
            "Ma è una pioggia tiepida, che non bagna davvero: ti accarezza.",
            "Ma è una pioggia tiepida, che non bagna davvero: vi accarezza."
          ),
          900
        ),
        say("Le strade sono lucide, e ci si specchiano le finestre accese.", 900),
        say("Da qualche parte, in alto, qualcuno suona un pianoforte con la finestra aperta.", 1400),
        say(
          sp(
            "Cammini piano. I tuoi passi fanno un rumore piccolo, sulle pietre bagnate.",
            "Camminate piano. I vostri passi fanno un rumore piccolo, sulle pietre bagnate."
          )
        ),
        pause(4000),
        say(sp("Svolti un angolo, e arrivi in una piazza vuota.", "Svoltate un angolo, e arrivate in una piazza vuota."), 900),
        say("Al centro, sotto l'unico lampione, c'è qualcuno.", 900),
      ],
      next: "incontro",
    },
    {
      id: "bosco",
      title: "IL BOSCO",
      branch: true,
      amb: ["forest"],
      reverb: 0.3,
      tone: "meravigliato, sottovoce, come in una chiesa",
      beats: [
        say("Un bosco. Alberi così alti che non se ne vede la cima.", 900),
        say("E dai rami pendono migliaia di lanterne di carta, appese come frutti.", 900),
        say("Ognuna ha una fiamma di un colore diverso. Nessuna è uguale all'altra, proprio come le porte.", 1200),
        say(sp("Sotto i piedi senti il muschio, morbido e umido.", "Sotto i piedi sentite il muschio, morbido e umido."), 900),
        say("Tra le foglie cantano i grilli. Ogni tanto una lanterna oscilla, come se qualcuno ci avesse soffiato sopra."),
        pause(4000),
        say(sp("Segui un sentiero di luce fino a una radura.", "Seguite un sentiero di luce fino a una radura."), 900),
        say("Al centro della radura c'è qualcuno.", 900),
      ],
      next: "incontro",
    },
    {
      id: "mare",
      title: "LA SPIAGGIA",
      branch: true,
      amb: ["sea"],
      reverb: 0.3,
      tone: "calmo, ampio, come il respiro del mare",
      beats: [
        say("Una spiaggia, di notte.", 900),
        say(
          sp(
            "La sabbia è fresca sotto i piedi, e scricchiola appena quando ti muovi.",
            "La sabbia è fresca sotto i piedi, e scricchiola appena quando vi muovete."
          ),
          900
        ),
        say(
          sp(
            "Il mare è calmo, liscio come uno specchio, e riflette stelle che non hai mai visto.",
            "Il mare è calmo, liscio come uno specchio, e riflette stelle che non avete mai visto."
          ),
          1200
        ),
        say("Le onde arrivano piano, si ritirano, tornano. Come un respiro."),
        pause(4500),
        say("In fondo alla spiaggia c'è un piccolo fuoco acceso.", 700),
        say(sp("Ti avvicini.", "Vi avvicinate."), 1200),
        say("Accanto al fuoco c'è qualcuno.", 900),
      ],
      next: "incontro",
    },
    {
      id: "mio",
      title: "UN POSTO SEGRETO",
      branch: true,
      amb: ["pad"],
      reverb: 0.3,
      tone: "lento, intimo, con molto spazio tra le frasi",
      beats: [
        say(sp("Un posto che conosci solo tu.", "Un posto tutto vostro."), 900),
        say(sp("Non dirmi ancora dov'è. Guardalo e basta.", "Non ditemi ancora dov'è. Guardatelo e basta."), 1200),
        say("Che luce c'è? È giorno, è notte, è un'ora che non esiste?"),
        pause(5000),
        say(sp("Che rumori senti? Che odore ha l'aria?", "Che rumori sentite? Che odore ha l'aria?")),
        pause(5000),
        say(
          sp(
            "Fai qualche passo. Tocca qualcosa: questo posto è vero quanto vuoi tu.",
            "Fate qualche passo. Toccate qualcosa: questo posto è vero quanto volete voi."
          )
        ),
        pause(5000),
        say(sp("E adesso guarda bene: qui c'è qualcun altro.", "E adesso guardate bene: qui c'è qualcun altro."), 900),
      ],
      next: "incontro",
    },
    {
      id: "incontro",
      title: "L'INCONTRO",
      reverb: 0.3,
      tone: "sospeso, curioso",
      beats: [
        say(
          sp(
            "Non riesci ancora a vedere bene chi è: la luce è poca.",
            "Non riuscite ancora a vedere bene chi è: la luce è poca."
          ),
          900
        ),
        say(sp("Al rintocco, dimmi chi ti sta aspettando.", "Al rintocco, ditemi chi vi sta aspettando.")),
      ],
      ask: {
        type: "choice",
        label: "L'INCONTRO",
        key: "figura",
        title: sp("Chi ti aspetta?", "Chi vi aspetta?"),
        options: [
          { value: "bambino", label: "Un bambino con un aquilone", goto: "bambino" },
          { value: "vecchia", label: "Una vecchia che vende chiavi", goto: "vecchia" },
          { value: "volpe", label: "Una volpe con gli occhi accesi", goto: "volpe" },
        ],
      },
    },
    {
      id: "bambino",
      title: "IL BAMBINO",
      branch: true,
      reverb: 0.28,
      tone: "tenero, con un sorriso nella voce",
      beats: [
        say("È un bambino. Tiene in mano il filo di un aquilone, ma l'aquilone è a terra, afflosciato.", 900),
        say(sp("Ti guarda, serio serio, e ti dice:", "Vi guarda, serio serio, e vi dice:"), 400),
        say("«L'aquilone non vola più. Da quando ho dimenticato come si ride, qui non c'è più vento.»", 900),
        say(
          sp(
            "«Mi aiuti? Dimmi una cosa che ti fa ridere. Una qualsiasi.»",
            "«Mi aiutate? Ditemi una cosa che vi fa ridere. Una qualsiasi.»"
          )
        ),
      ],
      ask: {
        type: "question",
        label: "IL BAMBINO",
        field: "incontro",
        title: sp("Una cosa che ti fa ridere", "Una cosa che vi fa ridere"),
      },
      next: "bambino2",
    },
    {
      id: "bambino2",
      title: "IL BAMBINO",
      branch: true,
      reverb: 0.28,
      tone: "tenero, poi pieno di meraviglia",
      beats: [
        say("Il bambino ci pensa un attimo. Poi scoppia a ridere.", 900),
        say("E proprio in quel momento si alza il vento.", 300),
        { fx: "whoosh" },
        pause(900),
        say("L'aquilone si solleva da terra, sale, sale, e lassù, dove nessuno arriva, si accende una piccola luce.", 1200),
        say(
          sp(
            "Il bambino tira giù il filo e te lo mette in mano. All'altro capo, la luce scende piano verso di te.",
            "Il bambino tira giù il filo e ve lo mette in mano. All'altro capo, la luce scende piano verso di voi."
          ),
          900
        ),
        say(sp("«Tienila tu,» dice. «A me basta il vento.»", "«Tenetela voi,» dice. «A me basta il vento.»"), 1200),
      ],
      next: "scintilla",
    },
    {
      id: "vecchia",
      title: "LA VENDITRICE DI CHIAVI",
      branch: true,
      reverb: 0.28,
      tone: "misterioso, gentile",
      beats: [
        say("È una donna anziana, seduta su uno sgabello. Davanti a lei, su un panno, ci sono centinaia di chiavi.", 900),
        say("Chiavi di ferro, d'ottone, di legno. Una sembra fatta di ghiaccio.", 900),
        say(
          sp(
            "«Ognuna apre una cosa che qualcuno ha perso,» ti dice, senza alzare gli occhi.",
            "«Ognuna apre una cosa che qualcuno ha perso,» vi dice, senza alzare gli occhi."
          ),
          700
        ),
        say(
          sp(
            "«E tu? Che cosa hai perso? Non serve che sia un oggetto.»",
            "«E voi? Che cosa avete perso? Non serve che sia un oggetto.»"
          )
        ),
      ],
      ask: {
        type: "question",
        label: "LA VENDITRICE DI CHIAVI",
        field: "incontro",
        title: sp("Che cosa hai perso?", "Che cosa avete perso?"),
      },
      next: "vecchia2",
    },
    {
      id: "vecchia2",
      title: "LA VENDITRICE DI CHIAVI",
      branch: true,
      reverb: 0.28,
      tone: "misterioso, gentile",
      beats: [
        say("La donna annuisce, come se lo sapesse già.", 900),
        say(
          sp(
            "Passa le dita sulle chiavi, ne sceglie una piccola, e te la porge.",
            "Passa le dita sulle chiavi, ne sceglie una piccola, e ve la porge."
          ),
          900
        ),
        say("È tiepida. E dentro l'anello della chiave, piccola come un seme, brilla una luce.", 1200),
        say(
          sp(
            "«Non ti restituirà quello che hai perso,» dice. «Ma ti aiuterà a non perdere la strada.»",
            "«Non vi restituirà quello che avete perso,» dice. «Ma vi aiuterà a non perdere la strada.»"
          ),
          1200
        ),
      ],
      next: "scintilla",
    },
    {
      id: "volpe",
      title: "LA VOLPE",
      branch: true,
      reverb: 0.28,
      tone: "basso, gentile, un po' magico",
      beats: [
        say("È una volpe. Seduta, con la coda intorno alle zampe. Ha gli occhi accesi come due piccole lanterne.", 900),
        say(sp("«Ti stavo aspettando, {nome},» dice.", "«Vi stavo aspettando, {nome},» dice."), 600),
        say("Ha una voce bassa, gentile.", 500),
        say("«Qui le cose esistono finché qualcuno le pensa.»", 700),
        say(
          sp(
            "«Dimmi il nome di una persona a cui vuoi bene. Solo il nome.»",
            "«Ditemi il nome di una persona a cui volete bene. Uno a testa.»"
          )
        ),
      ],
      ask: {
        type: "question",
        label: "LA VOLPE",
        field: "incontro",
        title: sp("Una persona a cui vuoi bene", "Le persone a cui volete bene"),
      },
      next: "volpe2",
    },
    {
      id: "volpe2",
      title: "LA VOLPE",
      branch: true,
      reverb: 0.28,
      tone: "basso, gentile, un po' magico",
      beats: [
        say("La volpe chiude gli occhi, come per ascoltare meglio.", 900),
        say("Poi soffia piano, e dal suo respiro nasce una piccola luce, che resta sospesa nell'aria.", 1200),
        say(
          sp(
            "«Ecco,» dice. «Le persone a cui vuoi bene fanno luce anche quando non ci sono. Portala con te.»",
            "«Ecco,» dice. «Le persone a cui volete bene fanno luce anche quando non ci sono. Portatela con voi.»"
          ),
          1200
        ),
      ],
      next: "scintilla",
    },
    {
      id: "scintilla",
      title: "LA SCINTILLA",
      reverb: 0.3,
      tone: "commosso, raccolto",
      beats: [
        say(sp("Adesso, tra le tue mani, c'è una scintilla.", "Adesso, tra le vostre mani, c'è una scintilla."), 800),
        say("È calda. Pesa quanto un respiro.", 1200),
        say(
          sp(
            "Tienila stretta, e guardati intorno un'ultima volta.",
            "Tenetela stretta, e guardatevi intorno un'ultima volta."
          )
        ),
        pause(5000),
        say(
          sp(
            "Lontano, dietro di te, c'è una luce che conosci. È la mia lanterna.",
            "Lontano, dietro di voi, c'è una luce che conoscete. È la mia lanterna."
          ),
          700
        ),
        say(sp("È ora di tornare. Seguila.", "È ora di tornare. Seguitela."), 600),
      ],
      ask: {
        type: "touch",
        label: "LA STRADA DEL RITORNO",
        title: sp(
          "Segui la luce del Custode. Quando te la senti, tocca la lanterna.",
          "Seguite la luce del Custode. Quando ve la sentite, toccate la lanterna."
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
        say(sp("Ah, eccoti.", "Ah, eccovi."), 800),
        say("{eco}", 700),
        say(sp("E tra le mani hai {dono}.", "E tra le mani avete {dono}."), 900),
        say("Una scintilla vera. Non ci speravo più.", 900),
        say("Guarda la lanterna: è quasi spenta.", 700),
        say(
          sp(
            "Al rintocco, mettici dentro la scintilla: soffiaci sopra. Piano, come su una candela che non vuoi spegnere.",
            "Al rintocco, metteteci dentro la scintilla: soffiateci sopra. Piano, come su una candela che non volete spegnere."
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
      id: "memoria",
      title: "IL CUSTODE RICORDA",
      amb: ["room", "crackle", "pad"],
      reverb: 0.28,
      tone: "emozionato, lento, come chi ritrova un ricordo",
      beats: [
        say("Oh.", 900),
        say("Guarda come brucia.", 1400),
        say("Adesso... adesso ricordo.", 1200),
        say("Tanto tempo fa anch'io sono arrivato in questo corridoio senza un nome.", 800),
        say(
          sp(
            "Ho aperto una porta, come te. E dall'altra parte ho trovato una cosa così bella che non sono più voluto tornare indietro del tutto.",
            "Ho aperto una porta, come voi. E dall'altra parte ho trovato una cosa così bella che non sono più voluto tornare indietro del tutto."
          ),
          900
        ),
        say("Così sono rimasto qui, a metà strada, a fare luce per chi veniva dopo.", 800),
        say(
          sp(
            "Me n'ero dimenticato. La tua scintilla me l'ha ricordato.",
            "Me n'ero dimenticato. La vostra scintilla me l'ha ricordato."
          ),
          1200
        ),
        say("Grazie, {nome}.", 1400),
        say(
          sp(
            "La tua porta, adesso, resterà socchiusa. Chi passerà di qui dopo di te troverà un po' più di luce.",
            "La vostra porta, adesso, resterà socchiusa. Chi passerà di qui dopo di voi troverà un po' più di luce."
          ),
          900
        ),
        say(
          sp(
            "Ma ora devi andare. La tua sedia ti aspetta.",
            "Ma ora dovete andare. Le vostre sedie vi aspettano."
          ),
          900
        ),
      ],
    },
    {
      id: "bianco",
      title: "LA LUCE",
      amb: [],
      reverb: 0.5,
      tone: "quasi sussurrato, pieno di luce",
      beats: [
        { fx: "white" },
        say("La lanterna si accende tutta.", 400),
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
        say(sp("Eccoti di nuovo qui.", "Eccovi di nuovo qui."), 500),
        say(
          sp(
            "Mi piacerebbe tanto sapere com'è andata, quindi ti faccio solo due domande.",
            "Mi piacerebbe tanto sapere com'è andata, quindi vi faccio solo due domande."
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
            "La tua porta resterà socchiusa per chi verrà dopo. Se potessi lasciare lì una cosa che hai incontrato,",
            "La vostra porta resterà socchiusa per chi verrà dopo. Se poteste lasciare lì una cosa che avete incontrato,"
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
        say(
          sp(
            "Se vuoi, manda la tua chiave a qualcuno: per lui si aprirà la seconda porta.",
            "Se volete, mandate la vostra chiave a qualcuno: per lui si aprirà la seconda porta."
          ),
          600
        ),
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
        say("Io resto qui, con la lanterna accesa. Anche se piccola, una luce è una luce.", 600),
        say(
          sp(
            "Quando te la senti, torna e apri quella porta.",
            "Quando ve la sentite, tornate e aprite quella porta."
          )
        ),
        say(sp("Io ti aspetto.", "Io vi aspetto."), 2000),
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
