// La prova di Zara: tutto quello che sa fare, in mezzo minuto. Si rifà dopo ogni ritocco al pupazzo:
//   npm run cartone:cel -- --prova cartoni/cel/cast/zara/prova.ts [--foglio 16]
//
// È anche il modello per chi la dirige: la strada si conta in pixel e il passo ne discende
// (`passoZara`), così le zampe non slittano.
import type { Camera, Istante, OmbraATerra, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti, clamp, lerp, liscio, rampa, scatto } from "../../motore/numeri";
import { type PosaZara, passoZara } from "./posa";

interface Momento {
  x: number;
  posa: PosaZara;
}
interface Pezzo {
  dura: number;
  fuoco?: "terra" | "figure";
  camera(t: number, dura: number, x: number): Camera;
  fa(t: number): Momento;
}
const TERRA = 1190;
const piano = (a: Camera, b: Camera, u: number): Camera => ({ x: lerp(a.x, b.x, liscio(u)), y: lerp(a.y, b.y, liscio(u)), z: lerp(a.z, b.z, liscio(u)) });

// la corsa: a velocità piena, poi frena in poco più di un corpo
const VELOCE = 1240;
const FRENA = 1.45;
const strada = (t: number) => {
  const u = clamp((t - FRENA) / 0.6);
  return VELOCE * Math.min(t, FRENA) + VELOCE * 0.6 * (u - u * u + (u * u * u) / 3);
};
// il cammino di tre quarti
const PASSO = 215;
const YAW = 1.05;

