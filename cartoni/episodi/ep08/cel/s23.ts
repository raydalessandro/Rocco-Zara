// s23 · Quel sì (p.16): cominciano lontani, ognuno nel suo taglio. Zara cerca gli occhi di Rocco; lui abbassa il capo, una
// volta. Sul sì, per la prima volta dal litigio, stanno nello stesso quadro. Le orecchie di lei si sciolgono.
import { china } from "../../../cel/cast/rocco/moto";
import { PIANO } from "../../../cel/luoghi/pietre_incise_lastra";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { attorno } from "./cerchio";
import { FILM, da, dice, rocco, tra, zara } from "./comune";

const POSTO = { zara: 2010, rocco: 2860 } as const;
function attori(i: Istante): Attore[] {
  const cerca = liscio(da(i, "Poi cercò", 0, 1));
  const si = da(i, "fece di sì", 0.9, 1.3);
  const Z = zara(i, POSTO.zara, 1240, {
    yaw: 0.6, posato: 1, tocca: 0.8 * (1 - cerca), scorre: 0.2, testaYaw: tra(0.3, 0.95, cerca), testaPitch: tra(0.2, -0.16, cerca), gx: 0.5 * cerca, gy: tra(0.55, -0.35, cerca), orecchie: [tra(0.4, 0, si), tra(0.4, 0, si)], sorriso: tra(-0.2, 0.45, si), sorpresa: 0.35 * cerca * (1 - si), pup: tra(0.5, 0.62, cerca), coda: 0.05 + 0.2 * si,
  });
  const s = china(i.t, { da: dice(i, "fece di sì") - 0.1, durata: 1.7 });
  const R = rocco(i, POSTO.rocco, 1240, {
    yaw: -0.8, testaYaw: tra(-0.5, -0.85, cerca), testaPitch: tra(0.2, 0.02, cerca) + s.testaPitch, collo: s.collo, gx: -0.4 * cerca, gy: tra(0.35, 0.05, cerca), pena: tra(0.6, 0.1, si), sorriso: tra(-0.1, 0.45, si), orecchie: [tra(0.35, 0.05, si), tra(0.35, 0.05, si)], pup: 0.57,
  });
  const n = i.taglio.n;
  return n === 0 ? [Z] : n === 1 ? [R] : [...attorno(i, { senza: [5, 6] }), R, Z];
}
const cose = (): Cosa[] => [
  { tipo: "fascia", piano: "davanti", dati: { x: PIANO.fascia[0], y: PIANO.fascia[1] + 60, posa: 1 } },
  { tipo: "nodo_vecchio", piano: "davanti", dati: { x: PIANO.nodo[0], y: PIANO.nodo[1] + 60, s: 1.15, sciolto: 0.15, corda: 0 } },
];
export const regia: Regia = popola(recita(
  {
    ...FILM("s23"),
    luogo: "pietre_incise_lastra",
    mondoDa: 496,
    tagli: [{ fino: 4.86, primoPiano: false }, { fino: 5.75, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2080, 1060, 1.25], a: [2090, 1050, 1.35], morbida: true }, { da: [2760, 860, 0.95], a: [2750, 860, 0.97] }, { da: [2440, 870, 0.8], a: [2430, 870, 0.88], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.1 }),
    attori,
    cose,
  },
  { gesti: [{ chi: "zara", gesto: "sollievo", su: "di quel sì", dopo: 0.9 }, { chi: "rocco", gesto: "tenerezza", su: "meglio delle", dopo: 0, forza: 0.7 }], vita: 0.7 },
), { quanto: 0.4 });
