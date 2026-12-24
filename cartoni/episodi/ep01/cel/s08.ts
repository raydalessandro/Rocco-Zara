// s08 · Un masso grigio che si muoveva (p.5): lei di vedetta, e laggiù tre massi. Uno cammina.
import { fermo, ombraSotto } from "../../../cel/cast/rocco/moto";
import { luogo } from "../../../cel/luoghi/soglia_aperto";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { dopoAttesa } from "../attese";
import { quando } from "./incontro";
import { VEDETTA, VENTO, inCammino } from "./lontano";
import { DIETRO_LA_ROCCIA, vita, zara } from "./zara_sola";
import { luceDi, rigira } from "./rigiro";

const YAW = -1.15;
const LONTANO = [0.12, 0.2] as const;

function masso(i: Istante, t: number) {
  const n = i.taglio.n;
  const s = LONTANO[n];
  const a = inCammino(t, { da: -2, durata: 12, passi: 14, yaw: YAW }, n ? 3960 : 1960, { ...fermo(i.mondo, YAW), testaYaw: -1.1, testaPitch: 0.42, abbassa: 0.75, collo: 26, vento: 0.6 }, s);
  // lontano poggia più in alto, verso l'orizzonte
  return { ...a, y: luogo.terra(a.x) - (n ? 44 : 78) };
}

export const regia: Regia = popola(rigira(dopoAttesa("s08", {
  luogo: "soglia_aperto",
  cielo: 3,
  tagli: [{ fino: 3.1 }, { fino: 99, primoPiano: false }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1480, 1000, 0.92], a: [1520, 1000, 1.0], morbida: true },
        { da: [3900, 1310, 1.45], a: [3870, 1310, 1.6], morbida: true },
      ]),
      i.mondo,
    ),
  luce: luceDi("s08"),
  meteo: () => VENTO,
  attori(i) {
    if (i.taglio.n) return [masso(i, i.t)];
    const vede = rampa(i.t, quando(i.battute[0], "vide") - 0.2, quando(i.battute[0], "vide") + 0.2);
    const E = vita(i);
    // le orecchie si drizzano, il collo si allunga
    return [masso(i, i.t), zara(VEDETTA.x, VEDETTA.y, { ...E, yaw: 1.05, testaYaw: 1.15, testaPitch: 0.05 - 0.1 * vede, collo: -0.4 + 0.4 * vede, orecchie: [0.4 * (1 - vede), 0.4 * (1 - vede)], coda: 0.12 + 0.1 * Math.sin(i.t * 1.6) + 0.2 * vede }, DIETRO_LA_ROCCIA)];
  },
  ombre(i) {
    const m = masso(i, i.q);
    const o = ombraSotto(m.x, m.y, YAW, m.scala, 0.5);
    return o;
  },
}), [
  { chi: "zara", gesto: "allerta", su: "un masso grigio" },
]));
