// s11 · Reggo io (p.7): Rocco dal basso, enorme contro il cielo. Una zampa nell'acqua, poi l'altra.
import { POSE, cammina } from "../../../cel/cast/rocco/moto";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { lerp, liscio, rampa } from "../../../cel/motore/numeri";
import { type Attore, NOTTE, argine, ombra, pausa, pelo, roccoFermo, scena } from "./comune";

const { durata, b } = scena("s11");
const [reggo, nessuno] = b;
const STACCO = pausa(reggo, nessuno);
const PIENA = 0.7;
const X0 = 2720;
const T = (t: number) => cammina(t, { da: STACCO - 0.5, durata: durata - STACCO + 1.6, passi: 7, yaw: -1.15 });

export const regia: Regia = {
  luogo: "rive_basse",
  fondale: "notteTempesta",
  cielo: 9,
  tagli: [{ fino: STACCO, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [2560, 760, 0.8], a: [2550, 750, 0.86], morbida: true }, { da: [2390, 930, 0.86], a: [2230, 1020, 0.96], morbida: true }]), i.mondo),
  luce: () => NOTTE,
  meteo: () => ({ vento: 0.45, piena: PIENA }),
  attori(i): Attore[] {
    const { t } = i;
    const R = roccoFermo(i, -1, [reggo.a + 0.35]);
    if (i.taglio.n === 0) return [{ chi: "rocco", x: X0, y: argine(X0) + 30, scala: 1.12, bordo: 1, posa: { ...R, ...POSE.dalBasso, testaPitch: 0.2, gy: 0.1, gx: -0.5, pena: 0, sorriso: 0.1, chiuso: R.chiuso, bocca: i.bocca("rocco") } }];
    const c = T(t);
    const x = X0 - 90 + c.dx;
    // scende dall'argine nell'acqua: la zampa cerca il fondo
    const scende = liscio(rampa(2790 - x, 0, 330));
    return [{ chi: "rocco", x, y: lerp(argine(2700) + 6, pelo(PIENA) + 130, scende), posa: { ...R, ...c.posa, testaYaw: -1, testaPitch: 0.2 + (c.posa.testaPitch ?? 0), pena: 0.1 } }];
  },
  ombre: (i) => (i.taglio.n ? [] : [ombra(X0, argine(X0) + 30, 440)]),
  cose: (i) => [
    { tipo: "spruzzi", piano: "dietro", dati: { x: 1880, y: pelo(PIENA) - 14, largo: 700, alto: 130, forza: 1, seme: 5 } },
    ...(i.taglio.n ? [0.55, 0.78].map((k) => ({ tipo: "tuffo", dati: { x: 2110 - 90 * k, y: pelo(PIENA) + 8, u: i.q - lerp(STACCO, durata, k), scala: 1.4 } })) : []),
  ],
};
