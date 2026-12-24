// cartoni/cel/vita/abitanti.ts — chi vive in ogni luogo e che cosa fa, da lontano. Solo dati.
//
// Ogni specie sta in un regno solo (saga/cartografia/regni/_faunario.md): non si spostano per comodità.
//   Laghi del Vespro: linci, lontre alle reti, airone cenerino, pesci, il fumo dei carbonai nei boschi.
//   La Soglia: prato, canneto, farfalle, uccelli piccoli di passaggio.
//   Conca Ruggente: leonesse e caprioli tra le case di pietra, i camini; sull'Orlo stambecchi e gracchi alpini.
//   Gran Ducato: buoi da soma sulle strade, cicogne di passaggio, i fumi di Anguicorte. Il falco no: nella
//   storia è qualcuno (ep10, ep12), e uno a caso nel cielo confonderebbe.
// Le misure sono quelle del luogo: `p` è la parallasse dello strato su cui la cosa sta (docs/VITA.md).

import type { Specie, Volo } from "./forme";

export type Abitante =
  /** un filo di fumo che sale dai boschi o da un camino */
  | { chi: "fumo"; p: number; x: number; y: number; alto: number }
  /** qualcuno che va da una porta all'altra */
  | { chi: "gente"; p: number; specie: Specie; da: number; a: number; y: number; s: number; carico?: boolean }
  /** una lontra in barca, alle reti */
  | { chi: "barca"; p: number; x: number; y: number; s: number; va: number }
  /** l'airone fermo nell'acqua bassa */
  | { chi: "airone"; p: number; x: number; y: number; s: number; verso: 1 | -1 }
  /** un pesce che salta e lascia i cerchi, dentro questo specchio d'acqua */
  | { chi: "pesce"; p: number; da: number; a: number; su: number; giu: number; s: number }
  /** qualcuno passa in cielo, sopra l'orizzonte `y` (alla parallasse `p`) */
  | { chi: "uccelli"; p: number; y: number; volo: Volo; quanti: number }
  /** foglie che cadono piano, dove siamo noi */
  | { chi: "foglie"; quante: number }
  /** farfalle sul prato, fra queste due quote */
  | { chi: "farfalle"; quante: number; su: number; giu: number };

export interface Dimora {
  /** il punto di vista di partenza del luogo (`luogo.misura`): serve a sapere che cosa si vede */
  cx: number;
  cy: number;
  z0: number;
  /** dal più importante: con meno vita si tengono i primi */
  chi: readonly Abitante[];
}

const CIELO: Pick<Extract<Abitante, { chi: "uccelli" }>, "chi"> = { chi: "uccelli" };
const lago = (y: number): Abitante => ({ ...CIELO, p: 0.26, y, volo: "airone", quanti: 2 });

