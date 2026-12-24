// cartoni/episodi/ep11/copione.ts — «La corte della Serpe», il copione del cartone.
//
// Le scene e le parole sono quelle di adattamento.md (approvato da Ray): una riga detta, una didascalia, stessi id.
// Le immagini stanno in cel/<scena>.ts (docs/CEL.md). I tempi seguono le riprese in voce/; entrate, pause, ambiente
// e suoni di partenza vengono dalle tabelle dell'adattamento e li rifinisce chi gira l'episodio, mai le parole.

import type { Episodio, Inquadratura } from "../../motore/montaggio";

const SCENE: Inquadratura[] = [
  {
    // Il campo dei carichi, Anguicorte · prima luce, gelo
    id: "s01",
    titolo: "Per ordine",
    pagina: 1,
    durata: 19.3,
    titoli: [
      {
        solo: "episodio",
        da: 0.5,
        a: 5.4,
        righe: [
          { testo: "Rocco & Zara", corpo: 136, y: 440, peso: 500 },
          { testo: "le Terre Annodate", corpo: 40, y: 512, spaziatura: 6, corsivo: true },
          { testo: "ep11 — La corte della Serpe", corpo: 54, y: 620 },
        ],
      },
    ],
    didascalie: [
      { da: 5.7, a: 12.1, pagina: 1, testo: "«PER ORDINE— i carichi entrati da nord si presentino al conto. Per ordine.»", chi: "tetti" },
      { da: 12.4, a: 18.3, pagina: 1, testo: "Ci hanno trovati, pensò. Una cosa per pensiero, quella mattina. Non ce n'era spazio per due." },
    ],
    suoni: [{ t: 12.2, nome: "fruscio", vol: 0.5, durata: 0.9 }],
    ambiente: { vento: 0.25 },
  },
  {
    // Il campo dei carichi, dalle fessure · prima luce
    id: "s02",
    titolo: "Un imbuto",
    pagina: 2,
    durata: 11.1,
    didascalie: [
      { da: 0.4, a: 6.7, pagina: 2, testo: "Il piano si vedeva dalla forma delle ombre: un imbuto, largo all'ingresso, stretto al mercato grande." },
      { da: 7, a: 9.1, pagina: 2, testo: "«Il mercato grande,»", chi: "zara" },
    ],
    suoni: [{ t: 1.89, nome: "passi", vol: 0.35, durata: 4.4, ritmo: 1.5 }],
    ambiente: { vento: 0.25 },
  },
  {
    // Il posto di blocco · mattino
    id: "s03",
    titolo: "Il mulo grigio",
    pagina: 3,
    durata: 14.6,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 6.8, pagina: 3, testo: "Il posto di blocco era già in vista, e il turno era del mulo grigio." },
      { da: 7.1, a: 13.6, pagina: 3, testo: "Il mulo s'inchinò al graduato: un inchino da servizio, di quelli che il Ducato insegna prima ancora del nome." },
    ],
    suoni: [
      { t: 8, nome: "legno", vol: 0.45, durata: 1 },
      { t: 12.49, nome: "fruscio", vol: 0.35, durata: 0.7 },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Il mercato grande e la loggia · mattino, sole basso
    id: "s04",
    titolo: "La corte assisteva",
    pagina: 4,
    durata: 18.4,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 8.6, pagina: 4, testo: "Sulla loggia alta, le bisce prendevano il sole d'inverno, ferme come cose preziose esposte." },
      { da: 8.9, a: 13.8, pagina: 4, testo: "Tutte tranne una: Bissa, la giovane, misurava il mercato avanti e indietro." },
      { da: 14.1, a: 17.4, pagina: 4, testo: "La corte assisteva. Era il suo lavoro." },
    ],
    suoni: [
      { t: 10.08, nome: "fruscio", vol: 0.4, durata: 2.2 },
      { t: 14.2, nome: "asse", vol: 0.45, durata: 0.6 },
      { t: 15.2, nome: "legno", vol: 0.5, durata: 0.9 },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Il posto di blocco, visto dal carico · mattino
    id: "s05",
    titolo: "Firma quello che porta",
    pagina: 5,
    durata: 24.2,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 8, pagina: 5, testo: "Ogni esattore firmava i carichi passati col proprio segno: un becco, tre punte, una spira." },
      { da: 8.3, a: 14, pagina: 5, testo: "Il segno del mulo erano due tratti piani, paralleli: un basto, visto di lato." },
      { da: 14.3, a: 20, pagina: 5, testo: "Tacca, lo chiamavano i carichi: contava giusto anche quando il conto era ingiusto." },
      { da: 20.3, a: 23.2, pagina: 5, testo: "Firma quello che porta, pensò Rocco." },
    ],
    suoni: [
      { t: 5.16, nome: "tec", vol: 0.35 },
      { t: 6.65, nome: "tec", vol: 0.35 },
      { t: 7.41, nome: "tec", vol: 0.35 },
      { t: 10.08, nome: "tec", vol: 0.45 },
      { t: 10.78, nome: "tec", vol: 0.45 },
      { t: 12.72, nome: "legno", vol: 0.35, durata: 0.8 },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // L'ombra sotto la loggia · ombra piena
    id: "s06",
    titolo: "La scaglia di cera",
    pagina: 6,
    durata: 13.1,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 8.9, pagina: 6, testo: "Nell'ombra della loggia, una vipera sottile incise un nome su una scaglia di cera, tratto dopo tratto." },
      { da: 9.2, a: 12.1, pagina: 6, testo: "Nessuno guardò. Era il punto." },
    ],
    suoni: [
      { t: 5.15, nome: "stringe", vol: 0.4, durata: 0.7 },
      { t: 6.55, nome: "stringe", vol: 0.4, durata: 0.6 },
      { t: 12.2, nome: "coperchio", vol: 0.55 },
    ],
    ambiente: { vento: 0.1 },
  },
  {
    // Il mercato grande · mattino
    id: "s07",
    titolo: "A metà",
    pagina: 7,
    durata: 19.1,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 4.6, pagina: 7, testo: "«Registrato l'ingresso a nord,»", chi: "artiglio" },
      { da: 4.9, a: 11.7, pagina: 7, testo: "«Il dovuto: due forestieri. Una tigre con una corda al collo. Un grande, col corno.»", chi: "artiglio" },
      { da: 12, a: 18.1, pagina: 7, testo: "La Serpe sapeva. A metà. E quella metà, oggi, era tutta la differenza." },
    ],
    suoni: [{ t: 0.6, nome: "frullo", vol: 0.6 }],
    ambiente: { vento: 0.25 },
  },
  {
    // Il bordo della loggia · mattino
    id: "s08",
    titolo: "Il mio turno è oggi",
    pagina: 7,
    durata: 13.9,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 4.3, pagina: 7, testo: "«Il mio turno è oggi,»", chi: "bissa" },
      { da: 4.6, a: 8.2, pagina: 7, testo: "«Viscardo aspetta troppo. Ditelo ad Artiglio.»", chi: "bissa" },
      { da: 8.5, a: 12.9, pagina: 7, testo: "Il mastino non lo disse a nessuno, che era il modo più saggio di eseguire." },
    ],
    suoni: [
      { t: 0.3, nome: "fruscio", vol: 0.45, durata: 1.2 },
      { t: 8.5, nome: "fruscio", vol: 0.5, durata: 1.4 },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // La fila verso il varco · mattino
    id: "s09",
    titolo: "Non c'era una terza",
    pagina: 8,
    durata: 10.3,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 6.3, pagina: 8, testo: "Se ci conta, ci consegna, pensò Rocco. Se non ci conta, paga lui." },
      { da: 6.6, a: 9.3, pagina: 8, testo: "Due frasi. Non c'era una terza." },
    ],
    suoni: [{ t: 0.2, nome: "passi", vol: 0.55, durata: 8.8, ritmo: 1.1 }],
    ambiente: { vento: 0.25 },
  },
  {
    // La fila, accanto al Mercante · mattino
    id: "s10",
    titolo: "Non chiese",
    pagina: 9,
    durata: 13,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 5.6, pagina: 9, testo: "Il Mercante, quella mattina, non guardava in faccia nessuno." },
      { da: 5.9, a: 8.4, pagina: 9, testo: "«buon prezzo, buon prezzo»", chi: "mercante" },
      { da: 8.7, a: 12, pagina: 9, testo: "Rocco lo guardò a lungo. Non chiese." },
    ],
    suoni: [{ t: 0.4, nome: "passi", vol: 0.3, durata: 5, ritmo: 1.7 }],
    ambiente: { vento: 0.25 },
  },
  {
    // Il varco · mattino
    id: "s11",
    titolo: "Li riconobbe",
    pagina: 10,
    durata: 10.9,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 5.6, pagina: 10, testo: "Il mulo alzò gli occhi dal registro, e li riconobbe." },
    ],
    suoni: [{ t: 6.2, nome: "frullo", vol: 0.7 }],
    ambiente: { vento: 0.25 },
  },
  {
    // Il varco · la luce a metà
    id: "s12",
    titolo: "A mezz'aria",
    pagina: 11,
    durata: 20.4,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 5.5, pagina: 11, testo: "Lo stilo d'osso del mulo restò a mezz'aria." },
      { da: 5.8, a: 12.7, pagina: 11, testo: "Il carico davanti. Il falco dietro. Il basto addosso, e dentro il basto una notte di pietre portate senza chiedere." },
    ],
    ambiente: { vento: 0.45 },
  },
  {
    // Il mercato grande · mattino pieno
    id: "s13",
    titolo: "Il mio ordine",
    pagina: 12,
    durata: 13.4,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 3.4, pagina: 12, testo: "«ADESSO.»", chi: "bissa" },
      { da: 3.7, a: 7.7, pagina: 12, testo: "«La firma è mia. Viscardo aspetta troppo — io no.»", chi: "bissa" },
      { da: 8, a: 10, pagina: 12, testo: "«Per ordine—»", chi: "artiglio" },
      { da: 10.3, a: 12.4, pagina: 12, testo: "«Il mio ordine.»", chi: "bissa" },
    ],
    suoni: [
      { t: 0.9, nome: "fruscio", vol: 0.8, durata: 0.9 },
      { t: 1.1, nome: "passi", vol: 0.6, durata: 3.4, ritmo: 2.6 },
      { t: 7.75, nome: "frullo", vol: 0.7 },
      { t: 10.63, nome: "passi", vol: 0.35, durata: 1.8, ritmo: 2.2 },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Il varco · mattino pieno
    id: "s14",
    titolo: "Già contati",
    pagina: 12,
    durata: 13.1,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 5.9, pagina: 12, testo: "E nel varco aperto dal litigio, lo stilo del mulo scese." },
      { da: 6.2, a: 8.7, pagina: 12, testo: "«Già contati,»", chi: "mulo" },
      { da: 9, a: 12.1, pagina: 12, testo: "Era falso. Lo sapeva. Lo fece." },
    ],
    suoni: [
      { t: 5.46, nome: "tec", vol: 0.8 },
      { t: 5.63, nome: "tec", vol: 0.8 },
      { t: 6.01, nome: "tec", vol: 0.8 },
      { t: 6.08, nome: "tec", vol: 0.8 },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Il varco, la porta sud · mattino pieno
    id: "s15",
    titolo: "Scusa",
    pagina: 13,
    durata: 16.1,
    didascalie: [
      { da: 0.4, a: 2.9, pagina: 13, testo: "Passarono dentro il rumore." },
      { da: 3.2, a: 4.7, pagina: 13, testo: "«Scusa,»", chi: "rocco" },
      { da: 5, a: 7.9, pagina: 13, testo: "Il mulo contava già il carico dopo." },
      { da: 9.9, a: 15.1, pagina: 13, testo: "E i due carichi presero la Via sud col passo di chi è già stato contato." },
    ],
    suoni: [
      { t: 0, nome: "passi", vol: 0.55, durata: 15.5, ritmo: 1.5 },
      { t: 5.6, nome: "tec", vol: 0.4 },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // La prima salita fuori porta · sole pieno
    id: "s16",
    titolo: "Il basto lo portiamo noi",
    pagina: 14,
    durata: 9.4,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 4.7, pagina: 14, testo: "«Adesso il basto lo portiamo noi,»", chi: "rocco" },
      { da: 5, a: 8.3, pagina: 14, testo: "Non sembrava avere senso. Ce l'aveva tutto." },
    ],
    suoni: [{ t: 0, nome: "passi", vol: 0.5, durata: 10.3, ritmo: 1.5 }],
    ambiente: { vento: 0.4 },
  },
  {
    // L'alto della Via, il blocco in basso · primo pomeriggio
    id: "s17",
    titolo: "Il saluto vero",
    pagina: 15,
    durata: 23.4,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 6.3, pagina: 15, testo: "Il falso durò un'ora, come sanno durare i falsi onesti." },
      { da: 6.6, a: 12.7, pagina: 15, testo: "Lo videro dall'alto della Via: la colonna ferma, e il basto che gli veniva tolto davanti a tutti." },
      { da: 13, a: 15.5, pagina: 15, testo: "Il mulo restò dritto." },
      { da: 15.8, a: 22.4, pagina: 15, testo: "I bufali della fila abbassarono la testa, uno dopo l'altro. Il saluto del Popolo. Quello vero." },
    ],
    suoni: [
      { t: 11.82, nome: "crollo", vol: 0.3 },
      { t: 11.87, nome: "legno", vol: 0.35, durata: 0.8 },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Il bordo sud della Via · pomeriggio
    id: "s18",
    titolo: "Il silenzio è finito",
    pagina: 15,
    durata: 14.2,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 5.9, pagina: 15, testo: "«Il tuo silenzio l'ho affittato. Qualcuno l'ha pagato meglio.»", chi: "mercante" },
      { da: 6.2, a: 9.2, pagina: 15, testo: "«Il silenzio è finito. La strada no.»", chi: "mercante" },
      { da: 9.5, a: 13.2, pagina: 15, testo: "E la strada, pagata, li aveva portati fin lì." },
    ],
    suoni: [{ t: 9.5, nome: "passi", vol: 0.45, durata: 3.9, ritmo: 1.5 }],
    ambiente: { vento: 0.25 },
  },
  {
    // Il bordo della Via · tramonto d'inverno
    id: "s19",
    titolo: "L'ultimo inchino",
    pagina: 16,
    durata: 21.3,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 5.8, pagina: 16, testo: "L'ultima cosa che videro del mulo fu il saluto." },
      { da: 6.1, a: 9.7, pagina: 16, testo: "L'inchino da servizio: perfetto, intero, l'ultimo." },
      { da: 10, a: 17.5, pagina: 16, testo: "Poi si voltò verso casa, dritto, e il tramonto d'inverno gli fece l'ombra lunga davanti, come una strada sua." },
    ],
    suoni: [
      { t: 6.7, nome: "legno", vol: 0.2, durata: 0.8 },
      { t: 10.6, nome: "passi", vol: 0.4, durata: 9, ritmo: 1.3 },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // L'ombra sotto la loggia vuota · ultima luce
    id: "s20",
    titolo: "La lista",
    pagina: 17,
    durata: 14,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 7.2, pagina: 17, testo: "E ad Anguicorte, nell'ombra, Aspide incise su una scaglia di cera un nome nuovo." },
      { da: 7.5, a: 11.5, pagina: 17, testo: "La lista crebbe di uno, in silenzio, e restò lì — ferma." },
    ],
    suoni: [
      { t: 4.08, nome: "stringe", vol: 0.45, durata: 0.7 },
      { t: 5.58, nome: "stringe", vol: 0.4, durata: 0.6 },
      { t: 8.5, nome: "coperchio", vol: 0.6 },
    ],
    ambiente: { vento: 0.1 },
  },
  {
    // L'ombra sotto la loggia vuota · nel nero
    id: "s21",
    titolo: "Coda",
    pagina: 17,
    durata: 6.6,
    solo: "episodio",
    titoli: [
      {
        solo: "episodio",
        da: 0.1,
        a: 6.2,
        righe: [
          { testo: "Rocco & Zara", corpo: 104, y: 330, peso: 500 },
          { testo: "ep11 — La corte della Serpe", corpo: 46, y: 410 },
          { testo: "continua in ep12 — A viso aperto", corpo: 30, y: 490, corsivo: true },
        ],
      },
    ],
    ambiente: { vento: 0.1 },
  },
];

export const EP11: Episodio = {
  id: "ep11",
  titolo: "La corte della Serpe",
  prosa: "saga/prosa/ep11.md",
  sfondo: "#1d1b17",
  inquadrature: SCENE,
};

export default EP11;
