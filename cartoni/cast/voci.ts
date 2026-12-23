// cartoni/cast/voci.ts — come parlano i personaggi.
//
// Ogni personaggio ha una VOCE registrata (il cast è in cartoni/voce/voce.json:
// una voce per ruolo, scelta da Ray e poi tenuta): dice le sue battute vere.
// Qui c'è il suo PROFILO, che serve a due cose:
//  - il posto nel missaggio delle sue battute registrate: volume, stereo, e
//    l'eco di chi parla da un ricordo;
//  - il GRAMMELOT, il ripiego per le battute non ancora registrate: una lingua
//    inventata fatta del ritmo, delle vocali e della melodia della battuta vera
//    (come Pingu), suonata da cartoni/audio/grammelot.ts coi numeri del profilo
//    (altezza, passo delle sillabe, grandezza del tratto vocale, aria, grana,
//    l'alfabeto delle consonanti). Cambiare un grammelot = cambiare questi numeri.

import type { ProfiloVoce } from "../motore/voce";

export type { ProfiloVoce };

// Alfabeti: una lettera = un suono del grammelot (vedi grammelot.ts):
//   m n = nasali · b d g = occlusive sonore · p t k = occlusive sorde
//   l w = approssimanti · r = vibrata · s x (sc) f h v = fricative · "" = nessuna

/**
 * Rocco (saga/bible/rocco.md, «Voce»): il grande goffo, gentile; esita prima
 * di osare, frasi semplici che atterrano. Basso e morbido, tutto labbra e nasi,
 * e spesso un piccolo "mh" prima di parlare.
 */
const ROCCO: ProfiloVoce = {
  id: "rocco",
  nome: "Rocco",
  f0: 110,
  estensione: 5,
  ritmo: 3.1,
  formanti: 0.8,
  soffio: 0.3,
  grana: 0.35,
  alfabeto: { nessuno: "h", labiale: "mb", nasale: "n", occlusiva: "bdg", fricativa: "vh", liquida: "lw", vibrante: "l" },
  pause: { virgola: 0.3, punto: 0.45 },
  finale: 1.5,
  esita: 0.6,
  vol: 1,
  pan: 0.08,
};

/**
 * Zara (saga/bible/zara.md, «Voce»): giovane tigre, orgogliosa e pungente,
 * diretta, asciutta. Veloce e chiara, a scatti; la melodia salta, le frasi
 * finiscono corte.
 */
const ZARA: ProfiloVoce = {
  id: "zara",
  nome: "Zara",
  f0: 262,
  estensione: 7,
  ritmo: 4.4,
  formanti: 1.2,
  soffio: 0.35,
  grana: 0.25,
  alfabeto: { nessuno: "", labiale: "pb", nasale: "n", occlusiva: "tdk", fricativa: "sf", liquida: "l", vibrante: "r" },
  pause: { virgola: 0.2, punto: 0.35 },
  finale: 1.2,
  vol: 0.92,
  pan: -0.08,
};

/**
 * Cècca, la gazza (saga/bible/comprimari/cecca.md): rapida, pettegola, si
 * interrompe da sola. Chiacchiera fitta, ruvida, a colpi di becco.
 */
const CECCA: ProfiloVoce = {
  id: "cecca",
  nome: "Cècca",
  f0: 430,
  estensione: 8,
  ritmo: 6.2,
  formanti: 1.4,
  soffio: 0.25,
  grana: 0.75,
  alfabeto: { nessuno: "k", labiale: "p", nasale: "n", occlusiva: "kt", fricativa: "xs", liquida: "r", vibrante: "r" },
  pause: { virgola: 0.12, punto: 0.25 },
  finale: 1.1,
  vol: 0.8,
  pan: -0.2,
};

/** Il fratello di Zara, nel ricordo (ep01 p.4): più grave, lontano, con l'eco. */
const FRATELLO: ProfiloVoce = {
  id: "fratello",
  nome: "il fratello di Zara",
  f0: 150,
  estensione: 4,
  ritmo: 3.4,
  formanti: 1.02,
  soffio: 0.45,
  grana: 0.2,
  alfabeto: { nessuno: "", labiale: "mb", nasale: "n", occlusiva: "td", fricativa: "sh", liquida: "l", vibrante: "r" },
  pause: { virgola: 0.28, punto: 0.4 },
  eco: 0.6,
  vol: 0.6,
};

/**
 * Brénta, la lontra barcaiola (saga/bible/comprimari/traghettatrice-delle-rive.md,
 * «Voce»): concreta, calda, proverbiale; la frase cammina col lavoro, spezzata
 * dai gesti, verbi davanti. Adulta, media, rotonda.
 */
const BRENTA: ProfiloVoce = {
  id: "brenta",
  nome: "Brénta",
  f0: 205,
  estensione: 5,
  ritmo: 4.2,
  formanti: 1.08,
  soffio: 0.3,
  grana: 0.3,
  alfabeto: { nessuno: "", labiale: "mb", nasale: "n", occlusiva: "tk", fricativa: "sv", liquida: "l", vibrante: "r" },
  pause: { virgola: 0.22, punto: 0.35 },
  finale: 1.25,
  vol: 0.92,
  pan: 0.14,
};

