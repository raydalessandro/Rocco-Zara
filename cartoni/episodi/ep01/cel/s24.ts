// s24 · Vengo anch'io (p.18): lei dice dove va il resto. Lui sta zitto, il più a lungo di tutti. Poi lo dice.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { quando } from "./incontro";
import { CONCA, R_PIETRA, Z_PIETRA, att, ombre, roccoSta, zaraSta } from "./tempesta";
import { luceDi, rigira } from "./rigiro";

function attori(i: Istante): Attore[] {
  const { t } = i;
  const [avanti, silenzio, vengo] = i.battute;
  const R = roccoSta(i, [1.8, 8.6]);
  const Z = zaraSta(i, [3.6, 8.2]);
  // «Dove i regni si toccano»: gli occhi vanno a sud, oltre lui, e tornano
  const w = quando(avanti, "Dove");
  const sud = rampa(t, w - 0.2, w + 0.3) * (1 - rampa(t, avanti.a - 0.4, avanti.a));
  // guarda la pietra, tira il fiato grande, e la guarda
  const giu = rampa(t, silenzio.da - 0.9, silenzio.da) * (1 - rampa(t, vengo.da - 0.9, vengo.da - 0.25));
  const fiato = rampa(t, vengo.da - 1.2, vengo.da - 0.5) * (1 - rampa(t, vengo.da - 0.2, vengo.a));
  const detto = rampa(t, vengo.da, vengo.a + 0.4);
  const sorride = rampa(t, vengo.a + 0.25, vengo.a + 0.9);
  return [
    att("rocco", R_PIETRA, CONCA, {
      ...R,
      testaYaw: -0.74 + 0.14 * giu,
      testaPitch: 0.16 + 0.24 * giu - 0.1 * fiato,
      gx: lerp(-0.5, -0.2, giu),
      gy: lerp(0.4, 0.9, giu),
      resp: R.resp! + 1.2 * fiato,
      pena: 0.15 + 0.35 * giu - 0.15 * detto,
      sorriso: 0.1 + 0.65 * detto,
      orecchie: [R.orecchie[0] + 0.3 * giu, R.orecchie[1] + 0.3 * giu],
    }),
    att("zara", Z_PIETRA, CONCA, {
      ...Z,
      involto: 0,
      testaYaw: 0.62 + 0.25 * sud,
      testaPitch: -0.2 + 0.1 * sud,
      gx: 0.45,
      gy: -0.5 + 0.35 * sud,
      sorriso: 0.1 + 0.7 * sorride,
      felice: 0.4 * sorride,
      sorpresa: 0.35 * detto * (1 - sorride),
    }),
  ];
}

export const regia: Regia = rigira({
  luogo: "soglia_conca",
  cielo: 2,
  mondoDa: 357.3,
  tagli: [{ fino: 3.8, fuoco: "figure" }, { fino: 7.85, fuoco: "figure" }, { fino: 99 }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1380, 760, 1.08], a: [1380, 755, 1.15], morbida: true },
        { da: [1760, 680, 1.16], a: [1750, 660, 1.3], morbida: true },
        { da: [1640, 850, 0.82], a: [1640, 850, 0.78], morbida: true },
      ]),
      i.mondo,
    ),
  luce: luceDi("s24"),
  attori,
  ombre: () => ombre(R_PIETRA, CONCA, Z_PIETRA),
}, [
  { chi: "rocco", gesto: "esita", su: "il più lungo", dopo: -0.5 },
  { chi: "zara", gesto: "capisce", su: "Vengo", dopo: 0.5 },
]);
