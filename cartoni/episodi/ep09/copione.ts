// cartoni/episodi/ep09/copione.ts — «La terra del tributo», il copione del cartone.
//
// Le scene e le parole sono quelle di adattamento.md (approvato da Ray): una riga detta, una didascalia, stessi id.
// Le immagini stanno in cel/<scena>.ts (docs/CEL.md). I tempi seguono le riprese in voce/; entrate, pause, ambiente
// e suoni di partenza vengono dalle tabelle dell'adattamento e li rifinisce chi gira l'episodio, mai le parole.

import type { Episodio, Inquadratura } from "../../motore/montaggio";

const SCENE: Inquadratura[] = [
  {
    // La soglia dei monti, l'Aperto in basso · primavera, luce nuova
    id: "s01",
    titolo: "La casa di Rocco",
    pagina: 1,
    durata: 23.1,
    titoli: [
      {
        solo: "episodio",
        da: 0.5,
        a: 5.4,
        righe: [
          { testo: "Rocco & Zara", corpo: 136, y: 440, peso: 500 },
          { testo: "le Terre Annodate", corpo: 40, y: 512, spaziatura: 6, corsivo: true },
          { testo: "ep09 — La terra del tributo", corpo: 54, y: 620 },
        ],
      },
    ],
    didascalie: [
      { da: 5.7, a: 11.2, pagina: 1, testo: "Dalla soglia dei monti, l'Aperto si apriva verso sud a perdita d'occhio." },
      { da: 11.5, a: 19.4, pagina: 1, testo: "E in mezzo al verde, le Vie: righe chiare che tagliavano la terra senza chiederle mai il permesso di una curva." },
      { da: 19.7, a: 22.1, pagina: 1, testo: "Era la casa di Rocco." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Un fosso lungo la Via · mattino
    id: "s02",
    titolo: "Si tira avanti",
    pagina: 2,
    durata: 26.9,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.3, a: 6.7, pagina: 2, testo: "Scendendo, incontrarono la prima gente: buoi al lavoro lungo un fosso." },
      { da: 7, a: 9.2, pagina: 2, testo: "«Si tira avanti.»", chi: "bue" },
      { da: 9.5, a: 12.6, pagina: 2, testo: "Da quelle parti si salutava così." },
      { da: 12.9, a: 20, pagina: 2, testo: "Nell'Aperto le ombre si portano addosso: era la prima legge che Rocco avesse imparato, da piccolo." },
      { da: 20.3, a: 25.9, pagina: 2, testo: "La sua, adesso, era la più grande della strada, e la strada se ne accorse." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // La Via, in mezzo all'Aperto · mattino
    id: "s03",
    titolo: "È più—",
    pagina: 3,
    durata: 20.6,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.5, a: 6, pagina: 3, testo: "Zara guardava l'Aperto come si guarda una vecchia paura." },
      { da: 6.3, a: 11.8, pagina: 3, testo: "Rocco lo guardava come si guarda una casa che ha continuato senza di te." },
      { da: 12.1, a: 13.7, pagina: 3, testo: "«È più—»", chi: "rocco" },
      { da: 14, a: 19.6, pagina: 3, testo: "Il resto della frase pascolava da qualche parte là in fondo, e non tornò." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Il crocevia, la carovana ferma · mezzogiorno
    id: "s04",
    titolo: "Il Mercante delle Vie",
    pagina: 4,
    durata: 23.1,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2, a: 8.8, pagina: 4, testo: "Il Mercante delle Vie li vide arrivare da lontano, perché vedere arrivare era il suo mestiere." },
      { da: 9.1, a: 14.6, pagina: 4, testo: "Quattrino, si faceva chiamare: un nome piccolo, che entrava dappertutto." },
      { da: 14.9, a: 22.1, pagina: 4, testo: "«Due sagome così? Si dice in giro prima di sera. Con me viaggiano carichi, non sagome. Buon prezzo.»", chi: "mercante" },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Il crocevia, il terzo carico · mezzogiorno
    id: "s05",
    titolo: "Si affitta",
    pagina: 4,
    durata: 17.8,
    didascalie: [
      { da: 0.4, a: 2.5, pagina: 4, testo: "«E il silenzio?»", chi: "rocco" },
      { da: 2.8, a: 9.3, pagina: 4, testo: "«Non vendo silenzio. Lo affitto. Si paga a ogni alba — e all'alba che non pagate, scade.»", chi: "mercante" },
      { da: 9.6, a: 16.8, pagina: 4, testo: "Il Cordone finì arrotolato in mezzo alle corde da lavoro, sul terzo carico: nascosto in piena vista." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // La Via, in marcia · ore alte, sole a picco
    id: "s06",
    titolo: "Nella sua ombra",
    pagina: 5,
    durata: 11.2,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2, a: 10.2, pagina: 5, testo: "In marcia, alle ore alte, i piccoli della carovana vennero da soli a camminare nella sua ombra, come si va al riparo." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Il campo della carovana · sera, fuoco
    id: "s07",
    titolo: "Quello è partito",
    pagina: 5,
    durata: 16.4,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2, a: 4.3, pagina: 5, testo: "«Quello è partito.»", chi: "conducente" },
      { da: 4.6, a: 10.6, pagina: 5, testo: "Nell'Aperto si dice così di chi va. Senza rabbia, che è il modo che pesa di più." },
      { da: 10.9, a: 15.4, pagina: 5, testo: "Rocco sentì entrare quelle parole. Non le sentì uscire." },
    ],
    ambiente: { vento: 0.25, notte: 0.5 },
  },
  {
    // L'abbeveratoio di pietra · mattino
    id: "s08",
    titolo: "Il cerchietto storto",
    pagina: 6,
    durata: 17,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.3, a: 7, pagina: 6, testo: "Il giorno dopo la Via passò accanto all'abbeveratoio dei suoi anni piccoli." },
      { da: 7.3, a: 16, pagina: 6, testo: "C'era ancora, nel bordo di pietra, il suo segno: un cerchietto storto, inciso col primo corno, un'estate che non finiva mai." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // L'abbeveratoio di pietra · mattino
    id: "s09",
    titolo: "Sotto il conto",
    pagina: 6,
    durata: 13,
    didascalie: [
      { da: 0.4, a: 7.4, pagina: 6, testo: "Sopra, più grande, il conto del tributo: righe fitte che il Popolo non sa leggere, ma sa pesare." },
      { da: 7.7, a: 12, pagina: 6, testo: "Rocco passò senza fermarsi, perché fermarsi si vede." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Il Gran Guado, la riva nord · mezzogiorno
    id: "s10",
    titolo: "La colonna",
    pagina: 7,
    durata: 9.4,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2, a: 8.4, pagina: 7, testo: "Al Gran Guado la colonna del tributo scendeva verso sud, e la carovana si mise in coda." },
    ],
    ambiente: { vento: 0.2, lago: 0.45 },
  },
  {
    // La colonna del tributo · mezzogiorno
    id: "s11",
    titolo: "Pelle nuova",
    pagina: 8,
    durata: 12.9,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.5, a: 6.6, pagina: 8, testo: "Nella colonna, un bue portava tra le corna una biscia della corte." },
      { da: 6.9, a: 11.9, pagina: 8, testo: "Nessuno la guardava. Che è il modo in cui si guarda chi comanda." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Il controllo del guado · mezzogiorno
    id: "s12",
    titolo: "Da lavoro",
    pagina: 9,
    durata: 15.7,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.5, a: 5.1, pagina: 9, testo: "«Sale: mezzo carico. Pelli: due. Corde—»", chi: "artiglio" },
      { da: 5.4, a: 7.3, pagina: 9, testo: "«Da lavoro?»", chi: "artiglio" },
      { da: 7.6, a: 9.5, pagina: 9, testo: "«Da lavoro,»", chi: "mercante" },
      { da: 9.8, a: 12.5, pagina: 9, testo: "«Buon prezzo, se ne vuoi.»", chi: "mercante" },
      { da: 12.8, a: 14.7, pagina: 9, testo: "«Registrato.»", chi: "artiglio" },
    ],
    ambiente: { vento: 0.2, lago: 0.45 },
  },
  {
    // Dentro il Gran Guado · primo pomeriggio
    id: "s13",
    titolo: "Parla piano",
    pagina: 10,
    durata: 19.5,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2, a: 8, pagina: 10, testo: "L'acqua era bassa, e sapeva esattamente come sapeva l'acqua dei suoi sette anni." },
      { da: 8.3, a: 12.6, pagina: 10, testo: "Se chiudo gli occhi— pensò Rocco, e li tenne aperti." },
      { da: 12.9, a: 15.6, pagina: 10, testo: "«La tua terra è come te,»", chi: "zara" },
      { da: 15.9, a: 18.5, pagina: 10, testo: "«Grande. E parla piano.»", chi: "zara" },
    ],
    ambiente: { vento: 0.2, lago: 0.45 },
  },
  {
    // Il Gran Guado, la riva sud · pomeriggio
    id: "s14",
    titolo: "Il mondo si fermò",
    pagina: 11,
    durata: 17,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.5, a: 5.1, pagina: 11, testo: "Fu sull'altra riva che il mondo si fermò." },
      { da: 5.4, a: 12.1, pagina: 11, testo: "Rocco lo conosceva da prima di conoscere qualunque altra cosa: stessa pozza, stesse estati." },
    ],
    ambiente: { vento: 0.2, lago: 0.45 },
  },
  {
    // Il Gran Guado, la riva sud · pomeriggio
    id: "s15",
    titolo: "Passò oltre",
    pagina: 11,
    durata: 12.8,
    didascalie: [
      { da: 0.4, a: 5.7, pagina: 11, testo: "Poi il bufalo abbassò la testa. Non per salutare: per passare oltre." },
      { da: 6, a: 11.1, pagina: 11, testo: "Ed era peggio di un'accusa, perché a un'accusa si può rispondere." },
    ],
    ambiente: { vento: 0.2, lago: 0.45 },
  },
  {
    // Il campo della carovana · notte, fuoco
    id: "s16",
    titolo: "Tu sei partito",
    pagina: 12,
    durata: 26.1,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2, a: 9.4, pagina: 12, testo: "La sera, al campo della carovana, il bufalo venne fuori dal buio, piano, e si fermò al bordo del fuoco." },
      { da: 9.7, a: 11.9, pagina: 12, testo: "«Tu sei partito,»", chi: "sodo" },
      { da: 12.2, a: 15.7, pagina: 12, testo: "Lo disse Sodo, senza punto esclamativo." },
      { da: 16, a: 17.8, pagina: 12, testo: "«Siediti,»", chi: "rocco" },
      { da: 18.1, a: 25.1, pagina: 12, testo: "E il bufalo, dopo un poco, si sedette dal suo lato del fuoco, che restava comunque un altro lato." },
    ],
    ambiente: { vento: 0.25, notte: 1 },
  },
  {
    // Il campo della carovana · notte, fuoco
    id: "s17",
    titolo: "Nomi al passato",
    pagina: 13,
    durata: 29,
    didascalie: [
      { da: 0.4, a: 6.9, pagina: 13, testo: "«Si tirava avanti. Il tributo saliva a ogni muta della Serpe — pelle nuova, conto nuovo.»", chi: "sodo" },
      { da: 7.2, a: 12.8, pagina: 13, testo: "«C'era il vecchio Brando. C'era la Sila. C'era suo figlio, quello svelto—»", chi: "sodo" },
      { da: 13.1, a: 17.8, pagina: 13, testo: "Il bufalo li posava uno per uno, come pesi portati a lungo." },
      { da: 18.1, a: 20.8, pagina: 13, testo: "«Qualcuno doveva restare,»", chi: "sodo" },
      { da: 21.1, a: 23.3, pagina: 13, testo: "«Si tira avanti.»", chi: "sodo" },
      { da: 23.6, a: 28, pagina: 13, testo: "E la frase di tutti, stavolta, aveva una faccia sola." },
    ],
    ambiente: { vento: 0.25, notte: 1 },
  },
  {
    // L'abbeveratoio di pietra · notte fonda
    id: "s18",
    titolo: "Al posto mio",
    pagina: 14,
    durata: 12.2,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.5, a: 5.7, pagina: 14, testo: "Quella notte Rocco tornò all'abbeveratoio, da solo." },
      { da: 6, a: 11.2, pagina: 14, testo: "Sono stato piccolo qui, pensò. E il conto è cresciuto al posto mio." },
    ],
    ambiente: { vento: 0.25, notte: 1 },
  },
  {
    // Il campo della carovana · notte, braci
    id: "s19",
    titolo: "Con qualcosa",
    pagina: 15,
    durata: 23,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.5, a: 3.6, pagina: 15, testo: "«Sono partito,»", chi: "rocco" },
      { da: 3.9, a: 6.9, pagina: 15, testo: "«E sto tornando con qualcosa.»", chi: "rocco" },
      { da: 7.2, a: 14.2, pagina: 15, testo: "Il bufalo guardò il terzo carico, quello delle corde, come si guarda una cosa che non si chiede." },
      { da: 14.5, a: 22, pagina: 15, testo: "Poi si alzò, e tornò nel buio da dov'era venuto, col passo di chi domani si alza presto da tutta la vita." },
    ],
    ambiente: { vento: 0.25, notte: 1 },
  },
  {
    // Un guado piccolo · alba
    id: "s20",
    titolo: "Due tagli",
    pagina: 16,
    durata: 19.6,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.3, a: 8.6, pagina: 16, testo: "All'alba, al primo guado piccolo, la carovana trovò il segno: due tagli di corno di bufalo sulla riva." },
      { da: 8.9, a: 12.8, pagina: 16, testo: "Freschi, nel punto esatto dove l'acqua teneva." },
      { da: 13.1, a: 18.6, pagina: 16, testo: "Tu sei partito, aveva detto. Il guado segnato era il resto della frase." },
    ],
    ambiente: { vento: 0.2, lago: 0.45 },
  },
  {
    // Un guado piccolo · prima luce piena
    id: "s21",
    titolo: "Senza conto sopra",
    pagina: 16,
    durata: 23.1,
    entrata: { tipo: "dissolvenza", durata: 2 },
    titoli: [
      {
        solo: "episodio",
        da: 16.6,
        a: 22.6,
        righe: [
          { testo: "Rocco & Zara", corpo: 104, y: 330, peso: 500 },
          { testo: "ep09 — La terra del tributo", corpo: 46, y: 410 },
          { testo: "continua in ep10 — Il Luogo sepolto", corpo: 30, y: 490, corsivo: true },
        ],
      },
    ],
    didascalie: [
      { da: 2, a: 9.6, pagina: 16, testo: "E prima di entrare nell'acqua, Rocco incise accanto ai tagli, con la punta del corno, un cerchietto storto." },
      { da: 9.9, a: 14.1, pagina: 16, testo: "Piccolo. Come quello di casa, ma senza conto sopra." },
    ],
    ambiente: { vento: 0.2, lago: 0.45 },
  },
];

export const EP09: Episodio = {
  id: "ep09",
  titolo: "La terra del tributo",
  prosa: "saga/prosa/ep09.md",
  sfondo: "#1d1b17",
  inquadrature: SCENE,
};

export default EP09;
