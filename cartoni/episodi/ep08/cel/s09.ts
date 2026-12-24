// s09 · Comodo (p.8): la schiena di Rocco come una strada, ferma. I passanti piccoli, uno alla volta; un riccio si ferma a
// metà, saggia col piede, annuisce.
import { fermo } from "../../../cel/cast/rocco/moto";
import { SALTO } from "../../../cel/luoghi/canalone";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, dice, rocco, tra, uno, va } from "./comune";

/** Dove si mettono i piedi: gli orli, e in mezzo la schiena. */
const strada = (x: number) => SALTO.orlo + 6 - 10 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - SALTO.da) / (SALTO.a - SALTO.da))));

function attori(i: Istante): Attore[] {
  const c = dice(i, "Comodo");
  const m = va(i.t, -1.4, c + 1, 560);
  const riparte = va(i.t, c + 2, 6, 900);
  const x = 1960 + m.d + riparte.d;
  const saggia = rampa(i.t, c - 0.3, c - 0.05) * (1 - rampa(i.t, c + 0.15, c + 0.45));
  const si = rampa(i.t, c + 0.7, c + 0.95) - rampa(i.t, c + 1, c + 1.3);
  const vivo = Math.max(m.vivo, riparte.vivo);
  const passa = (chi: "giurato" | "capocava" | "stambecco", seme: number, x0: number, da_: number, v: number) => {
    const u = i.t - da_;
    const vivo = rampa(u, 0, 0.5);
    const d = Math.max(0, u - 0.25 * Math.min(1, Math.max(0, u) * 2)) * v;
    return uno(i, chi, seme, x0 + d, strada(x0 + d), d, vivo, { testaPitch: 0.16 }, { appoggia: true, scala: 0.8 });
  };
  const sotto = liscio(da(i, "Era il massimo", 0.6, 1));
  // passano dietro la sua testa, sulla schiena
  return [
    passa("giurato", 4, 1440, 5.6, 230),
    passa("capocava", 1, 1650, 4.3, 220),
    passa("stambecco", 3, 1830, 3, 180),
    uno(i, "riccio", 0, x, strada(x), m.d + riparte.d, vivo, { capo: 1, ritta: 1 - vivo, yaw: tra(0.5, 1.25, vivo), testaYaw: tra(0.35, 1.1, vivo), testaPitch: 0.05 + 0.3 * saggia + 0.34 * si, gy: 0.6 * saggia, bocca: i.bocca("riccio") }, { appoggia: true }),
    rocco(i, SALTO.x, SALTO.gradino, {
      ...fermo(i.mondo, -1.35), yaw: -1.35, testaYaw: tra(-1.05, -0.7, sotto), testaPitch: tra(0.1, 0, sotto), pianta: 1, spinta: 0.2, gx: 0.3, gy: -0.6, sorriso: 0.2 + 0.25 * sotto, orecchie: [0.15, 0.15], resp: 0.3 * Math.sin(i.mondo * 1.6),
    }, { appoggia: true }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s09"),
    terreno: false,
    luogo: "canalone",
    mondoDa: 235,
    tagli: [{ fino: 99, primoPiano: false, fuoco: "figure" }],
    camera: (i) => respiro(camTra([2400, 800, 1], [2380, 830, 0.94], i.t / i.durata, true), i.mondo),
    meteo: () => ({ vento: 0.25 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "imbarazzo", su: "in tanti", dopo: -0.4, forza: 0.6 }] },
));