const PEZZI: Pezzo[] = [
  // seduta, la coda avvolta: guarda in giro, un orecchio, un respiro
  {
    dura: 4.4,
    camera: (t, d) => piano({ x: 1210, y: 905, z: 1.2 }, { x: 1210, y: 885, z: 1.36 }, t / d),
    fa(t) {
      const gira = rampa(t, 1.3, 1.9) - rampa(t, 3, 3.6);
      return {
        x: 1200,
        posa: {
          yaw: 0.6,
          testaYaw: lerp(0.52, -0.35, gira),
          testaRoll: 0.05 * gira,
          gx: lerp(0.3, -0.35, rampa(t, 1.1, 1.4) - rampa(t, 2.8, 3.1)),
          chiuso: batti(t, [0.7, 1.45, 3.15]),
          orecchie: [0.45 * (rampa(t, 2.1, 2.2) - rampa(t, 2.35, 2.5)), 0],
          sorriso: 0.15 + 0.35 * rampa(t, 3.5, 4),
          resp: Math.sin(t * 2.2),
        },
      };
    },
  },
  // arriva di corsa e in cima si ferma
  {
    dura: 4,
    camera: (t, _, x) => ({ x: lerp(Math.max(900, x + 120), 2060, rampa(t, 1.2, 2.1)), y: 910, z: lerp(0.86, 1.08, rampa(t, 1.5, 3)) }),
    fa(t) {
      const s = strada(t);
      const ferma = rampa(t, FRENA + 0.05, FRENA + 0.4);
      const su = rampa(t, FRENA + 0.55, FRENA + 1.05);
      const fiato = Math.sin((t - FRENA) * 8.5) * rampa(t, 2, 2.3);
      return {
        x: 90 + s,
        posa: {
          inPiedi: 1,
          corsa: 1,
          passo: passoZara(s / Math.sin(1.3), 1) + 0.001,
          ampiezza: 1 - ferma,
          frena: ferma * (1 - su),
          yaw: lerp(1.3, 0.95, su),
          testaYaw: lerp(1.15, 0.62, su),
          testaPitch: -0.05,
          orecchie: [0.45 * (1 - su), 0.45 * (1 - su)],
          bocca: lerp(0.16, 0.22 + 0.1 * fiato, clamp(ferma)),
          sorriso: 0.6,
          resp: fiato * 2.2,
          gx: 0.3,
          chiuso: batti(t, [2.7]),
        },
      };
    },
  },
  // cammina: il peso da una zampa all'altra, l'involto in ritardo
  {
    dura: 5.2,
    camera: (_, __, x) => ({ x: x + 40, y: 930, z: 1.12 }),
    fa(t) {
      const s = PASSO * t;
      return {
        x: 700 + s * Math.sin(YAW),
        posa: {
          inPiedi: 1,
          passo: passoZara(s) + 0.001,
          yaw: YAW,
          testaYaw: 0.85 - 0.35 * (rampa(t, 2, 2.5) - rampa(t, 3.7, 4.2)),
          sorriso: 0.3,
          gx: 0.2,
          chiuso: batti(t, [1.9, 4]),
          orecchie: [0.1, 0.1],
        },
      };
    },
  },
  // annusa a terra, sente qualcosa, si acquatta
  {
    dura: 4.6,
    camera: () => ({ x: 1290, y: 960, z: 1.15 }),
    fa(t) {
      const giu = rampa(t, 0.2, 1) - rampa(t, 1.9, 2.2);
      const bassa = rampa(t, 2.5, 3.1);
      return {
        x: 1200,
        posa: {
          inPiedi: 1 - bassa,
          acquattata: bassa,
          yaw: 0.95,
          testaYaw: lerp(0.8, 0.9, giu),
          collo: -0.95 * giu - 0.25 * bassa,
          testaPitch: 0.45 * giu + (giu > 0.9 ? Math.sin(t * 9) * 0.04 : 0),
          gy: 0.5 * giu,
          gx: 0.35,
          orecchie: [lerp(0.1 * giu, 0.65, bassa), lerp(0.1 * giu, 0.65, bassa)],
          sorpresa: 0.7 * (rampa(t, 2.05, 2.2) - rampa(t, 2.7, 3.1)),
          pup: lerp(0.42, 0.55, bassa),
          sorriso: lerp(0.2, -0.15, rampa(t, 2.05, 2.2)),
          chiuso: batti(t, [0.3, 3.7]),
          resp: Math.sin(t * 2.4),
        },
      };
    },
  },
  // si gonfia per sembrare grande; poi le passa
  {
    dura: 5,
    fuoco: "figure",
    camera: (t, d) => piano({ x: 1215, y: 835, z: 1.55 }, { x: 1215, y: 815, z: 1.72 }, t / d),
    fa(t) {
      const g = scatto(t, 0.8, 0.55) * (1 - rampa(t, 3, 3.7));
      const ride = rampa(t, 3.6, 4.1);
      return {
        x: 1200,
        posa: {
          yaw: 0.62,
          testaYaw: 0.5,
          testaPitch: -0.2 * g + 0.04 * ride,
          testaRoll: 0.06 * ride,
          gonfia: g,
          coda: g,
          rabbia: 0.65 * clamp(g),
          sorriso: lerp(0.1, 0.85, ride) - 0.3 * clamp(g),
          felice: ride,
          pup: lerp(0.42, 0.34, clamp(g)),
          chiuso: Math.max(batti(t, [0.45, 3.1]), ride),
          resp: Math.sin(t * 2.4),
        },
      };
    },
  },
  // tutta intorno: ogni lato è diverso
  {
    dura: 5,
    camera: () => ({ x: 1200, y: 930, z: 1.2 }),
    fa(t) {
      const a = 0.6 + rampa(t, 0.3, 4.7) * Math.PI * 2;
      return { x: 1200, posa: { inPiedi: 1, yaw: a > Math.PI ? a - Math.PI * 2 : a, testaYaw: a - 0.08, sorriso: 0.3, resp: Math.sin(t * 2.2) } };
    },
  },
  // si siede, si accuccia, dorme
  {
    dura: 5.4,
    camera: (t, d) => piano({ x: 1200, y: 930, z: 1.2 }, { x: 1200, y: 985, z: 1.5 }, t / d),
    fa(t) {
      const siede = rampa(t, 0.3, 1.1);
      const giu = rampa(t, 1.9, 3.1);
      return {
        x: 1200,
        posa: {
          inPiedi: 1 - siede,
          dorme: giu,
          yaw: lerp(0.6, -0.25, giu),
          testaYaw: lerp(0.5, -0.1, giu),
          chiuso: Math.max(batti(t, [0.9]), rampa(t, 1.6, 2.2) * 0.5, rampa(t, 2.4, 2.9)),
          orecchie: [0.25 * giu, 0.25 * giu],
          sorriso: 0.3,
          resp: Math.sin(t * 1.6) * (1 + giu * 1.2),
        },
      };
    },
  },
  // il passo che non suona: il peso prima, poi la zampa
  {
    dura: 5,
    camera: (_, __, x) => ({ x: x + 40, y: 940, z: 1.3 }),
    fa(t) {
      const s = 82 * t;
      return {
        x: 1000 + s * Math.sin(1.25),
        posa: { inPiedi: 1, leggero: 1, passo: passoZara(s, 0, 1) + 0.001, yaw: 1.25, testaYaw: 1.05, testaPitch: 0.12, gy: 0.3, gx: 0.2, chiuso: batti(t, [2.6]), orecchie: [0.15, 0.15] },
      };
    },
  },
  // si sporge oltre il bordo, guarda giù, si ritrae
  {
    dura: 4.8,
    camera: () => ({ x: 1260, y: 960, z: 1.25 }),
    fa(t) {
      const giu = rampa(t, 0.4, 1.5) - rampa(t, 3.7, 4.5);
      return {
        x: 1200,
        posa: {
          inPiedi: 1 - giu,
          sporge: giu,
          yaw: 1,
          testaYaw: lerp(0.8, 0.95, giu),
          testaPitch: 0.5 * giu,
          testaRoll: 0.12 * (rampa(t, 2.1, 2.5) - rampa(t, 3.1, 3.5)),
          gy: 0.6 * giu,
          gx: 0.2,
          orecchie: [0, 0.4 * (rampa(t, 2.4, 2.6) - rampa(t, 3, 3.3))],
          chiuso: batti(t, [1.9, 3.6]),
          resp: Math.sin(t * 2.2),
        },
      };
    },
  },
  // si siede male
  {
    dura: 4.4,
    camera: () => ({ x: 1200, y: 960, z: 1.35 }),
    fa(t) {
      const giu = rampa(t, 0.4, 1.3);
      const molla = rampa(t, 1.9, 2.7);
      return {
        x: 1200,
        posa: {
          inPiedi: 1 - giu,
          storta: giu,
          yaw: 0.62,
          testaYaw: lerp(0.5, 0.25, molla),
          testaPitch: 0.22 * molla,
          testaRoll: 0.14 * molla,
          gy: 0.4 * molla,
          orecchie: [0.4 * molla, 0.4 * molla],
          chiuso: Math.max(batti(t, [1.1, 3.4]), 0.2 * molla),
          sorriso: lerp(0.1, -0.15, molla),
          resp: Math.sin(t * 2) * (1 + molla),
        },
      };
    },
  },
  // annoda: una zampa tiene, l'altra gira; poi guarda
  {
    dura: 5.2,
    camera: (t, d) => piano({ x: 1230, y: 940, z: 1.4 }, { x: 1235, y: 935, z: 1.55 }, t / d),
    fa(t) {
      const mette = rampa(t, 0.3, 1);
      const su = rampa(t, 4, 4.5);
      return {
        x: 1200,
        posa: {
          annoda: mette,
          giro: Math.PI * 4 * rampa(t, 1.1, 3.6),
          yaw: 0.62,
          testaYaw: lerp(0.55, 0.4, su),
          testaPitch: 0.42 * mette * (1 - su),
          gy: 0.6 * mette * (1 - su),
          gx: 0.25,
          sorriso: lerp(0, 0.45, su),
          chiuso: batti(t, [0.4, 2.3, 4.1]),
          resp: Math.sin(t * 2),
        },
      };
    },
  },
  // il passo sul posto: il peso va, la zampa si posa dov'era
  {
    dura: 4.4,
    camera: (t, d) => piano({ x: 1200, y: 960, z: 1.35 }, { x: 1210, y: 955, z: 1.45 }, t / d),
    fa(t) {
      const va = rampa(t, 0.4, 0.8) * (1 - rampa(t, 3.8, 4.2));
      return {
        x: 1200,
        posa: {
          inPiedi: 1,
          leggero: 1,
          sulPosto: 1,
          ampiezza: va,
          passo: 0.001 + Math.max(0, t - 0.4) * 2.6,
          yaw: 1.2,
          testaYaw: 1,
          testaPitch: 0.16 * va,
          gy: 0.3 * va,
          orecchie: [0.15, 0.15],
          chiuso: batti(t, [1.7, 4]),
          resp: Math.sin(t * 2),
        },
      };
    },
  },
  // la zampa scorre su un bordo e si ferma; un orecchio si alza, poi l'altro
  {
    dura: 4.6,
    camera: (t, d) => piano({ x: 1230, y: 940, z: 1.4 }, { x: 1235, y: 935, z: 1.5 }, t / d),
    fa(t) {
      const va = rampa(t, 0.3, 0.9);
      const trova = rampa(t, 2.6, 2.9);
      return {
        x: 1200,
        posa: {
          tocca: va,
          scorre: lerp(-1, 0.9, rampa(t, 1, 2.6)),
          yaw: 0.75,
          testaYaw: 0.65,
          testaPitch: 0.36 * va,
          gx: 0.25,
          gy: 0.55 * va,
          sorpresa: 0.25 * trova,
          orecchie: [lerp(0.55, -0.25, rampa(t, 3, 3.2)), lerp(0.55, -0.25, rampa(t, 3.6, 3.8))],
          chiuso: batti(t, [0.4, 2]),
          resp: Math.sin(t * 2),
        },
      };
    },
  },
  // dorme, e nel sonno la zampa va a posarsi sull'involto
  {
    dura: 4.4,
    camera: (t, d) => piano({ x: 1170, y: 985, z: 1.75 }, { x: 1150, y: 990, z: 2 }, t / d),
    fa: (t) => ({
      x: 1200,
      posa: { dorme: 1, posato: 1, tocca: rampa(t, 1.2, 2.5), yaw: -0.8, testaYaw: -0.45, orecchie: [0.3, 0.3], resp: Math.sin(t * 1.4) * 1.7 },
    }),
  },
];