export const DIMORE: Readonly<Record<string, Dimora>> = {
  // ------------------------------------------------------------ Laghi del Vespro
  rivalba: {
    cx: 3100, cy: 900, z0: 0.66,
    chi: [
      { chi: "gente", p: 0.56, specie: "lince", da: 1840, a: 2190, y: 934, s: 0.56, carico: true },
      { chi: "gente", p: 0.56, specie: "lince", da: 4290, a: 3950, y: 934, s: 0.56 },
      { chi: "barca", p: 0.56, x: 2760, y: 1010, s: 0.81, va: 9 },
      { chi: "fumo", p: 0.26, x: 2350, y: 640, alto: 260 },
      lago(480),
      { chi: "foglie", quante: 5 },
      { chi: "gente", p: 0.56, specie: "lontra", da: 4370, a: 4760, y: 934, s: 0.52 },
      { chi: "gente", p: 0.56, specie: "lince", da: 940, a: 1290, y: 934, s: 0.56 },
      { chi: "pesce", p: 0.56, da: 2500, a: 3600, su: 1030, giu: 1080, s: 0.78 },
      { chi: "fumo", p: 0.34, x: 4420, y: 640, alto: 230 },
    ],
  },
  coppelle: {
    cx: 2200, cy: 900, z0: 0.66,
    chi: [
      { chi: "barca", p: 0.4, x: 2180, y: 990, s: 0.57, va: -7 },
      { chi: "fumo", p: 0.26, x: 1750, y: 600, alto: 250 },
      { chi: "foglie", quante: 5 },
      lago(450),
      { chi: "gente", p: 0.4, specie: "lince", da: 1190, a: 1360, y: 906, s: 0.32 },
      { chi: "gente", p: 0.4, specie: "lince", da: 3150, a: 2970, y: 906, s: 0.32 },
      { chi: "pesce", p: 0.4, da: 1700, a: 2700, su: 1010, giu: 1060, s: 0.65 },
    ],
  },
  rive_basse: {
    cx: 2600, cy: 960, z0: 0.66,
    chi: [
      { chi: "gente", p: 0.5, specie: "lince", da: 1930, a: 2230, y: 912, s: 0.52, carico: true },
      { chi: "fumo", p: 0.26, x: 2650, y: 700, alto: 260 },
      { chi: "barca", p: 0.5, x: 2850, y: 1020, s: 0.73, va: -8 },
      lago(560),
      { chi: "gente", p: 0.5, specie: "lontra", da: 1400, a: 1070, y: 912, s: 0.48 },
      { chi: "foglie", quante: 4 },
      { chi: "pesce", p: 0.5, da: 2700, a: 3400, su: 1040, giu: 1090, s: 0.72 },
    ],
  },
  rivalba_molo: {
    cx: 2300, cy: 900, z0: 0.66,
    chi: [
      { chi: "gente", p: 0.56, specie: "lince", da: 1100, a: 1440, y: 940, s: 0.56 },
      { chi: "barca", p: 0.56, x: 2200, y: 1040, s: 0.81, va: 8 },
      { chi: "gente", p: 0.56, specie: "lince", da: 3460, a: 3090, y: 940, s: 0.56, carico: true },
      { chi: "fumo", p: 0.26, x: 1950, y: 640, alto: 260 },
      lago(500),
      { chi: "foglie", quante: 4 },
      { chi: "pesce", p: 0.56, da: 1700, a: 2700, su: 1070, giu: 1100, s: 0.78 },
    ],
  },
  rivalba_alto: {
    cx: 2300, cy: 900, z0: 0.66,
    chi: [
      { chi: "barca", p: 0.55, x: 2250, y: 1080, s: 0.52, va: 7 },
      { chi: "fumo", p: 0.26, x: 2000, y: 330, alto: 200 },
      { chi: "foglie", quante: 5 },
      { chi: "barca", p: 0.55, x: 2350, y: 740, s: 0.31, va: -4 },
    ],
  },
  rivalba_sentiero: {
    cx: 2350, cy: 900, z0: 0.66,
    chi: [
      { chi: "foglie", quante: 7 },
      { chi: "barca", p: 0.42, x: 2240, y: 960, s: 0.49, va: -6 },
      { chi: "fumo", p: 0.26, x: 2650, y: 520, alto: 230 },
      lago(330),
    ],
  },
  vespro_largo: {
    cx: 2500, cy: 900, z0: 0.66,
    chi: [
      { chi: "fumo", p: 0.26, x: 2150, y: 640, alto: 260 },
      lago(500),
      { chi: "barca", p: 0.6, x: 1750, y: 960, s: 0.52, va: 7 },
      { chi: "pesce", p: 0.8, da: 1500, a: 3500, su: 1040, giu: 1110, s: 1.04 },
      { chi: "fumo", p: 0.26, x: 3050, y: 630, alto: 210 },
    ],
  },
  vespro: {
    cx: 2100, cy: 900, z0: 0.66,
    chi: [
      { chi: "foglie", quante: 7 },
      { chi: "barca", p: 0.45, x: 1800, y: 1000, s: 0.57, va: 7 },
      { chi: "fumo", p: 0.26, x: 1900, y: 540, alto: 250 },
      lago(400),
      { chi: "fumo", p: 0.26, x: 1150, y: 520, alto: 210 },
    ],
  },
  vespro_riva: {
    cx: 2500, cy: 900, z0: 0.66,
    chi: [
      { chi: "fumo", p: 0.26, x: 2300, y: 640, alto: 260 },
      lago(520),
      { chi: "barca", p: 0.6, x: 2560, y: 1050, s: 0.65, va: 6 },
      { chi: "foglie", quante: 4 },
    ],
  },
  vespro_approdo: {
    cx: 2400, cy: 900, z0: 0.66,
    chi: [
      { chi: "airone", p: 0.34, x: 1700, y: 985, s: 0.75, verso: 1 },
      { chi: "fumo", p: 0.26, x: 2650, y: 640, alto: 240 },
      lago(440),
      { chi: "barca", p: 0.34, x: 2050, y: 930, s: 0.44, va: 5 },
      { chi: "pesce", p: 0.34, da: 1500, a: 2300, su: 960, giu: 1010, s: 0.65 },
      { chi: "foglie", quante: 4 },
    ],
  },
  vespro_molo: {
    cx: 2300, cy: 900, z0: 0.66,
    chi: [
      { chi: "gente", p: 0.56, specie: "lontra", da: 3090, a: 3560, y: 960, s: 0.56, carico: true },
      { chi: "fumo", p: 0.26, x: 1900, y: 650, alto: 260 },
      { chi: "barca", p: 0.56, x: 1700, y: 1030, s: 0.73, va: 8 },
      lago(520),
      { chi: "pesce", p: 0.56, da: 1500, a: 2500, su: 1060, giu: 1100, s: 0.78 },
      { chi: "foglie", quante: 4 },
    ],
  },
  vespro_tana: {
    cx: 2100, cy: 900, z0: 0.66,
    chi: [{ chi: "fumo", p: 0.26, x: 1900, y: 640, alto: 240 }, { chi: "foglie", quante: 5 }, lago(480)],
  },
  // ------------------------------------------------------------------ la Soglia
  soglia: {
    cx: 1500, cy: 860, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.36, y: 640, volo: "piccoli", quanti: 5 },
      { chi: "farfalle", quante: 3, su: 1160, giu: 1330 },
      { chi: "pesce", p: 0.36, da: 250, a: 1000, su: 1000, giu: 1060, s: 0.65 },
    ],
  },
  soglia_aperto: {
    cx: 2600, cy: 960, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.3, y: 820, volo: "piccoli", quanti: 5 },
      { chi: "farfalle", quante: 3, su: 1220, giu: 1420 },
    ],
  },
  soglia_laghi: {
    cx: 2600, cy: 960, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.3, y: 660, volo: "piccoli", quanti: 5 },
      { chi: "farfalle", quante: 3, su: 1200, giu: 1400 },
      { chi: "fumo", p: 0.3, x: 2450, y: 880, alto: 200 },
    ],
  },
  soglia_riva: {
    cx: 2100, cy: 900, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.32, y: 560, volo: "piccoli", quanti: 5 },
      { chi: "airone", p: 0.32, x: 1200, y: 1010, s: 0.78, verso: 1 },
      { chi: "farfalle", quante: 2, su: 1200, giu: 1380 },
      { chi: "pesce", p: 0.32, da: 900, a: 1300, su: 960, giu: 1010, s: 0.65 },
    ],
  },
  soglia_conca: {
    cx: 1600, cy: 860, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.36, y: 600, volo: "piccoli", quanti: 4 },
      { chi: "farfalle", quante: 3, su: 1160, giu: 1330 },
    ],
  },
  // -------------------------------------------------- Conca Ruggente e il suo Orlo
  forterocca: {
    cx: 2600, cy: 900, z0: 0.66,
    chi: [
      { chi: "gente", p: 0.5, specie: "leonessa", da: 1480, a: 2060, y: 1000, s: 0.56 },
      { chi: "fumo", p: 0.5, x: 2130, y: 700, alto: 170 },
      { ...CIELO, p: 0.5, y: 450, volo: "gracchi", quanti: 4 },
      { chi: "gente", p: 0.5, specie: "capriolo", da: 3650, a: 3080, y: 1000, s: 0.52, carico: true },
      { chi: "fumo", p: 0.5, x: 3380, y: 640, alto: 160 },
      { chi: "fumo", p: 0.5, x: 1580, y: 860, alto: 150 },
    ],
  },
  forterocca_mercato: {
    cx: 2500, cy: 900, z0: 0.66,
    chi: [
      { chi: "fumo", p: 0.5, x: 2400, y: 300, alto: 150 },
      { ...CIELO, p: 0.5, y: 420, volo: "gracchi", quanti: 4 },
      { chi: "fumo", p: 0.5, x: 3700, y: 560, alto: 150 },
    ],
  },
  forterocca_piazza: {
    cx: 2700, cy: 900, z0: 0.66,
    chi: [
      { chi: "fumo", p: 0.56, x: 2250, y: 560, alto: 160 },
      { ...CIELO, p: 0.56, y: 420, volo: "gracchi", quanti: 4 },
      { chi: "fumo", p: 0.56, x: 2500, y: 460, alto: 140 },
    ],
  },
  forterocca_tana: {
    cx: 2400, cy: 900, z0: 0.68,
    chi: [
      { chi: "fumo", p: 0.5, x: 2130, y: 560, alto: 160 },
      { ...CIELO, p: 0.5, y: 420, volo: "gracchi", quanti: 3 },
    ],
  },
  forterocca_porta: {
    cx: 2300, cy: 900, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.62, y: 480, volo: "gracchi", quanti: 3 },
    ],
  },
  forterocca_dentro: {
    cx: 2300, cy: 900, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.62, y: 480, volo: "gracchi", quanti: 3 },
    ],
  },
  conca_molo: {
    cx: 2700, cy: 900, z0: 0.66,
    chi: [
      { chi: "gente", p: 0.5, specie: "leonessa", da: 1360, a: 1660, y: 800, s: 0.52 },
      { chi: "fumo", p: 0.5, x: 2010, y: 560, alto: 170 },
      { ...CIELO, p: 0.5, y: 420, volo: "gracchi", quanti: 4 },
      { chi: "gente", p: 0.5, specie: "capriolo", da: 3560, a: 3330, y: 800, s: 0.5, carico: true },
      { chi: "fumo", p: 0.5, x: 3260, y: 640, alto: 150 },
    ],
  },
  conca_molo_nuovo: {
    cx: 2700, cy: 900, z0: 0.66,
    chi: [
      { chi: "gente", p: 0.5, specie: "leonessa", da: 1360, a: 1660, y: 800, s: 0.52 },
      { chi: "fumo", p: 0.5, x: 2010, y: 560, alto: 170 },
      { ...CIELO, p: 0.5, y: 420, volo: "gracchi", quanti: 4 },
      { chi: "gente", p: 0.5, specie: "capriolo", da: 3560, a: 3330, y: 800, s: 0.5, carico: true },
      { chi: "fumo", p: 0.5, x: 3260, y: 640, alto: 150 },
    ],
  },
  conca_molo_rotto: {
    cx: 2700, cy: 900, z0: 0.66,
    chi: [
      { chi: "gente", p: 0.5, specie: "leonessa", da: 1360, a: 1660, y: 800, s: 0.52 },
      { chi: "fumo", p: 0.5, x: 2010, y: 560, alto: 170 },
      { ...CIELO, p: 0.5, y: 420, volo: "gracchi", quanti: 4 },
      { chi: "gente", p: 0.5, specie: "capriolo", da: 3560, a: 3330, y: 800, s: 0.5, carico: true },
      { chi: "fumo", p: 0.5, x: 3260, y: 640, alto: 150 },
    ],
  },
  conca_molo_vuoto: {
    cx: 2700, cy: 900, z0: 0.66,
    chi: [
      { chi: "gente", p: 0.5, specie: "leonessa", da: 1360, a: 1660, y: 800, s: 0.52 },
      { chi: "fumo", p: 0.5, x: 2010, y: 560, alto: 170 },
      { ...CIELO, p: 0.5, y: 420, volo: "gracchi", quanti: 4 },
      { chi: "gente", p: 0.5, specie: "capriolo", da: 3560, a: 3330, y: 800, s: 0.5, carico: true },
      { chi: "fumo", p: 0.5, x: 3260, y: 640, alto: 150 },
    ],
  },
  conca_ferma: {
    cx: 2300, cy: 940, z0: 0.68,
    chi: [
      { chi: "gente", p: 0.5, specie: "leonessa", da: 1800, a: 2300, y: 960, s: 0.54 },
      { chi: "fumo", p: 0.5, x: 1900, y: 560, alto: 160 },
      { ...CIELO, p: 0.5, y: 420, volo: "gracchi", quanti: 4 },
      { chi: "gente", p: 0.5, specie: "capriolo", da: 2880, a: 2480, y: 960, s: 0.52, carico: true },
    ],
  },
  conca_gelata: {
    cx: 2300, cy: 940, z0: 0.68,
    chi: [
      { chi: "fumo", p: 0.5, x: 1900, y: 560, alto: 160 },
      { ...CIELO, p: 0.5, y: 420, volo: "gracchi", quanti: 3 },
    ],
  },
  salita_pietre: {
    cx: 2600, cy: 860, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.55, y: 520, volo: "gracchi", quanti: 3 },
    ],
  },
  valico: {
    cx: 4300, cy: 960, z0: 0.64,
    chi: [
      { ...CIELO, p: 0.55, y: 520, volo: "gracchi", quanti: 3 },
    ],
  },
  torri: {
    cx: 2500, cy: 900, z0: 0.64,
    chi: [
      { ...CIELO, p: 0.42, y: 480, volo: "gracchi", quanti: 3 },
    ],
  },
  neve_antica: {
    cx: 2300, cy: 900, z0: 0.68,
    chi: [
      { ...CIELO, p: 0.5, y: 480, volo: "gracchi", quanti: 3 },
    ],
  },
  argine_via: {
    cx: 2600, cy: 900, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.6, y: 500, volo: "gracchi", quanti: 3 },
    ],
  },
  // a breccia chiusa i gracchi tornano
  argine_via_chiuso: {
    cx: 2600, cy: 900, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.6, y: 500, volo: "gracchi", quanti: 3 },
    ],
  },
  orlo: {
    cx: 2500, cy: 900, z0: 0.64,
    chi: [
      { chi: "gente", p: 0.6, specie: "stambecco", da: 2540, a: 3340, y: 1005, s: 0.46, carico: true },
      { ...CIELO, p: 0.34, y: 620, volo: "gracchi", quanti: 4 },
      { chi: "fumo", p: 0.34, x: 900, y: 520, alto: 200 },
      { chi: "gente", p: 0.6, specie: "stambecco", da: 3700, a: 2900, y: 1010, s: 0.46 },
    ],
  },
  orlo_mercato: {
    cx: 3000, cy: 900, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.34, y: 560, volo: "gracchi", quanti: 4 },
      { chi: "fumo", p: 0.34, x: 1500, y: 560, alto: 190 },
    ],
  },
  orlo_ciglio: {
    cx: 2380, cy: 900, z0: 0.68,
    chi: [
      { ...CIELO, p: 0.34, y: 560, volo: "gracchi", quanti: 4 },
      { chi: "fumo", p: 0.34, x: 1050, y: 520, alto: 190 },
      { chi: "farfalle", quante: 2, su: 1180, giu: 1320 },
    ],
  },
  pietre_incise: {
    cx: 3000, cy: 900, z0: 0.64,
    chi: [
      { ...CIELO, p: 0.34, y: 560, volo: "gracchi", quanti: 4 },
      { chi: "fumo", p: 0.34, x: 4350, y: 560, alto: 190 },
    ],
  },
  fuochi_alti: {
    cx: 2400, cy: 920, z0: 0.68,
    chi: [
      { ...CIELO, p: 0.34, y: 560, volo: "gracchi", quanti: 4 },
      { chi: "fumo", p: 0.34, x: 1000, y: 520, alto: 190 },
    ],
  },
  // ------------------------------------------------ Gran Ducato: l'Aperto e Anguicorte
  aperto: {
    cx: 2600, cy: 860, z0: 0.64,
    chi: [
      { ...CIELO, p: 0.2, y: 600, volo: "cicogne", quanti: 3 },
    ],
  },
  aperto_via: {
    cx: 3200, cy: 900, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.2, y: 820, volo: "cicogne", quanti: 3 },
      { chi: "gente", p: 0.55, specie: "bue", da: 2500, a: 4000, y: 1082, s: 0.4, carico: true },
      { chi: "gente", p: 0.55, specie: "bue", da: 4100, a: 2400, y: 1082, s: 0.4, carico: true },
    ],
  },
  aperto_campo: {
    cx: 3200, cy: 900, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.2, y: 820, volo: "cicogne", quanti: 3 },
      { chi: "gente", p: 0.55, specie: "bue", da: 2500, a: 4000, y: 1082, s: 0.4, carico: true },
      { chi: "gente", p: 0.55, specie: "bue", da: 4100, a: 2400, y: 1082, s: 0.4, carico: true },
    ],
  },
  aperto_crocevia: {
    cx: 3200, cy: 900, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.2, y: 820, volo: "cicogne", quanti: 3 },
      { chi: "gente", p: 0.55, specie: "bue", da: 2500, a: 4000, y: 1082, s: 0.4, carico: true },
      { chi: "gente", p: 0.55, specie: "bue", da: 4100, a: 2400, y: 1082, s: 0.4, carico: true },
    ],
  },
  abbeveratoio: {
    cx: 2330, cy: 920, z0: 0.7,
    chi: [
      { ...CIELO, p: 0.2, y: 820, volo: "cicogne", quanti: 3 },
    ],
  },
  guado_piccolo: {
    cx: 2400, cy: 930, z0: 0.7,
    chi: [
      { ...CIELO, p: 0.2, y: 780, volo: "cicogne", quanti: 3 },
      { chi: "farfalle", quante: 2, su: 1180, giu: 1400 },
    ],
  },
  gran_guado: {
    cx: 3800, cy: 940, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.2, y: 780, volo: "cicogne", quanti: 3 },
      { chi: "pesce", p: 0.6, da: 3000, a: 4600, su: 1130, giu: 1190, s: 0.7 },
    ],
  },
  gran_fiume: {
    cx: 3200, cy: 900, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.4, y: 800, volo: "cicogne", quanti: 3 },
      { chi: "pesce", p: 0.4, da: 2400, a: 4200, su: 980, giu: 1090, s: 0.6 },
    ],
  },
  piana: {
    cx: 2200, cy: 900, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.2, y: 800, volo: "cicogne", quanti: 3 },
    ],
  },
  anguicorte: {
    cx: 2700, cy: 900, z0: 0.66,
    chi: [
      { chi: "fumo", p: 0.34, x: 2150, y: 470, alto: 170 },
      { ...CIELO, p: 0.34, y: 480, volo: "cicogne", quanti: 2 },
      { chi: "fumo", p: 0.34, x: 3250, y: 560, alto: 150 },
    ],
  },
  anguicorte_lontana: {
    cx: 2700, cy: 960, z0: 0.68,
    chi: [
      { chi: "fumo", p: 0.45, x: 2150, y: 520, alto: 160 },
      { ...CIELO, p: 0.45, y: 480, volo: "cicogne", quanti: 2 },
      { chi: "gente", p: 0.6, specie: "bue", da: 2000, a: 3000, y: 1035, s: 0.36, carico: true },
    ],
  },
  anguicorte_mercato: {
    cx: 3150, cy: 930, z0: 0.68,
    chi: [
      { chi: "fumo", p: 0.5, x: 3061, y: 330, alto: 150 },
      { ...CIELO, p: 0.5, y: 390, volo: "cicogne", quanti: 2 },
      { chi: "fumo", p: 0.5, x: 4213, y: 400, alto: 140 },
    ],
  },
  anguicorte_vie: {
    cx: 1300, cy: 1000, z0: 0.66,
    chi: [
      { chi: "fumo", p: 0.5, x: 2334, y: 530, alto: 150 },
      { ...CIELO, p: 0.5, y: 440, volo: "cicogne", quanti: 2 },
    ],
  },
  anguicorte_carichi: {
    cx: 2700, cy: 920, z0: 0.68,
    chi: [
      { chi: "fumo", p: 0.5, x: 2109, y: 530, alto: 150 },
      { ...CIELO, p: 0.5, y: 370, volo: "cicogne", quanti: 2 },
      { chi: "fumo", p: 0.5, x: 3557, y: 412, alto: 140 },
    ],
  },
  anguicorte_varco: {
    cx: 2800, cy: 930, z0: 0.68,
    chi: [
      { ...CIELO, p: 0.6, y: 430, volo: "cicogne", quanti: 2 },
    ],
  },
  // -------------------------------------------- i Laghi visti dall'altura, e l'argine
  altura: {
    cx: 1950, cy: 900, z0: 0.66,
    chi: [
      { chi: "fumo", p: 0.26, x: 1122, y: 835, alto: 100 },
      { ...CIELO, p: 0.26, y: 400, volo: "piccoli", quanti: 4 },
      { chi: "farfalle", quante: 2, su: 1200, giu: 1420 },
      { chi: "fumo", p: 0.26, x: 2538, y: 835, alto: 90 },
    ],
  },
  argine: {
    cx: 2900, cy: 900, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.2, y: 390, volo: "gracchi", quanti: 3 },
    ],
  },
  argine_chiuso: {
    cx: 2900, cy: 900, z0: 0.66,
    chi: [
      { ...CIELO, p: 0.2, y: 390, volo: "gracchi", quanti: 3 },
    ],
  },
};
