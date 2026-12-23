// s22 · Lei conosce noi (p.17): «La conosci?» «No. Ma lei conosce noi.»
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { RIVA_Y, R_RIVA, Z_RIVA, att, ombre, roccoSta, zaraSta } from "./tempesta";
import { GIORNO, rigira } from "./rigiro";

function attori(i: Istante): Attore[] {
  const { t } = i;
  const [conosci, , no, , noi] = i.battute;
  const R = roccoSta(i, [2.6, 6]);
  const Z = zaraSta(i, [2.9, 5.2]);
  // lui guarda dove è sparita, poi lei
  const g = rampa(t, conosci.da - 0.35, conosci.da + 0.25);
  // lei scuote appena la testa, poi torna a guardare il cielo a sud
  const scuote = Math.sin(rampa(t, no.da - 0.1, no.a + 0.4) * Math.PI * 3) * 0.13;
  const lui = rampa(t, conosci.a, conosci.a + 0.6);
  const sud = rampa(t, noi.da - 0.5, noi.da + 0.3);
  return [
    att("rocco", R_RIVA, RIVA_Y, { ...R, testaYaw: lerp(-0.2, -0.72, g), testaPitch: lerp(-0.06, 0.18, g), gx: lerp(0.4, -0.5, g), gy: lerp(-0.4, 0.5, g), pena: 0.1, sorriso: 0.2 }),
    att("zara", Z_RIVA, RIVA_Y, {
      ...Z,
      yaw: 0.3,
      testaYaw: lerp(0.5, 0.62, lui) + scuote - 0.12 * sud,
      testaPitch: lerp(-0.24, -0.2, lui) - 0.06 * sud,
      gx: lerp(0.4, 0.45, lui),
      gy: lerp(-0.55, -0.45, lui) - 0.15 * sud,
      sorriso: 0.12,
      sorpresa: 0.15 * sud,
    }),
  ];
}

export const regia: Regia = rigira({
  luogo: "soglia_riva",
  fondale: "albaLavata",
  cielo: 1,
  mondoDa: 336.2,
  tagli: [{ fino: 3.15, primoPiano: false, fuoco: "figure" }, { fino: 99, primoPiano: false, fuoco: "figure" }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [3100, 800, 1.0], a: [3100, 800, 1.06], morbida: true },
        { da: [2930, 780, 1.16], a: [2920, 780, 1.22], morbida: true },
      ]),
      i.mondo,
    ),
  luce: () => mescolaLuce(LUCI.albaLavata, GIORNO, 0.45),
  meteo: () => ({ vento: 0.2, luccichii: 0.8 }),
  attori,
  ombre: () => ombre(R_RIVA, RIVA_Y, Z_RIVA),
}, [
  { chi: "rocco", gesto: "dubbio", su: "La conosci" },
  { chi: "rocco", gesto: "capisce", su: "conosce noi", dopo: 0.4, forza: 0.5 },
]);
