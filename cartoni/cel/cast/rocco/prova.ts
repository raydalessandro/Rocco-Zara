// La prova di Rocco: cammina, gira su sé stesso, prova espressioni e pose, il vento, l'acqua.
//   npm run cartone:cel -- --prova cartoni/cel/cast/rocco/prova.ts [--foglio 24]
// Il foglio personaggio, su carta: npx tsx cartoni/cel/cast/rocco/foglio.ts
import type { Attore, Camera, Istante, Luce, OmbraATerra, Prova, Taglio } from "../../motore/contratti";
import { camTra } from "../../motore/camera";
import { LUCI } from "../../motore/luci";
import { batti, lerp, ondeggia, rampa } from "../../motore/numeri";
import { sfila, tra } from "../../prove/pose";
import { POSE, cammina, fermo, ombraSotto } from "./moto";
import type { PosaRocco } from "./posa";

const X = 1500;
const Y = 1190;
/** Una prova: quanto dura, da dove la si guarda, che cosa fa. `u` = secondi dall'inizio del pezzo. */
interface Pezzo {
  dura: number;
  camera: (k: number) => Camera;
  luce?: Luce;
  taglio?: Omit<Taglio, "fino">;
  fa: (u: number) => { x?: number; y?: number; scala?: number; posa: PosaRocco };
}
const fisso = (x: number, y: number, z: number) => () => ({ x, y, z });
const VISO = { fuoco: "figure", primoPiano: false } as const;
const INTERO = { primoPiano: false } as const;

/** Una camminata, col suo stare fermo sotto. */
const strada = (u: number, da: number, durata: number, passi: number, yaw: number, x0: number, posa: PosaRocco = {}) => {
  const c = cammina(u, { da, durata, passi, yaw });
  const f = fermo(u, yaw);
  const o = c.posa.orecchie!;
  return {
    x: x0 + c.dx,
    y: Y + c.dy,
    scala: c.scala,
    posa: {
      ...f,
      ...posa,
      ...c.posa,
      testaPitch: (posa.testaPitch ?? f.testaPitch!) + c.posa.testaPitch!,
      orecchie: [f.orecchie[0] + o[0], f.orecchie[1] + o[1]] as [number, number],
    },
  };
};

const VISI: PosaRocco[] = [
  { testaYaw: -0.6, sorriso: 0.3 },
  { testaYaw: -0.45, sorriso: 1, felice: 1, chiuso: 1, testaRoll: 0.05 },
  { testaYaw: -0.6, pena: 1, orecchie: [0.75, 0.75], pup: 0.36, sorriso: -0.6, gx: -0.4 },
  { testaYaw: -0.25, testaRoll: -0.14, orecchie: [0, 0.35], pup: 0.6, sorriso: 0.1, gx: -0.5, gy: -0.3 },
];

