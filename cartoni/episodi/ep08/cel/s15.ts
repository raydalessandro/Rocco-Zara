// s15 · Ancora un giorno (p.13): Zara esce e rientra dal quadro, la coda che frusta; lui fermo dall'altra parte, che cerca le
// parole. In mezzo, pietra vuota.
import { passoZara } from "../../../cel/cast/zara/posa";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, LITE, da, dice, rocco, tra, zara } from "./comune";

/** Avanti e indietro: 330 pixel per parte, `GIRO` secondi andata e ritorno. */
const [LARGO, GIRO] = [165, 5.2];
function lei(i: Istante): Attore {
  const ferma = dice(i, "Toraki non aspetta") - 0.7;
  const t = Math.min(i.t, ferma);
  const w = (Math.PI * 2) / GIRO;
  // si ferma dove le tocca parlargli: girata verso di lui
  const f = w * (t - ferma);
  const x = LITE.zara + 40 + LARGO * Math.sin(f);
  const v = Math.cos(f);
  const fermo = rampa(i.t, ferma - 0.35, ferma + 0.15);
  const verso = liscio(rampa(v, -0.4, 0.4));
  const yaw = tra(-1.2, 1.2, verso);
  // la strada vera sotto le zampe: di tre quarti il passo a schermo è più corto
  let strada = 0;
  const passi = 120;
  for (let k = 0; k < passi; k++) {
    const c = Math.cos(w * ((t * (k + 0.5)) / passi - ferma));
    const y = tra(-1.2, 1.2, liscio(rampa(c, -0.4, 0.4)));
    strada += (Math.abs(c) / Math.max(0.3, Math.abs(Math.sin(y)))) * ((LARGO * w * t) / passi);
  }
  const parla = da(i, "Toraki non aspetta", -0.3, 0.4);
  const taglia = da(i, "Abbiamo dato", 0.5, 0.4);
  return zara(i, x, LITE.y, {
    yaw: tra(yaw, 0.85, fermo), testaYaw: tra(yaw * 0.85, 0.95, fermo), testaPitch: tra(0.1, -0.14, parla) - 0.06 * taglia, inPiedi: 1, passo: passoZara(strada) + 0.001, ampiezza: 1 - fermo,
    coda: 0.7 + 0.45 * Math.sin(i.t * 4.2), rabbia: 0.35 + 0.35 * parla, gx: 0.3 * fermo, gy: -0.3 * parla, orecchie: [0.45, 0.45], sorriso: -0.35, pup: 0.42, gonfia: 0.12 * parla,
  });
}
function lui(i: Istante): Attore {
  const parla = da(i, "Ancora un giorno", -0.5, 0.6);
  const cerca = da(i, "La Leonessa", 0.6, 0.6) * (1 - da(i, "Toraki non aspetta", 0, 0.4));
  const cade = da(i, "Abbiamo dato", 1, 0.6);
  return rocco(i, LITE.rocco, LITE.y, {
    yaw: -0.8, testaYaw: tra(-0.45, -0.85, parla) + 0.35 * cerca, testaPitch: tra(0.28, 0.12, parla) + 0.12 * cerca + 0.1 * cade, siede: 1, gx: tra(0.1, -0.4, parla), gy: tra(0.5, 0, parla) + 0.4 * cerca, pena: 0.5 + 0.35 * cade, sorriso: -0.15, orecchie: [0.2 + 0.3 * cade, 0.2 + 0.3 * cade], collo: 14,
  });
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s15"),
    luogo: "pietre_incise",
    mondoDa: 370,
    tagli: [{ fino: 7.65, primoPiano: false }, { fino: 13.35, primoPiano: false }, { fino: 17.35, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [1600, 900, 0.63], a: [1600, 900, 0.65] },
          { da: [2000, 930, 0.94], a: [2000, 930, 0.98] },
          { da: [1240, 1070, 1.1], a: [1230, 1070, 1.2] },
          { da: [1600, 900, 0.65], a: [1600, 900, 0.65] },
        ]),
        i.mondo,
      ),
    meteo: () => ({ vento: 0.35 }),
    attori: (i) => (i.taglio.n === 1 ? [lui(i)] : i.taglio.n === 2 ? [lei(i)] : [lui(i), lei(i)]),
  },
  { gesti: [{ chi: "rocco", gesto: "esita", su: "detto che", dopo: 0.1 }] },
), { quanto: 0.4 });
