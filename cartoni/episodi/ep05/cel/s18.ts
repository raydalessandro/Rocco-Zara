// s18 · Solo fermo (p.11): lei in primo piano, controluce. Poi il palo maestro coricato, da un bordo all'altro, e Rocco piccolo accanto.
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { alla, detta, leonessa, quadro, rocco, testa } from "./comune";
import { BAGNATO, L, R, fila } from "./s17";

const T = testa("leonessa", L.x, L.y, { dx: 200 });
function attori(i: Istante): Attore[] {
  const { t } = i;
  const palo = rampa(t, alla(i, "Il palo maestro") - 0.1, alla(i, "Il palo maestro") + 0.7) - rampa(t, alla(i, "Fermo."), alla(i, "Fermo.") + 0.6);
  const sfida = detta(i, "Vediamo se");
  const fine = rampa(t, sfida.a - 0.3, sfida.a + 0.5);
  return [
    ...fila(i),
    leonessa(i, L.x, L.y, { inPiedi: 1, yaw: 0.85, testaYaw: lerp(0.75, 1.05, palo), testaPitch: 0.02 + 0.12 * palo - 0.06 * fine, gx: 0.4, gy: 0.1 + 0.5 * palo }),
    rocco(i, R.x, R.y, {
      ...BAGNATO,
      testaYaw: -0.7, testaPitch: 0.06 + 0.16 * palo, gx: lerp(-0.4, 0.7, palo), gy: lerp(-0.1, 0.6, palo), pena: 0.45 - 0.2 * fine, sorriso: -0.05 + 0.15 * fine, pup: 0.55, orecchie: [0, 0.05],
    }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "conca_molo_rotto",
    fondale: "tramonto",
    cielo: 5,
    mondoDa: 520,
    peso: true,
    terreno: true,
    tagli: [{ fino: 4.95, fuoco: "figure", primoPiano: false }, { fino: 9.9, primoPiano: false }, { fino: 12.35, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          quadro("orgoglio", [T], { verso: 1, davanti: 0.6 }),
          { da: [1650, 1010, 0.84], a: [2230, 1010, 0.8], morbida: true },
          { da: [R.x - 330, 960, 1.05], a: [R.x - 330, 955, 1.12], morbida: true },
          { da: [1760, 940, 0.74], a: [1760, 940, 0.74] },
        ]),
        i.mondo,
      ),
    luce: (i) => luceFilm("ep05", "s18", i.t / i.durata),
    meteo: () => ({ vento: 0.15 }),
    attori,
  },
  { gesti: [{ chi: "leonessa", gesto: "fierezza", su: "pazienza", dopo: 0 }, { chi: "rocco", gesto: "capisce", su: "Solo fermo", dopo: 0.3 }, { chi: "leonessa", gesto: "dubbio", su: "il minimo", forza: 0.6 }] },
));
