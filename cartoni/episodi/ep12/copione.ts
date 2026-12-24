// cartoni/episodi/ep12/copione.ts — «A viso aperto», il copione del cartone.
//
// Le scene e le parole sono quelle di adattamento.md (approvato da Ray): una riga detta, una didascalia, stessi id.
// Le immagini stanno in cel/<scena>.ts (docs/CEL.md). I tempi seguono le riprese in voce/; entrate, pause, ambiente
// e suoni di partenza vengono dalle tabelle dell'adattamento e li rifinisce chi gira l'episodio, mai le parole.

import type { Episodio, Inquadratura } from "../../motore/montaggio";

const SCENE: Inquadratura[] = [
  {
    // Il valico del Ducato · giorno d'inverno, luce ferma
    id: "s01",
    titolo: "Uno",
    pagina: 1,
    durata: 21.8,
    titoli: [
      {
        solo: "episodio",
        da: 0.5,
        a: 5.4,
        righe: [
          { testo: "Rocco & Zara", corpo: 136, y: 230, peso: 500 },
          { testo: "le Terre Annodate", corpo: 40, y: 302, spaziatura: 6, corsivo: true },
          { testo: "ep12 — A viso aperto", corpo: 54, y: 392 },
        ],
      },
    ],
    didascalie: [
      { da: 5.7, a: 10.6, pagina: 1, testo: "Il valico del Ducato era un taglio tra due rocce, largo quanto serve e non di più." },
      { da: 10.9, a: 14.1, pagina: 1, testo: "E nel taglio, fermo, c'era il Mastino." },
      { da: 14.4, a: 18.9, pagina: 1, testo: "Rocco lo guardò da lontano e contò quel che c'era da contare. Uno." },
      { da: 19.2, a: 20.8, pagina: 1, testo: "Bastava." },
    ],
    ambiente: { vento: 0.6 },
  },
  {
    // Sotto il valico · giorno d'inverno
    id: "s02",
    titolo: "Il cane è il dente",
    pagina: 2,
    durata: 18.7,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 8.1, pagina: 2, testo: "Un valico con un guardiano solo è più chiuso di cento porte: le porte non hanno un onore da difendere." },
      { da: 8.4, a: 10.4, pagina: 2, testo: "«Un dente solo,»", chi: "zara" },
      { da: 10.7, a: 13.3, pagina: 2, testo: "«E il cane è il dente.»", chi: "zara" },
      { da: 13.6, a: 17.7, pagina: 2, testo: "Artiglio non aveva fretta — che è il modo peggiore di avere fretta." },
    ],
    suoni: [{ t: 17.8, nome: "frullo", vol: 0.3 }],
    ambiente: { vento: 0.4 },
  },
  {
    // La salita al valico · giorno d'inverno
    id: "s03",
    titolo: "Avanti. Solo.",
    pagina: 3,
    durata: 24,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 10.4, pagina: 3, testo: "Rocco guardò il valico, poi il cielo, poi Zara. E fece la cosa che cambiò la giornata: si mosse. Avanti. Solo." },
      { da: 10.7, a: 12.5, pagina: 3, testo: "«Aspetta—»", chi: "zara" },
      { da: 12.8, a: 17.2, pagina: 3, testo: "Guardarlo andare, stavolta, era il suo modo di andargli accanto." },
      { da: 17.5, a: 23, pagina: 3, testo: "Rocco camminava contando i passi, perché contare teneva dritto. Dieci. Venti." },
    ],
    suoni: [{ t: 8.3, nome: "passi", vol: 0.55, durata: 18.5, ritmo: 1.3 }],
    ambiente: { vento: 0.4 },
  },
  {
    // Il valico · giorno d'inverno
    id: "s04",
    titolo: "Nessuno passa",
    pagina: 4,
    durata: 18.9,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 3.3, pagina: 4, testo: "«Voi.»", chi: "mastino" },
      { da: 3.6, a: 8.3, pagina: 4, testo: "«Fermatevi. Nessuno passa. Il mio valico, il mio onore.»", chi: "mastino" },
      { da: 8.6, a: 14, pagina: 4, testo: "«A viso aperto, se ne avete. Oppure tornate, e nessuno saprà.»", chi: "mastino" },
      { da: 14.3, a: 15.7, pagina: 4, testo: "«Passo,»", chi: "rocco" },
      { da: 16, a: 17.9, pagina: 4, testo: "«A viso aperto.»", chi: "rocco" },
    ],
    suoni: [
      { t: 0, nome: "passi", vol: 0.55, durata: 5, ritmo: 1.2 },
      { t: 13.88, nome: "soffio", vol: 0.4, durata: 0.9 },
    ],
    ambiente: { vento: 0.4 },
  },
  {
    // Il cerchio di neve battuta · giorno d'inverno
    id: "s05",
    titolo: "Il campo",
    pagina: 5,
    durata: 18.1,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 7.5, pagina: 5, testo: "Davanti al passo, la neve era battuta in un cerchio largo, dura come pietra vecchia." },
      { da: 7.8, a: 13.6, pagina: 5, testo: "Generazioni di sfide l'avevano calcato, e il bordo sud non aveva mai visto un'orma uscire." },
      { da: 13.9, a: 17.1, pagina: 5, testo: "Rocco toccò il limite. Ed entrò." },
    ],
    suoni: [
      { t: 13.9, nome: "zampa", vol: 0.9 },
      { t: 16.1, nome: "passi", vol: 0.5, durata: 3.2, ritmo: 1.3 },
    ],
    ambiente: { vento: 0.4 },
  },
  {
    // Il cerchio di neve battuta · giorno d'inverno
    id: "s06",
    titolo: "Tre cariche",
    pagina: 6,
    durata: 25,
    didascalie: [
      { da: 0.4, a: 2.4, pagina: 6, testo: "«Tre cariche,»", chi: "mastino" },
      { da: 2.7, a: 8.6, pagina: 6, testo: "«È l'uso. La prima misura. La seconda dice il vero. La terza decide.»", chi: "mastino" },
      { da: 8.9, a: 16.1, pagina: 6, testo: "«Chi resta in piedi, parla. Chi cade, torna. E il corno usalo: a viso aperto vale tutto.»", chi: "mastino" },
      { da: 16.4, a: 20.8, pagina: 6, testo: "Rocco mise in fila quello che aveva. Il peso. Il fiato. La fronte." },
      { da: 21.1, a: 24, pagina: 6, testo: "Il corno lo lasciò fuori dalla fila." },
    ],
    suoni: [{ t: 19.57, nome: "soffio", vol: 0.6, durata: 1.1 }],
    ambiente: { vento: 0.4 },
  },
  {
    // Il cerchio di neve battuta · giorno d'inverno
    id: "s07",
    titolo: "Storto",
    pagina: 7,
    durata: 8.5,
    didascalie: [
      { da: 0.4, a: 2.1, pagina: 7, testo: "«Storto,»", chi: "mastino" },
      { da: 2.4, a: 5.5, pagina: 7, testo: "Solo quello. Come si sputa via un difetto." },
    ],
    ambiente: { vento: 0.4 },
  },
  {
    // Il cerchio di neve battuta · giorno d'inverno
    id: "s08",
    titolo: "Una",
    pagina: 8,
    durata: 13.4,
    didascalie: [
      { da: 0.4, a: 2, pagina: 8, testo: "Una." },
      { da: 5.9, a: 7.8, pagina: 8, testo: "Rocco tenne." },
    ],
    suoni: [
      { t: 2.1, nome: "galoppo", vol: 0.7, durata: 0.9, ritmo: 2 },
      { t: 3, nome: "galoppo", vol: 1.7, durata: 0.7, ritmo: 2.6 },
      { t: 3.6, nome: "crollo", vol: 1.6 },
      { t: 3.6, nome: "tuono-lontano", vol: 0.8 },
      { t: 8.4, nome: "soffio", vol: 0.7, durata: 1.1 },
      { t: 10, nome: "soffio", vol: 0.6, durata: 1.2 },
    ],
    ambiente: { vento: 0.4 },
  },
  {
    // Il cerchio di neve battuta · sole basso
    id: "s09",
    titolo: "L'ombra",
    pagina: 9,
    durata: 13.5,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 8.8, pagina: 9, testo: "L'ombra di Rocco attraversava la neve battuta: l'unico riparo in un posto fatto apposta per non averne." },
      { da: 9.1, a: 12.4, pagina: 9, testo: "Il Mastino ci passò attraverso. Non la guardò." },
    ],
    suoni: [{ t: 9.1, nome: "passi", vol: 0.5, durata: 4.3, ritmo: 1.2 }],
    ambiente: { vento: 0.4 },
  },
  {
    // Il cerchio di neve battuta · sole basso
    id: "s10",
    titolo: "Due",
    pagina: 10,
    durata: 21.8,
    didascalie: [
      { da: 0.4, a: 2, pagina: 10, testo: "Due." },
      { da: 6.3, a: 10.4, pagina: 10, testo: "La seconda dice il vero, e il vero del Mastino pesava." },
      { da: 10.7, a: 16.8, pagina: 10, testo: "Rocco arretrò d'un passo. Uno. E il passo finì dentro la sua stessa ombra, e lì si piantò." },
    ],
    suoni: [
      { t: 2.1, nome: "galoppo", vol: 0.8, durata: 0.9, ritmo: 2.2 },
      { t: 3, nome: "galoppo", vol: 1.9, durata: 0.9, ritmo: 2.8 },
      { t: 3.9, nome: "crollo", vol: 1.8 },
      { t: 3.9, nome: "tuono-lontano", vol: 0.9 },
      { t: 11.2, nome: "zampa", vol: 0.9 },
      { t: 16.22, nome: "zampa", vol: 1 },
      { t: 18.2, nome: "soffio", vol: 0.6, durata: 1.2 },
    ],
    ambiente: { vento: 0.4 },
  },
  {
    // Il cerchio, e il cielo sopra · sole basso
    id: "s11",
    titolo: "Ne mancava una",
    pagina: 11,
    durata: 13.6,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 4.9, pagina: 11, testo: "Il Mastino tornò al suo lato più piano di prima." },
      { da: 6, a: 11.2, pagina: 11, testo: "Tre cariche. Ne mancava una, ed era quella per cui esistevano le altre due." },
    ],
    suoni: [
      { t: 5.8, nome: "soffio", vol: 0.7, durata: 1.2 },
      { t: 7.1, nome: "soffio", vol: 0.55, durata: 1 },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Il cerchio di neve battuta · sole basso
    id: "s12",
    titolo: "Tre",
    pagina: 12,
    durata: 14.1,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 3.4, pagina: 12, testo: "Tre." },
      { da: 3.7, a: 7.3, pagina: 12, testo: "E Rocco smise di tenere il fiato, e restò fermo." },
      { da: 10, a: 12.1, pagina: 12, testo: "L'urto non arrivò." },
    ],
    suoni: [
      { t: 3.4, nome: "galoppo", vol: 0.4, durata: 2, ritmo: 1.8 },
      { t: 4.5, nome: "soffio", vol: 0.5, durata: 1.3 },
      { t: 5.4, nome: "galoppo", vol: 0.75, durata: 1.5, ritmo: 2.3 },
      { t: 6.9, nome: "galoppo", vol: 1.9, durata: 1.35, ritmo: 2.9 },
    ],
    ambiente: { vento: 0 },
  },
  {
    // Il cerchio di neve battuta · sole basso
    id: "s13",
    titolo: "Un palmo",
    pagina: 13,
    durata: 18.9,
    didascalie: [
      { da: 0.4, a: 3.1, pagina: 13, testo: "Il Mastino si era fermato a un palmo." },
      { da: 3.4, a: 7.5, pagina: 13, testo: "Nessuno, alla terza, era mai rimasto in piedi." },
      { da: 7.8, a: 12.6, pagina: 13, testo: "E nessuno, mai, a memoria di valico, aveva rinunciato al corno." },
    ],
    suoni: [
      { t: 13.8, nome: "soffio", vol: 0.6, durata: 1.2 },
      { t: 15.8, nome: "soffio", vol: 0.5, durata: 1.2 },
    ],
    ambiente: { vento: 0.12 },
  },
  {
    // Il cerchio di neve battuta · sole basso
    id: "s14",
    titolo: "E non l'hai usato",
    pagina: 14,
    durata: 10.2,
    didascalie: [
      { da: 0.4, a: 2.1, pagina: 14, testo: "«Storto,»", chi: "mastino" },
      { da: 2.4, a: 4.7, pagina: 14, testo: "«E non l'hai usato.»", chi: "mastino" },
    ],
    ambiente: { vento: 0.2 },
  },
  {
    // Il cerchio, davanti al taglio · sole basso
    id: "s15",
    titolo: "Il campo è vostro",
    pagina: 15,
    durata: 20.6,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 4, pagina: 15, testo: "«Nessuno passa,»", chi: "mastino" },
      { da: 4.3, a: 9, pagina: 15, testo: "Ma lo disse come si ripete una consegna vecchia, per sentire se tiene ancora." },
      { da: 9.3, a: 14.7, pagina: 15, testo: "Scegliere gli prese il tempo che prendono le cose che si fanno una volta sola nella vita." },
      { da: 15, a: 17.5, pagina: 15, testo: "«Il campo è vostro.»", chi: "mastino" },
    ],
    suoni: [{ t: 13.53, nome: "passi", vol: 0.5, durata: 1.8, ritmo: 1.4 }],
    ambiente: { vento: 0.25 },
  },
  {
    // Il taglio tra le rocce · sole basso
    id: "s16",
    titolo: "Resta tuo",
    pagina: 15,
    durata: 11.5,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 3.6, pagina: 15, testo: "«Il tuo valico,»", chi: "rocco" },
      { da: 3.9, a: 5.5, pagina: 15, testo: "«resta tuo.»", chi: "rocco" },
      { da: 5.8, a: 8.1, pagina: 15, testo: "«A viso aperto,»", chi: "mastino" },
      { da: 8.4, a: 10.5, pagina: 15, testo: "Ed era un congedo." },
    ],
    suoni: [{ t: 0, nome: "passi", vol: 0.4, durata: 2.2, ritmo: 1.3 }],
    ambiente: { vento: 0.25 },
  },
  {
    // Il cerchio, dall'alto · ultimo sole
    id: "s17",
    titolo: "Orme",
    pagina: 16,
    durata: 11.9,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 9.1, pagina: 16, testo: "Per la prima volta a memoria di valico, delle orme entrarono nel cerchio da un lato e ne uscirono dall'altro." },
    ],
    suoni: [{ t: 0.4, nome: "passi", vol: 0.3, durata: 10, ritmo: 1.4 }],
    ambiente: { vento: 0.25 },
  },
  {
    // La prima discesa · pomeriggio, meno neve
    id: "s18",
    titolo: "Acqua",
    pagina: 16,
    durata: 12.3,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 4.4, pagina: 16, testo: "Alla prima discesa l'odore cambiò." },
      { da: 4.7, a: 11.3, pagina: 16, testo: "Acqua larga, da qualche parte davanti, che ancora non si vedeva e già si sentiva nel naso." },
    ],
    suoni: [
      { t: 0, nome: "passi", vol: 0.35, durata: 12.4, ritmo: 1.4 },
      { t: 4.1, nome: "soffio", vol: 0.5, durata: 0.8 },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // La piana · pomeriggio grigio
    id: "s19",
    titolo: "Il passo sul suo passo",
    pagina: 17,
    durata: 22.7,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 5.6, pagina: 17, testo: "Fu sulla piana, mezz'ora dopo, che Rocco cominciò a tremare." },
      { da: 5.9, a: 11.2, pagina: 17, testo: "Un tremito lungo, di quelli che il corpo si tiene da parte per dopo, quando il dopo arriva." },
      { da: 11.5, a: 16.4, pagina: 17, testo: "Zara gli camminò accanto per tutta l'ora, zitta, il passo sul suo passo." },
      { da: 16.7, a: 19, pagina: 17, testo: "Non ne parlarono mai." },
    ],
    suoni: [{ t: 0, nome: "passi", vol: 0.45, durata: 25.5, ritmo: 1.2 }],
    ambiente: { vento: 0.25 },
  },
  {
    // Il Gran Fiume, la riva col canneto · tramonto
    id: "s20",
    titolo: "Il Gran Fiume",
    pagina: 18,
    durata: 15.3,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 9, pagina: 18, testo: "Il Gran Fiume apparve al tramonto: l'acqua più larga del mondo, grigia e lenta, da una riva a non-si-vede." },
    ],
    suoni: [
      { t: 1.2, nome: "giunco", vol: 0.6 },
      { t: 11, nome: "folaga", vol: 0.25 },
    ],
    ambiente: { vento: 0.15, lago: 0.6 },
  },
  {
    // Il primo canneto · tramonto
    id: "s21",
    titolo: "Senza appigli",
    pagina: 18,
    durata: 15.3,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 4, pagina: 18, testo: "«Registrato—»", chi: "artiglio" },
      { da: 4.3, a: 7.1, pagina: 18, testo: "Sull'acqua, il falco non ha appigli." },
      { da: 7.4, a: 13.2, pagina: 18, testo: "Zara si sistemò nell'ombra di Rocco: al riparo dal vento, e dagli occhi in alto." },
    ],
    suoni: [
      { t: 0.6, nome: "frullo", vol: 0.4 },
      { t: 7.9, nome: "fruscio", vol: 0.5, durata: 1 },
      { t: 8.6, nome: "giunco", vol: 0.6 },
    ],
    ambiente: { vento: 0.2, lago: 0.45 },
  },
  {
    // Il canneto, la riva · notte
    id: "s22",
    titolo: "Il fiume parla",
    pagina: 19,
    durata: 17.9,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 5.7, pagina: 19, testo: "La notte venne dal fiume, insieme al suo suono." },
      { da: 6, a: 12.3, pagina: 19, testo: "Era un parlare largo, senza fretta: l'acqua che raccontava tutto quello che aveva attraversato per arrivare fin lì." },
      { da: 12.6, a: 15.1, pagina: 19, testo: "Rocco chiuse gli occhi." },
    ],
    suoni: [{ t: 15.1, nome: "soffio", vol: 0.4, durata: 1.4 }],
    ambiente: { vento: 0.1, lago: 0.6, notte: 1, grilli: 0.3 },
  },
  {
    // Il Gran Fiume · notte
    id: "s23",
    titolo: "Fine del primo film",
    pagina: 19,
    durata: 18.4,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    titoli: [
      {
        solo: "episodio",
        da: 11.9,
        a: 17.9,
        righe: [
          { testo: "Rocco & Zara", corpo: 104, y: 330, peso: 500 },
          { testo: "ep12 — A viso aperto", corpo: 46, y: 410 },
          { testo: "fine della terza puntata · il Gran Ducato", corpo: 34, y: 490, corsivo: true },
          { testo: "continua in ep13 — Il Gran Fiume", corpo: 30, y: 545, corsivo: true },
        ],
      },
    ],
    didascalie: [
      { da: 1.8, a: 5.9, pagina: 19, testo: "Il Ducato finiva lì. Il fiume lo stava già raccontando." },
    ],
    ambiente: { vento: 0.1, lago: 0.7, notte: 1 },
  },
];

export const EP12: Episodio = {
  id: "ep12",
  titolo: "A viso aperto",
  prosa: "saga/prosa/ep12.md",
  sfondo: "#1d1b17",
  inquadrature: SCENE,
};

export default EP12;
