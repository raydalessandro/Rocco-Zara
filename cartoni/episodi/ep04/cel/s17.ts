// s17 · Il punto più alto (p.13): l'acqua nera fino all'orlo; di Rocco il dorso e il muso; la fila si ferma.
import { POSE, nellAcqua } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import { VARCO } from "../../../cel/luoghi/rive_basse";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Regia } from "../../../cel/motore/contratti";
import { batti, lerp, liscio, ondeggia, rampa } from "../../../cel/motore/numeri";
import { MASSI, NOTTE_FONDA, linceFerma, pausa, pelo, portatrice, quando, scena } from "./comune";

const { durata, b } = scena("s17");
const [alto, quasi] = b;
const NEL_VARCO = pausa(alto, quasi);
const SUI_MASSI = quando(quasi, "La fila") - 0.2;
const PIENA = 0.98;
/** Quanta strada fanno: rallentano, e si fermano ognuna su un masso. */
const FERME = [
  { m: 4, seme: 2, porta: "cucciolo" },
  { m: 2, seme: 6, porta: "cesta" },
  { m: 1, seme: 4, porta: "cucciolo" },
] as const;

export const regia: Regia = {
  luogo: "rivalba_alto",
  fondale: "notteTempesta",
  tagli: [
    { fino: NEL_VARCO, primoPiano: false },
    { fino: SUI_MASSI, luogo: "rive_basse", sfuma: 1, primoPiano: false },
    { fino: 99, luogo: "rivalba", primoPiano: false },
  ],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [2300, 930, 0.7], a: [2300, 1000, 0.95], morbida: true },
        { da: [1840, 1080, 1.05], a: [1800, 1090, 1.25], morbida: true },
        { da: [2700, 960, 0.8], a: [2700, 960, 0.74], morbida: true },
      ]),
      i.mondo,
    ),
  luce: () => NOTTE_FONDA,
  meteo: () => ({ vento: 0.12, piena: PIENA }),
  attori(i): Attore[] {
    const { t } = i;
    if (i.taglio.n === 0) return [];
    if (i.taglio.n === 1) {
      const posa: PosaRocco = { ...POSE.sommerso, bagnato: 0.4, acqua: POSE.sommerso.acqua + 5 * ondeggia(i.mondo * 0.9, 5), corrente: -0.25, spinta: -0.3, resp: Math.sin(i.mondo * 1.2) * 1.3, chiuso: Math.max(0.25, batti(t, [quasi.da + 1.4])) };
      return [{ chi: "rocco", x: VARCO.x, y: nellAcqua(pelo(PIENA), posa), posa }];
    }
    const k = liscio(rampa(t, SUI_MASSI - 1.5, durata - 1));
    return FERME.map((f) => {
      const fine = MASSI[f.m].x;
      const x = lerp(fine - 330, fine, k);
      const a = portatrice(i, x, fine, { seme: f.seme, porta: f.porta });
      const fermo = rampa(k, 0.9, 1);
      return { ...a, posa: { ...a.posa, corsa: 0, ampiezza: 1 - fermo, testaYaw: lerp(1, 0.7, fermo), orecchie: [0.3 * fermo, 0.3 * fermo], ...(fermo >= 1 ? { ...linceFerma(i, 1, f.seme, []), yaw: 1.15, testaYaw: 0.7, porta: f.porta, orecchie: [0.3, 0.3] as [number, number], passo: a.posa.passo, ampiezza: 0 } : {}) } } as Attore;
    });
  },
};
