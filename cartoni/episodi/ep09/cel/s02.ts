// s02 · Si tira avanti (p.2): i buoi al lavoro lungo il fosso. L'ombra di Rocco arriva prima di lui, e le teste si girano.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { FALCATA_BUE } from "../../../cel/cast/bue";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { EP09 } from "../copione";
import { alPasso, bestia, gira, marcia, rocco, sempre, tempi, zara, zoccoli } from "./comune";

const T = tempi(EP09, "s02");
const ENTRA = T.su(3, "era la prima") - 1.5;
const FOSSO = 1235;

function buoi(i: Istante, guarda: number): Attore[] {
  const v = rampa(i.t, T.da(1) - 0.9, T.da(1) - 0.2);
  const passo = zoccoli(sempre(i.t, 23), 1.25, FALCATA_BUE, 0.86);
  const x = i.t * 38;
  const testa = (k: number, su = 0) => ({ collo: lerp(-0.85, 0.15, Math.max(su, k)), testaYaw: lerp(1.1, -0.75, k), testaPitch: lerp(0.25, 0, Math.max(su, k)), giogo: 1 });
  return [
    // chi parla sta per primo
    bestia(i, "bue", 3120, FOSSO + 10, { seme: 0, yaw: -0.75, giogo: 1, collo: lerp(-0.9, 0.35, v), testaYaw: -0.6, testaPitch: lerp(0.3, -0.02, v), gx: lerp(0, -0.4, v) }, { scala: 0.9, voce: "bue" }),
    bestia(i, "bue", 1980 + x * 0.6, FOSSO, { seme: 2, ...passo, ...testa(rampa(i.t, guarda + 0.5, guarda + 1.5)) }, { scala: 0.86 }),
    bestia(i, "bue", 3950 + x * 0.6, FOSSO, { seme: 3, ...passo, ...testa(rampa(i.t, guarda + 1.1, guarda + 2.1)) }, { scala: 0.84 }),
  ];
}
function attori(i: Istante): Attore[] {
  const chi = buoi(i, ENTRA + 2);
  if (i.taglio.n < 2) return chi;
  const m = marcia(i.t - ENTRA, 14, 900, 1440);
  const z = { d: (i.t - ENTRA) * 160 + 1600, vivo: 1 };
  return [...chi, zara(i, m.x - 640, 1450, { ...alPasso(z, 1.25), testaPitch: 0.05, orecchie: [0.4, 0.4] }), rocco(i, m.x, m.y, { ...m.posa, sorriso: 0, pena: 0.35 }, { scala: m.scala })];
}
export const regia: Regia = popola(gira(T, {
  luogo: "aperto_via",
  mondoDa: 40,
  tagli: [{ fino: T.da(1) - 0.5 }, { fino: T.a(2) + 0.15, fuoco: "figure", primoPiano: false }, { fino: 99 }],
  camera: (i) => respiro(i.taglio.n < 2
    ? perTaglio(i, [{ da: [2900, 900, 0.64], a: [3000, 920, 0.7], morbida: true }, { da: [2960, 900, 1.25], a: [2960, 895, 1.32], morbida: true }])
    : camTra([2350, 1010, 0.74], [3080, 940, 0.66], i.taglio.u, true), i.mondo),
  // il sole alle loro spalle: l'ombra va avanti
  luce: (i) => ({ ...luceFilm("ep09", "s02"), ...(i.taglio.n < 2 ? {} : { lato: -1, portata: { lunga: 1.35, forza: 0.5, morbida: 0.2 } }) }),
  attori,
}, { vita: { bue: 0.6 } }), { quanto: 0.6 });
