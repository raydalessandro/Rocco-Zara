// s03 · Il pegno torna a casa (p.1): Rocco chiude un lato, Zara sta dentro la sua ombra. Guardano tutti e due fuori, verso la sacca.
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alla, detta, luceDi, quadro, rocco, testa, zara } from "./comune";

const Z = { x: 2080, y: 1420 };
const R = { x: 2900, y: 1420 };
const Q = [
  quadro("riparo", [testa("zara", Z.x, Z.y), testa("rocco", R.x, R.y)], { verso: -1, stringe: 1.05 }),
  quadro("coraggio", [testa("zara", Z.x, Z.y)], { verso: -1 }),
  quadro("diffidenza", [testa("rocco", R.x, R.y)], { verso: -1 }),
  quadro("intesa", [testa("zara", Z.x, Z.y), testa("rocco", R.x, R.y)], { stringe: 1.02 }),
];
function attori(i: Istante): Attore[] {
  const { t } = i;
  const semplice = detta(i, "Semplice");
  const come = detta(i, "E il come?");
  const guardaLui = rampa(t, semplice.da - 0.6, semplice.da) * (1 - rampa(t, alla(i, "Il pegno"), alla(i, "Il pegno") + 0.6)) + rampa(t, come.a + 0.2, come.a + 0.8) * (1 - rampa(t, alla(i, "si trova"), alla(i, "si trova") + 0.5));
  const guardaLei = rampa(t, 5.4, 6.2) * (1 - rampa(t, alla(i, "Il pegno") + 1, alla(i, "Il pegno") + 1.6)) + rampa(t, come.da - 0.5, come.da);
  return [
    // nel primo piano degli altri Rocco sta fuori dal quadro: un pezzo di muso senza occhi al bordo distrae
    rocco(i, R.x + (i.taglio.n === 1 ? 460 : 0), R.y, { testaYaw: lerp(-0.95, -0.72, guardaLei), testaPitch: lerp(0.1, 0.34, guardaLei), gx: -0.3, gy: lerp(0, 0.6, guardaLei), sorriso: 0.05, orecchie: [0.15, 0] }),
    zara(i, Z.x, Z.y, { yaw: -0.6, testaYaw: lerp(-0.75, 0.75, guardaLui), testaPitch: lerp(0, -0.24, guardaLui), gy: -0.3 * guardaLui, sorriso: 0.25 * rampa(t, alla(i, "si trova"), alla(i, "si trova") + 0.6) }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "orlo",
    ...luceDi("s03"),
    cielo: 4,
    mondoDa: 60,
    peso: true,
    terreno: true,
    tagli: [{ fino: 7.2, primoPiano: false }, { fino: 10.9, fuoco: "figure", primoPiano: false }, { fino: 12.7, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, Q), i.mondo),
    meteo: () => ({ vento: 0.4, luccichii: 0.6 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "dubbio", su: "E il come", dopo: 0.2 }, { chi: "zara", gesto: "fierezza", su: "si trova", dopo: 0.2, forza: 0.7 }] },
));
