// La prova delle pose per ep09-ep12: inciso, in ginocchio, la zampa tesa, l'urto, il corno al cielo, il tremito, sdraiato, da piccolo.
//   npm run cartone:cel -- --prova cartoni/cel/cast/rocco/prova_inverno.ts [--foglio 24]
// Chi gli sta davanti (il Mastino, Zolla, il bufalo) lo portano altri: qui si guarda solo lui.
import type { Attore, Camera, Istante, Luce, OmbraATerra, Prova } from "../../motore/contratti";
import { camTra } from "../../motore/camera";
import { LUCI } from "../../motore/luci";
import { batti, lerp, rampa } from "../../motore/numeri";
import { tra } from "../../prove/pose";
import { DA_PICCOLO, POSE, cammina, china, fermo, incassa, incide, ombraSotto } from "./moto";
import type { PosaRocco } from "./posa";

const X = 2100;
const Y = 1240;
interface Pezzo {
  dura: number;
  camera: (k: number) => Camera;
  luce: Luce;
  fa: (u: number) => { posa: PosaRocco; dx?: number; dy?: number; scala?: number };
  /** altre ombre a terra: qui, il segno inciso */
  segni?: (u: number) => OmbraATerra[];
}
const fisso = (x: number, y: number, z: number) => () => ({ x, y, z });
const respira = (u: number) => Math.sin(u * 1.9);
const CARICHE = [1.2, 4.2] as const;

