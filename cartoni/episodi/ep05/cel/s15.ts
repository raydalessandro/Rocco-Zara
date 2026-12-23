// s15 · Contare i danni (p.9): Rocco contro il muro, il muso al bordo vicino; il vuoto è il molo rotto. Gli occhi vanno da un pezzo all'altro.
import { respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { luceFilm } from "../../../film/colori";
import { alla, rocco } from "./comune";

/** Lo stesso posto in s15 e s16. */
export const R = { x: 560, y: 1262 };
export const CAMERA = { x: 1130, y: 860, z: 0.85 };
/** Rocco che si vergogna, contro il muro. */
export const GIU = { yaw: -0.85, testaYaw: -1.05, testaPitch: 0.36, collo: 44, pena: 0.9, sorriso: -0.35, orecchie: [0.7, 0.7] as [number, number], bagnato: 0.3, pup: 0.46 };
function attori(i: Istante): Attore[] {
  const { t } = i;
  // uno, due, tre pezzi; poi più niente da contare
  const passi = [[2.6, 0.55, 0.05], [4.4, 0.9, 0.35], [6, 0.7, -0.15], [alla(i, "Io ci ho") - 0.3, 0, 0.9]] as const;
  let [gx, gy] = [-0.3, 0.7];
  for (const [q, x, y] of passi) { const k = rampa(t, q, q + 0.28); gx = lerp(gx, x, k); gy = lerp(gy, y, k); }
  const giu = rampa(t, passi[3][0], passi[3][0] + 0.9);
  return [rocco(i, R.x, R.y, { ...GIU, gx, gy, testaPitch: GIU.testaPitch + 0.08 * giu, collo: GIU.collo + 12 * giu })];
}
export const regia: Regia = recita(
  {
    luogo: "conca_molo_rotto",
    fondale: "tardoPomeriggio",
    cielo: 1,
    mondoDa: 440,
    peso: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(CAMERA, i.mondo),
    luce: (i) => luceFilm("ep05", "s15", i.t / i.durata),
    meteo: () => ({ vento: 0.12 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "malinconia", su: "Io ci ho", dopo: 0.8 }] },
);
