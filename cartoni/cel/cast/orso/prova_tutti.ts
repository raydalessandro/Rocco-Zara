// I personaggi nuovi di ep05-ep08 che si muovono, accanto a Rocco e Zara: quanto sono grandi, come stanno,
// come camminano, i gesti che servono alle scene.
//   npm run cartone:cel -- --prova cartoni/cel/cast/orso/prova_tutti.ts
import type { Attore, Istante, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { TAU, batti, clamp, lerp, liscio } from "../../motore/numeri";
import { inTondo } from "../artiglio/posa";
import { battito } from "../cecca/ali";
import { FALCATA_FAGOTTO, conta } from "../fagotto/index";
import { FALCATA_GIURATO } from "../giurato/index";
import { passoFelino } from "../leonessa/posa";
import { FALCATA_MONTANARO } from "../montanaro/index";
import { FALCATA_MULO } from "../mulo/index";
import { FALCATA_SORCIO } from "../sorcio/index";
import { FALCATA_TASSO, occhiAlleUscite } from "../tasso/gesti";
import { giroDoppio } from "../toraki/index";
import { SULLA_FASCIA } from "./index";
import { doppioPasso, passoDi } from "./posa";

const Y = 1180;
/** Ognuno respira e sbatte gli occhi a tempo suo. */
const sta = (t: number, n: number) => ({ resp: Math.sin(t * 1.9 + n * 1.7), chiuso: batti(t, [0.9 + ((n * 0.7) % 1.6), 3.6 + ((n * 1.1) % 1.3)]) });
const p = (chi: string, x: number, posa: object = {}, y = Y): Attore => ({ chi, x, y, posa: posa as Attore["posa"] });
const va = (t: number, da: number, a: number) => liscio(clamp((t - da) / (a - da)));

type Quadro = { dura: number; camera: { x: number; y: number; z: number }; chi: (t: number) => Attore[] };
const QUADRI: Quadro[] = [
  { dura: 5, camera: { x: 1280, y: 900, z: 0.68 }, chi: (t) => [
    p("rocco", 60, { yaw: 0.6, ...sta(t, 0) }),
    p("orso", 790, { yaw: 0.4, fascia: 1, ...sta(t, 1) }),
    p("leonessa", 1230, { yaw: lerp(0.4, 0.2, va(t, 1, 2)), testaYaw: lerp(0.4, -0.3, va(t, 1, 2)), ...sta(t, 2) }),
    p("zara", 1570, { yaw: 0.2, testaYaw: lerp(-0.3, 0.6, va(t, 2, 3)), testaPitch: -0.12, ...sta(t, 3) }),
    p("toraki", 1920, { yaw: -0.4, ...sta(t, 4) }),
    p("mulo", 2420, { yaw: -0.8, orecchie: [0.18 + 0.3 * va(t, 2.4, 2.8), 0.3], ...sta(t, 5) }),
  ] },
  { dura: 5, camera: { x: 1350, y: 1010, z: 1.05 }, chi: (t) => [
    p("zara", 720, { yaw: 0.5, ...sta(t, 3) }),
    p("tasso", 1010, { yaw: 0.2, ...sta(t, 1), ...occhiAlleUscite(t, 1.4) }),
    p("capocava", 1270, { yaw: -0.3, ...sta(t, 2) }),
    p("riccio", 1480, { capo: 1, yaw: -0.3, ...sta(t, 5) }),
    p("riccio", 1640, { seme: 2, corda: 1, yaw: -0.4, ...sta(t, 6) }),
    p("sorcio", 1820, { yaw: -0.3, trema: va(t, 2, 2.4), ...sta(t, 7) }),
    p("fagotto", 2040, { yaw: -0.4, ...sta(t, 8), ...conta(t) }),
  ] },
  { dura: 5, camera: { x: 1350, y: 930, z: 0.88 }, chi: (t) => {
    const k = va(t, 0.8, 1.6) * (1 - va(t, 4, 4.7));
    return [
      p("montanaro", 560, { yaw: 0.8, ...sta(t, 1), conta: lerp(2, 5, clamp((t - 1.6) / 2.2)), zoccoloSu: k }),
      p("zara", 1130, { yaw: -0.4, testaPitch: -0.15, ...sta(t, 3) }),
      p("giurato", 1460, { yaw: -0.5, seme: 1, ...sta(t, 4) }),
      p("giurato", 1790, { yaw: -0.4, giovane: 1, polsi: 6, seme: 2, zoccoloA: [-20, -70, 96], zoccoloSu: va(t, 1, 1.6) * (1 - va(t, 3.4, 4)), testaPitch: 0.35 * va(t, 1, 1.6), ...sta(t, 5) }),
      p("stambecco", 2150, { yaw: -0.9, testaYaw: lerp(-0.9, -0.2, va(t, 2.6, 3.4)), ...sta(t, 6) }),
    ];
  } },
  { dura: 5, camera: { x: 1350, y: 930, z: 0.95 }, chi: (t) => {
    const su = va(t, 3, 4.8);
    const parte = t > 3;
    const giro = (n: number) => inTondo(t * 0.09 + n / 3, 420, 0.16);
    return [
      ...[0, 1, 2].map((n) => { const g = giro(n); return p("gracchio", 1350 + g.x, { ...g.posa, colpo: n === 1 ? battito(t * 2.2) : 0.2 }, 600 + g.y); }),
      p("zara", 1000, { yaw: 0.6, testaPitch: -0.1 - 0.3 * su, ...sta(t, 3) }),
      p("artiglio", 1400 + 700 * su * su, parte ? { yaw: lerp(-0.4, 1.3, va(t, 3, 3.4)), busto: va(t, 3, 3.5), ali: 1, raccolte: va(t, 3.2, 3.8), colpo: battito((t - 3) * 2.6) } : { yaw: -0.4, testaYaw: lerp(-0.4, 0.1, va(t, 1, 1.3)), stringe: va(t, 1.2, 1.7), giu: va(t, 2.5, 3), ali: lerp(0.3, 0.9, va(t, 2.6, 3)), colpo: lerp(-0.7, 0.9, va(t, 2.6, 3)), ...sta(t, 9) }, Y - 520 * su),
      p("biscia", 1800, { yaw: -0.5, lingua: Math.max(0, Math.sin(t * 5)) * (Math.sin(t * 1.1) > 0 ? 1 : 0), sacca: 0, ...sta(t, 2) }),
    ];
  } },
  { dura: 5.5, camera: { x: 1350, y: 900, z: 0.78 }, chi: (t) => {
    const o = doppioPasso(t);
    const m = 150 * t;
    return [
      p("mulo", 420 + m, { yaw: 1.3, passo: passoDi(m, FALCATA_MULO), basto: 1, seme: 0, ...sta(t, 1) }, 1090),
      p("mulo", -230 + m, { yaw: 1.3, passo: passoDi(m + 90, FALCATA_MULO), basto: 3, seme: 2, ...sta(t, 2) }, 1090),
      p("orso", 1200 + o.strada, { yaw: 1.3, ritta: 0, fascia: 1, passo: o.passo, ...sta(t, 3) }),
    ];
  } },
  { dura: 5, camera: { x: 1350, y: 930, z: 0.84 }, chi: (t) => {
    const d = 150 * t;
    return [
      p("montanaro", 1650 + d * 0.8, { yaw: 1.25, passo: passoDi(d * 0.8, FALCATA_MONTANARO), ...sta(t, 2) }, 1090),
      p("giurato", 1200 + d * 0.8, { yaw: 1.25, seme: 1, passo: passoDi(d * 0.8 + 60, FALCATA_GIURATO), ...sta(t, 4) }, 1090),
      p("leonessa", 520 + d, { yaw: 1.3, inPiedi: 1, passo: passoFelino("leonessa", d), ...sta(t, 1) }),
    ];
  } },
  { dura: 4, camera: { x: 1350, y: 1030, z: 1.2 }, chi: (t) => {
    const [a, b, s] = [130 * t, 190 * t, 90 * t];
    return [
      p("tasso", 1000 + a, { yaw: 1.3, ritta: 0, passo: passoDi(a, FALCATA_TASSO), ...sta(t, 1) }, 1130),
      p("fagotto", 760 + b, { yaw: 1.3, ritta: 0, passo: passoDi(b, FALCATA_FAGOTTO), ...sta(t, 2) }),
      p("sorcio", 1500 + s, { yaw: 1.3, ritta: 0, passo: passoDi(s, FALCATA_SORCIO), ...sta(t, 3) }),
    ];
  } },
  { dura: 6, camera: { x: 1300, y: 940, z: 0.95 }, chi: (t) => {
    const k = va(t, 0.6, 1.3) * (1 - va(t, 4.6, 5.4));
    return [
      p("toraki", 900, { yaw: 0.6, annoda: k, giro: giroDoppio(t, 1.5, 2) % TAU, testaPitch: 0.4 * k, gy: 0.6 * k, ...sta(t, 1) }),
      p("zara", 1290, { yaw: -0.5, testaPitch: 0.12, ...sta(t, 3) }),
      p("orso", 1690, { yaw: -0.2, fascia: 1, mani: SULLA_FASCIA, opera: va(t, 1, 2) * (1 - va(t, 4.4, 5.4)), testaPitch: 0.2 * va(t, 1, 2), ...sta(t, 2) }),
    ];
  } },
];
const FINE = QUADRI.reduce<number[]>((v, q) => [...v, (v.at(-1) ?? 0) + q.dura], []);
const quale = (t: number) => {
  const n = Math.max(0, FINE.findIndex((f) => t < f));
  const i = t >= FINE[FINE.length - 1] ? FINE.length - 1 : n;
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
