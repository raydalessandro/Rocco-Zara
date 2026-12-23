// I personaggi nuovi di ep09-ep12 che si muovono, accanto a Rocco e Zara: quanto sono grandi, come stanno,
// come camminano, i gesti che servono alle scene.
//   npm run cartone:cel -- --prova cartoni/cel/cast/bufalo/prova_tutti.ts
import type { Attore, Istante, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti, clamp, lerp, liscio } from "../../motore/numeri";
import { FALCATA_BUE } from "../bue/index";
import { FALCATA_MASTINO } from "../mastino/index";
import { FALCATA_MERCANTE } from "../mercante/index";
import { passoDi } from "../montanaro/posa";
import { FALCATA_ZOLLA } from "../zolla/index";
import { FALCATA_BUFALO } from "./index";

const Y = 1180;
/** Ognuno respira e sbatte gli occhi a tempo suo. */
const sta = (t: number, n: number) => ({ resp: Math.sin(t * 1.9 + n * 1.7), chiuso: batti(t, [0.9 + ((n * 0.7) % 1.6), 3.6 + ((n * 1.1) % 1.3)]) });
const p = (chi: string, x: number, posa: object = {}, y = Y): Attore => ({ chi, x, y, posa: posa as Attore["posa"] });
const va = (t: number, da: number, a: number) => liscio(clamp((t - da) / (a - da)));
const vaETorna = (t: number, a: number, b: number, c: number, d: number) => va(t, a, b) * (1 - va(t, c, d));

