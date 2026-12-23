// s10 · La colonna (p.7): dall'alto le righe si stringono in una sola. La carovana è la cosa più piccola.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { luogo } from "../../../cel/luoghi/gran_guado";
import { FALCATA_BUE } from "../../../cel/cast/bue";
import { FALCATA_BUFALO } from "../../../cel/cast/bufalo";
import { FALCATA_MERCANTE } from "../../../cel/cast/mercante";
import { FALCATA_MULO } from "../../../cel/cast/mulo";
import { EP09 } from "../copione";
import { alPasso, bestia, gira, marcia, rocco, sempre, tempi, zara, zoccoli } from "./comune";

const T = tempi(EP09, "s10");
const FALCATE: Record<string, number> = { bue: FALCATA_BUE, bufalo: FALCATA_BUFALO, mulo: FALCATA_MULO, mercante: FALCATA_MERCANTE };

/** La colonna del tributo: teste basse, tutte verso sud, allo stesso passo. `dy` è quanto sta più in là o più in qua della riva. */
export const colonna = (i: Istante, da: number, n: number, { ogni = 620, dy = 0, scala = 0.8, v = 110, semi = 2 } = {}): Attore[] =>
  Array.from({ length: n }, (_, k) => {
    const x = da + k * ogni + ((k * 137) % 90) + v * i.t;
    const chi = k % 3 === 1 ? "bue" : "bufalo";
    return bestia(i, chi, x, luogo.terra(x) + dy, { ...zoccoli(sempre(i.t + k * 0.37, v), 1.3, FALCATE[chi], scala), seme: semi + k, collo: -0.5, testaPitch: 0.18, gy: 0.4, orecchie: [0.4, 0.4] }, { scala });
  });

function attori(i: Istante): Attore[] {
  if (i.taglio.n === 0) return [];
  const s = 0.56;
  const v = 160 * s;
  const m = marcia(i.t, T.durata, 0, 0);
  const x = 700 + v * i.t;
  const y = 1290;
  const z = sempre(i.t, v);
  return [
    ...colonna(i, 2480, 6, { ogni: 520, scala: 0.74, v, semi: 3 }),
    zara(i, x, y, { ...alPasso({ d: z.d / s, vivo: 1 }, 1.25) }, { scala: s }),
    rocco(i, x + 420, y, { ...m.posa, testaPitch: 0.24 }, { scala: s }),
    bestia(i, "mulo", x + 830, y, { ...zoccoli(z, 1.25, FALCATA_MULO, 0.6), seme: 1, basto: 1 }, { scala: 0.6 }),
    bestia(i, "mercante", x + 1240, y, { ...zoccoli(z, 1.25, FALCATA_MERCANTE, s), carico: 1 }, { scala: s }),
  ];
}
export const regia: Regia = gira(T, {
  luogo: "gran_guado_alto",
  mondoDa: 250,
  tagli: [{ fino: T.su(0, "e la carovana") - 0.4, primoPiano: false }, { fino: 99, sfuma: 1.2, luogo: "gran_guado" }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [2100, 720, 0.86], a: [2100, 980, 0.72], morbida: true },
    { da: [2500, 900, 0.62], a: [2350, 900, 0.64], morbida: true },
  ]), i.mondo),
  attori,
});
