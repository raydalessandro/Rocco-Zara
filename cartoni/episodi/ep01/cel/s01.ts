// s01 · La Soglia dall'alto (p.1): dal cielo (dove stanno i titoli) il drone scende: l'acqua, la collina, e di là l'Aperto.
import type { Regia } from "../../../cel/motore/contratti";
import { camTra } from "../../../cel/motore/camera";
import { LUCI } from "../../../cel/motore/luci";
import { clamp, lerp, liscio, rampa } from "../../../cel/motore/numeri";
import { quando } from "./incontro";

export const regia: Regia = {
  luogo: "soglia_alto",
  cielo: 1,
  tagli: [{ fino: 99, primoPiano: false }],
  camera(i) {
    // finché ci sono i titoli si resta quasi fermi sul cielo; poi giù, e i due mondi si aprono insieme
    const [sola, due] = i.battute;
    const giu = liscio(clamp((i.t - 2.4) / (sola.a - 1.4)));
    const c = camTra([1990, 425, 1.28], [1600, 830, 0.74], giu);
    // «dove un mondo finisce»: scivola sulla collina, dal lago verso l'oro
    const k = liscio(clamp((i.t - sola.a + 2.2) / (i.durata + 1.6 - sola.a + 2.2)));
    return { x: c.x + 130 * k, y: c.y - 25 * k, z: c.z * Math.pow(1.36, k) };
  },
  luce: () => LUCI.giorno,
  meteo: (i) => ({ vento: 0.35, luccichii: lerp(0.5, 0.9, rampa(i.t, 0, quando(i.battute[0], "in mezzo alla luce"))) }),
  attori: () => [],
};