const PEZZI: Pezzo[] = [
  // la punta del corno incide un cerchietto storto; poi il saluto, giù e su
  {
    dura: 9.5,
    camera: (k) => camTra([X - 110, 860, 0.82], [X - 170, 990, 1.08], rampa(k, 0.02, 0.18) - rampa(k, 0.6, 0.76)),
    luce: LUCI.albaFredda,
    fa: (u) => {
      const f = fermo(u, -1.1);
      const i = incide(u, { da: 0.5, durata: 4.5 });
      const s = china(u, { da: 7.5 });
      const giu = rampa(u, 0.5, 1.5) - rampa(u, 6, 7.1);
      const p = tra<PosaRocco>(f, i.posa, giu);
      return { posa: { ...p, testaPitch: p.testaPitch! + s.testaPitch, collo: (p.collo ?? 0) + s.collo } };
    },
    segni: (u) => {
      const i = incide(u, { da: 0.5, durata: 4.5 });
      return i.segno.slice(0, Math.ceil(i.fatto * i.segno.length)).map((q) => ({ x: X + q.x, y: Y + q.y, a: 6, b: 4, forza: 1 }));
    },
  },
  // in ginocchio, il muso vicino a terra
  {
    dura: 5.5,
    camera: fisso(X - 90, 900, 0.86),
    luce: LUCI.albaFredda,
    fa: (u) => {
      const giu = rampa(u, 0.6, 2.2);
      return { posa: { ...tra<PosaRocco>(fermo(u, -1.05), POSE.inGinocchio, giu), testaPitch: lerp(0.13, 0.5, giu) + 0.3 * rampa(u, 2.8, 4), collo: 60 * rampa(u, 2.8, 4), resp: respira(u), chiuso: batti(u, [2.4]) } };
    },
  },
  // offre la zampa, e resta lì
  {
    dura: 5,
    camera: fisso(X - 60, 840, 0.84),
    luce: LUCI.tramonto,
    fa: (u) => {
      const su = rampa(u, 0.6, 1.7) - rampa(u, 3.7, 4.6);
      return { posa: { ...tra<PosaRocco>(fermo(u, -0.95), POSE.porge, su), resp: respira(u), chiuso: batti(u, [2.6]) } };
    },
  },
  // due cariche: la seconda lo fa arretrare di una zampa. Alla terza alza la fronte e gira via il corno
  {
    dura: 11,
    camera: fisso(X - 20, 840, 0.8),
    luce: LUCI.tramonto,
    fa: (u) => {
      const [a, b] = CARICHE;
      const uno = incassa(u, { da: a, forza: 0.8 });
      const due = incassa(u, { da: b, passo: true });
      const i = u < b ? uno : due;
      const cielo = rampa(u, 7.6, 8.7);
      const p = tra<PosaRocco>({ ...POSE.aspetta, ...i.posa, testaPitch: POSE.aspetta.testaPitch + i.posa.testaPitch! }, { ...POSE.cornoAlCielo, arretra: i.posa.arretra }, cielo);
      return { dx: uno.dx + due.dx, posa: { ...p, resp: respira(u * 1.4), chiuso: Math.max(cielo, batti(u, [2.6, 6.2]), 0.7 * (Math.exp(-6 * Math.abs(u - a - 0.1)) + Math.exp(-6 * Math.abs(u - b - 0.1)))) } };
    },
  },
  // cammina, e gli tremano le zampe
  {
    dura: 6,
    camera: fisso(X - 60, 850, 0.78),
    luce: LUCI.albaFredda,
    fa: (u) => {
      const c = cammina(u, { da: 0.3, durata: 5, passi: 8, yaw: -1.2 });
      const f = fermo(u, -1.2);
      return { dx: c.dx + 330, dy: c.dy, scala: c.scala, posa: { ...f, ...c.posa, trema: 1, collo: 26, chiuso: Math.max(0.3, batti(u, [2.5])), pena: 0.5, testaPitch: 0.28 + c.posa.testaPitch!, orecchie: [0.45 + c.posa.orecchie![0], 0.45 + c.posa.orecchie![1]] } };
    },
  },
  // si sdraia sulla riva e chiude gli occhi
  {
    dura: 8,
    camera: (k) => camTra([X - 40, 900, 0.84], [X - 60, 960, 0.95], k),
    luce: LUCI.notteTempesta,
    fa: (u) => {
      // prima le ginocchia davanti, poi il sedere
      const [g, s] = [rampa(u, 0.5, 1.8), rampa(u, 1.7, 3.2)];
      const p = tra<PosaRocco>(fermo(u, -1.05), POSE.sdraiato, s);
      return { posa: { ...p, ginocchio: g * (1 - s), sdraiato: s, testaPitch: lerp(lerp(0.13, 0.34, g), 0.42, s), resp: Math.sin(u * 1.3) * 1.4, chiuso: Math.max(rampa(u, 4.6, 6.2), 0.45 * s) } };
    },
  },
  // un'estate, da piccolo
  {
    dura: 5,
    camera: fisso(X - 10, 1060, 1.35),
    luce: LUCI.giorno,
    fa: (u) => {
      const f = fermo(u * 1.3, -0.7);
      return { posa: { ...f, ...DA_PICCOLO, testaPitch: f.testaPitch! - 0.16 * rampa(u, 1, 1.5), sorriso: 0.9, felice: rampa(u, 2.4, 2.7) - rampa(u, 3.8, 4.1), chiuso: Math.max(batti(u, [1.4]), rampa(u, 2.4, 2.7) - rampa(u, 3.8, 4.1)), bocca: 0.5 * (rampa(u, 2.4, 2.7) - rampa(u, 3.8, 4.1)) } };
    },
  },
];

const INIZI = PEZZI.map((_, i) => PEZZI.slice(0, i).reduce((a, p) => a + p.dura, 0));
const suo = (i: Istante, t: number) => PEZZI[i.taglio.n].fa(Math.max(0, t - INIZI[i.taglio.n]));

export const prova: Prova = {
  durata: PEZZI.reduce((a, p) => a + p.dura, 0),
  regia: {
    luogo: "soglia_riva",
    tagli: PEZZI.map((p, i) => ({ primoPiano: false, fino: i === PEZZI.length - 1 ? 999 : INIZI[i] + p.dura })),
    camera: (i) => PEZZI[i.taglio.n].camera(i.taglio.u),
    luce: (i) => PEZZI[i.taglio.n].luce,
    attori(i): Attore<PosaRocco>[] {
      const { posa, dx = 0, dy = 0, scala = 1 } = suo(i, i.t);
      return [{ chi: "rocco", x: X + dx, y: Y + dy, scala, posa }];
    },
    ombre(i) {
      const { posa, dx = 0, dy = 0, scala = 1 } = suo(i, i.q);
      const piccolo = posa.cucciolo ? 0.52 : 1;
      return [...ombraSotto(X + dx, Y + dy, posa.yaw, scala * piccolo), ...(PEZZI[i.taglio.n].segni?.(i.q - INIZI[i.taglio.n]) ?? [])];
    },
  },
};
