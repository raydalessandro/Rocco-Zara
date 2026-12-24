// cartoni/episodi/ep07/copione.ts — «La breccia», il copione del cartone.
//
// Le scene e le parole sono quelle di adattamento.md (approvato da Ray): una riga detta, una didascalia, stessi id.
// Le immagini stanno in cel/<scena>.ts (docs/CEL.md). I tempi seguono le riprese in voce/; entrate, pause, ambiente
// e suoni di partenza vengono dalle tabelle dell'adattamento e li rifinisce chi gira l'episodio, mai le parole.

import type { Episodio, Inquadratura } from "../../motore/montaggio";

const SCENE: Inquadratura[] = [
  {
    // L'argine delle conche alte · primo gelo, alba bianca
    id: "s01",
    titolo: "La schiena che dorme",
    pagina: 1,
    durata: 11.3,
    titoli: [
      {
        solo: "episodio",
        da: 0.5,
        a: 5.4,
        righe: [
          { testo: "Rocco & Zara", corpo: 136, y: 440, peso: 500 },
          { testo: "le Terre Annodate", corpo: 40, y: 512, spaziatura: 6, corsivo: true },
          { testo: "ep07 — La breccia", corpo: 54, y: 620 },
        ],
      },
    ],
    didascalie: [
      { da: 5.7, a: 10.3, pagina: 1, testo: "L'argine delle conche alte stava nel primo gelo come una schiena che dorme." },
    ],
    ambiente: { vento: 0.3, corrente: 0.22 },
  },
  {
    // L'argine, una fessura · alba bianca
    id: "s02",
    titolo: "L'altra cosa",
    pagina: 1,
    durata: 13.7,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 8.7, pagina: 1, testo: "Quella mattina si sentiva l'altra cosa. Un filo d'acqua che cantava dove non doveva cantare." },
      { da: 9, a: 11.9, pagina: 1, testo: "Sottile, contento, sbagliato." },
    ],
    ambiente: { vento: 0.15, corrente: 0.3 },
  },
  {
    // L'argine, le pietre-chiave · mattina di gelo
    id: "s03",
    titolo: "Il dritto scivola",
    pagina: 2,
    durata: 14.9,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 10.3, pagina: 2, testo: "Le chiavi dell'argine hanno l'incastro storto, ed è per questo che tengono: il dritto scivola, lo storto morde." },
      { da: 10.6, a: 13.9, pagina: 2, testo: "Qualcuno, nella notte, le aveva girate." },
    ],
    ambiente: { vento: 0.25, corrente: 0.1 },
    suoni: [
      { t: 8.93, nome: "sasso", vol: 0.6 },
      { t: 12.72, nome: "legno", vol: 0.45, durata: 0.9 },
      { t: 13.52, nome: "sasso", vol: 0.7 },
    ],
  },
  {
    // L'argine, l'incastro vuoto · mattina di gelo
    id: "s04",
    titolo: "La testa dal lato di sempre",
    pagina: 2,
    durata: 8.5,
    didascalie: [
      { da: 0.4, a: 5.9, pagina: 2, testo: "Rocco guardò l'incastro vuoto della chiave madre, e girò la testa dal lato di sempre." },
    ],
    ambiente: { vento: 0.2, corrente: 0.12 },
  },
  {
    // L'argine vecchio · mattina di gelo
    id: "s05",
    titolo: "I danni col nome",
    pagina: 3,
    durata: 19.9,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 10.7, pagina: 3, testo: "Sull'argine vecchio, ogni pietra portava i suoi segni, e i segni avevano nomi: il morso della grande piena, l'unghia del gelo." },
      { da: 11, a: 14.5, pagina: 3, testo: "Un segno senza nome fa più paura di uno col nome." },
      { da: 14.8, a: 18.9, pagina: 3, testo: "E a un danno fatto apposta, pensò a metà, che nome—" },
    ],
    ambiente: { vento: 0.25, corrente: 0.05 },
    suoni: [
      { t: 1, nome: "fruscio", vol: 0.25, durata: 2.5 },
      { t: 7.18, nome: "sasso", vol: 0.45 },
      { t: 9, nome: "sasso", vol: 0.45 },
      { t: 11.9, nome: "sasso", vol: 0.4 },
    ],
  },
  {
    // L'argine e la montagna · mattina di gelo
    id: "s06",
    titolo: "Acqua di neve",
    pagina: 4,
    durata: 15.1,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 8.3, pagina: 4, testo: "La piena di disgelo era annunciata per la notte: acqua di neve, quella che spinge fredda e non si stanca." },
      { da: 8.6, a: 14.1, pagina: 4, testo: "E intanto il filo d'acqua cantava un po' più largo di prima. Non fretta: appetito." },
    ],
    ambiente: { vento: 0.3, corrente: 0.35 },
    suoni: [
      { t: 2.4, nome: "stringe", vol: 0.35 },
      { t: 3.1, nome: "sasso", vol: 0.35 },
      { t: 5, nome: "stringe", vol: 0.3 },
      { t: 6.4, nome: "sasso", vol: 0.35 },
      { t: 8.54, nome: "schizzo", vol: 0.3 },
      { t: 10.94, nome: "schizzo", vol: 0.35 },
    ],
  },
  {
    // L'argine, tra le squadre · mattina di gelo
    id: "s07",
    titolo: "Ogni parola al suo posto",
    pagina: 5,
    durata: 16.1,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 5.5, pagina: 5, testo: "Il tasso impeccabile era dappertutto e da nessuna parte." },
      { da: 5.8, a: 8.5, pagina: 5, testo: "«Per il bene della Conca,»", chi: "tasso" },
      { da: 8.8, a: 15.1, pagina: 5, testo: "«Nessuna accusa senza certezza. Le pietre, col gelo, si assestano da sole.»", chi: "tasso" },
    ],
    ambiente: { vento: 0.22, corrente: 0.15 },
    suoni: [
      { t: 1.6, nome: "stringe", vol: 0.25 },
      { t: 3.4, nome: "sasso", vol: 0.3 },
    ],
  },
  {
    // La Via del tributo, sotto l'argine · mattina di gelo
    id: "s08",
    titolo: "Detto è detto",
    pagina: 5,
    durata: 12.2,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 8.6, pagina: 5, testo: "Sulla Via, il Giurato faceva la scorta che aveva giurato di fare. Proprio a quel tratto, proprio quella settimana." },
      { da: 8.9, a: 11.2, pagina: 5, testo: "«Detto è detto,»", chi: "giurato" },
    ],
    ambiente: { vento: 0.25, corrente: 0.08 },
    suoni: [
      { t: 0.78, nome: "passi", vol: 0.45, durata: 0.1 },
      { t: 1.76, nome: "passi", vol: 0.38, durata: 0.1 },
      { t: 3.18, nome: "passi", vol: 0.45, durata: 0.1 },
      { t: 4.16, nome: "passi", vol: 0.38, durata: 0.1 },
    ],
  },
  {
    // La Via del tributo · mattina di gelo
    id: "s09",
    titolo: "Il basto vuoto",
    pagina: 6,
    durata: 12.8,
    didascalie: [
      { da: 0.4, a: 7.4, pagina: 6, testo: "Un basto solo suonava vuoto, e apparteneva a un mulo grande e grigio, fermo fuori fila, che guardava la breccia." },
      { da: 7.7, a: 9.5, pagina: 6, testo: "«Questo argine—»", chi: "rocco" },
      { da: 9.8, a: 11.3, pagina: 6, testo: "«Lo so,»", chi: "zara" },
    ],
    ambiente: { vento: 0.22, corrente: 0.1 },
    suoni: [
      { t: 0.5, nome: "legno", vol: 0.5, durata: 0.5 },
      { t: 1.65, nome: "legno", vol: 0.6, durata: 0.5 },
      { t: 2.8, nome: "legno", vol: 0.5, durata: 0.5 },
      { t: 3.95, nome: "legno", vol: 0.6, durata: 0.5 },
      { t: 5.1, nome: "legno", vol: 0.5, durata: 0.5 },
      { t: 5.68, nome: "legno", vol: 0.3, durata: 0.9 },
    ],
  },
  {
    // L'argine, la pietra madre · giorno di gelo
    id: "s10",
    titolo: "Trema",
    pagina: 7,
    durata: 13.4,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 6.6, pagina: 7, testo: "Rocco appoggiò una nocca sulla pietra madre, quella accanto al vuoto." },
      { da: 6.9, a: 11.7, pagina: 7, testo: "La sentì tremare. Come trema una cosa che sta facendo del suo meglio e lo sa." },
    ],
    ambiente: { vento: 0.12, corrente: 0.25 },
    suoni: [
      { t: 3.69, nome: "sasso", vol: 0.55 },
      { t: 7, nome: "tuono-lontano", vol: 0.9 },
      { t: 9.09, nome: "tuono-lontano", vol: 0.6 },
    ],
  },
  {
    // L'argine, l'incastro · giorno di gelo
    id: "s11",
    titolo: "La più bella della cava",
    pagina: 8,
    durata: 14.8,
    didascalie: [
      { da: 0.4, a: 6, pagina: 8, testo: "Portarono la più bella della cava, squadrata, dritta, perfetta. L'incastro la sputò." },
      { da: 6.3, a: 9.1, pagina: 8, testo: "«Serve la chiave giusta,»", chi: "capocava" },
      { da: 9.4, a: 13.8, pagina: 8, testo: "«E la chiave giusta è nel fondo della conca, ormai.»", chi: "capocava" },
    ],
    ambiente: { vento: 0.2, corrente: 0.35 },
    suoni: [
      { t: 1.53, nome: "sasso", vol: 0.6 },
      { t: 1.98, nome: "asse", vol: 0.55, durata: 0.3 },
      { t: 2.91, nome: "sasso", vol: 0.6 },
      { t: 3.03, nome: "schizzo", vol: 0.8 },
      { t: 3.36, nome: "asse", vol: 0.55, durata: 0.3 },
      { t: 4.29, nome: "sasso", vol: 0.6 },
      { t: 4.41, nome: "schizzo", vol: 0.8 },
      { t: 4.84, nome: "asse", vol: 0.55, durata: 0.3 },
      { t: 5.89, nome: "schizzo", vol: 0.8 },
    ],
  },
  {
    // L'argine, l'incastro · giorno che cala
    id: "s12",
    titolo: "Serve storta",
    pagina: 9,
    durata: 16.4,
    didascalie: [
      { da: 0.4, a: 5.4, pagina: 9, testo: "Zara stava accovacciata davanti all'incastro vuoto, e lo leggeva senza fretta." },
      { da: 5.7, a: 7.7, pagina: 9, testo: "«Serve storta,»", chi: "zara" },
      { da: 8, a: 11.7, pagina: 9, testo: "«Storta di traverso. Storta così.»", chi: "zara" },
      { da: 12, a: 15.4, pagina: 9, testo: "E non indicò l'incastro. Indicò lui." },
    ],
    ambiente: { vento: 0.15, corrente: 0.4 },
  },
  {
    // La conca ferma, gelata · sera, fuochi lontani
    id: "s13",
    titolo: "Non si guardò",
    pagina: 10,
    durata: 17,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 7.6, pagina: 10, testo: "Quella sera Rocco passò davanti alla conca ferma, dove il gelo aveva tirato il suo specchio." },
      { da: 7.9, a: 14.6, pagina: 10, testo: "Non si guardò. Girò la testa dal lato di sempre, e l'abitudine gli sembrò pesante come una pietra portata per niente." },
    ],
    ambiente: { vento: 0.15, corrente: 0.25, notte: 0.6 },
    suoni: [
      { t: 0.2, nome: "passi", vol: 0.3, durata: 9.7 },
      { t: 1.4, nome: "tec", vol: 0.18 },
      { t: 8.7, nome: "asse", vol: 0.18, durata: 0.5 },
      { t: 12.15, nome: "asse", vol: 0.2, durata: 0.6 },
    ],
  },
  {
    // L'argine · notte, torce
    id: "s14",
    titolo: "Arrivò prima",
    pagina: 11,
    durata: 8.6,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 5.3, pagina: 10, testo: "La piena era data per mezzanotte." },
      { da: 5.6, a: 7.6, pagina: 11, testo: "Arrivò prima." },
    ],
    ambiente: { vento: 0.35, corrente: 0.6, notte: 1 },
    suoni: [
      { t: 2.7, nome: "tuono-lontano", vol: 0.8 },
      { t: 5.65, nome: "crack", vol: 0.9 },
      { t: 5.75, nome: "crollo", vol: 0.9 },
      { t: 6.8, nome: "schizzo", vol: 0.7 },
    ],
  },
  {
    // L'argine · notte, torce
    id: "s15",
    titolo: "Non bastava",
    pagina: 11,
    durata: 7.7,
    didascalie: [
      { da: 0.4, a: 3.5, pagina: 11, testo: "Qualcuno gridò della chiave. La chiave non c'era." },
    ],
    ambiente: { vento: 0.4, corrente: 0.85, notte: 1 },
    suoni: [
      { t: 0.2, nome: "passi", vol: 0.4, durata: 2.3, ritmo: 3.4 },
      { t: 1.2, nome: "fruscio", vol: 0.5, durata: 1 },
      { t: 2.16, nome: "stringe", vol: 0.6 },
      { t: 3.46, nome: "crack", vol: 0.8 },
      { t: 4.06, nome: "schizzo", vol: 0.7 },
    ],
  },
  {
    // La conca ferma, gelata · notte, torce
    id: "s16",
    titolo: "La girò verso",
    pagina: 12,
    durata: 17.8,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 6.7, pagina: 12, testo: "C'era lo specchio di ghiaccio, però. E stavolta Rocco non girò la testa." },
      { da: 7.8, a: 14.1, pagina: 12, testo: "Guardò il suo corno, storto dalla nascita, storto di traverso, esattamente come le chiavi dell'argine." },
    ],
    ambiente: { vento: 0.05, corrente: 0.08, notte: 1 },
    suoni: [
      { t: 2.6, nome: "asse", vol: 0.16, durata: 0.5 },
      { t: 8.7, nome: "tec", vol: 0.16 },
    ],
  },
  {
    // L'argine · notte, torce
    id: "s17",
    titolo: "Si mosse",
    pagina: 12,
    durata: 8.6,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 3.6, pagina: 12, testo: "«L'argine—»", chi: "rocco" },
      { da: 3.9, a: 7.6, pagina: 12, testo: "La frase la finì il corpo: si mosse." },
    ],
    ambiente: { vento: 0.4, corrente: 0.85, notte: 1 },
    suoni: [
      { t: 3.2, nome: "passi", vol: 0.6, durata: 4 },
    ],
  },
  {
    // La breccia · notte, torce
    id: "s18",
    titolo: "Morse la pietra",
    pagina: 13,
    durata: 18,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 7.2, pagina: 13, testo: "Entrò nella breccia come si entra in un guado: una nocca prima, sulla pietra madre. Poi tutto." },
      { da: 7.5, a: 12.8, pagina: 13, testo: "E il corno, il corno storto di una vita, agganciato di traverso nell'incastro." },
      { da: 14.6, a: 17, pagina: 13, testo: "Morse la pietra. Tenne." },
    ],
    ambiente: { vento: 0.3, corrente: 0.9, notte: 1 },
    suoni: [
      { t: 0.3, nome: "guado", vol: 0.6 },
      { t: 1.5, nome: "guado", vol: 0.7 },
      { t: 2.8, nome: "guado", vol: 0.7 },
      { t: 4, nome: "guado", vol: 0.8 },
      { t: 5.3, nome: "schizzo", vol: 0.8 },
      { t: 12.5, nome: "asse", vol: 0.6, durata: 0.5 },
      { t: 14.55, nome: "crack", vol: 0.75 },
      { t: 14.57, nome: "sasso", vol: 1 },
      { t: 14.6, nome: "tuono-lontano", vol: 1 },
    ],
  },
  {
    // La breccia, poi le torri delle vedette · notte, torce
    id: "s19",
    titolo: "Di torre in torre",
    pagina: 13,
    durata: 10.2,
    didascalie: [
      { da: 0.4, a: 4.6, pagina: 13, testo: "L'acqua lo prese in pieno e trovò un rinoceronte dappertutto." },
      { da: 4.9, a: 6.6, pagina: 13, testo: "«TIENE!»", chi: "gente" },
    ],
    ambiente: { vento: 0.35, corrente: 0.75, notte: 1 },
    suoni: [
      { t: 0.2, nome: "schizzo", vol: 1 },
      { t: 0.9, nome: "schizzo", vol: 0.8 },
      { t: 4.36, nome: "galoppo", vol: 0.35, durata: 2.6, ritmo: 2 },
    ],
  },
  {
    // La breccia · notte, torce
    id: "s20",
    titolo: "Era esattamente il piano",
    pagina: 14,
    durata: 15.3,
    didascalie: [
      { da: 0.4, a: 3.2, pagina: 14, testo: "«Fermo il grosso! Leghiamo noi!»", chi: "riccio" },
      { da: 3.5, a: 7.5, pagina: 14, testo: "E stavolta nessuno rise, perché era esattamente il piano." },
      { da: 7.8, a: 12.1, pagina: 14, testo: "Fagotto arrivò con le corde sbagliate, che per una volta erano quelle giuste." },
    ],
    ambiente: { vento: 0.25, corrente: 0.6, notte: 1 },
    suoni: [
      { t: 0.7, nome: "stringe", vol: 0.5 },
      { t: 1.9, nome: "sasso", vol: 0.5 },
      { t: 3.4, nome: "stringe", vol: 0.45 },
      { t: 5, nome: "sasso", vol: 0.55 },
      { t: 6.6, nome: "stringe", vol: 0.45 },
      { t: 7.05, nome: "passi", vol: 0.3, durata: 1.4, ritmo: 3 },
      { t: 11.12, nome: "stringe", vol: 0.55 },
    ],
  },
  {
    // La breccia · notte fonda
    id: "s21",
    titolo: "Reggo",
    pagina: 14,
    durata: 14.5,
    didascalie: [
      { da: 0.4, a: 4.8, pagina: 14, testo: "La notte fu lunga come sono lunghe le notti tenute da uno solo." },
      { da: 5.1, a: 6.6, pagina: 14, testo: "«Reggo—»", chi: "rocco" },
      { da: 6.9, a: 8.4, pagina: 14, testo: "«Ancora—»", chi: "rocco" },
      { da: 8.7, a: 12, pagina: 14, testo: "Le frasi intere se l'era portate via l'acqua." },
    ],
    ambiente: { vento: 0.15, corrente: 0.45, notte: 1 },
    suoni: [
      { t: 0.8, nome: "soffio", vol: 0.6, durata: 1 },
      { t: 6.25, nome: "soffio", vol: 0.9, durata: 1.1 },
      { t: 8.15, nome: "soffio", vol: 0.9, durata: 1.4 },
      { t: 10.6, nome: "soffio", vol: 0.6, durata: 1.3 },
    ],
  },
  {
    // La breccia, l'incastro · notte fonda
    id: "s22",
    titolo: "Un dito",
    pagina: 14,
    durata: 20.5,
    didascalie: [
      { da: 0.4, a: 4.2, pagina: 14, testo: "A metà notte il corno slittò nell'incastro. Un dito." },
      { da: 4.5, a: 8.6, pagina: 14, testo: "E la Conca intera, per quel dito, smise di respirare." },
      { da: 11.5, a: 16.6, pagina: 14, testo: "Poi lo storto rimorse la pietra, e la notte riprese da dove si era fermata." },
    ],
    ambiente: { vento: 0.04, corrente: 0.16, notte: 1 },
    suoni: [
      { t: 2.02, nome: "asse", vol: 0.9, durata: 0.4 },
      { t: 2.07, nome: "scheggia", vol: 0.5 },
      { t: 11.25, nome: "crack", vol: 0.6 },
      { t: 11.27, nome: "sasso", vol: 1 },
      { t: 13, nome: "soffio", vol: 0.8, durata: 1.4 },
    ],
  },
  {
    // Un luogo vecchio, lontano · notte, neve
    id: "s23",
    titolo: "Una tigre bianca",
    pagina: 15,
    durata: 15.5,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2, a: 6.7, pagina: 15, testo: "Molto lontano da lì, una tigre bianca si fermò a metà d'un nodo." },
      { da: 7, a: 12.1, pagina: 15, testo: "Alzò il muso verso nord, senza sapere perché. Poi finì il nodo, e riprese la strada." },
    ],
    ambiente: { vento: 0.5, notte: 1 },
    suoni: [
      { t: 1.2, nome: "stringe", vol: 0.3 },
      { t: 10.08, nome: "stringe", vol: 0.45 },
    ],
  },
  {
    // L'argine · notte, verso il chiaro
    id: "s24",
    titolo: "Non chiedete",
    pagina: 15,
    durata: 13.3,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2, a: 7.4, pagina: 15, testo: "E dal buio, sull'argine, tornò un suono: il basto. Non suonava più vuoto." },
      { da: 7.7, a: 9.9, pagina: 15, testo: "«Non chiedete,»", chi: "mulo" },
      { da: 10.2, a: 12.3, pagina: 15, testo: "Nessuno chiese." },
    ],
    ambiente: { vento: 0.15, corrente: 0.35, notte: 1 },
    suoni: [
      { t: 0.6, nome: "passi", vol: 0.35, durata: 4.63, ritmo: 1.5 },
      { t: 1, nome: "legno", vol: 0.4, durata: 0.8 },
      { t: 2.6, nome: "legno", vol: 0.5, durata: 0.8 },
      { t: 4.73, nome: "legno", vol: 0.6, durata: 0.9 },
      { t: 6.23, nome: "sasso", vol: 0.8 },
      { t: 6.83, nome: "sasso", vol: 0.9 },
      { t: 7.53, nome: "sasso", vol: 0.8 },
    ],
  },
  {
    // L'argine · alba
    id: "s25",
    titolo: "L'argine intero",
    pagina: 16,
    durata: 12.7,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 6, pagina: 16, testo: "L'alba trovò l'argine intero e un rinoceronte murato a metà." },
      { da: 7.1, a: 10.5, pagina: 16, testo: "Lo tirarono fuori a corde, un fianco alla volta." },
    ],
    ambiente: { vento: 0.12, corrente: 0.22 },
    suoni: [
      { t: 7.8, nome: "stringe", vol: 0.5 },
      { t: 8.6, nome: "schizzo", vol: 0.4 },
      { t: 10, nome: "stringe", vol: 0.55 },
      { t: 11, nome: "guado", vol: 0.5 },
    ],
  },
  {
    // L'argine · alba
    id: "s26",
    titolo: "Ha un nome",
    pagina: 16,
    durata: 9.4,
    didascalie: [
      { da: 0.4, a: 4.8, pagina: 16, testo: "«Noi della Conca sapevamo la forza che serviva,»", chi: "leonessa" },
      { da: 5.1, a: 8.3, pagina: 16, testo: "«Ha un nome. E un corno storto.»", chi: "leonessa" },
    ],
    ambiente: { vento: 0.1, corrente: 0.12 },
  },
  {
    // La Via del tributo · alba
    id: "s27",
    titolo: "Una spina nel piede",
    pagina: 16,
    durata: 7.8,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 3.9, pagina: 16, testo: "«La mia parola,»", chi: "giurato" },
      { da: 4.2, a: 6.8, pagina: 16, testo: "«l'hanno spesa male.»", chi: "giurato" },
    ],
    ambiente: { vento: 0.2, corrente: 0.15 },
    suoni: [
      { t: 1.5, nome: "stringe", vol: 0.3 },
      { t: 6.98, nome: "passi", vol: 0.4, durata: 0.1 },
    ],
  },
  {
    // L'argine, la pietra madre · mattino bianco
    id: "s28",
    titolo: "Il dente del forestiero",
    pagina: 17,
    durata: 16.1,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 7.2, pagina: 17, testo: "Murarono la chiave nuova intorno al segno, perché il segno non si poteva togliere." },
      { da: 7.5, a: 12.5, pagina: 17, testo: "E il nome, col tempo, l'argine se lo prese da solo: il dente del forestiero." },
    ],
    ambiente: { vento: 0.15, corrente: 0.15 },
    suoni: [
      { t: 1.1, nome: "sasso", vol: 0.4 },
      { t: 2.3, nome: "sasso", vol: 0.4 },
      { t: 5.27, nome: "fruscio", vol: 0.3, durata: 1 },
      { t: 8, nome: "stringe", vol: 0.35 },
    ],
  },
  {
    // L'argine, da lontano · mattino bianco
    id: "s29",
    titolo: "Non girò la testa",
    pagina: 17,
    durata: 11,
    didascalie: [
      { da: 0.4, a: 4.1, pagina: 17, testo: "Rocco lo guardò da lontano, e non girò la testa." },
    ],
    ambiente: { vento: 0.15, corrente: 0.22 },
  },
  {
    // L'argine · mattino bianco
    id: "s30",
    titolo: "Coda",
    pagina: 17,
    durata: 7,
    entrata: { tipo: "dissolvenza", durata: 2 },
    solo: "episodio",
    titoli: [
      {
        solo: "episodio",
        da: 0.4,
        a: 6.9,
        righe: [
          { testo: "Rocco & Zara", corpo: 104, y: 330, peso: 500 },
          { testo: "ep07 — La breccia", corpo: 46, y: 410 },
          { testo: "continua in ep08 — Le Pietre Incise", corpo: 30, y: 490, corsivo: true },
        ],
      },
    ],
    ambiente: { vento: 0.15, corrente: 0.2 },
  },
];

export const EP07: Episodio = {
  id: "ep07",
  titolo: "La breccia",
  prosa: "saga/prosa/ep07.md",
  sfondo: "#1d1b17",
  inquadrature: SCENE,
};

export default EP07;
