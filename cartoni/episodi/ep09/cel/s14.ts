// s14 · Il mondo si fermò (p.11): due facce, ognuna al centro del suo quadro, grandi uguali. E in mezzo due cuccioli in una pozza.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { LUCI } from "../../../cel/motore/luci";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { luogo } from "../../../cel/luoghi/gran_guado";
import { DA_PICCOLO } from "../../../cel/cast/rocco/moto";
import { luceFilm } from "../../../film/colori";
import { EP09 } from "../copione";
import { bestia, gira, rocco, tempi, zara } from "./comune";
import { colonna } from "./s10";

const T = tempi(EP09, "s14");
/** Sulla riva sud: Rocco appena uscito dall'acqua, Sodo un poco più avanti, voltato. Anche in s15. */
export const RIVA = { rocco: 5420, zara: 4930, sodo: 7020, y: 1420 } as const;
const POZZA = T.su(1, "stessa pozza") - 1.1;
const TORNA = T.a(1) + 0.4;

export const sodo = (i: Istante, x: number, y: number, posa: Parameters<typeof bestia>[4] = {}, altro: Parameters<typeof bestia>[5] = {}): Attore => bestia(i, "bufalo", x, y, { seme: 0, ...posa }, { voce: "sodo", ...altro });

function pozza(i: Istante): Attore[] {
  // due piccoli che saltano nell'acqua, uno su e l'altro giù
  const salta = (f: number) => Math.max(0, Math.sin(i.t * 5.2 + f));
  const [a, b] = [salta(0), salta(Math.PI)];
  return [
    bestia(i, "bufalo", 4170, luogo.terra(4170) - 70 * b, { seme: 0, cucciolo: 1, yaw: -0.8, testaYaw: -0.6, testaPitch: -0.12 * b, sorriso: 0.8, felice: 0.7, bocca: 0.35, collo: 0.3 }, { appoggia: b === 0 }),
    rocco(i, 3500, luogo.terra(3500) + 10 - 70 * a, { ...DA_PICCOLO, yaw: 0.8, testaYaw: 0.65, testaPitch: 0.08 - 0.16 * a, sorriso: 0.95, felice: 0.7, bocca: 0.4, zampaAlta: 0.7 * a, orecchie: [-0.15, -0.15] }, { appoggia: a === 0 }),
  ];
}
function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n === 3) return pozza(i);
  const su = rampa(t, T.su(0, "il mondo"), T.su(0, "il mondo") + 0.9);
  const vede = rampa(t, T.a(0) + 0.1, T.a(0) + 0.9);
  // la colonna va avanti dietro di loro; quando si vedono, non c'è più nessuno
  return [
    ...(i.taglio.n === 0 ? colonna(i, 3600, 7, { ogni: 560, dy: -110, scala: 0.62, v: 80 }) : []),
    sodo(i, RIVA.sodo, RIVA.y - 20, { yaw: -0.9, collo: lerp(-0.7, 0.35, su), testaYaw: lerp(-0.7, -0.82, su), testaPitch: lerp(0.3, 0, su), gx: -0.3, pup: 0.55 }),
    rocco(i, RIVA.rocco, RIVA.y, { yaw: 0.95, testaYaw: 0.85, testaPitch: 0.1, gx: 0.35, pup: lerp(0.5, 0.62, vede), sorriso: 0.12 * vede, pena: 0.2 + 0.3 * vede, orecchie: [-0.1 * vede, -0.1 * vede], resp: 0.2 }),
    zara(i, RIVA.zara, RIVA.y + 20, { yaw: 1.05, testaYaw: 0.95, testaPitch: -0.1, gx: 0.3, orecchie: [0, 0] }),
  ];
}
export const regia: Regia = gira(T, {
  luogo: "gran_guado",
  mondoDa: 330,
  cielo: 2,
  tagli: [{ fino: T.su(0, "il mondo") - 0.2 }, { fino: T.a(0) + 0.35, fuoco: "figure", primoPiano: false }, { fino: POZZA, fuoco: "figure", primoPiano: false }, { fino: TORNA, sfuma: 1.2, primoPiano: false, fondale: "tardoPomeriggio" }, { fino: 99, sfuma: 1.3, fuoco: "figure", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [5950, 900, 0.62], a: [6020, 905, 0.64], morbida: true },
    { da: [6700, 730, 1.16], a: [6720, 720, 1.22], morbida: true },
    { da: [RIVA.rocco + 230, 790, 1.12], a: [RIVA.rocco + 230, 780, 1.18], morbida: true },
    { da: [3780, 1140, 1.12], a: [3780, 1120, 1.22], morbida: true },
    { da: [RIVA.rocco + 230, 780, 1.18], a: [RIVA.rocco + 230, 780, 1.18] },
  ]), i.mondo),
  luce: (i) => (i.taglio.n === 3 ? LUCI.tardoPomeriggio : luceFilm("ep09", "s14", i.t / i.durata)),
  velo: (i) => (i.taglio.n === 3 ? { colore: "#fff0cc", forza: 0.16 } : null),
  meteo: (i) => ({ vento: 0.25, luccichii: i.taglio.n === 3 ? 1 : 0.4 }),
  attori,
}, { vita: { rocco: 0.4 } });
