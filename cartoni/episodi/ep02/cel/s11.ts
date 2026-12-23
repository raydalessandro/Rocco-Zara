// s11 · Il riflesso (p.7): nell'acqua il cielo e le canne sono netti, lei no. Una foglia la rompe; si ricompone, sempre sfumata.
// Il muso non arriva MAI netto: è la cosa che l'episodio lascia aperta.
import { BORDO } from "../../../cel/luoghi/vespro_specchio";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, ondeggia, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm } from "../../../film/colori";
import { att, frase, luceLago, zaraSta } from "./vespro";

const X = 1800;
/** Dove sta il muso nell'acqua, visto con i suoi occhi. */
const MUSO = { x: X, y: 1290 };
/** La foglia tocca l'acqua dopo «le facce di tutti». */
const TOCCA = 10.6;

export const regia: Regia = recita(
  {
    luogo: "vespro_specchio",
    fondale: fondaleFilm("ep02", "s11"),
    peso: true,
    inerzia: true,
    cielo: 2,
    tagli: [
      { fino: 4.2, primoPiano: false },
      { fino: 9.3, primoPiano: false, sfuma: 0.8 },
      { fino: 14.1, primoPiano: false },
      { fino: 18.6, primoPiano: false, sfuma: 1.2 },
      { fino: 99, primoPiano: false, sfuma: 1.2 },
    ],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [X, 800, 0.72], a: [X, 850, 0.84], morbida: true },
          { da: [MUSO.x, MUSO.y - 400, 1.6], a: [MUSO.x, MUSO.y - 365, 1.85] },
          { da: [MUSO.x, MUSO.y - 350, 2.0], a: [MUSO.x, MUSO.y - 355, 1.9] },
          { da: [2350, 1130, 0.95], a: [2560, 1090, 0.95], morbida: true },
          { da: [MUSO.x, MUSO.y - 345, 2.0], a: [MUSO.x, MUSO.y - 400, 1.6], morbida: true },
        ]),
        i.mondo,
      ),
    luce: (i) => luceLago(i, "s11"),
    meteo: () => ({ vento: 0.1 }),
    attori(i): Attore[] {
      const Z = zaraSta(i, [3.4, 9.3, 25.6]);
      if (i.taglio.n === 0) {
        const s = rampa(i.t, 0.3, 1.9);
        return [att("zara", { x: X, y: BORDO + 4 }, { ...Z, yaw: 0.95, testaYaw: 0.8, sporge: s, gy: 0.7 * s, gx: 0.2, coda: 0.3, involto: 1 }, { scala: 0.7, riflesso: { y: BORDO + 6, sfuma: 0.6, onda: 0.35 } })];
      }
      if (i.taglio.n === 3) return [];
      // la foglia lo rompe di colpo; si ricompone piano, e resta incerto
      const rotto = rampa(i.t, TOCCA, TOCCA + 0.25) * (1 - rampa(i.t, TOCCA + 0.9, TOCCA + 3.4));
      const fine = frase(i, "vero una volta sola");
      const giu = rampa(i.t, fine.a - 0.6, fine.a + 0.8);
      const guarda = ondeggia(i.mondo * 0.5, 3);
      return [
        att(
          "zara",
          MUSO,
          { ...Z, yaw: 0.12, testaYaw: 0.1 + 0.12 * guarda, testaPitch: 0.1 + 0.08 * giu, testaRoll: 0.07 * Math.sin(i.t * 0.7), gx: 0, gy: 0.15 + 0.3 * giu, pup: 0.55, sorriso: -0.12, orecchie: [Z.orecchie[0] + 0.12 + 0.2 * giu, Z.orecchie[1] + 0.12 + 0.2 * giu] },
          { riflesso: { solo: true, sfuma: lerp(0.52 + 0.05 * guarda, 1, rotto), onda: lerp(0.28, 1, rotto), forza: 0.8 } },
        ),
      ];
    },
    cose: (i: Istante) => (i.taglio.n === 2 ? [{ tipo: "foglia", dati: { x: MUSO.x + 60, y: MUSO.y - 270, t: i.t - TOCCA } }] : []),
  },
  {
    gesti: [
      { chi: "zara", gesto: "dubbio", su: "sfumata", dopo: 0.3 },
      { chi: "zara", gesto: "malinconia", su: "una volta sola", dopo: 0.4 },
    ],
  },
);
