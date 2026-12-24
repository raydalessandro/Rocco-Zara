// s19 · La parola è finita (p.15): l'orso di fronte, al centro; ci si avvicina piano mentre si sfila la fascia. La posa
// sulla lastra. Resta una striscia di pelo schiacciato.
import { SULLA_FASCIA } from "../../../cel/cast/orso/index";
import { PIANO } from "../../../cel/luoghi/pietre_incise_lastra";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, dice, sta, tra } from "./comune";
import { attorno } from "./cerchio";

/** Quando la fascia tocca la pietra: tra la seconda e la terza battuta. */
export const posata = (i: Istante) => dice(i, "Non so il nome") - 0.9;
function attori(i: Istante): Attore[] {
  const p = posata(i);
  const tocca = liscio(da(i, "La parola è finita", -0.2, 0.9));
  const tolta = i.t > dice(i, "faceva da schiena");
  const giu = liscio(rampa(i.t, p - 1.6, p - 0.1)) * (1 - rampa(i.t, p + 0.3, p + 1.3));
  const su = liscio(da(i, "Non so il nome", 0, 0.8));
  return [
    ...attorno(i, {}),
    sta(i, "orso", 1, 2300, 1225, {
      ritta: 1, fascia: tolta ? 0 : 1, inMano: tolta && i.t < p ? 1 : 0, yaw: tra(0.12, -0.12, giu), testaYaw: tra(0.08, -0.35, giu) + 0.08 * su, testaPitch: 0.08 + 0.3 * giu + 0.12 * tocca * (1 - su) - 0.08 * su, gy: 0.4 * giu + 0.25 * tocca * (1 - su), china: 0.28 * giu,
      mani: tolta ? [null, [tra(40, 30, giu), tra(-130, -44, giu), tra(74, 96, giu)]] : SULLA_FASCIA, opera: tolta ? Math.max(1 - rampa(i.t, p + 0.2, p + 1.1), 0) : tocca, triste: 0.7, sorriso: -0.3,
    }, { bocca: "giurato" }),
  ];
}
const cose = (i: Istante): Cosa[] => (i.t < posata(i) ? [] : [{ tipo: "fascia", piano: "davanti", dati: { x: PIANO.fascia[0], y: PIANO.fascia[1], posa: rampa(i.t, posata(i), posata(i) + 0.7) } }]);
export const regia: Regia = popola(recita(
  {
    ...FILM("s19"),
    luogo: "pietre_incise_lastra",
    mondoDa: 440,
    tagli: [{ fino: 5.62, primoPiano: false }, { fino: 11.99, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2300, 920, 0.72], a: [2300, 920, 0.8] }, { da: [2300, 960, 1], a: [2260, 1000, 1.08], morbida: true }, { da: [2260, 1000, 1.08], a: [2290, 930, 1.14], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.15 }),
    attori,
    cose,
  },
  { vita: 0.8 },
));
