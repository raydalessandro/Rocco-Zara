// cartoni/episodi/ep06/copione.ts — «L'equivoco che rotola», il copione del cartone.
//
// Le scene e le parole sono quelle di adattamento.md (approvato da Ray): una riga detta, una didascalia, stessi id.
// Le immagini stanno in cel/<scena>.ts (docs/CEL.md). I tempi seguono le riprese in voce/; entrate, pause, ambiente
// e suoni di partenza vengono dalle tabelle dell'adattamento e li rifinisce chi gira l'episodio, mai le parole.

import type { Episodio, Inquadratura } from "../../motore/montaggio";

const SCENE: Inquadratura[] = [
  {
    // Le creste, il mercato dell'Orlo · mattino di sole
    id: "s01",
    titolo: "Il mercato dell'Orlo",
    pagina: 2,
    durata: 12.2,
    titoli: [
      {
        solo: "episodio",
        da: 0.5,
        a: 5.4,
        righe: [
          { testo: "Rocco & Zara", corpo: 136, y: 440, peso: 500 },
          { testo: "le Terre Annodate", corpo: 40, y: 512, spaziatura: 6, corsivo: true },
          { testo: "ep06 — L'equivoco che rotola", corpo: 54, y: 620 },
        ],
      },
    ],
    didascalie: [
      { da: 5.7, a: 11.2, pagina: 2, testo: "Il mercato dell'Orlo suonava prima di vedersi: richiami corti, sacche trascinate." },
    ],
    ambiente: { vento: 0.4, lago: 0.2 },
    suoni: [
      { t: 3.2, nome: "gazza", vol: 0.12 },
    ],
  },
  {
    // Il mercato dell'Orlo · mattino di sole
    id: "s02",
    titolo: "Così forte che si vedeva",
    pagina: 2,
    durata: 7.8,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 6.8, pagina: 2, testo: "Una gazza e un ratto facevano finta di niente così forte che si vedeva da lontano." },
    ],
    ambiente: { vento: 0.2 },
    suoni: [
      { t: 5.14, nome: "luccichio", vol: 0.4 },
    ],
  },
  {
    // L'ombra di Rocco, sul ciglio · mattino di sole
    id: "s03",
    titolo: "Il pegno torna a casa",
    pagina: 1,
    durata: 16.1,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 5, pagina: 1, testo: "«—e come, senza poter accusare nessuno?»", chi: "rocco" },
      { da: 5.3, a: 7, pagina: 1, testo: "«Semplice,»", chi: "zara" },
      { da: 7.3, a: 10.8, pagina: 1, testo: "«Il pegno torna a casa. Oggi.»", chi: "zara" },
      { da: 11.1, a: 12.6, pagina: 1, testo: "«E il come?»", chi: "rocco" },
      { da: 12.9, a: 15.1, pagina: 1, testo: "«Il come si trova.»", chi: "zara" },
    ],
    ambiente: { vento: 0.35, lago: 0.15 },
  },
  {
    // Il banco delle castagne · mattino di sole
    id: "s04",
    titolo: "Al banco delle castagne",
    pagina: 3,
    durata: 10.7,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 9.7, pagina: 3, testo: "Lo scambio doveva avvenire al banco delle castagne. Dall'altra parte c'era una biscia, con l'aria di chi non compra mai castagne." },
    ],
    ambiente: { vento: 0.2 },
    suoni: [
      { t: 2, nome: "sasso", vol: 0.3 },
      { t: 2.25, nome: "sasso", vol: 0.22 },
      { t: 2.6, nome: "sasso", vol: 0.16 },
    ],
  },
  {
    // Il mercato, la discesa tra i banchi · mattino di sole
    id: "s05",
    titolo: "Ci penso io",
    pagina: 3,
    durata: 10,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 4.7, pagina: 3, testo: "«ci penso io, due passi e siamo—»", chi: "fagotto" },
      { da: 5, a: 9, pagina: 3, testo: "La slitta prese la pietra sbagliata al momento giusto." },
    ],
    ambiente: { vento: 0.2 },
    suoni: [
      { t: 5.2, nome: "legno", vol: 0.45, durata: 1.1 },
      { t: 6.33, nome: "crack", vol: 0.5 },
      { t: 6.4, nome: "crollo", vol: 0.4 },
      { t: 7.25, nome: "toc", vol: 0.4 },
      { t: 7.5, nome: "toc", vol: 0.3 },
    ],
  },
  {
    // Il mercato · mattino di sole
    id: "s06",
    titolo: "Tre sacche",
    pagina: 3,
    durata: 8.5,
    didascalie: [
      { da: 0.4, a: 5.8, pagina: 3, testo: "Tre sacche identiche rotolarono tra i banchi. Una prese il sole e mandò un lampo." },
    ],
    ambiente: { vento: 0.2 },
    suoni: [
      { t: 0.2, nome: "fruscio", vol: 0.35 },
      { t: 2, nome: "fruscio", vol: 0.3 },
      { t: 3.94, nome: "luccichio", vol: 0.45 },
    ],
  },
  {
    // Il mercato · mattino di sole
    id: "s07",
    titolo: "Quella sbagliata",
    pagina: 3,
    durata: 13.9,
    didascalie: [
      { da: 0.4, a: 3.2, pagina: 3, testo: "«Aspetta, cos'è quel—»", chi: "cecca" },
      { da: 3.5, a: 7.2, pagina: 3, testo: "Cècca mollò la sua sacca e si buttò sul lampo." },
      { da: 7.5, a: 12.9, pagina: 3, testo: "E Sòrcio, da professionista, si sedette fiero sulla refurtiva. Quella sbagliata." },
    ],
    ambiente: { vento: 0.2 },
    suoni: [
      { t: 5.3, nome: "frullo", vol: 0.5 },
      { t: 9.52, nome: "zampa", vol: 0.3 },
    ],
  },
  {
    // La cresta e il Mare di Dentro · mattino di sole
    id: "s08",
    titolo: "Ogni rumore torna",
    pagina: 4,
    durata: 17.2,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 5.9, pagina: 4, testo: "Sulle creste funziona così: ogni rumore torna." },
      { da: 6.2, a: 13.4, pagina: 4, testo: "Lo sanno gli stambecchi, che non si voltano mai al primo colpo, e lo imparano i forestieri, che si voltano due volte." },
      { da: 13.7, a: 16.2, pagina: 4, testo: "Rocco si voltò due volte." },
    ],
    ambiente: { vento: 0.4, lago: 0.35 },
    suoni: [
      { t: 5.2, nome: "toc", vol: 0.3 },
      { t: 6.6, nome: "toc", vol: 0.12 },
      { t: 13.28, nome: "toc", vol: 0.4 },
      { t: 15.18, nome: "toc", vol: 0.16 },
    ],
  },
  {
    // Il mercato · mattino di sole
    id: "s09",
    titolo: "Penso dopo",
    pagina: 5,
    durata: 13.9,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 6.3, pagina: 5, testo: "«Una sacca, due sacche, la terza dov'è, ci penso io, era il piano—»", chi: "fagotto" },
      { da: 6.6, a: 8.5, pagina: 5, testo: "«Penso dopo,»", chi: "fagotto" },
      { da: 8.8, a: 10.3, pagina: 5, testo: "«Come ti—»", chi: "rocco" },
      { da: 10.6, a: 12.9, pagina: 5, testo: "«Fagotto! Aiutante!»", chi: "fagotto" },
    ],
    ambiente: { vento: 0.2 },
    suoni: [
      { t: 0.1, nome: "passi", durata: 7, vol: 0.35 },
    ],
  },
  {
    // Il mercato · mattino di sole
    id: "s10",
    titolo: "Per compagnia",
    pagina: 5,
    durata: 11.9,
    didascalie: [
      { da: 0.4, a: 5.5, pagina: 5, testo: "Nessuno lo ringraziò. Nessuno lo sgridò nemmeno, che era peggio." },
      { da: 5.8, a: 10.7, pagina: 5, testo: "Rocco lo guardò, e gli venne da tenerlo d'occhio. Non per sospetto. Per compagnia." },
    ],
    ambiente: { vento: 0.2 },
    suoni: [
      { t: 0.2, nome: "passi", durata: 3.6, vol: 0.2 },
    ],
  },
  {
    // Il mercato, dall'alto · mattino di sole
    id: "s11",
    titolo: "Un gioco di sacche",
    pagina: 6,
    durata: 14.5,
    didascalie: [
      { da: 0.4, a: 3.6, pagina: 6, testo: "Da sopra, il mercato era un gioco di sacche." },
      { da: 3.9, a: 10.4, pagina: 6, testo: "La terza, quella vera, era finita sotto il banco grande, a due passi dall'ombra di Rocco." },
      { da: 10.7, a: 13.2, pagina: 6, testo: "Il come si era trovato da solo." },
    ],
    ambiente: { vento: 0.2 },
    suoni: [
      { t: 1, nome: "fruscio", vol: 0.4 },
      { t: 2.9, nome: "fruscio", vol: 0.45 },
      { t: 3.5, nome: "sasso", vol: 0.2 },
      { t: 5.42, nome: "luccichio", vol: 0.4 },
    ],
  },
  {
    // L'ombra di Rocco · mattino di sole
    id: "s12",
    titolo: "Sta' largo",
    pagina: 7,
    durata: 10.5,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 3.5, pagina: 7, testo: "«Sta' largo,»", chi: "zara" },
      { da: 3.8, a: 9.5, pagina: 7, testo: "Rocco fece l'unica cosa che sapeva fare senza rompere niente: restò dov'era, grande." },
    ],
    ambiente: { vento: 0.2 },
    suoni: [
      { t: 3.37, nome: "passi", durata: 5.6, vol: 0.18 },
    ],
  },
  {
    // Il mercato · mattino di sole
    id: "s13",
    titolo: "Nessuno la vide andare",
    pagina: 8,
    durata: 8.5,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 5.1, pagina: 8, testo: "«la quarta! c'era una quarta, ci penso io—»", chi: "fagotto" },
    ],
    ambiente: { vento: 0.2 },
    suoni: [
      { t: 0.5, nome: "fruscio", vol: 0.35 },
      { t: 1.8, nome: "fruscio", vol: 0.3 },
      { t: 3.95, nome: "zampa", vol: 0.35 },
      { t: 4.5, nome: "legno", vol: 0.35, durata: 2.6 },
    ],
  },
  {
    // La piazza del mercato · mattino di sole
    id: "s14",
    titolo: "Trovata",
    pagina: 8,
    durata: 13.1,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 3.5, pagina: 8, testo: "«TROVATA!»", chi: "fagotto", eco: { dopo: 0.75, forza: 0.5, volte: 2 } },
      { da: 5, a: 8.9, pagina: 8, testo: "Strillò lo scoiattolo, che non sapeva cosa." },
      { da: 9.2, a: 12.1, pagina: 8, testo: "«Ho trovato la sacca che mancava!»", chi: "fagotto" },
    ],
    ambiente: { vento: 0.3, lago: 0.15 },
  },
  {
    // La piazza del mercato · mattino di sole
    id: "s15",
    titolo: "Il silenzio dei mercati",
    pagina: 9,
    durata: 17.3,
    didascalie: [
      { da: 0.4, a: 4.7, pagina: 9, testo: "Dentro, avvolta stretta, c'era la scaglia del fuoco dei Laghi." },
      { da: 5, a: 9.4, pagina: 9, testo: "Il mercato fece il silenzio dei mercati, che dura poco e pesa tanto." },
      { da: 9.7, a: 12.4, pagina: 9, testo: "«Questa non è roba nostra,»", chi: "giurati" },
      { da: 12.7, a: 16.3, pagina: 9, testo: "«Questa è roba giurata. Di qualcun altro.»", chi: "giurati" },
    ],
    ambiente: { vento: 0.35 },
    suoni: [
      { t: 0.4, nome: "luccichio", vol: 0.3 },
    ],
  },
  {
    // L'altro lato della piazza · mattino di sole
    id: "s16",
    titolo: "Con naturalezza",
    pagina: 9,
    durata: 9,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 8, pagina: 9, testo: "E Cècca e Sòrcio, dall'altro lato della piazza, cominciarono a camminare all'indietro con naturalezza." },
    ],
    ambiente: { vento: 0.3 },
    suoni: [
      { t: 4.58, nome: "passi", durata: 4.42, vol: 0.25 },
    ],
  },
  {
    // La piazza del mercato · mattino di sole
    id: "s17",
    titolo: "Quasi nessuna",
    pagina: 10,
    durata: 18.6,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 6.3, pagina: 10, testo: "Due forestieri potevano dire molte cose, e non ne dissero quasi nessuna." },
      { da: 6.6, a: 8.5, pagina: 10, testo: "«La conosciamo,»", chi: "zara" },
      { da: 8.8, a: 12.8, pagina: 10, testo: "«È dei Laghi del Vespro. Manca da un rito.»", chi: "zara" },
      { da: 13.1, a: 15.8, pagina: 10, testo: "«E voi la riportereste?»", chi: "giurati" },
      { da: 16.1, a: 17.6, pagina: 10, testo: "«Perché no?»", chi: "rocco" },
    ],
    ambiente: { vento: 0.3 },
  },
  {
    // Il banco delle pelli · mattino di sole
    id: "s18",
    titolo: "Merce vera",
    pagina: 11,
    durata: 21.6,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 4.7, pagina: 11, testo: "Sòrcio non era arrivato lontano." },
      { da: 5, a: 10.4, pagina: 11, testo: "Lo trovarono in fila con la merce, immobile, il cordoncino del conto tra i denti." },
      { da: 10.7, a: 12.9, pagina: 11, testo: "«Questo è vivo,»", chi: "giurati" },
      { da: 13.2, a: 15.8, pagina: 11, testo: "«Un professionista come me—»", chi: "sorcio" },
      { da: 16.1, a: 20.6, pagina: 11, testo: "«Facciamo un patto: io non ho visto niente, voi non avete visto me.»", chi: "sorcio" },
    ],
    ambiente: { vento: 0.2 },
    suoni: [
      { t: 0.6, nome: "passi", durata: 9, vol: 0.3 },
    ],
  },
  {
    // Il bordo del mercato · mattino di sole
    id: "s19",
    titolo: "Un punto nel cielo",
    pagina: 11,
    durata: 7.3,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 6.3, pagina: 11, testo: "Lo sbatterono fuori dal mercato con la dignità che restava, cioè poca." },
    ],
    ambiente: { vento: 0.4, lago: 0.2 },
    suoni: [
      { t: 2.92, nome: "soffio", vol: 0.4, durata: 0.7 },
      { t: 3.67, nome: "toc", vol: 0.55 },
      { t: 0.4, nome: "frullo", vol: 0.15 },
    ],
  },
  {
    // La piazza e il Mare di Dentro · mezzogiorno
    id: "s20",
    titolo: "Applaudita due volte",
    pagina: 12,
    durata: 15.3,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 9.1, pagina: 12, testo: "La piazza festeggiò come festeggiano le creste: un evviva corto, e poi l'eco che lo riporta, raddoppiato." },
      { da: 9.4, a: 14.3, pagina: 12, testo: "Così ogni gioia, quassù, viene applaudita due volte, la seconda dall'acqua." },
    ],
    ambiente: { vento: 0.3, lago: 0.3 },
    suoni: [
      { t: 0.6, nome: "evviva", vol: 0.45 },
      { t: 2.1, nome: "evviva-eco", vol: 0.35 },
    ],
  },
  {
    // La piazza del mercato · mezzogiorno
    id: "s21",
    titolo: "Il nodo restò",
    pagina: 12,
    durata: 15.1,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 10.9, pagina: 12, testo: "La Leonessa guardò i forestieri, la sacca, lo scoiattolo. Poi si annodò un nodino piccolo sul cordone, di quelli che si fanno per ricordare." },
      { da: 11.2, a: 14.1, pagina: 12, testo: "Non disse niente. Ma il nodo restò." },
    ],
    ambiente: { vento: 0.2 },
    suoni: [
      { t: 6.21, nome: "stringe", vol: 0.45 },
    ],
  },
  {
    // Il banco grande · mezzogiorno
    id: "s22",
    titolo: "Certe gioie",
    pagina: 13,
    durata: 21.5,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 4.1, pagina: 13, testo: "«Ho trovato la sacca,»", chi: "fagotto" },
      { da: 4.4, a: 9.5, pagina: 13, testo: "Era la prima volta, in tutta la sua vita di aiutante, che qualcuno lo festeggiava." },
      { da: 9.8, a: 16.5, pagina: 13, testo: "Non capiva cosa avesse fatto di giusto. Nessuno glielo spiegò, perché certe gioie funzionano solo intere." },
      { da: 16.8, a: 20.5, pagina: 13, testo: "Lo scoiattolo smise di chiedere, e si godette l'eco." },
    ],
    ambiente: { vento: 0.28, lago: 0.15 },
  },
  {
    // Il ciglio, sopra la Via · alba rosa, il Mare di Dentro fermo
    id: "s23",
    titolo: "Il momento alto",
    pagina: 14,
    durata: 8.5,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 5.7, pagina: 14, testo: "Il pegno partì l'indomani all'alba: la scaglia tornava a casa." },
    ],
    ambiente: { vento: 0.25, lago: 0.3 },
  },
  {
    // Il ciglio, sopra la Via · alba rosa
    id: "s24",
    titolo: "Era il piano",
    pagina: 14,
    durata: 10.2,
    didascalie: [
      { da: 0.4, a: 2, pagina: 14, testo: "«Domani,»", chi: "fagotto" },
      { da: 2.3, a: 6, pagina: 14, testo: "«vi aiuto anche meglio. Ci penso io. Era il piano.»", chi: "fagotto" },
      { da: 6.3, a: 9, pagina: 14, testo: "Il momento alto durò fin lì." },
    ],
    ambiente: { vento: 0.25, lago: 0.3 },
    suoni: [
      { t: 0.05, nome: "fruscio", vol: 0.35 },
    ],
  },
  {
    // Il ciglio, sopra la Via · alba rosa
    id: "s25",
    titolo: "Coda",
    pagina: 14,
    durata: 7,
    solo: "episodio",
    titoli: [
      {
        solo: "episodio",
        da: 0.4,
        a: 6.9,
        righe: [
          { testo: "Rocco & Zara", corpo: 104, y: 330, peso: 500 },
          { testo: "ep06 — L'equivoco che rotola", corpo: 46, y: 410 },
          { testo: "continua in ep07 — La breccia", corpo: 30, y: 490, corsivo: true },
        ],
      },
    ],
    ambiente: { vento: 0.25, lago: 0.3 },
  },
];

export const EP06: Episodio = {
  id: "ep06",
  titolo: "L'equivoco che rotola",
  prosa: "saga/prosa/ep06.md",
  sfondo: "#1d1b17",
  inquadrature: SCENE,
};

export default EP06;
