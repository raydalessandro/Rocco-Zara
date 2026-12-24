// s11 · Grande (p.6): la Leonessa passa in rassegna il molo, si ferma, lo guarda dal corno alle zampe. Lui gira via la testa.
import { MOLO } from "../../../cel/luoghi/conca_molo";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { SUL_MOLO, alla, daLeonessa, detta, leonessa, muto, quadro, riccio, rocco, testa, va } from "./comune";

const Y = MOLO.piedi + 10;
const L = { x: 2020, y: Y + 6 };
const R = { x: 3070, y: SUL_MOLO };
const FERMA = 4.9;
const T = testa("leonessa", L.x, L.y);
const Q = [
  { da: [1900, 900, 0.7], a: [2150, 900, 0.72] },
  quadro("orgoglio", [T], { verso: 1, su: 0.38, stringe: 1.05 }),
  quadro("vergogna", [testa("rocco", R.x, R.y)], { verso: 1, davanti: 0.2, testa: 0.36 }),
  quadro("intesa", [T, testa("rocco", R.x, R.y)], { tra: 0.4, stringe: 1.05 }),
] as never as Parameters<typeof perTaglio>[1];
function attori(i: Istante): Attore[] {
  const { t } = i;
  const m = va(t, -1.4, FERMA + 1.4, 1250);
  // dal corno alle zampe, e di nuovo su
  const grande = detta(i, "Grande");
  const su = rampa(t, FERMA + 0.1, FERMA + 0.7);
  const giu = rampa(t, FERMA + 0.9, FERMA + 1.8) - rampa(t, grande.da - 0.5, grande.da);
  // appena lo sente: la testa va via, e il corno con lei
  const via = rampa(t, grande.da + 0.45, grande.da + 1.6);
  const muri = alla(i, "Abbiamo pesi");
  const ascolta = rampa(t, muri - 0.1, muri + 0.9);
  const saluta = (x: number) => { const d = rampa(L.x - 1250 + m.d, x - 260, x + 60); return 0.18 * d; };
  return [
    muto(i, 1480, Y - 30, { seme: 1, yaw: 0.5, testaPitch: saluta(1480) }),
    riccio(i, 1690, Y - 26, { seme: 3, yaw: 0.2, corda: 1 }),
    leonessa(i, L.x - 1250 + m.d, L.y, { ...daLeonessa(m, 1.15), yaw: lerp(1.15, 0.85, su), testaYaw: lerp(1.05, 0.8, su), testaPitch: -0.14 * su + 0.32 * giu, gx: 0.5, gy: -0.5 * su + 0.8 * giu }),
    rocco(i, R.x, R.y, {
      yaw: -0.85, testaYaw: lerp(-0.72, 0.95, via), testaPitch: 0.16 + 0.16 * via - 0.06 * ascolta, collo: 26 * via, gx: lerp(-0.4, 0.3, via), gy: lerp(0.2, 0.7, via), sorriso: lerp(0.15, -0.3, via),
      pena: 0.2 + 0.7 * via, orecchie: [0.65 * via, 0.65 * via - 0.45 * ascolta],
    }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "conca_molo",
    fondale: "giorno",
    cielo: 7,
    mondoDa: 330,
    peso: true,
    terreno: true,
    tagli: [{ fino: 4.5, primoPiano: false }, { fino: 9.4, fuoco: "figure", primoPiano: false }, { fino: 12.5, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, Q), i.mondo),
    luce: (i) => luceFilm("ep05", "s11", i.t / i.durata),
    meteo: () => ({ vento: 0.2 }),
    attori,
  },
  { gesti: [{ chi: "leonessa", gesto: "dubbio", su: "Abbiamo pesi", dopo: 0.2, forza: 0.6 }] },
), { quanto: 0.35 });