const inizi = PEZZI.map((_, i) => PEZZI.slice(0, i).reduce((s, p) => s + p.dura, 0));
const adesso = (i: Istante, t: number) => {
  const n = Math.min(PEZZI.length - 1, i.taglio.n);
  return { p: PEZZI[n], t: Math.max(0, t - inizi[n]) };
};

export const prova: Prova = {
  durata: PEZZI.reduce((s, p) => s + p.dura, 0),
  regia: {
    luogo: "soglia",
    tagli: PEZZI.map((p, i) => ({ fino: i === PEZZI.length - 1 ? 99 : inizi[i] + p.dura, fuoco: p.fuoco, primoPiano: false })),
    camera(i) {
      const { p, t } = adesso(i, i.t);
      return p.camera(t, p.dura, p.fa(t).x);
    },
    luce: () => LUCI.giorno,
    attori(i) {
      const { p, t } = adesso(i, i.t);
      const { x, posa } = p.fa(t);
      return [{ chi: "zara", x, y: TERRA, posa }];
    },
    ombre(i): OmbraATerra[] {
      const { p, t } = adesso(i, i.q);
      const { x, posa } = p.fa(t);
      const lunga = lerp(200, 265, Math.max(posa.inPiedi ?? 0, posa.acquattata ?? 0));
      return [{ x, y: TERRA + 8, a: lunga, b: 40, forza: 0.6 }];
    },
  },
};
