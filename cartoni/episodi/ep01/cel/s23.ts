// s23 · Si somigliano (p.18): la corda di Toraki accanto ai segni. Poi lui guarda lei: «Dove va, il resto?»
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { dopoAttesa } from "../attese";
import { CONCA, R_PIETRA, Z_PIETRA, att, ombre, roccoSta, zaraSta } from "./tempesta";
import { luceDi, rigira } from "./rigiro";

const TAVOLA = { x: 1600, y: 850 } as const;

function attori(i: Istante): Attore[] {
  if (!i.taglio.n) return [];
  const [, , poi, resto] = i.battute;
  const R = roccoSta(i, [6.9]);
  const Z = zaraSta(i, [5.6]);
  const g = rampa(i.t, poi.da - 0.1, poi.a);
  const c = rampa(i.t, resto.da - 0.3, resto.da + 0.2);
  return [
    att("rocco", R_PIETRA, CONCA, { ...R, testaYaw: lerp(-0.5, -0.74, g), testaPitch: lerp(0.4, 0.16, g), gx: lerp(-0.2, -0.5, g), gy: lerp(0.9, 0.4, g), pena: 0.2 * c, sorriso: 0.12, abbassa: 0.25 * (1 - g) }),
    att("zara", Z_PIETRA, CONCA, { ...Z, involto: 0, testaPitch: lerp(0.12, -0.2, g), gy: lerp(0.7, -0.5, g) }),
  ];
}

export const regia: Regia = rigira(dopoAttesa("s23", {
  luogo: "soglia_conca",
  cielo: 2,
  mondoDa: 350,
  tagli: [{ fino: 3.4, fuoco: "figure", primoPiano: false }, { fino: 99, fuoco: "figure" }],
  camera(i) {
    // gli occhi di lui: dalla corda ai segni
    if (!i.taglio.n) return camTra([TAVOLA.x - 330, TAVOLA.y + 90, 1.4], [TAVOLA.x - 40, TAVOLA.y - 10, 1.4], rampa(i.t, 0.5, 2.8), true);
    return respiro(camTra([1700, 800, 1.06], [1710, 795, 1.16], i.taglio.u, true), i.mondo);
  },
  luce: luceDi("s23"),
  attori,
  cose: (i) =>
    i.taglio.n
      ? []
      : [
          { tipo: "pietra", piano: "dietro", dati: { ...TAVOLA } },
          { tipo: "corda", dati: { x: TAVOLA.x, y: TAVOLA.y + 130 } },
        ],
  ombre: (i) => (i.taglio.n ? ombre(R_PIETRA, CONCA, Z_PIETRA) : []),
}), [
  { chi: "zara", gesto: "allerta", su: "il resto", dopo: 0.3, forza: 0.6 },
]);