/** Il Custode (ep02 p.4; ep04: Rèmolo, il Custode anziano): una testuggine, vecchia e lenta; parla dopo un respiro. */
const CUSTODE: ProfiloVoce = {
  id: "custode",
  nome: "il Custode",
  f0: 95,
  estensione: 3,
  ritmo: 2.4,
  formanti: 0.85,
  soffio: 0.4,
  grana: 0.45,
  alfabeto: { nessuno: "h", labiale: "m", nasale: "n", occlusiva: "d", fricativa: "s", liquida: "l", vibrante: "l" },
  pause: { virgola: 0.4, punto: 0.6 },
  finale: 1.6,
  esita: 0.8,
  vol: 0.95,
  pan: 0.1,
};

/**
 * Cervara, la lince giovane — il vanto delle rive (saga/bible/comprimari/specchio-di-zara.md,
 * «Voce»): calma, certa, piana; frase minima che dispone, soggetto e verbo, poi basta.
 * Mai una domanda insicura. Una melodia quasi ferma, il passo pari.
 */
const CERVARA: ProfiloVoce = {
  id: "cervara",
  nome: "Cervara",
  f0: 236,
  estensione: 3,
  ritmo: 3.8,
  formanti: 1.12,
  soffio: 0.3,
  grana: 0.2,
  alfabeto: { nessuno: "", labiale: "mb", nasale: "n", occlusiva: "td", fricativa: "sf", liquida: "l", vibrante: "r" },
  pause: { virgola: 0.26, punto: 0.42 },
  finale: 1.3,
  vol: 0.92,
  pan: 0.1,
};

/**
 * La Gente delle Rive (ep04: «non era una voce sola»; «disse la Gente delle Rive»;
 * «gridò qualcuno»): la gente d'acqua e di barca che parla insieme — un coro piccolo
 * (la sua voce registrata è di più voci), proverbiale e concreto. Nel grammelot, una
 * voce media, larga, che sta in mezzo.
 */
const GENTE: ProfiloVoce = {
  id: "gente",
  nome: "la Gente delle Rive",
  f0: 175,
  estensione: 5,
  ritmo: 4.4,
  formanti: 1.0,
  soffio: 0.4,
  grana: 0.45,
  alfabeto: { nessuno: "", labiale: "mb", nasale: "n", occlusiva: "tk", fricativa: "sv", liquida: "l", vibrante: "r" },
  pause: { virgola: 0.2, punto: 0.35 },
  finale: 1.2,
  vol: 0.95,
  pan: 0,
};

/**
 * I comprimari da ep05 in poi (Conca Ruggente e Gran Ducato). Le voci sono provvisorie finché Ray non le
 * sceglie (cartoni/voce/voce.json); qui il posto nel missaggio e i numeri del grammelot di ripiego.
 */
const COMPRIMARIO: Pick<ProfiloVoce, "alfabeto" | "pause" | "finale"> = {
  alfabeto: { nessuno: "", labiale: "mb", nasale: "n", occlusiva: "td", fricativa: "sv", liquida: "l", vibrante: "r" },
  pause: { virgola: 0.25, punto: 0.4 },
  finale: 1.25,
};

