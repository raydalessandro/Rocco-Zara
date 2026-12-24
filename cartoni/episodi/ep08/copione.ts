// cartoni/episodi/ep08/copione.ts — «Le Pietre Incise», il copione del cartone.
//
// Le scene e le parole sono quelle di adattamento.md (approvato da Ray): una riga detta, una didascalia, stessi id.
// Le immagini stanno in cel/<scena>.ts (docs/CEL.md). I tempi seguono le riprese in voce/; entrate, pause, ambiente
// e suoni di partenza vengono dalle tabelle dell'adattamento e li rifinisce chi gira l'episodio, mai le parole.

import type { Episodio, Inquadratura } from "../../motore/montaggio";

const SCENE: Inquadratura[] = [
  {
    // La porta della Conca · alba d'estate
    id: "s01",
    titolo: "La fascia",
    pagina: 1,
    durata: 15.5,
    titoli: [
      {
        solo: "episodio",
        da: 0.5,
        a: 5.4,
        righe: [
          { testo: "Rocco & Zara", corpo: 136, y: 440, peso: 500 },
          { testo: "le Terre Annodate", corpo: 40, y: 512, spaziatura: 6, corsivo: true },
          { testo: "ep08 — Le Pietre Incise", corpo: 54, y: 620 },
        ],
      },
    ],
    didascalie: [
      { da: 5.7, a: 12.2, pagina: 1, testo: "All'alba il Giurato si aggiustò la fascia di cuoio della scorta. Poi prese la Via del tributo, e non si voltò." },
      { da: 12.5, a: 14.5, pagina: 1, testo: "«Quella fascia—»", chi: "rocco" },
    ],
    ambiente: { vento: 0.25, corrente: 0.25 },
  },
  {
    // Forterocca, la piazza · mattino d'estate
    id: "s02",
    titolo: "Un nodo da proporre",
    pagina: 2,
    durata: 20.6,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 8.3, pagina: 2, testo: "Ogni estate il comune sale alle Pietre Incise, dove i giuramenti si rinnovano tutti insieme." },
      { da: 8.6, a: 13.7, pagina: 2, testo: "«Noi della Conca abbiamo un nodo da proporre. Ai forestieri.»", chi: "leonessa" },
      { da: 14, a: 19.6, pagina: 2, testo: "«Ma non si giura sopra uno sporco. Prima si chiude ciò che è aperto.»", chi: "leonessa" },
    ],
    ambiente: { vento: 0.25, corrente: 0.25 },
  },
  {
    // La porta della Conca · prime luci
    id: "s03",
    titolo: "Mancava un suono",
    pagina: 3,
    durata: 15.3,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 4.1, pagina: 3, testo: "Alla porta mancava un suono." },
      { da: 4.4, a: 9.8, pagina: 3, testo: "Il doppio passo dell'orso di guardia c'era da così tanto che il comune ci dormiva dentro." },
      { da: 10.1, a: 14.2, pagina: 3, testo: "Torna, pensò Rocco, a metà tra il pensiero e l'augurio." },
    ],
    ambiente: { vento: 0.25, corrente: 0.25 },
  },
  {
    // Il pozzo grande · mattino
    id: "s04",
    titolo: "Vecchia",
    pagina: 4,
    durata: 17.4,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 6.1, pagina: 4, testo: "Al pozzo grande, Zara si fermò davanti a un blocco del muro." },
      { da: 6.4, a: 8.1, pagina: 4, testo: "«Vecchia,»", chi: "giurati" },
      { da: 8.4, a: 11.2, pagina: 4, testo: "«Viene da su. Da prima di noi.»", chi: "giurati" },
      { da: 11.5, a: 16.4, pagina: 4, testo: "Qualcosa le fece il solletico nella memoria, e non si fermò a grattarlo." },
    ],
    ambiente: { vento: 0.25, corrente: 0.25 },
  },
  {
    // Forterocca, la piazza · mezzogiorno
    id: "s05",
    titolo: "Registrato",
    pagina: 5,
    durata: 23.2,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 7.9, pagina: 5, testo: "A mezzogiorno calò il falco. Si posò sul palo della piazza come si posa un timbro." },
      { da: 8.2, a: 10.9, pagina: 5, testo: "«Il dovuto della stagione,»", chi: "artiglio" },
      { da: 11.2, a: 13.9, pagina: 5, testo: "«A norma. Registrato.»", chi: "artiglio" },
      { da: 14.2, a: 17.2, pagina: 5, testo: "«La Conca paga il pattuito,»", chi: "leonessa" },
      { da: 17.5, a: 19.7, pagina: 5, testo: "«Non il dovuto.»", chi: "leonessa" },
      { da: 20, a: 22.2, pagina: 5, testo: "«Registrato,»", chi: "artiglio" },
    ],
    ambiente: { vento: 0.25, corrente: 0.25 },
  },
  {
    // L'inizio della salita · alba
    id: "s06",
    titolo: "Un anello, un inverno",
    pagina: 6,
    durata: 14.5,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 6.7, pagina: 6, testo: "Si salì l'indomani, in fila lunga, dietro il Montanaro delle incisioni." },
      { da: 7, a: 13.5, pagina: 6, testo: "Era uno stambecco vecchio quanto le sue corna, e le corna facevano anelli: un anello, un inverno." },
    ],
    ambiente: { vento: 0.4 },
  },
  {
    // La montagna, tre tappe · dal sole alla nuvola
    id: "s07",
    titolo: "Sentenze corte",
    pagina: 7,
    durata: 15.3,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 5.5, pagina: 7, testo: "«Nuvola bassa. Si dorme qui.»", chi: "montanaro" },
      { da: 5.8, a: 9.3, pagina: 7, testo: "«La pietra è vecchia. Si passa a uno.»", chi: "montanaro" },
      { da: 9.6, a: 14.3, pagina: 7, testo: "Il comune obbediva, perché in montagna si obbedisce a chi guarda prima il cielo." },
    ],
    ambiente: { vento: 0.4 },
  },
  {
    // Il canalone del passo · giorno
    id: "s08",
    titolo: "Il ponte",
    pagina: 8,
    durata: 12.5,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 7.3, pagina: 8, testo: "Al canalone del passo la fila si fermò: un salto di roccia, e sotto il vuoto." },
      { da: 7.6, a: 11.5, pagina: 8, testo: "Rocco non aspettò che glielo chiedessero. Fece da ponte." },
    ],
    ambiente: { vento: 0.4 },
  },
  {
    // La schiena di Rocco · giorno
    id: "s09",
    titolo: "Comodo",
    pagina: 8,
    durata: 9.4,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 3.5, pagina: 8, testo: "«Comodo,»", chi: "riccio" },
      { da: 3.8, a: 8.4, pagina: 8, testo: "Era il massimo che si potesse dire, e infatti lo dissero in tanti." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // I fuochi alti · sera
    id: "s10",
    titolo: "Quanti nodi portate?",
    pagina: 9,
    durata: 20.4,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 7.8, pagina: 9, testo: "La sera, ai fuochi alti, un giurato giovane chiese a Zara del suo tratto di corda." },
      { da: 8.1, a: 9.6, pagina: 9, testo: "«E voi?»", chi: "zara" },
      { da: 9.9, a: 13.9, pagina: 9, testo: "«Quanti nodi portate addosso, voi della Conca?»", chi: "zara" },
      { da: 14.2, a: 19.4, pagina: 9, testo: "Il giovane cominciò a contare i suoi cordoni, e finì che raccontò lui tutta la sera." },
    ],
    ambiente: { vento: 0.25, notte: 0.5 },
  },
  {
    // Il ciglio, sopra la Via · notte
    id: "s11",
    titolo: "Una parola sbagliata",
    pagina: 10,
    durata: 16.6,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 4, pagina: 10, testo: "«Chissà se—»", chi: "rocco" },
      { da: 4.3, a: 10, pagina: 10, testo: "«—se pesa di più portarla, una parola sbagliata. O finirla.»", chi: "rocco" },
      { da: 10.3, a: 15.6, pagina: 10, testo: "Zara non rispose. Certe domande si lasciano intere, come i nodi degli altri." },
    ],
    ambiente: { vento: 0.4, notte: 1 },
  },
  {
    // Le Pietre Incise · sole alto
    id: "s12",
    titolo: "Le Pietre Incise",
    pagina: 11,
    durata: 15.3,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 6.6, pagina: 11, testo: "Le Pietre Incise stavano in cima come stanno le cose che non aspettano nessuno." },
      { da: 6.9, a: 14, pagina: 11, testo: "E sopra, dappertutto, segni: cerchi dentro cerchi, conche tonde, linee che salivano e non finivano." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // La lastra grande · ombra
    id: "s13",
    titolo: "Tiepida",
    pagina: 11,
    durata: 7.5,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 6.5, pagina: 11, testo: "La lastra grande, all'ombra, era tiepida. Nessuno lo disse." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Le Pietre Incise · sole alto
    id: "s14",
    titolo: "Nessun rumore",
    pagina: 12,
    durata: 9.4,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 7.8, pagina: 12, testo: "I giuramenti, rinnovati tutti insieme, fanno un rumore bellissimo: nessuno." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Le Pietre Incise, in disparte · terzo giorno, luce dura
    id: "s15",
    titolo: "Ancora un giorno",
    pagina: 13,
    durata: 19.4,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 7.3, pagina: 13, testo: "Ma il nodo dei forestieri restava sospeso, e al terzo giorno il sospeso prese fuoco." },
      { da: 7.6, a: 9.6, pagina: 13, testo: "«Ancora un giorno,»", chi: "rocco" },
      { da: 9.9, a: 12.3, pagina: 13, testo: "«La Leonessa ha detto che—»", chi: "rocco" },
      { da: 12.6, a: 16, pagina: 13, testo: "«Toraki non aspetta i giorni degli altri.»", chi: "zara" },
      { da: 16.3, a: 18.4, pagina: 13, testo: "«Abbiamo dato la—»", chi: "rocco" },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Le Pietre Incise, in disparte · terzo giorno, luce dura
    id: "s16",
    titolo: "Io ho un fratello",
    pagina: 13,
    durata: 13.6,
    didascalie: [
      { da: 0.4, a: 2.1, pagina: 13, testo: "«Tu hai dato.»", chi: "zara" },
      { da: 2.4, a: 4.7, pagina: 13, testo: "«Io ho un fratello.»", chi: "zara" },
      { da: 5, a: 10.7, pagina: 13, testo: "Le parole le uscirono più affilate di come le aveva pensate, e non tornarono più indietro." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Le Pietre Incise, la discesa · terzo giorno, luce dura
    id: "s17",
    titolo: "A un litigio di distanza",
    pagina: 13,
    durata: 14.5,
    didascalie: [
      { da: 0.4, a: 4.9, pagina: 13, testo: "Zara fece tre passi verso la discesa. Tre. E si fermò da sola." },
      { da: 5.2, a: 12.1, pagina: 13, testo: "Restarono così, a un litigio di distanza, mentre il vento tra le lastre faceva finta di niente." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // La salita, da sopra · terzo giorno
    id: "s18",
    titolo: "Un-due",
    pagina: 14,
    durata: 13.6,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 6.2, pagina: 14, testo: "Fu allora che comparve, dal basso, un punto bruno sulla salita." },
      { da: 6.5, a: 11.9, pagina: 14, testo: "La fila dei rinnovi si fermò da sola, come si ferma un respiro quando torna un suono di casa." },
    ],
    ambiente: { vento: 0.4 },
  },
  {
    // La lastra grande · terzo giorno
    id: "s19",
    titolo: "La parola è finita",
    pagina: 15,
    durata: 17.4,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 6.1, pagina: 15, testo: "«La scorta è consegnata. La parola è finita.»", chi: "giurato" },
      { da: 6.4, a: 12.9, pagina: 15, testo: "«La notte della breccia, la mia parola faceva da schiena a chi rovinava l'argine.»", chi: "giurato" },
      { da: 13.2, a: 16.4, pagina: 15, testo: "«Non so il nome. Non lo spendo.»", chi: "giurato" },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // La lastra grande · terzo giorno
    id: "s20",
    titolo: "Questa costa la fascia",
    pagina: 15,
    durata: 10.2,
    didascalie: [
      { da: 0.4, a: 4.9, pagina: 15, testo: "«La parola vale se costa. Questa costa la fascia.»", chi: "giurato" },
      { da: 5.2, a: 8.7, pagina: 15, testo: "Il nome che tutti pensavano non lo disse nessuno." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // La lastra grande, in disparte · terzo giorno
    id: "s21",
    titolo: "Anelli non suoi",
    pagina: 15,
    durata: 9.4,
    didascalie: [
      { da: 0.4, a: 5.9, pagina: 15, testo: "Il dito del Montanaro passò dalle corna alla pietra, e contava anelli che non erano suoi." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // La lastra grande · sole basso
    id: "s22",
    titolo: "Una mantenuta",
    pagina: 16,
    durata: 14.9,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 7.6, pagina: 16, testo: "Poi la Leonessa sciolse dal proprio cordone un nodo solo, vecchio, lucido d'anni." },
      { da: 7.9, a: 11.3, pagina: 16, testo: "«Noi della Conca diamo ciò che vale,»", chi: "leonessa" },
      { da: 11.6, a: 13.9, pagina: 16, testo: "«Una mantenuta.»", chi: "leonessa" },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // La lastra grande · sole basso
    id: "s23",
    titolo: "Quel sì",
    pagina: 16,
    durata: 13.6,
    didascalie: [
      { da: 0.4, a: 3, pagina: 16, testo: "«I Laghi hanno già tenuto,»", chi: "zara" },
      { da: 3.3, a: 9.8, pagina: 16, testo: "Poi cercò gli occhi di Rocco. E Rocco fece di sì col capo, di quel sì che chiude i litigi meglio delle scuse." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // La lastra grande, poi le creste · sole basso
    id: "s24",
    titolo: "Il secondo nodo",
    pagina: 16,
    durata: 15.3,
    didascalie: [
      { da: 0.4, a: 5.7, pagina: 16, testo: "E annodò il secondo, stretto, attorno alla promessa mantenuta della Conca." },
      { da: 6, a: 11.9, pagina: 16, testo: "L'evviva salì corto e fiero, e l'eco lo ribatté: anche la montagna, quel giorno, giurò due volte." },
    ],
    ambiente: { vento: 0.4 },
  },
  {
    // La porta della Conca · sera
    id: "s25",
    titolo: "Il doppio passo",
    pagina: 17,
    durata: 14.7,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 6, pagina: 17, testo: "Quando il comune arrivò alla porta, il doppio passo c'era già." },
      { da: 6.3, a: 9.4, pagina: 17, testo: "«La parola era anche quella,»", chi: "giurato" },
      { da: 9.7, a: 13.7, pagina: 17, testo: "E la Conca, da quella sera, tornò a dormire dentro quel passo." },
    ],
    ambiente: { vento: 0.25, corrente: 0.25, notte: 0.5 },
  },
  {
    // Sopra le Pietre Incise · tramonto d'oro
    id: "s26",
    titolo: "Un falco dritto",
    pagina: 18,
    durata: 11.1,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 9.7, pagina: 18, testo: "Alto sopra le Pietre Incise, un falco volava verso sud, senza curve. E quando un esattore vola dritto, sta portando un conto." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // La lastra grande · un ricordo: sole basso sulle Pietre
    id: "s27",
    titolo: "Uguali di mano",
    pagina: 19,
    durata: 15.7,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 6.5, pagina: 19, testo: "Ma prima di scendere, Zara si era voltata un'ultima volta verso i segni." },
      { da: 6.8, a: 8.6, pagina: 19, testo: "«Somigliano,»", chi: "zara" },
      { da: 8.9, a: 12.8, pagina: 19, testo: "«A quelli delle Coppelle. Uguali di mano.»", chi: "zara" },
      { da: 13.1, a: 14.7, pagina: 19, testo: "«Allora chi—»", chi: "rocco" },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Le Pietre Incise · sole basso
    id: "s28",
    titolo: "Guardò il cielo",
    pagina: 19,
    durata: 8.5,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 4.4, pagina: 19, testo: "«All'alba si scende,»", chi: "montanaro" },
      { da: 4.7, a: 7.5, pagina: 19, testo: "Che era il suo modo di non rispondere." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Le Pietre Incise · ultima luce
    id: "s29",
    titolo: "Coda",
    pagina: 19,
    durata: 7,
    solo: "episodio",
    entrata: { tipo: "dissolvenza", durata: 2 },
    titoli: [
      {
        solo: "episodio",
        da: 0.4,
        a: 6.9,
        righe: [
          { testo: "Rocco & Zara", corpo: 104, y: 330, peso: 500 },
          { testo: "ep08 — Le Pietre Incise", corpo: 46, y: 410 },
          { testo: "fine della seconda puntata · la Conca Ruggente", corpo: 34, y: 490, corsivo: true },
          { testo: "continua in ep09 — La terra del tributo", corpo: 30, y: 545, corsivo: true },
        ],
      },
    ],
    ambiente: { vento: 0.25 },
  },
];

export const EP08: Episodio = {
  id: "ep08",
  titolo: "Le Pietre Incise",
  prosa: "saga/prosa/ep08.md",
  sfondo: "#1d1b17",
  inquadrature: SCENE,
};

export default EP08;