type Quadro = { dura: number; camera: { x: number; y: number; z: number }; chi: (t: number) => Attore[] };
const QUADRI: Quadro[] = [
  { dura: 5, camera: { x: 1330, y: 740, z: 0.5 }, chi: (t) => [
    p("bufalo", -180, { yaw: 0.6, collo: lerp(-0.2, 0.3, va(t, 1, 2.2)), ...sta(t, 1) }),
    p("rocco", 560, { yaw: 0.5, ...sta(t, 0) }),
    p("zara", 1040, { yaw: 0.2, testaPitch: -0.12, ...sta(t, 3) }),
    p("zolla", 1780, { yaw: -0.5, ...sta(t, 2) }),
    p("mercante", 2600, { yaw: -0.7, ...sta(t, 4) }),
  ] },
  { dura: 5.5, camera: { x: 1350, y: 850, z: 0.68 }, chi: (t) => {
    // Sodo alza la testa, gli costa; poi la riabbassa e basta
    const su = vaETorna(t, 0.8, 2, 3.6, 4.8);
    return [
      p("bufalo", 560, { yaw: 0.7, collo: lerp(-0.45, 0.55, su), gy: 0.3 * (1 - su), ...sta(t, 1) }),
      p("rocco", 1600, { yaw: -0.5, ...sta(t, 0) }),
      p("bufalo", 2260, { cucciolo: 1, yaw: -0.5, ...sta(t, 5) }),
    ];
  } },
  { dura: 5.5, camera: { x: 1350, y: 860, z: 0.62 }, chi: (t) => {
    // la colonna: uno dopo l'altro abbassano la testa
    const d = 120 * t;
    return [
      ...[0, 1, 2].map((n) => p("bufalo", 1900 - n * 900 + d, { seme: n + 1, yaw: 1.2, passo: passoDi(d + n * 130, FALCATA_BUFALO), collo: -0.75 * vaETorna(t, 0.8 + n, 1.6 + n, 2.4 + n, 3.3 + n), ...sta(t, n) }, 1090)),
      p("zara", 1480, { yaw: 0.1, testaPitch: -0.1, ...sta(t, 3) }),
    ];
  } },
  { dura: 6, camera: { x: 1350, y: 720, z: 0.55 }, chi: (t) => [
    // la proboscide scosta la polvere, poi indica
    p("zolla", 700, { yaw: 0.75, testaPitch: 0.1 * va(t, 0.8, 1.6), proboscide: [lerp(40, 0, va(t, 3.2, 4)) + Math.sin(t * 3) * 22 * (1 - va(t, 2.8, 3.2)), lerp(-16, -150, va(t, 3.2, 4.2)), lerp(210, 270, va(t, 3.2, 4.2))], proboscideSu: vaETorna(t, 0.6, 1.5, 5.2, 6), riccio: 0.5, ...sta(t, 1) }),
    p("zara", 1870, { yaw: -0.5, testaPitch: -0.1, ...sta(t, 3) }),
    p("rocco", 2350, { yaw: -0.6, ...sta(t, 0) }),
  ] },
  { dura: 5, camera: { x: 1350, y: 800, z: 0.68 }, chi: (t) => {
    // parla svelto, non li guarda mai
    const g = lerp(0.6, -0.5, va(t, 0.8, 1.3)) + 1.1 * va(t, 2.2, 2.7);
    const parla = t > 0.4 && t < 3.6 ? Math.abs(Math.sin(t * 9)) * (0.5 + 0.5 * Math.sin(t * 2.3)) : 0;
    return [
      p("mercante", 760, { yaw: 0.4, testaYaw: 0.4 + g * 0.6, testaPitch: -0.16 * va(t, 3, 3.5), bocca: Math.max(0, parla) * 0.7, ...sta(t, 4) }),
      p("bue", 1560, { yaw: -0.6, seme: 3, biscia: 1, ...sta(t, 2) }),
      p("zara", 2160, { yaw: -0.5, testaPitch: -0.12, ...sta(t, 3) }),
    ];
  } },
  { dura: 5, camera: { x: 1350, y: 760, z: 0.54 }, chi: (t) => {
    const [a, b, z] = [105 * t, 125 * t, 100 * t];
    return [
      p("bue", 2150 + b, { yaw: 1.3, passo: passoDi(b, FALCATA_BUE), seme: 1, ...sta(t, 1) }, 1090),
      p("mercante", 1230 + a, { yaw: 1.3, passo: passoDi(a, FALCATA_MERCANTE), ...sta(t, 2) }, 1090),
      p("zolla", 130 + z, { yaw: 1.3, passo: passoDi(z, FALCATA_ZOLLA), ...sta(t, 3) }),
    ];
  } },
  { dura: 5, camera: { x: 1350, y: 1010, z: 1.15 }, chi: (t) => {
    const d = 170 * t;
    return [
      p("biscia", 800, { corte: 1, yaw: 0.5, ...sta(t, 5) }, 1090),
      p("biscia", 1120, { corte: 3, yaw: 0.2, ...sta(t, 6) }, 1090),
      p("biscia", 1900, { corte: 4, yaw: -0.4, ...sta(t, 7) }, 1090),
      p("bissa", 640 + d, { yaw: 1.35, testaYaw: 1.35 - 0.9 * vaETorna(t, 1.8, 2, 3, 3.2), striscia: 1, alzata: 0.75, onda: d / 60, lingua: Math.max(0, Math.sin(t * 6)) * (Math.sin(t * 1.4) > 0 ? 1 : 0), ...sta(t, 1) }),
      p("aspide", 1650, { yaw: -0.4, testaYaw: lerp(-0.4, -0.8, va(t, 2, 3)), ...sta(t, 2) }),
      p("ratto", 2020, { conta: 1, chiuso: va(t, 3.6, 4) }),
    ];
  } },
  { dura: 6, camera: { x: 1350, y: 860, z: 0.68 }, chi: (t) => {
    // la carica, la frenata, e un passo solo di lato
    const k = clamp((t - 0.6) / 1.5);
    const corsa = 760 * (k < 0.8 ? k * 1.1 : lerp(0.88, 1, liscio((k - 0.8) / 0.2)));
    const giu = vaETorna(t, 0.2, 0.7, 1.8, 2.5);
    const lato = va(t, 4, 4.8);
    return [
      p("rocco", 2020, { yaw: -0.9, ...sta(t, 0) }),
      p("zara", 2500, { yaw: -0.8, ...sta(t, 3) }),
      p("mastino", 200 + corsa, { yaw: 1.2 - 0.5 * lato, testaYaw: lerp(1.2, 0.1, va(t, 4.6, 5.4)), carica: giu, passo: k > 0 && k < 1 ? passoDi(corsa, FALCATA_MASTINO * 1.7) : lato > 0 && lato < 1 ? passoDi(lato * FALCATA_MASTINO, FALCATA_MASTINO) : 0, ...sta(t, 1) }, Y - 46 * lato),
    ];
  } },
  { dura: 5, camera: { x: 1350, y: 920, z: 0.88 }, chi: (t) => {
    const d = 150 * t;
    return [
      p("mastino", 1150 + d, { seme: 1, yaw: 1.3, passo: passoDi(d, FALCATA_MASTINO * 0.72), ...sta(t, 1) }, 1060),
      p("mulo", 640, { yaw: 1, basto: 0, inchino: vaETorna(t, 0.8, 1.8, 3, 4), ...sta(t, 2) }),
      p("mastino", 2080, { seme: 2, ritta: 1, yaw: -0.3, testaYaw: lerp(-0.3, -0.9, va(t, 1, 1.6)), ...sta(t, 4) }),
      p("zara", 1300, { yaw: -0.5, ...sta(t, 3) }),
    ];
  } },
];
const FINE = QUADRI.reduce<number[]>((v, q) => [...v, (v.at(-1) ?? 0) + q.dura], []);
const quale = (t: number) => {
  const i = t >= FINE[FINE.length - 1] ? FINE.length - 1 : FINE.findIndex((f) => t < f);
  return { q: QUADRI[i], t: t - (FINE[i - 1] ?? 0) };
};
export const prova: Prova = {
  durata: FINE[FINE.length - 1],
  regia: {
    luogo: "rive_basse",
    tagli: FINE.map((fino) => ({ fino, fuoco: "figure" as const, primoPiano: false })),
    camera: (i: Istante) => quale(i.t).q.camera,
    luce: () => LUCI.giorno,
    attori: (i: Istante) => {
      const { q, t } = quale(i.t);
      return q.chi(t);
    },
  },
};