const COMPRIMARI: Readonly<Record<string, ProfiloVoce>> = {
  // solenne e ferma, chiama al dovere senza alzare la voce
  leonessa: { ...COMPRIMARIO, id: "leonessa", nome: "la Leonessa", f0: 170, estensione: 4, ritmo: 3.3, formanti: 0.95, soffio: 0.25, grana: 0.3, vol: 0.98, pan: 0.1 },
  // corta, ruvida, perentoria: «detto è detto»
  giurato: { ...COMPRIMARIO, id: "giurato", nome: "il Giurato", f0: 92, estensione: 3, ritmo: 3.2, formanti: 0.76, soffio: 0.3, grana: 0.6, vol: 1, pan: 0.1 },
  // uno della guardia: asciutto, di parola data
  giurati: { ...COMPRIMARIO, id: "giurati", nome: "un giurato", f0: 130, estensione: 4, ritmo: 3.8, formanti: 0.9, soffio: 0.25, grana: 0.4, vol: 0.92, pan: 0.16 },
  // piccolo e svelto, grida sopra l'acqua
  riccio: { ...COMPRIMARIO, id: "riccio", nome: "il riccio", f0: 260, estensione: 6, ritmo: 4.8, formanti: 1.3, soffio: 0.3, grana: 0.5, vol: 0.9, pan: -0.12 },
  // pulita, senza spigoli; non si scompone mai
  tasso: { ...COMPRIMARIO, id: "tasso", nome: "il tasso", f0: 125, estensione: 2, ritmo: 3.6, formanti: 0.92, soffio: 0.2, grana: 0.1, vol: 0.92, pan: -0.1 },
  // fitta e nervosa, si interrompe da sola
  sorcio: { ...COMPRIMARIO, id: "sorcio", nome: "Sòrcio", f0: 300, estensione: 7, ritmo: 5.8, formanti: 1.35, soffio: 0.3, grana: 0.55, vol: 0.85, pan: 0.18 },
  // svelta e comica, si offre per tutto
  fagotto: { ...COMPRIMARIO, id: "fagotto", nome: "Fagotto", f0: 215, estensione: 8, ritmo: 5.2, formanti: 1.18, soffio: 0.3, grana: 0.35, vol: 0.92, pan: -0.12 },
  // matura e pratica
  capocava: { ...COMPRIMARIO, id: "capocava", nome: "il capocava", f0: 108, estensione: 3, ritmo: 3.4, formanti: 0.84, soffio: 0.3, grana: 0.55, vol: 0.92, pan: 0.08 },
  // bassissima: dice il minimo
  mulo: { ...COMPRIMARIO, id: "mulo", nome: "il mulo", f0: 82, estensione: 2, ritmo: 2.7, formanti: 0.74, soffio: 0.4, grana: 0.5, vol: 0.95, pan: -0.06 },
  // secca, sentenze di tempo e di roccia
  montanaro: { ...COMPRIMARIO, id: "montanaro", nome: "il Montanaro", f0: 118, estensione: 2, ritmo: 3.1, formanti: 0.86, soffio: 0.35, grana: 0.6, vol: 0.92, pan: 0.12 },
  // ufficiale e fredda come un registro
  artiglio: { ...COMPRIMARIO, id: "artiglio", nome: "Artiglio", f0: 145, estensione: 2, ritmo: 4, formanti: 1, soffio: 0.15, grana: 0.45, vol: 0.95, pan: 0.1 },
  // svelta, da banco: prezza tutto
  mercante: { ...COMPRIMARIO, id: "mercante", nome: "il Mercante", f0: 170, estensione: 6, ritmo: 5.2, formanti: 1.05, soffio: 0.3, grana: 0.3, vol: 0.92, pan: -0.14 },
  // grande e stanca, brontola piano
  sodo: { ...COMPRIMARIO, id: "sodo", nome: "Sodo", f0: 98, estensione: 3, ritmo: 2.7, formanti: 0.77, soffio: 0.45, grana: 0.4, vol: 0.95, pan: 0.14 },
  // larga e paziente
  bue: { ...COMPRIMARIO, id: "bue", nome: "un bue", f0: 88, estensione: 2, ritmo: 2.8, formanti: 0.75, soffio: 0.45, grana: 0.45, vol: 0.92, pan: -0.1 },
  // di strada, a mezza voce
  conducente: { ...COMPRIMARIO, id: "conducente", nome: "un conducente", f0: 128, estensione: 4, ritmo: 4.2, formanti: 0.92, soffio: 0.3, grana: 0.4, vol: 0.88, pan: 0.2 },
  // lenta e ferma, torna sempre al «prima»
  elefantessa: { ...COMPRIMARIO, id: "elefantessa", nome: "l'elefantessa", f0: 135, estensione: 3, ritmo: 2.6, formanti: 0.8, soffio: 0.45, grana: 0.45, vol: 0.96, pan: 0.08 },
  // annoiata e sbrigativa
  guardia: { ...COMPRIMARIO, id: "guardia", nome: "un mastino di guardia", f0: 112, estensione: 3, ritmo: 3.9, formanti: 0.83, soffio: 0.3, grana: 0.6, vol: 0.9, pan: -0.16 },
  // fredda e affilata d'impazienza
  bissa: { ...COMPRIMARIO, id: "bissa", nome: "Bissa", f0: 240, estensione: 3, ritmo: 4.4, formanti: 1.1, soffio: 0.5, grana: 0.2, vol: 0.94, pan: -0.1 },
  // gli ordini gridati da lontano, con l'eco
  tetti: { ...COMPRIMARIO, id: "tetti", nome: "una voce dai tetti", f0: 140, estensione: 2, ritmo: 3.4, formanti: 1, soffio: 0.25, grana: 0.45, vol: 0.7, pan: 0.25, eco: 0.5 },
  // fiera, sfida a viso aperto
  mastino: { ...COMPRIMARIO, id: "mastino", nome: "il Mastino", f0: 90, estensione: 5, ritmo: 3.4, formanti: 0.74, soffio: 0.25, grana: 0.7, vol: 1, pan: 0.1 },
};

/** Il cast delle voci: `chi` nelle didascalie è una di queste chiavi (o "narratrice"). */
export const VOCI: Readonly<Record<string, ProfiloVoce>> = {
  rocco: ROCCO,
  zara: ZARA,
  cecca: CECCA,
  fratello: FRATELLO,
  brenta: BRENTA,
  custode: CUSTODE,
  cervara: CERVARA,
  gente: GENTE,
  ...COMPRIMARI,
};
