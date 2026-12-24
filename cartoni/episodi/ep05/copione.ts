// cartoni/episodi/ep05/copione.ts — «Il regno dei giuramenti», il copione del cartone.
//
// Le scene e le parole sono quelle di adattamento.md (approvato da Ray): una riga detta, una didascalia, stessi id.
// Le immagini stanno in cel/<scena>.ts (docs/CEL.md). I tempi seguono le riprese in voce/; entrate, pause, ambiente
// e suoni di partenza vengono dalle tabelle dell'adattamento e li rifinisce chi gira l'episodio, mai le parole.

import type { Episodio, Inquadratura } from "../../motore/montaggio";

const SCENE: Inquadratura[] = [
  {
    // La valle della Conca · mattino, foschia
    id: "s01",
    titolo: "Il ruggito",
    pagina: 1,
    durata: 16.9,
    titoli: [
      {
        solo: "episodio",
        da: 0.5,
        a: 5.4,
        righe: [
          { testo: "Rocco & Zara", corpo: 136, y: 440, peso: 500 },
          { testo: "le Terre Annodate", corpo: 40, y: 512, spaziatura: 6, corsivo: true },
          { testo: "ep05 — Il regno dei giuramenti", corpo: 54, y: 620 },
        ],
      },
    ],
    didascalie: [
      { da: 5.7, a: 9.3, pagina: 1, testo: "Il ruggito arrivò mezza giornata prima della città." },
      { da: 9.6, a: 15.9, pagina: 1, testo: "Rocco lo sentì nelle zampe prima che nelle orecchie, e pensò: acqua che cade. Tanta. Da tanto." },
    ],
    ambiente: { vento: 0.2, corrente: 0.14 },
    suoni: [
      { t: 4, nome: "passi", durata: 3.2, vol: 0.3 },
    ],
  },
  {
    // Forterocca, le conche · giorno
    id: "s02",
    titolo: "Forterocca",
    pagina: 1,
    durata: 17.5,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 9.5, pagina: 1, testo: "Poi la valle si aprì e Forterocca fu lì: case di pietra strette intorno alle conche, dove il fiume saltava di vasca in vasca." },
      { da: 9.8, a: 16.5, pagina: 1, testo: "Con quel rumore addosso le frasi lunghe non arrivano a riva: la gente parlava forte, e corto." },
    ],
    ambiente: { vento: 0.2, corrente: 0.42 },
    suoni: [
      { t: 1.2, nome: "stormo", vol: 0.2 },
    ],
  },
  {
    // La porta della Conca · giorno
    id: "s03",
    titolo: "Una voce nella fila",
    pagina: 2,
    durata: 16.8,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 7.3, pagina: 2, testo: "Alla porta c'era fila, e nella fila una voce. Una voce pulita, senza spigoli." },
      { da: 7.6, a: 10.3, pagina: 2, testo: "«per il bene della Conca»", chi: "tasso" },
      { da: 10.6, a: 15.8, pagina: 2, testo: "Era un tasso impeccabile, che ascoltava tutti e non guardava nessuno." },
    ],
    ambiente: { vento: 0.2, corrente: 0.16 },
    suoni: [
      { t: 8.4, nome: "passi", durata: 1.9, vol: 0.22 },
    ],
  },
  {
    // La porta della Conca · giorno
    id: "s04",
    titolo: "Questa la porto io",
    pagina: 2,
    durata: 6.8,
    didascalie: [
      { da: 0.4, a: 2.4, pagina: 2, testo: "«Questa la porto io,»", chi: "rocco" },
      { da: 2.7, a: 5.6, pagina: 2, testo: "Zara lo guardò. Non disse di no." },
    ],
    ambiente: { vento: 0.2, corrente: 0.14 },
  },
  {
    // Forterocca, la piazza · giorno
    id: "s05",
    titolo: "I nodi addosso",
    pagina: 3,
    durata: 13,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 8.4, pagina: 3, testo: "Dentro, Forterocca portava i suoi nodi addosso: ai polsi, alle porte, sul palo alto della piazza." },
      { da: 8.7, a: 12, pagina: 3, testo: "Ogni nodo una parola data, e si vedeva." },
    ],
    ambiente: { vento: 0.32, corrente: 0.16 },
    suoni: [
      { t: 1.4, nome: "tec", vol: 0.22 },
      { t: 5.69, nome: "tec", vol: 0.3 },
      { t: 6.79, nome: "legno", vol: 0.25, durata: 1 },
    ],
  },
  {
    // La porta della Conca, da dentro · giorno
    id: "s06",
    titolo: "L'orso alla porta",
    pagina: 3,
    durata: 12.2,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 3.8, pagina: 3, testo: "«Forestieri,»", chi: "giurato" },
      { da: 4.1, a: 8.8, pagina: 3, testo: "«Qui non si giura con chi passa. Chi vuole restare, dà.»", chi: "giurato" },
      { da: 9.1, a: 11.2, pagina: 3, testo: "«Chi dà, vale.»", chi: "giurato" },
    ],
    ambiente: { vento: 0.2, corrente: 0.14 },
    suoni: [
      { t: 0.2, nome: "passi", durata: 1.7, vol: 0.55 },
    ],
  },
  {
    // Il mercato delle conche · giorno
    id: "s07",
    titolo: "Un professionista",
    pagina: 4,
    durata: 17.8,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 8.7, pagina: 4, testo: "Al mercato, Rocco vide due che non davano niente. Una gazza, su un tetto. Un ratto, sotto, che parlava fitto." },
      { da: 9, a: 11.6, pagina: 4, testo: "«un professionista come me—»", chi: "sorcio" },
      { da: 11.9, a: 16.8, pagina: 4, testo: "Si guardava intorno di continuo, che è il modo più sicuro per farsi notare." },
    ],
    ambiente: { vento: 0.2, corrente: 0.14 },
    suoni: [
      { t: 5.15, nome: "luccichio", vol: 0.4 },
      { t: 11.07, nome: "fruscio", vol: 0.4 },
      { t: 13.86, nome: "luccichio", vol: 0.3 },
    ],
  },
  {
    // Il mercato delle conche · giorno
    id: "s08",
    titolo: "Gente che passa",
    pagina: 4,
    durata: 6.8,
    didascalie: [
      { da: 0.4, a: 5.7, pagina: 4, testo: "E poco più in là, fermo senza motivo, il tasso impeccabile ascoltava." },
    ],
    ambiente: { vento: 0.2, corrente: 0.14 },
    suoni: [
      { t: 0.2, nome: "passi", durata: 5, vol: 0.3 },
    ],
  },
  {
    // Il molo delle conche · giorno
    id: "s09",
    titolo: "Voleva dare",
    pagina: 5,
    durata: 10,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 5.1, pagina: 5, testo: "C'era da dare, e Rocco voleva dare." },
      { da: 5.4, a: 9, pagina: 5, testo: "Piano, si disse. Mezzo di me. Un quarto di me." },
    ],
    ambiente: { vento: 0.15, corrente: 0.2, lago: 0.2 },
    suoni: [
      { t: 3.07, nome: "toc", vol: 0.5 },
      { t: 3.32, nome: "legno", vol: 0.6, durata: 1.3 },
      { t: 3.72, nome: "asse", vol: 0.35 },
      { t: 6.58, nome: "soffio", vol: 0.6, durata: 0.6 },
      { t: 7.63, nome: "schizzo", vol: 0.35 },
    ],
  },
  {
    // Il molo delle conche · giorno
    id: "s10",
    titolo: "La nocca",
    pagina: 5,
    durata: 12.8,
    didascalie: [
      { da: 0.4, a: 6.4, pagina: 5, testo: "Fu lì che gli venne il gesto: prima di spingere, appoggiare una nocca sola. Sentire quanto regge la cosa." },
      { da: 6.7, a: 10.7, pagina: 5, testo: "Con la nocca davanti, il mondo si rompeva meno." },
    ],
    ambiente: { vento: 0.15, corrente: 0.12, lago: 0.2 },
    suoni: [
      { t: 3.4, nome: "toc", vol: 0.45 },
      { t: 5.34, nome: "fruscio", vol: 0.35 },
    ],
  },
  {
    // Il molo delle conche · giorno
    id: "s11",
    titolo: "Grande",
    pagina: 6,
    durata: 16.5,
    didascalie: [
      { da: 0.4, a: 7.4, pagina: 6, testo: "La Leonessa civica passò in rassegna il molo, col passo di chi il comune se lo porta sulle spalle e non lo dice." },
      { da: 7.7, a: 9.5, pagina: 6, testo: "«Grande,»", chi: "leonessa" },
      { da: 9.8, a: 15.5, pagina: 6, testo: "«Noi della Conca non abbiamo muri da spingere. Abbiamo pesi da capire.»", chi: "leonessa" },
    ],
    ambiente: { vento: 0.15, corrente: 0.18, lago: 0.2 },
    suoni: [
      { t: 0, nome: "passi", durata: 5, vol: 0.28 },
    ],
  },
  {
    // Il molo delle conche · giorno
    id: "s12",
    titolo: "La nocca dimenticata",
    pagina: 7,
    durata: 11.9,
    didascalie: [
      { da: 0.4, a: 4.9, pagina: 7, testo: "Il guaio successe al cambio dell'acqua. Un palo dell'impalcatura cedeva." },
      { da: 5.2, a: 10.1, pagina: 7, testo: "Rocco vide il palo, vide la fatica. E la nocca, la nocca se la dimenticò." },
    ],
    ambiente: { vento: 0.15, corrente: 0.24, lago: 0.2 },
    suoni: [
      { t: 0.3, nome: "guado", vol: 0.3 },
      { t: 2.56, nome: "legno", vol: 0.65, durata: 1.7 },
      { t: 6.6, nome: "legno", vol: 0.45, durata: 1.4 },
      { t: 8.52, nome: "passi", durata: 1.7, vol: 0.5 },
    ],
  },
  {
    // Il molo delle conche · giorno
    id: "s13",
    titolo: "Il molo si siede",
    pagina: 7,
    durata: 14.6,
    didascalie: [
      { da: 0.4, a: 4.5, pagina: 7, testo: "L'impalcatura fece un verso lungo, di legno che cambia idea." },
      { da: 4.8, a: 10, pagina: 7, testo: "Poi il molo delle conche sedette in acqua, con calma, come chi ha finito il turno." },
    ],
    ambiente: { vento: 0.15, corrente: 0.2, lago: 0.2 },
    suoni: [
      { t: 0.3, nome: "legno", vol: 0.8, durata: 3.6 },
      { t: 5.7, nome: "crollo", vol: 0.7 },
      { t: 7.59, nome: "schizzo", vol: 0.8 },
      { t: 9.64, nome: "schizzo", vol: 0.4 },
    ],
  },
  {
    // L'acqua bassa delle conche · giorno
    id: "s14",
    titolo: "Volevo",
    pagina: 8,
    durata: 12.4,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 3.3, pagina: 8, testo: "«Scusa,»", chi: "rocco" },
      { da: 3.6, a: 5.1, pagina: 8, testo: "«Volevo—»", chi: "rocco" },
      { da: 5.4, a: 9.7, pagina: 8, testo: "Voleva aiutare. Aveva aiutato il molo a sedersi." },
    ],
    ambiente: { vento: 0.15, corrente: 0.12, lago: 0.2 },
    suoni: [
      { t: 0.8, nome: "guado", vol: 0.25 },
      { t: 6.92, nome: "toc", vol: 0.2 },
    ],
  },
  {
    // Il molo rotto, in disparte · pomeriggio
    id: "s15",
    titolo: "Contare i danni",
    pagina: 9,
    durata: 14,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 6.8, pagina: 9, testo: "Lo fecero uscire dall'acqua senza dirgli niente, che è il modo peggiore." },
      { da: 7.1, a: 12, pagina: 9, testo: "Zara il suo regno l'ha attraversato a nodi, pensò. Io ci ho fatto sedere un molo dentro." },
    ],
    ambiente: { vento: 0.15, corrente: 0.12, lago: 0.2 },
  },
  {
    // Il muretto del molo · pomeriggio
    id: "s16",
    titolo: "Alla distanza giusta",
    pagina: 10,
    durata: 23,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 7.1, pagina: 10, testo: "Zara gli si mise accanto, sul muretto. Non subito vicina: alla distanza giusta." },
      { da: 7.4, a: 10.2, pagina: 10, testo: "«Rompere è dare al contrario,»", chi: "zara" },
      { da: 10.5, a: 15.2, pagina: 10, testo: "«Qui contano quello che dai. Conteranno anche questo.»", chi: "zara" },
      { da: 15.5, a: 22, pagina: 10, testo: "Non era consolazione. Era un conto. E a Rocco i conti facevano meno paura delle carezze." },
    ],
    ambiente: { vento: 0.15, corrente: 0.12, lago: 0.2 },
    suoni: [
      { t: 1.2, nome: "passi", durata: 3.7, vol: 0.12 },
    ],
  },
  {
    // Il molo rotto · tramonto
    id: "s17",
    titolo: "Ripara",
    pagina: 11,
    durata: 16,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 6, pagina: 11, testo: "«Noi della Conca non buttiamo la forza,»", chi: "leonessa" },
      { da: 6.3, a: 9.6, pagina: 11, testo: "«La mettiamo alla prova al contrario.»", chi: "leonessa" },
      { da: 9.9, a: 11.7, pagina: 11, testo: "«Ripara.»", chi: "leonessa" },
      { da: 12, a: 15, pagina: 11, testo: "«Io? Ma io—»", chi: "rocco" },
    ],
    ambiente: { vento: 0.15, corrente: 0.13, lago: 0.2 },
    suoni: [
      { t: 0, nome: "passi", durata: 2.2, vol: 0.28 },
      { t: 11.48, nome: "guado", vol: 0.25 },
    ],
  },
  {
    // Il molo rotto · tramonto
    id: "s18",
    titolo: "Solo fermo",
    pagina: 11,
    durata: 17.2,
    didascalie: [
      { da: 0.4, a: 5, pagina: 11, testo: "«Non serve la tua spinta. Serve la tua pazienza.»", chi: "leonessa" },
      { da: 5.3, a: 12.4, pagina: 11, testo: "«Il palo maestro va tenuto fermo mezza giornata, mentre si lega. Fermo. Solo fermo.»", chi: "leonessa" },
      { da: 12.7, a: 16.2, pagina: 11, testo: "«Vediamo se il grande sa fare il minimo.»", chi: "leonessa" },
    ],
    ambiente: { vento: 0.15, corrente: 0.13, lago: 0.2 },
  },
  {
    // La porta della Conca, poi il molo · alba
    id: "s19",
    titolo: "La voce pulita",
    pagina: 12,
    durata: 16.5,
    entrata: { tipo: "nero", durata: 2.6 },
    didascalie: [
      { da: 1.6, a: 4.3, pagina: 12, testo: "«Per il bene della Conca,»", chi: "tasso" },
      { da: 4.6, a: 11.4, pagina: 12, testo: "«Qualcuno dovrebbe pur tenere d'occhio i forestieri. Mi offro. Volontario, s'intende.»", chi: "tasso" },
      { da: 11.7, a: 15.5, pagina: 12, testo: "Rocco la sentì, e non seppe dire perché gli mise freddo." },
    ],
    ambiente: { vento: 0.25, corrente: 0.12 },
    suoni: [
      { t: 14.06, nome: "soffio", vol: 0.3, durata: 1.4 },
    ],
  },
  {
    // Il molo delle conche · dall'alba al sole alto
    id: "s20",
    titolo: "Fermo il grosso",
    pagina: 13,
    durata: 18.6,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 5.5, pagina: 13, testo: "Rocco ci mise la spalla, poi la fronte, poi tutto." },
      { da: 5.8, a: 8.6, pagina: 13, testo: "«Fermo il grosso! Leghiamo noi!»", chi: "riccio" },
      { da: 8.9, a: 15.3, pagina: 13, testo: "E Rocco stette. Contava le legature come si contano i respiri, e non si mosse d'un pelo." },
    ],
    ambiente: { vento: 0.15, corrente: 0.24, lago: 0.2 },
    suoni: [
      { t: 3.6, nome: "toc", vol: 0.45 },
      { t: 5.2, nome: "stringe", vol: 0.45 },
      { t: 8.26, nome: "stringe", vol: 0.5 },
      { t: 10.79, nome: "stringe", vol: 0.35 },
      { t: 13.02, nome: "stringe", vol: 0.35 },
      { t: 15.04, nome: "fiato", vol: 0.5 },
      { t: 16.64, nome: "stringe", vol: 0.45 },
    ],
  },
  {
    // Il molo delle conche · sole alto
    id: "s21",
    titolo: "Vediamo per cosa",
    pagina: 13,
    durata: 16.2,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 4.6, pagina: 13, testo: "«Grande e basta,»", chi: "leonessa" },
      { da: 4.9, a: 9.8, pagina: 13, testo: "Rocco, per la prima volta da che aveva un corno, non abbassò la testa." },
      { da: 10.1, a: 11.6, pagina: 13, testo: "«Grande,»", chi: "rocco" },
      { da: 11.9, a: 13.9, pagina: 13, testo: "«Vediamo per cosa.»", chi: "rocco" },
    ],
    ambiente: { vento: 0.15, corrente: 0.13, lago: 0.2 },
    suoni: [
      { t: 0, nome: "passi", durata: 1.6, vol: 0.25 },
    ],
  },
  {
    // Il molo delle conche · pomeriggio
    id: "s22",
    titolo: "Prova",
    pagina: 14,
    durata: 12.5,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 3.9, pagina: 14, testo: "«Prova!»", chi: "riccio" },
      { da: 4.2, a: 9.1, pagina: 14, testo: "E Rocco non spinse. Appoggiò una nocca sola sul palo maestro." },
      { da: 9.4, a: 11.5, pagina: 14, testo: "Il molo tenne." },
    ],
    ambiente: { vento: 0.15, corrente: 0.1, lago: 0.2 },
    suoni: [
      { t: 6.41, nome: "toc", vol: 0.65 },
      { t: 8.8, nome: "legno", vol: 0.25, durata: 0.8 },
    ],
  },
  {
    // Il molo delle conche · pomeriggio
    id: "s23",
    titolo: "Il danno è reso",
    pagina: 14,
    durata: 10.6,
    didascalie: [
      { da: 0.4, a: 4.2, pagina: 14, testo: "«Il comune registra: il danno è reso,»", chi: "leonessa" },
      { da: 4.5, a: 7.1, pagina: 14, testo: "«Reso non è giurato.»", chi: "leonessa" },
    ],
    ambiente: { vento: 0.15, corrente: 0.13, lago: 0.2 },
  },
  {
    // Il molo delle conche · sera
    id: "s24",
    titolo: "Per oggi poteva bastare",
    pagina: 15,
    durata: 16.9,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 8.9, pagina: 15, testo: "La sera il molo lavorava già, e nessuno ci pensava più: il complimento più grande che si possa fare a un molo." },
      { da: 9.2, a: 12.8, pagina: 15, testo: "Non mi hanno preso, pensò. Però mi hanno usato bene." },
      { da: 13.1, a: 15.9, pagina: 15, testo: "E scoprì che, per oggi, poteva bastare." },
    ],
    ambiente: { vento: 0.15, corrente: 0.1, lago: 0.2, notte: 0.3 },
    suoni: [
      { t: 0, nome: "passi", durata: 9, vol: 0.2 },
    ],
  },
  {
    // La riva della conca · sera
    id: "s25",
    titolo: "Due",
    pagina: 15,
    durata: 16.2,
    entrata: { tipo: "dissolvenza", durata: 1.5 },
    didascalie: [
      { da: 1.8, a: 7.1, pagina: 15, testo: "Poi, siccome nessuno guardava, spinse un sassolino piatto sull'acqua, con la nocca." },
      { da: 7.4, a: 11.6, pagina: 15, testo: "Due, decise Rocco, era un buon inizio, per uno della sua stazza." },
    ],
    ambiente: { vento: 0.1, corrente: 0.07, lago: 0.3, notte: 0.4 },
    suoni: [
      { t: 5.37, nome: "toc", vol: 0.3 },
      { t: 5.99, nome: "sasso", vol: 0.4 },
      { t: 6.49, nome: "sasso", vol: 0.32 },
      { t: 6.88, nome: "schizzo", vol: 0.25 },
    ],
  },
  {
    // Il molo delle conche · notte, luna
    id: "s26",
    titolo: "La fronte sul palo",
    pagina: 16,
    durata: 18.4,
    entrata: { tipo: "dissolvenza", durata: 2 },
    didascalie: [
      { da: 2.3, a: 6.6, pagina: 16, testo: "La luna salì sopra il ruggito, che di notte sembrava più largo." },
      { da: 6.9, a: 10.3, pagina: 16, testo: "Rocco passò dal molo un'ultima volta, da solo." },
      { da: 10.6, a: 15.4, pagina: 16, testo: "Poi raggiunse Zara, e non disse niente della fronte, e lei non chiese." },
    ],
    ambiente: { vento: 0.12, corrente: 0.24, notte: 0.7 },
    suoni: [
      { t: 8.4, nome: "toc", vol: 0.2 },
      { t: 9.59, nome: "fiato", vol: 0.35 },
    ],
  },
  {
    // Il molo delle conche · notte, luna
    id: "s27",
    titolo: "Coda",
    pagina: 16,
    durata: 7,
    solo: "episodio",
    titoli: [
      {
        solo: "episodio",
        da: 0.4,
        a: 6.9,
        righe: [
          { testo: "Rocco & Zara", corpo: 104, y: 330, peso: 500 },
          { testo: "ep05 — Il regno dei giuramenti", corpo: 46, y: 410 },
          { testo: "continua in ep06 — L'equivoco che rotola", corpo: 30, y: 490, corsivo: true },
        ],
      },
    ],
    ambiente: { vento: 0.12, corrente: 0.16, notte: 0.7 },
  },
];

export const EP05: Episodio = {
  id: "ep05",
  titolo: "Il regno dei giuramenti",
  prosa: "saga/prosa/ep05.md",
  sfondo: "#1d1b17",
  inquadrature: SCENE,
};

export default EP05;
