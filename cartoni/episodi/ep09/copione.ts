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
    durata: 20.4,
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
      { da: 5.7, a: 10.2, pagina: 1, testo: "Dalla soglia dei monti, l'Aperto si apriva verso sud a perdita d'occhio." },
      { da: 10.5, a: 16.6, pagina: 1, testo: "E in mezzo al verde, le Vie: righe chiare che tagliavano la terra senza chiederle mai il permesso di una curva." },
      { da: 16.9, a: 19.4, pagina: 1, testo: "Era la casa di Rocco." },
    ],
    ambiente: { vento: 0.45 },
  },
  {
    // Un fosso lungo la Via · mattino
    id: "s02",
    titolo: "Si tira avanti",
    pagina: 2,
    durata: 25.4,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 6.5, pagina: 2, testo: "Scendendo, incontrarono la prima gente: buoi al lavoro lungo un fosso." },
      { da: 6.8, a: 9.4, pagina: 2, testo: "«Si tira avanti.»", chi: "bue" },
      { da: 9.7, a: 12.4, pagina: 2, testo: "Da quelle parti si salutava così." },
      { da: 12.7, a: 18.8, pagina: 2, testo: "Nell'Aperto le ombre si portano addosso: era la prima legge che Rocco avesse imparato, da piccolo." },
      { da: 19.1, a: 24.4, pagina: 2, testo: "La sua, adesso, era la più grande della strada, e la strada se ne accorse." },
    ],
    suoni: [
      { t: 0, nome: "galoppo", vol: 0.16, durata: 9.4, ritmo: 1.5 },
      { t: 0.11, nome: "passi", vol: 0.144, durata: 9.4, ritmo: 3.1 },
      { t: 0.23, nome: "galoppo", vol: 0.128, durata: 9.4, ritmo: 1.7 },
      { t: 19.1, nome: "passi", vol: 0.5, durata: 5.5, ritmo: 1.7 },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // La Via, in mezzo all'Aperto · mattino
    id: "s03",
    titolo: "È più—",
    pagina: 3,
    durata: 19.4,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 5.8, pagina: 3, testo: "Zara guardava l'Aperto come si guarda una vecchia paura." },
      { da: 6.1, a: 10.9, pagina: 3, testo: "Rocco lo guardava come si guarda una casa che ha continuato senza di te." },
      { da: 11.2, a: 13, pagina: 3, testo: "«È più—»", chi: "rocco" },
      { da: 13.3, a: 18.4, pagina: 3, testo: "Il resto della frase pascolava da qualche parte là in fondo, e non tornò." },
    ],
    ambiente: { vento: 0.5 },
  },
  {
    // Il crocevia, la carovana ferma · mezzogiorno
    id: "s04",
    titolo: "Il Mercante delle Vie",
    pagina: 4,
    durata: 20.7,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 7.8, pagina: 4, testo: "Il Mercante delle Vie li vide arrivare da lontano, perché vedere arrivare era il suo mestiere." },
      { da: 8.1, a: 12.9, pagina: 4, testo: "Quattrino, si faceva chiamare: un nome piccolo, che entrava dappertutto." },
      { da: 13.2, a: 19.7, pagina: 4, testo: "«Due sagome così? Si dice in giro prima di sera. Con me viaggiano carichi, non sagome. Buon prezzo.»", chi: "mercante" },
    ],
    suoni: [
      { t: 0.2, nome: "passi", vol: 0.4, durata: 6, ritmo: 1.7 },
      { t: 12.7, nome: "luccichio", vol: 0.5 },
      { t: 12.9, nome: "luccichio", vol: 0.4 },
      { t: 19.3, nome: "stringe", vol: 0.35, durata: 0.8 },
    ],
    ambiente: { vento: 0.2 },
  },
  {
    // Il crocevia, il terzo carico · mezzogiorno
    id: "s05",
    titolo: "Si affitta",
    pagina: 4,
    durata: 15.7,
    didascalie: [
      { da: 0.4, a: 2.2, pagina: 4, testo: "«E il silenzio?»", chi: "rocco" },
      { da: 2.5, a: 8.4, pagina: 4, testo: "«Non vendo silenzio. Lo affitto. Si paga a ogni alba — e all'alba che non pagate, scade.»", chi: "mercante" },
      { da: 8.7, a: 14.7, pagina: 4, testo: "Il Cordone finì arrotolato in mezzo alle corde da lavoro, sul terzo carico: nascosto in piena vista." },
    ],
    suoni: [
      { t: 8.9, nome: "stringe", vol: 0.5, durata: 1.4 },
      { t: 10.32, nome: "fruscio", vol: 0.35, durata: 1.6 },
    ],
    ambiente: { vento: 0.2 },
  },
  {
    // La Via, in marcia · ore alte, sole a picco
    id: "s06",
    titolo: "Nella sua ombra",
    pagina: 5,
    durata: 10.2,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 8.8, pagina: 5, testo: "In marcia, alle ore alte, i piccoli della carovana vennero da soli a camminare nella sua ombra, come si va al riparo." },
    ],
    suoni: [
      { t: 0.2, nome: "passi", vol: 0.5, durata: 9.6, ritmo: 1.4 },
      { t: 0.6, nome: "galoppo", vol: 0.14, durata: 9, ritmo: 2.2 },
    ],
    ambiente: { vento: 0.15 },
  },
  {
    // Il campo della carovana · sera, fuoco
    id: "s07",
    titolo: "Quello è partito",
    pagina: 5,
    durata: 15.4,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 4.5, pagina: 5, testo: "«Quello è partito.»", chi: "conducente" },
      { da: 4.8, a: 9.6, pagina: 5, testo: "Nell'Aperto si dice così di chi va. Senza rabbia, che è il modo che pesa di più." },
      { da: 9.9, a: 14.4, pagina: 5, testo: "Rocco sentì entrare quelle parole. Non le sentì uscire." },
    ],
    suoni: [
      { t: 0.6, nome: "luccichio", vol: 0.5 },
      { t: 1.9, nome: "luccichio", vol: 0.5 },
      { t: 3.79, nome: "scheggia", vol: 0.11 },
      { t: 4.79, nome: "luccichio", vol: 0.5 },
      { t: 6.39, nome: "luccichio", vol: 0.5 },
      { t: 7.1, nome: "luccichio", vol: 0.5 },
      { t: 8.4, nome: "scheggia", vol: 0.11 },
      { t: 10.29, nome: "luccichio", vol: 0.5 },
      { t: 11.29, nome: "luccichio", vol: 0.5 },
      { t: 12.89, nome: "luccichio", vol: 0.5 },
      { t: 13.6, nome: "scheggia", vol: 0.11 },
      { t: 14.9, nome: "luccichio", vol: 0.5 },
    ],
    ambiente: { vento: 0.1, notte: 0.6, grilli: 0.2 },
  },
  {
    // L'abbeveratoio di pietra · mattino
    id: "s08",
    titolo: "Il cerchietto storto",
    pagina: 6,
    durata: 16.2,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 6.3, pagina: 6, testo: "Il giorno dopo la Via passò accanto all'abbeveratoio dei suoi anni piccoli." },
      { da: 6.6, a: 15.2, pagina: 6, testo: "C'era ancora, nel bordo di pietra, il suo segno: un cerchietto storto, inciso col primo corno, un'estate che non finiva mai." },
    ],
    suoni: [
      { t: 1.2, nome: "schiocco", vol: 0.16 },
      { t: 3.6, nome: "schiocco", vol: 0.16 },
      { t: 6, nome: "schiocco", vol: 0.16 },
      { t: 8.4, nome: "schiocco", vol: 0.16 },
      { t: 10.8, nome: "schiocco", vol: 0.16 },
      { t: 11.52, nome: "sasso", vol: 0.3 },
      { t: 12.42, nome: "sasso", vol: 0.25 },
      { t: 13.2, nome: "schiocco", vol: 0.16 },
      { t: 15.6, nome: "schiocco", vol: 0.16 },
    ],
    ambiente: { vento: 0.15 },
  },
  {
    // L'abbeveratoio di pietra · mattino
    id: "s09",
    titolo: "Sotto il conto",
    pagina: 6,
    durata: 11.9,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 0.4, a: 6.5, pagina: 6, testo: "Sopra, più grande, il conto del tributo: righe fitte che il Popolo non sa leggere, ma sa pesare." },
      { da: 6.8, a: 10.9, pagina: 6, testo: "Rocco passò senza fermarsi, perché fermarsi si vede." },
    ],
    suoni: [
      { t: 0.8, nome: "schiocco", vol: 0.16 },
      { t: 3.2, nome: "schiocco", vol: 0.16 },
      { t: 5.6, nome: "schiocco", vol: 0.16 },
      { t: 6.5, nome: "passi", vol: 0.5, durata: 5.1, ritmo: 1.7 },
      { t: 8, nome: "schiocco", vol: 0.16 },
      { t: 10.4, nome: "schiocco", vol: 0.16 },
    ],
    ambiente: { vento: 0.15 },
  },
  {
    // Il Gran Guado, la riva nord · mezzogiorno
    id: "s10",
    titolo: "La colonna",
    pagina: 7,
    durata: 9.3,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 8.3, pagina: 7, testo: "Al Gran Guado la colonna del tributo scendeva verso sud, e la carovana si mise in coda." },
    ],
    suoni: [
      { t: 0.1, nome: "galoppo", vol: 0.34, durata: 9, ritmo: 1.5 },
      { t: 0.21, nome: "passi", vol: 0.306, durata: 9, ritmo: 3.1 },
      { t: 0.33, nome: "galoppo", vol: 0.272, durata: 8.97, ritmo: 1.7 },
    ],
    ambiente: { vento: 0.2, lago: 0.3 },
  },
  {
    // La colonna del tributo · mezzogiorno
    id: "s11",
    titolo: "Pelle nuova",
    pagina: 8,
    durata: 12,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 6.4, pagina: 8, testo: "Nella colonna, un bue portava tra le corna una biscia della corte." },
      { da: 6.7, a: 11, pagina: 8, testo: "Nessuno la guardava. Che è il modo in cui si guarda chi comanda." },
    ],
    suoni: [
      { t: 0, nome: "galoppo", vol: 0.32, durata: 6.6, ritmo: 1.5 },
      { t: 0.11, nome: "passi", vol: 0.288, durata: 6.6, ritmo: 3.1 },
      { t: 0.23, nome: "galoppo", vol: 0.256, durata: 6.6, ritmo: 1.7 },
      { t: 6.7, nome: "galoppo", vol: 0.12, durata: 5.1, ritmo: 1.5 },
      { t: 6.81, nome: "passi", vol: 0.108, durata: 5.1, ritmo: 3.1 },
      { t: 6.93, nome: "galoppo", vol: 0.096, durata: 5.07, ritmo: 1.7 },
    ],
    ambiente: { vento: 0.15, lago: 0.2 },
  },
  {
    // Il controllo del guado · mezzogiorno
    id: "s12",
    titolo: "Da lavoro",
    pagina: 9,
    durata: 16.1,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 5.6, pagina: 9, testo: "«Sale: mezzo carico. Pelli: due. Corde—»", chi: "artiglio" },
      { da: 5.9, a: 7.8, pagina: 9, testo: "«Da lavoro?»", chi: "artiglio" },
      { da: 8.1, a: 9.8, pagina: 9, testo: "«Da lavoro,»", chi: "mercante" },
      { da: 10.1, a: 12.6, pagina: 9, testo: "«Buon prezzo, se ne vuoi.»", chi: "mercante" },
      { da: 12.9, a: 15.1, pagina: 9, testo: "«Registrato.»", chi: "artiglio" },
    ],
    suoni: [
      { t: 0, nome: "galoppo", vol: 0.12, durata: 4.73, ritmo: 1.5 },
      { t: 0.11, nome: "passi", vol: 0.108, durata: 4.73, ritmo: 3.1 },
      { t: 0.23, nome: "galoppo", vol: 0.096, durata: 4.73, ritmo: 1.7 },
      { t: 0.4, nome: "luccichio", vol: 0.6 },
      { t: 0.55, nome: "luccichio", vol: 0.5 },
      { t: 15.25, nome: "frullo", vol: 0.6 },
    ],
    ambiente: { vento: 0.12, lago: 0.2 },
  },
  {
    // Dentro il Gran Guado · primo pomeriggio
    id: "s13",
    titolo: "Parla piano",
    pagina: 10,
    durata: 18.6,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 7.1, pagina: 10, testo: "L'acqua era bassa, e sapeva esattamente come sapeva l'acqua dei suoi sette anni." },
      { da: 7.4, a: 11.5, pagina: 10, testo: "Se chiudo gli occhi— pensò Rocco, e li tenne aperti." },
      { da: 11.8, a: 14.2, pagina: 10, testo: "«La tua terra è come te,»", chi: "zara" },
      { da: 14.5, a: 17.6, pagina: 10, testo: "«Grande. E parla piano.»", chi: "zara" },
    ],
    suoni: [
      { t: 0.2, nome: "guado", vol: 0.4, durata: 9.06, ritmo: 1.5 },
    ],
    ambiente: { vento: 0.12, lago: 0.6 },
  },
  {
    // Il Gran Guado, la riva sud · pomeriggio
    id: "s14",
    titolo: "Il mondo si fermò",
    pagina: 11,
    durata: 17,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 5, pagina: 11, testo: "Fu sull'altra riva che il mondo si fermò." },
      { da: 5.3, a: 10.9, pagina: 11, testo: "Rocco lo conosceva da prima di conoscere qualunque altra cosa: stessa pozza, stesse estati." },
    ],
    suoni: [
      { t: 0, nome: "galoppo", vol: 0.26, durata: 4.6, ritmo: 1.5 },
      { t: 0.11, nome: "passi", vol: 0.234, durata: 4.6, ritmo: 3.1 },
      { t: 0.23, nome: "galoppo", vol: 0.208, durata: 4.6, ritmo: 1.7 },
      { t: 4.6, nome: "galoppo", vol: 0.1, durata: 1.8, ritmo: 1.5 },
      { t: 4.71, nome: "passi", vol: 0.09, durata: 1.8, ritmo: 3.1 },
      { t: 4.83, nome: "galoppo", vol: 0.08, durata: 1.8, ritmo: 1.7 },
      { t: 9.18, nome: "schizzo", vol: 0.3 },
      { t: 10.04, nome: "schizzo", vol: 0.25 },
    ],
    ambiente: { vento: 0.08, lago: 0.2 },
  },
  {
    // Il Gran Guado, la riva sud · pomeriggio
    id: "s15",
    titolo: "Passò oltre",
    pagina: 11,
    durata: 12.8,
    didascalie: [
      { da: 0.4, a: 5.2, pagina: 11, testo: "Poi il bufalo abbassò la testa. Non per salutare: per passare oltre." },
      { da: 5.5, a: 9.6, pagina: 11, testo: "Ed era peggio di un'accusa, perché a un'accusa si può rispondere." },
    ],
    suoni: [
      { t: 4, nome: "passi", vol: 0.4, durata: 3, ritmo: 1.4 },
      { t: 6, nome: "galoppo", vol: 0.26, durata: 6.6, ritmo: 1.5 },
      { t: 6.11, nome: "passi", vol: 0.234, durata: 6.6, ritmo: 3.1 },
      { t: 6.23, nome: "galoppo", vol: 0.208, durata: 6.57, ritmo: 1.7 },
    ],
    ambiente: { vento: 0.12, lago: 0.2 },
  },
  {
    // Il campo della carovana · notte, fuoco
    id: "s16",
    titolo: "Tu sei partito",
    pagina: 12,
    durata: 25.3,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 9.4, pagina: 12, testo: "La sera, al campo della carovana, il bufalo venne fuori dal buio, piano, e si fermò al bordo del fuoco." },
      { da: 9.7, a: 12.2, pagina: 12, testo: "«Tu sei partito,»", chi: "sodo" },
      { da: 12.5, a: 15.8, pagina: 12, testo: "Lo disse Sodo, senza punto esclamativo." },
      { da: 16.1, a: 17.7, pagina: 12, testo: "«Siediti,»", chi: "rocco" },
      { da: 18, a: 24.3, pagina: 12, testo: "E il bufalo, dopo un poco, si sedette dal suo lato del fuoco, che restava comunque un altro lato." },
    ],
    suoni: [
      { t: 0.8, nome: "luccichio", vol: 0.5 },
      { t: 2.1, nome: "luccichio", vol: 0.5 },
      { t: 3.99, nome: "scheggia", vol: 0.11 },
      { t: 4.99, nome: "luccichio", vol: 0.5 },
      { t: 5.33, nome: "passi", vol: 0.5, durata: 2.6, ritmo: 1.1 },
      { t: 6.59, nome: "luccichio", vol: 0.5 },
      { t: 7.3, nome: "luccichio", vol: 0.5 },
      { t: 8.6, nome: "scheggia", vol: 0.11 },
      { t: 10.49, nome: "luccichio", vol: 0.5 },
      { t: 11.49, nome: "luccichio", vol: 0.5 },
      { t: 13.09, nome: "luccichio", vol: 0.5 },
      { t: 13.8, nome: "scheggia", vol: 0.11 },
      { t: 15.1, nome: "luccichio", vol: 0.5 },
      { t: 16.99, nome: "luccichio", vol: 0.5 },
      { t: 17.99, nome: "luccichio", vol: 0.5 },
      { t: 19.59, nome: "scheggia", vol: 0.11 },
      { t: 19.75, nome: "passi", vol: 0.35, durata: 0.3, ritmo: 2 },
      { t: 20.05, nome: "fruscio", vol: 0.3, durata: 0.9 },
      { t: 20.3, nome: "luccichio", vol: 0.5 },
      { t: 21.6, nome: "luccichio", vol: 0.5 },
      { t: 23.49, nome: "luccichio", vol: 0.5 },
      { t: 24.49, nome: "scheggia", vol: 0.11 },
    ],
    ambiente: { vento: 0.1, notte: 0.8 },
  },
  {
    // Il campo della carovana · notte, fuoco
    id: "s17",
    titolo: "Nomi al passato",
    pagina: 13,
    durata: 30.5,
    didascalie: [
      { da: 0.4, a: 8.3, pagina: 13, testo: "«Si tirava avanti. Il tributo saliva a ogni muta della Serpe — pelle nuova, conto nuovo.»", chi: "sodo" },
      { da: 8.6, a: 14.8, pagina: 13, testo: "«C'era il vecchio Brando. C'era la Sila. C'era suo figlio, quello svelto—»", chi: "sodo" },
      { da: 15.1, a: 19.2, pagina: 13, testo: "Il bufalo li posava uno per uno, come pesi portati a lungo." },
      { da: 19.5, a: 22.4, pagina: 13, testo: "«Qualcuno doveva restare,»", chi: "sodo" },
      { da: 22.7, a: 25.1, pagina: 13, testo: "«Si tira avanti.»", chi: "sodo" },
      { da: 25.4, a: 29.5, pagina: 13, testo: "E la frase di tutti, stavolta, aveva una faccia sola." },
    ],
    suoni: [
      { t: 0.4, nome: "luccichio", vol: 0.42 },
      { t: 2.1, nome: "luccichio", vol: 0.42 },
      { t: 4.57, nome: "scheggia", vol: 0.092 },
      { t: 5.88, nome: "luccichio", vol: 0.42 },
      { t: 7.96, nome: "luccichio", vol: 0.42 },
      { t: 16.46, nome: "luccichio", vol: 0.42 },
      { t: 17.4, nome: "scheggia", vol: 0.092 },
      { t: 19.1, nome: "luccichio", vol: 0.42 },
      { t: 21.56, nome: "luccichio", vol: 0.42 },
      { t: 22.88, nome: "luccichio", vol: 0.42 },
      { t: 24.96, nome: "scheggia", vol: 0.092 },
      { t: 25.9, nome: "luccichio", vol: 0.42 },
      { t: 27.6, nome: "luccichio", vol: 0.42 },
      { t: 30.06, nome: "luccichio", vol: 0.42 },
    ],
    ambiente: { vento: 0.06, notte: 0.7 },
  },
  {
    // L'abbeveratoio di pietra · notte fonda
    id: "s18",
    titolo: "Al posto mio",
    pagina: 14,
    durata: 11.9,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 5.5, pagina: 14, testo: "Quella notte Rocco tornò all'abbeveratoio, da solo." },
      { da: 5.8, a: 9.9, pagina: 14, testo: "Sono stato piccolo qui, pensò. E il conto è cresciuto al posto mio." },
    ],
    suoni: [
      { t: 1, nome: "schiocco", vol: 0.16 },
      { t: 3.4, nome: "schiocco", vol: 0.16 },
      { t: 5.8, nome: "schiocco", vol: 0.16 },
      { t: 7.7, nome: "fruscio", vol: 0.22, durata: 2.4 },
      { t: 8.2, nome: "schiocco", vol: 0.16 },
      { t: 10.6, nome: "schiocco", vol: 0.16 },
    ],
    ambiente: { vento: 0.08, notte: 0.9 },
  },
  {
    // Il campo della carovana · notte, braci
    id: "s19",
    titolo: "Con qualcosa",
    pagina: 15,
    durata: 20.9,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 3.6, pagina: 15, testo: "«Sono partito,»", chi: "rocco" },
      { da: 3.9, a: 6.4, pagina: 15, testo: "«E sto tornando con qualcosa.»", chi: "rocco" },
      { da: 6.7, a: 12.6, pagina: 15, testo: "Il bufalo guardò il terzo carico, quello delle corde, come si guarda una cosa che non si chiede." },
      { da: 12.9, a: 19.9, pagina: 15, testo: "Poi si alzò, e tornò nel buio da dov'era venuto, col passo di chi domani si alza presto da tutta la vita." },
    ],
    suoni: [
      { t: 0.8, nome: "luccichio", vol: 0.32 },
      { t: 3.4, nome: "luccichio", vol: 0.32 },
      { t: 7.17, nome: "scheggia", vol: 0.07 },
      { t: 9.19, nome: "luccichio", vol: 0.32 },
      { t: 12.37, nome: "luccichio", vol: 0.32 },
      { t: 13.1, nome: "fruscio", vol: 0.3, durata: 0.8 },
      { t: 13.77, nome: "passi", vol: 0.45, durata: 3.4, ritmo: 1.2 },
      { t: 13.8, nome: "luccichio", vol: 0.32 },
      { t: 16.4, nome: "scheggia", vol: 0.07 },
      { t: 20.17, nome: "luccichio", vol: 0.32 },
    ],
    ambiente: { vento: 0.08, notte: 0.7 },
  },
  {
    // Un guado piccolo · alba
    id: "s20",
    titolo: "Due tagli",
    pagina: 16,
    durata: 17.7,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 8.1, pagina: 16, testo: "All'alba, al primo guado piccolo, la carovana trovò il segno: due tagli di corno di bufalo sulla riva." },
      { da: 8.4, a: 11.7, pagina: 16, testo: "Freschi, nel punto esatto dove l'acqua teneva." },
      { da: 12, a: 16.7, pagina: 16, testo: "Tu sei partito, aveva detto. Il guado segnato era il resto della frase." },
    ],
    suoni: [
      { t: 0.3, nome: "passi", vol: 0.35, durata: 3.6, ritmo: 1.7 },
    ],
    ambiente: { vento: 0.12, lago: 0.4 },
  },
  {
    // Un guado piccolo · prima luce piena
    id: "s21",
    titolo: "Senza conto sopra",
    pagina: 16,
    durata: 22,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    titoli: [
      {
        solo: "episodio",
        da: 15.5,
        a: 21.5,
        righe: [
          { testo: "Rocco & Zara", corpo: 104, y: 330, peso: 500 },
          { testo: "ep09 — La terra del tributo", corpo: 46, y: 410 },
          { testo: "continua in ep10 — Il Luogo sepolto", corpo: 30, y: 490, corsivo: true },
        ],
      },
    ],
    didascalie: [
      { da: 2.3, a: 9.2, pagina: 16, testo: "E prima di entrare nell'acqua, Rocco incise accanto ai tagli, con la punta del corno, un cerchietto storto." },
      { da: 9.5, a: 13, pagina: 16, testo: "Piccolo. Come quello di casa, ma senza conto sopra." },
    ],
    suoni: [
      { t: 6.3, nome: "sasso", vol: 0.45 },
      { t: 7.14, nome: "sasso", vol: 0.35 },
      { t: 7.85, nome: "sasso", vol: 0.4 },
      { t: 13.4, nome: "guado", vol: 0.3, durata: 4, ritmo: 1.5 },
    ],
    ambiente: { vento: 0.12, lago: 0.4 },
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
