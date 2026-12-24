// cartoni/episodi/ep10/copione.ts — «Il Luogo sepolto», il copione del cartone.
//
// Le scene e le parole sono quelle di adattamento.md (approvato da Ray): una riga detta, una didascalia, stessi id.
// Le immagini stanno in cel/<scena>.ts (docs/CEL.md). I tempi seguono le riprese in voce/; entrate, pause, ambiente
// e suoni di partenza vengono dalle tabelle dell'adattamento e li rifinisce chi gira l'episodio, mai le parole.

import type { Episodio, Inquadratura } from "../../motore/montaggio";

const SCENE: Inquadratura[] = [
  {
    // La Via, verso Anguicorte · mattino d'inverno, nebbia
    id: "s01",
    titolo: "Un brusio dritto",
    pagina: 1,
    durata: 26.4,
    titoli: [
      {
        solo: "episodio",
        da: 0.5,
        a: 5.4,
        righe: [
          { testo: "Rocco & Zara", corpo: 136, y: 440, peso: 500 },
          { testo: "le Terre Annodate", corpo: 40, y: 512, spaziatura: 6, corsivo: true },
          { testo: "ep10 — Il Luogo sepolto", corpo: 54, y: 620 },
        ],
      },
    ],
    didascalie: [
      { da: 5.7, a: 8.9, pagina: 1, testo: "Anguicorte si sentì prima di vedersi." },
      { da: 9.2, a: 15.3, pagina: 1, testo: "Non un ruggito: un brusio dritto. Zoccoli su pietra tagliata, migliaia, tutti allo stesso passo." },
      { da: 15.6, a: 21, pagina: 1, testo: "E sotto, ogni tanto, un suono che non tornava con gli altri: più sordo, più giù." },
      { da: 21.3, a: 25.4, pagina: 1, testo: "Casa non suonava così, pensò Rocco. Casa suonava d'erba." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // La porta nord e il mercato vecchio · mattino, gelo
    id: "s02",
    titolo: "La crepa",
    pagina: 2,
    durata: 17.2,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 6.6, pagina: 2, testo: "La città era selciato a perdita d'occhio, senza una curva concessa." },
      { da: 6.9, a: 13.6, pagina: 2, testo: "Il gelo ci apriva crepe sottili. Ma nel mercato vecchio, una crepa sola fumava appena nell'aria ferma." },
      { da: 13.9, a: 16.2, pagina: 2, testo: "Nessuno la guardava." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Una via di Anguicorte · pomeriggio grigio
    id: "s03",
    titolo: "Il nostro dov'è?",
    pagina: 3,
    durata: 19.6,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 8.1, pagina: 3, testo: "Entrarono da carichi, tra i carichi del Mercante, e da carichi restarono per giorni." },
      { da: 8.4, a: 10.9, pagina: 3, testo: "«I Laghi hanno le loro pietre,»", chi: "rocco" },
      { da: 11.2, a: 15.8, pagina: 3, testo: "«La Conca le sue. E il nostro? Il nostro dov'è?»", chi: "rocco" },
      { da: 16.1, a: 18.6, pagina: 3, testo: "Nessuno dei due lo sapeva." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Il mercato vecchio · sera
    id: "s04",
    titolo: "La montagna grigia",
    pagina: 4,
    durata: 14.3,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 9, pagina: 4, testo: "E in fondo, ferma contro un muro, una montagna grigia: un'elefantessa vecchia, immobile, come chi ascolta." },
      { da: 9.3, a: 13.3, pagina: 5, testo: "La chiamavano la matta del mercato vecchio, quando la chiamavano." },
    ],
    ambiente: { vento: 0.25, notte: 0.5 },
  },
  {
    // Il mercato vecchio · sera
    id: "s05",
    titolo: "Un fascio d'erba",
    pagina: 5,
    durata: 11.9,
    didascalie: [
      { da: 0.4, a: 5.5, pagina: 5, testo: "Rocco le si avvicinò come si avvicinava lui alle cose che meritavano rito: piano, di lato." },
      { da: 5.8, a: 8.8, pagina: 5, testo: "L'elefantessa aprì un occhio lento." },
    ],
    ambiente: { vento: 0.25, notte: 0.5 },
  },
  {
    // Il mercato vecchio · sera
    id: "s06",
    titolo: "Appoggia",
    pagina: 6,
    durata: 27.7,
    didascalie: [
      { da: 0.4, a: 3, pagina: 6, testo: "«Qui sotto c'era—»", chi: "elefantessa" },
      { da: 3.3, a: 7, pagina: 6, testo: "E la frase finì sotto terra, dove finivano tutte le sue." },
      { da: 7.3, a: 9.4, pagina: 6, testo: "«Appoggia.»", chi: "elefantessa" },
      { da: 9.7, a: 14.7, pagina: 6, testo: "Freddo. Solo freddo di pietra tagliata, con la città che camminava sopra." },
      { da: 15, a: 17.7, pagina: 6, testo: "«La pietra ricorda,»", chi: "elefantessa" },
      { da: 18, a: 20.3, pagina: 6, testo: "«Tu ancora no.»", chi: "elefantessa" },
      { da: 20.6, a: 26.7, pagina: 6, testo: "Il nome era Zolla, e lo disse come si dissotterra: piano, con la terra ancora attaccata." },
    ],
    ambiente: { vento: 0.25, notte: 0.5 },
  },
  {
    // Anguicorte, dal basso all'alto · giorno
    id: "s07",
    titolo: "Le soglie",
    pagina: 7,
    durata: 19,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 6.1, pagina: 7, testo: "Più bella la pietra della soglia, più in alto stava chi la calpestava." },
      { da: 6.4, a: 14.5, pagina: 7, testo: "In cima a tutto, il palazzo del Signore aveva la soglia più bella di Anguicorte: una lastra sola, antica, liscia come acqua ferma." },
      { da: 14.8, a: 18, pagina: 7, testo: "Non la calpestava nessuno. Tranne uno." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Un muro basso del mercato vecchio · sera, a mercato vuoto
    id: "s08",
    titolo: "Mezza spirale",
    pagina: 8,
    durata: 15.3,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 7.5, pagina: 8, testo: "«C'era il cerchio. C'erano le conche. C'era l'acqua che—»", chi: "elefantessa" },
      { da: 7.8, a: 14.3, pagina: 8, testo: "E mostrò il primo segno: mezza spirale, murata di taglio, come si mura una cosa perché lavori e stia zitta." },
    ],
    ambiente: { vento: 0.25, notte: 0.5 },
  },
  {
    // Le vie della città · giorno
    id: "s09",
    titolo: "Somigliare",
    pagina: 9,
    durata: 24.2,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 7.2, pagina: 9, testo: "«Due forestieri. Grande e piccola. Registrato l'ingresso a nord—»", chi: "artiglio" },
      { da: 7.5, a: 10.8, pagina: 9, testo: "«—chi ha visto, riferisca. Per ordine.»", chi: "artiglio" },
      { da: 11.1, a: 16.6, pagina: 9, testo: "Dietro le pattuglie, ogni tanto, passava una vipera giovane che controllava i controllori." },
      { da: 16.9, a: 23.2, pagina: 9, testo: "Rocco, in fila tra i buoi da carico, tenne il passo dei buoi. A casa sua, sparire voleva dire somigliare." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Il mercato vecchio · giorno
    id: "s10",
    titolo: "La matta",
    pagina: 10,
    durata: 20.1,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 4, pagina: 10, testo: "«Registrata?»", chi: "artiglio" },
      { da: 4.3, a: 7.3, pagina: 10, testo: "«È la matta. Parla alle pietre.»", chi: "guardia" },
      { da: 7.6, a: 9.9, pagina: 10, testo: "«Non registrato,»", chi: "artiglio" },
      { da: 10.2, a: 15.1, pagina: 10, testo: "Nei registri della Serpe c'è tutto, tranne ciò che non vale niente." },
      { da: 15.4, a: 19.1, pagina: 10, testo: "Fu la prima volta che valere niente salvò qualcuno." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Il mercato vecchio · sera
    id: "s11",
    titolo: "La schiena si ricorda",
    pagina: 11,
    durata: 19.2,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 6.9, pagina: 11, testo: "«Perché lo fai? Con noi. Perché—»", chi: "rocco" },
      { da: 7.2, a: 13.8, pagina: 11, testo: "«Prima portavo pietre. Per loro. Su, ai palazzi. Le più vecchie, le più belle—»", chi: "elefantessa" },
      { da: 14.1, a: 18.2, pagina: 11, testo: "«La schiena si ricorda cosa ha portato.»", chi: "elefantessa" },
    ],
    ambiente: { vento: 0.25, notte: 0.5 },
  },
  {
    // Una soglia minore · giorno grigio
    id: "s12",
    titolo: "Piove all'insù",
    pagina: 12,
    durata: 22.6,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 7.3, pagina: 12, testo: "Fu Rocco, davanti a una soglia minore, a leggere per primo. E a leggere storto." },
      { da: 7.6, a: 9.2, pagina: 12, testo: "«Una nuvola,»", chi: "rocco" },
      { da: 9.5, a: 11.7, pagina: 12, testo: "«Che piove all'insù.»", chi: "rocco" },
      { da: 12, a: 14.1, pagina: 12, testo: "«Appunto,»", chi: "elefantessa" },
      { da: 14.4, a: 21.6, pagina: 12, testo: "«A testa in giù, perché nessuno li leggesse. Ma la pietra non sa stare zitta.»", chi: "elefantessa" },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Le vie di Anguicorte · giorno
    id: "s13",
    titolo: "Un'altra città",
    pagina: 12,
    durata: 10.2,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 8.4, pagina: 12, testo: "Da quel momento i segni spuntarono ovunque, e la città fu un'altra città: piena di memoria messa sottosopra." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Il centro del mercato vecchio · sera
    id: "s14",
    titolo: "Qui",
    pagina: 13,
    durata: 15.6,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 5.4, pagina: 13, testo: "Il centro, invece, non glielo mostrò nessuno." },
      { da: 5.7, a: 6.9, pagina: 13, testo: "«Qui,»", chi: "rocco" },
      { da: 7.2, a: 11.7, pagina: 13, testo: "La zampa gliel'aveva detto: sotto il freddo, un niente di tiepido." },
      { da: 12, a: 14.6, pagina: 13, testo: "«Qui sotto c'era,»", chi: "elefantessa" },
    ],
    ambiente: { vento: 0.25, notte: 0.5 },
  },
  {
    // La crepa che fuma · notte, gelo
    id: "s15",
    titolo: "Quanto un corno",
    pagina: 14,
    durata: 17.4,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 5.9, pagina: 14, testo: "Accostò la punta del corno: entrava esatta." },
      { da: 6.2, a: 11.7, pagina: 14, testo: "E il tiepido gli salì lungo lo storto fino alla fronte, piano, come sale una cosa che aspettava." },
      { da: 12, a: 16.4, pagina: 14, testo: "Ecco a cosa— pensò, e non finì. Certe frasi vanno bene a metà." },
    ],
    ambiente: { vento: 0.25, notte: 1 },
  },
  {
    // Il cerchio consumato · notte dopo, gelo alto
    id: "s16",
    titolo: "In tre",
    pagina: 15,
    durata: 10.2,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 5.9, pagina: 15, testo: "Sotto il freddo della pietra tagliata, piano, il tiepido." },
    ],
    ambiente: { vento: 0.25, notte: 1 },
  },
  {
    // Il cerchio consumato · notte, gelo alto
    id: "s17",
    titolo: "Si ricorda",
    pagina: 15,
    durata: 16.2,
    didascalie: [
      { da: 0.4, a: 2.3, pagina: 15, testo: "«Ci sarà un—»", chi: "zara" },
      { da: 2.6, a: 4.4, pagina: 15, testo: "«Qui non si annoda,»", chi: "rocco" },
      { da: 4.7, a: 6.4, pagina: 15, testo: "«Si ricorda.»", chi: "rocco" },
      { da: 6.7, a: 10, pagina: 15, testo: "E Zara si fermò. E appoggiò la zampa anche lei." },
    ],
    ambiente: { vento: 0.25, notte: 1 },
  },
  {
    // Il quartiere alto · alba
    id: "s18",
    titolo: "A testa in giù",
    pagina: 16,
    durata: 15.3,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 6.6, pagina: 16, testo: "La soglia più bella di Anguicorte era capovolta anche lei, la più grande di tutte." },
      { da: 6.9, a: 13.8, pagina: 16, testo: "Il Signore del Ducato, ogni giorno, entrava in casa camminando sulla memoria del suo popolo, messa a testa in giù." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Il cerchio consumato · mattino presto
    id: "s19",
    titolo: "Tiene il posto",
    pagina: 17,
    durata: 18.7,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 6.3, pagina: 17, testo: "«Il centro era lì. Sette passi dal—»", chi: "elefantessa" },
      { da: 6.6, a: 13.3, pagina: 17, testo: "Zara fece un nodo che non aveva mai fatto: un nodo che non stringe niente, e tiene solo il posto." },
      { da: 13.6, a: 15.8, pagina: 17, testo: "«Finché non si potrà,»", chi: "zara" },
      { da: 16.1, a: 17.7, pagina: 17, testo: "«Grazie.»", chi: "zara" },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // La porta nord · primo sole
    id: "s20",
    titolo: "C'è",
    pagina: 18,
    durata: 11.1,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 4.7, pagina: 18, testo: "«Allora il nostro c'era,»", chi: "rocco" },
      { da: 5, a: 6.8, pagina: 18, testo: "«C'è,»", chi: "elefantessa" },
      { da: 7.1, a: 10.1, pagina: 18, testo: "E fu tutta la correzione che serviva." },
    ],
    ambiente: { vento: 0.25 },
  },
  {
    // Fuori dalle mura, l'ultima pietra · mattino
    id: "s21",
    titolo: "Il tiepido rispose",
    pagina: 19,
    durata: 27.1,
    entrata: { tipo: "nero", durata: 2.6 },
    titoli: [
      {
        solo: "episodio",
        da: 20.6,
        a: 26.6,
        righe: [
          { testo: "Rocco & Zara", corpo: 104, y: 330, peso: 500 },
          { testo: "ep10 — Il Luogo sepolto", corpo: 46, y: 410 },
          { testo: "continua in ep11 — La corte della Serpe", corpo: 30, y: 490, corsivo: true },
        ],
      },
    ],
    didascalie: [
      { da: 1.6, a: 7.2, pagina: 19, testo: "Fuori dalle mura, Rocco appoggiò la zampa un'ultima volta sul selciato, per salutare." },
      { da: 7.5, a: 9.3, pagina: 19, testo: "Freddo." },
      { da: 9.6, a: 14.1, pagina: 19, testo: "E poi, da sotto il freddo, piano piano, il tiepido rispose." },
      { da: 14.4, a: 18.1, pagina: 19, testo: "Se lo portò nella zampa per un pezzo lungo di strada." },
    ],
    ambiente: { vento: 0.25 },
  },
];

export const EP10: Episodio = {
  id: "ep10",
  titolo: "Il Luogo sepolto",
  prosa: "saga/prosa/ep10.md",
  sfondo: "#1d1b17",
  inquadrature: SCENE,
};

export default EP10;
