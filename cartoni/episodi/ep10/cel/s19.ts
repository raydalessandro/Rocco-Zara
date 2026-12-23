// s19 · Tiene il posto (p.17): il Cordone si apre dove la proboscide ha toccato; un nodo che non stringe. Poi due facce alla stessa altezza.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { CENTRO } from "../../../cel/luoghi/anguicorte_cerchio";
import { EP10 } from "../copione";
import { gira, tempi, zampa, zara, zolla } from "./comune";

const T = tempi(EP10, "s19");
const NODO = { da: T.su(1, "fece un nodo") - 0.2, a: T.su(1, "un nodo che non stringe") + 0.6 };
function attori(i: Istante): Attore[] {
  if (i.taglio.n !== 2) return [];
  const { t } = i;
  const grata = rampa(t, T.da(3) - 0.4, T.da(3) + 0.6);
  return [
    // lei ha abbassato la testa fin lì: gli occhi sono alla stessa altezza
    zolla(i, 3300, 1290, { yaw: -0.95, testaYaw: -0.9, collo: -1, testaPitch: 0.12, chiuso: 0.1, gx: -0.4, gy: 0.35, sorriso: 0.2 + 0.2 * grata, felice: 0.3 * grata, pup: 0.56 }),
    zara(i, 1960, 1330, { yaw: 0.95, testaYaw: 0.9, testaPitch: -0.14, gx: 0.35, gy: -0.2, pup: 0.66, sorriso: 0.1 + 0.4 * grata, orecchie: [0.1 * grata, 0.1 * grata] }),
  ];
}
export const regia: Regia = gira(T, {
  luogo: "anguicorte_mercato",
  mondoDa: 371,
  tagli: [{ fino: T.a(0) + 0.3, luogo: "anguicorte_cerchio", primoPiano: false }, { fino: T.a(1) + 0.15, sfuma: 0.8, luogo: "anguicorte_cerchio", primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [CENTRO.x, CENTRO.y, 0.95], a: [CENTRO.x, CENTRO.y, 1.15], morbida: true },
    { da: [CENTRO.x, CENTRO.y, 1.25], a: [CENTRO.x, CENTRO.y + 10, 1.75], morbida: true },
    { da: [2380, 900, 0.98], a: [2390, 900, 1.1], morbida: true },
  ]), i.mondo),
  meteo: () => ({ vento: 0.04, piena: 0.8 }),
  attori,
  cose: (i) => {
    const { t } = i;
    const { x, y } = CENTRO;
    if (i.taglio.n === 0) {
      const tocca = rampa(t, 1.2, 2.6);
      return [zampa({ chi: "proboscide", x: x + 700 * (1 - tocca), y: y - 480 * (1 - tocca), angolo: 4.1, alza: 1 - tocca })];
    }
    if (i.taglio.n !== 1) return [];
    const fatto = rampa(t, NODO.da, NODO.a);
    const via = rampa(t, NODO.a + 0.1, NODO.a + 1.6);
    const lavora = Math.sin(t * 3.1) * (1 - via);
    return [
      { tipo: "nodo_piatto", dati: { x, y, fatto, scala: 1 } },
      { tipo: "zampa", dati: { x: x - lerp(75, 330, via) + 16 * lavora, y: y + lerp(20, 420, via), angolo: 0.55, alza: Math.max(via, 0.12 + 0.12 * lavora), scala: 0.8 } },
      { tipo: "zampa", dati: { x: x + lerp(85, 340, via) - 16 * lavora, y: y + lerp(30, 430, via), angolo: -0.55, alza: Math.max(via, 0.12 - 0.12 * lavora), scala: 0.8 } },
    ];
  },
});