const PEZZI: Pezzo[] = [
  // la camminata pesante, di lato, fino a fermarsi
  { dura: 9, taglio: INTERO, camera: (k) => camTra([1640, 850, 0.74], [1310, 850, 0.74], k), fa: (u) => strada(u, 0.2, 7.2, 16, -1.42, 2180, { testaYaw: -1.1 }) },
  // verso di noi, di tre quarti
  { dura: 6, taglio: INTERO, camera: fisso(1500, 850, 0.78), fa: (u) => strada(u, -0.4, 4.8, 8, -0.7, 1740, { testaYaw: -0.45 }) },
  // tutto intorno
  {
    dura: 7,
    taglio: INTERO,
    camera: fisso(X, 840, 0.86),
    fa: (u) => {
      const yaw = -0.85 - rampa(u, 0.6, 6.4) * Math.PI * 2;
      return { posa: { ...fermo(u), yaw, testaYaw: yaw + 0.1 } };
    },
  },
  // il muso
  {
    dura: 8,
    taglio: VISO,
    camera: fisso(1400, 590, 1.55),
    fa: (u) => {
      const p = sfila(VISI, u);
      return { posa: { ...fermo(u), ...p, chiuso: Math.max(p.chiuso ?? 0, batti(u, [1.2, 5.3, 7.1])) } };
    },
  },
  // parla
  {
    dura: 3,
    taglio: VISO,
    camera: fisso(1400, 590, 1.55),
    fa: (u) => ({ posa: { ...fermo(u), testaYaw: -0.5, sorriso: 0.35, bocca: u > 0.3 && u < 2.5 ? Math.max(0, 0.45 + 0.5 * ondeggia(u * 5, 2)) : 0, chiuso: batti(u, [2.6]), testaPitch: 0.1 + 0.03 * ondeggia(u * 2, 6) } }),
  },
  // toglie il corno a chi gli sta davanti, e sbircia
  {
    dura: 4,
    taglio: VISO,
    camera: fisso(1430, 660, 1.15),
    fa: (u) => ({ posa: { ...tra<PosaRocco>(fermo(u), POSE.siGira, rampa(u, 0.6, 1.6)), resp: Math.sin(u * 1.9), chiuso: batti(u, [0.9, 3]) } }),
  },
  // lo nasconde anche a noi; poi lo mostra
  {
    dura: 7,
    camera: fisso(1430, 660, 1.15),
    taglio: VISO,
    fa: (u) => ({ posa: { resp: Math.sin(u * 1.9), ...tra(tra<PosaRocco>(fermo(u), POSE.cornoNascosto, rampa(u, 0.6, 2)), POSE.cornoMostrato, rampa(u, 3.6, 5.2)), chiuso: batti(u, [0.8, 4.3, 6.2]) } }),
  },
  // si abbassa a guardare
  {
    dura: 5,
    taglio: INTERO,
    camera: (k) => camTra([1430, 850, 0.88], [1360, 900, 1.05], k),
    fa: (u) => ({ posa: { ...tra<PosaRocco>(fermo(u), POSE.siAbbassa, rampa(u, 0.5, 2.1)), resp: Math.sin(u * 1.9), chiuso: batti(u, [0.9, 3.3]) } }),
  },
  // la misura: prima una nocca sola
  {
    dura: 4,
    taglio: INTERO,
    camera: fisso(1430, 850, 0.9),
    fa: (u) => {
      const alza = Math.sin(rampa(u, 0.5, 1.5) * Math.PI) * 0.7;
      return { posa: { ...tra<PosaRocco>(fermo(u), POSE.misura, rampa(u, 0.7, 1.5)), zampaAlta: alza, resp: Math.sin(u * 1.9), chiuso: batti(u, [2.6]) } };
    },
  },
  // dal basso
  {
    dura: 4,
    taglio: { fuoco: "terra" },
    camera: (k) => camTra([X - 60, 770, 0.94], [X - 70, 740, 1], k),
    fa: (u) => ({ posa: { ...fermo(u), ...POSE.dalBasso, chiuso: batti(u, [1.8]), testaYaw: lerp(-0.75, -0.4, rampa(u, 0.6, 2.2)), resp: Math.sin(u * 1.9) } }),
  },
  // piantato di traverso al vento, nella tempesta
  {
    dura: 6,
    taglio: INTERO,
    luce: LUCI.notteTempesta,
    camera: (k) => camTra([1470, 850, 0.84], [1450, 840, 0.9], k),
    fa: (u) => {
      const raffica = 0.75 + 0.25 * ondeggia(u * 1.6, 3);
      return { posa: { ...POSE.piantato, vento: raffica, spinta: 0.3 + 0.5 * raffica, bagnato: 1, resp: Math.sin(u * 1.5), orecchie: [0.7 + 0.08 * ondeggia(u * 5, 1), 0.7 + 0.08 * ondeggia(u * 5, 4)], chiuso: Math.max(0.3, batti(u, [2.2, 4.4])) } };
    },
  },
  // l'alba dopo, ancora bagnato
  {
    dura: 4,
    taglio: VISO,
    luce: LUCI.albaLavata,
    camera: fisso(1440, 680, 1.12),
    fa: (u) => ({ posa: { ...fermo(u), testaYaw: -0.55, bagnato: lerp(1, 0.75, u / 4), sorriso: rampa(u, 1.2, 2.2) * 0.8, chiuso: batti(u, [0.6, 3]) } }),
  },
  // se ne va
  { dura: 6, taglio: INTERO, luce: LUCI.tramonto, camera: fisso(1560, 840, 0.72), fa: (u) => strada(u, -0.8, 9, 20, 2.45, 1330, { testaYaw: 2.3 }) },
];

const INIZI = PEZZI.map((_, i) => PEZZI.slice(0, i).reduce((a, p) => a + p.dura, 0));
const pezzo = (i: Istante, t: number) => {
  const p = PEZZI[i.taglio.n];
  return { ...p, ...p.fa(Math.max(0, t - INIZI[i.taglio.n])) };
};

export const prova: Prova = {
  durata: PEZZI.reduce((a, p) => a + p.dura, 0),
  regia: {
    luogo: "soglia",
    tagli: PEZZI.map((p, i) => ({ ...p.taglio, fino: i === PEZZI.length - 1 ? 999 : INIZI[i] + p.dura })),
    camera: (i) => PEZZI[i.taglio.n].camera(i.taglio.u),
    luce: (i) => PEZZI[i.taglio.n].luce ?? LUCI.giorno,
    attori(i): Attore<PosaRocco>[] {
      const p = pezzo(i, i.t);
      return [{ chi: "rocco", x: p.x ?? X, y: p.y ?? Y, scala: p.scala ?? 1, posa: p.posa }];
    },
    ombre(i): OmbraATerra[] {
      const p = pezzo(i, i.q);
      return ombraSotto(p.x ?? X, p.y ?? Y, p.posa.yaw, p.scala);
    },
    nuvole: (i) => i.taglio.n * 170,
  },
};
