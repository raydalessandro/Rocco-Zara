// Chi abita il cortile, da lontano: due uccelli e qualche foglia. Li fa passare e li disegna il motore.
import { popolaCon } from "../../../cartoni/cel/vita/popola";

export const popola = popolaCon({
  dimore: { cortile: { cx: 1500, cy: 860, z0: 0.66, chi: [{ chi: "uccelli", p: 1, y: 1140, volo: "neri", quanti: 2 }, { chi: "foglie", quante: 4 }] } },
  forme: {},
  voli: { neri: { grande: false, corpo: "#33363e", ala: "#23262d", becco: "#d9a93c", ritmo: 7.5, va: 52, s: 1.05 } },
});
