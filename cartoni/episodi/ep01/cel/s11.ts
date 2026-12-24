// s11 · Il masso sale la collina (p.7): lui sale, le zampe di lei dicono via, e lei resta.
import { cammina, fermo, ombraSotto } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { PosaZara } from "../../../cel/cast/zara/posa";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { dopoAttesa } from "../attese";
import { CIELO, MONDO, TERRA, X_ZARA, ciglia, ombraZara, quando, rocco, zara } from "./incontro";
import { luceDi, rigira } from "./rigiro";

const YAW = -0.95;
const DI_SPALLE = { x: 1180, y: 1290 } as const;
/** È ancora lontano, sull'orlo della collina: piccolo, un masso che cammina. */
const LONTANO = 0.32;

function masso(i: Istante, t: number) {
  // 1,73 zampe al secondo: è il passo che si sente
  const durata = i.durata + 2;
  const c = cammina(t, { da: -1.2, durata, passi: Math.round(durata * 1.73), yaw: YAW });
  const f = fermo(i.mondo, YAW);
  const posa: PosaRocco = { ...f, ...c.posa, testaYaw: -0.8, testaPitch: 0.2 + c.posa.testaPitch!, salita: 0.1, pena: 0.25, gx: -0.3, gy: 0.2, chiuso: ciglia(i, "rocco", [1.7]) };
  // sale dal versante aperto: mentre viene avanti l'orlo gli scende da davanti
  return { x: 2230 + c.dx * LONTANO, y: 1190 - 14 * rampa(t, 0, 3.6) + c.dy * LONTANO * 0.35, posa, scala: LONTANO * c.scala };
}

function lei(i: Istante): { x: number; posa: PosaZara } {
  const [b] = i.battute;
  const via = quando(b, "dissero via");
  const resta = quando(b, "non le ascolt");
  // le zampe tirano indietro: giù bassa, un passo, il peso dall'altra parte…
  const giu = rampa(i.t, via - 0.55, via + 0.25) * (1 - rampa(i.t, resta - 0.5, resta + 0.45));
  const tira = rampa(i.t, via - 0.1, via + 0.6) * (1 - rampa(i.t, resta - 0.4, resta + 0.5));
  // …poi lei decide, e si siede
  const siede = rampa(i.t, resta + 0.15, resta + 1.05);
  const guardaVia = rampa(i.t, via + 0.1, via + 0.45) * (1 - rampa(i.t, resta - 0.75, resta - 0.3));
  return {
    x: X_ZARA - 12 * tira,
    posa: {
      inPiedi: (1 - giu * 0.72) * (1 - siede),
      acquattata: giu * 0.72,
      alza: 0.5 * Math.sin(Math.PI * rampa(i.t, via - 0.15, via + 0.55)) + 0.4 * Math.sin(Math.PI * rampa(i.t, resta - 0.4, resta + 0.4)),
      yaw: 0.86 - 0.2 * siede,
      testaYaw: lerp(0.72, -0.5, guardaVia),
      testaPitch: -0.08 - 0.08 * siede,
      gx: lerp(0.5, -0.6, guardaVia),
      gy: -0.15 - 0.2 * siede,
      orecchie: [0.08 + 0.7 * giu, 0.08 + 0.7 * giu],
      pup: lerp(0.46, 0.34, giu),
      sorpresa: 0.4 * giu,
      coda: 0.55 * giu,
      sorriso: -0.25 * giu + 0.12 * siede,
      collo: 0.25 * siede,
      resp: Math.sin(i.t * (2.4 + giu)) * (1 + 0.6 * giu),
      chiuso: ciglia(i, "zara", [0.9, resta - 0.55]),
    },
  };
}

export const regia: Regia = popola(rigira(dopoAttesa("s11", {
  luogo: "soglia",
  cielo: CIELO,
  mondoDa: MONDO - 10,
  tagli: [{ fino: 3.55 }, { fino: 99, fuoco: "terra", primoPiano: false }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1590, 950, 0.98], a: [1610, 940, 1.06], morbida: true },
        { da: [1190, 985, 1.42], a: [1170, 955, 1.6], morbida: true },
      ]),
      i.mondo,
    ),
  luce: luceDi("s11"),
  attori(i) {
    const z = lei(i);
    if (i.taglio.n) return [zara(z.x, z.posa)];
    // lei di spalle, vicina a noi: guardiamo quello che guarda lei
    const r = masso(i, i.t);
    const spalle: PosaZara = { ...z.posa, yaw: 2.35, testaYaw: 1.75, testaPitch: 0, coda: 0.15 + 0.1 * Math.sin(i.t * 1.6) };
    return [rocco(r.x, r.posa, { y: r.y, scala: r.scala }), zara(DI_SPALLE.x, spalle, { y: DI_SPALLE.y })];
  },
  ombre(i) {
    const z = lei({ ...i, t: i.q });
    const r = masso(i, i.q);
    return i.taglio.n ? ombraZara(z.x, TERRA, 250) : [...ombraZara(DI_SPALLE.x, DI_SPALLE.y, 230), ...ombraSotto(r.x, r.y, YAW, r.scala)];
  },
}), [
  { chi: "zara", gesto: "fierezza", su: "non le ascoltò", dopo: 0.5 },
]));
