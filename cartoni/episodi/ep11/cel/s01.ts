// s01 · Per ordine (p.1): i tetti bianchi e il titolo. La voce rimbalza. Il telo azzurro di gelo; l'occhio di Rocco che si apre.
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { TERRA } from "../../../cel/luoghi/anguicorte_telo";
import { TELO } from "../../../cel/luoghi/anguicorte_carichi";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { davanti, rocco, zara } from "./comune";
import { tempi } from "./tempi";

const T = tempi("ep11", "s01");
const TELONE = T.quando("i carichi");
const OCCHIO = T.fine("PER ORDINE") + 0.1;
const DUE = T.quando("Una cosa per pensiero") - 0.25;
const APRE = OCCHIO + 0.55;

function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n < 2) return [];
  const apre = rampa(t, APRE, APRE + 0.35);
  const cerca = rampa(t, APRE + 0.7, APRE + 0.85) - rampa(t, APRE + 1.7, APRE + 1.85);
  const lei = rampa(t, DUE + 0.5, DUE + 1);
  const lui = rampa(t, T.quando("spazio per due") - 0.2, T.quando("spazio per due") + 0.9);
  const due = i.taglio.n === 3;
  return [
    ...(due ? [zara(i, 1640, TERRA, { yaw: 0.75, testaYaw: lerp(-0.2, 0.9, lei), testaPitch: lerp(0.05, -0.12, lei), gy: -0.3 * lei, orecchie: [0.25, 0.25], sorriso: -0.15, coda: 0 })] : []),
    rocco(i, 2400, TERRA, {
      yaw: -0.85, testaYaw: -0.72, testaPitch: lerp(0.12, 0.24, lui), collo: 16,
      chiuso: Math.max(1 - apre, 0.05), gx: lerp(-0.55 * cerca, -0.3, lui), gy: lerp(-0.15, 0.6, lui), pup: lerp(0.44, 0.52, lui),
      orecchie: [0.15 * (1 - apre), 0.1], sorriso: lerp(-0.25, 0.05, lui), pena: 0.35,
    }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "anguicorte_carichi",
    fondale: fondaleFilm("ep11", "s01"),
    cielo: 7,
    mondoDa: 400,
    peso: true,
    terreno: true,
    tagli: [
      { fino: TELONE, primoPiano: false },
      { fino: OCCHIO, primoPiano: false },
      { fino: DUE, fuoco: "figure", primoPiano: false, luogo: "anguicorte_telo", sfuma: 0.6 },
      { fino: 99, primoPiano: false, luogo: "anguicorte_telo" },
    ],
    camera: (i) => respiro(perTaglio(i, [
      { da: [3150, 640, 0.86], a: [2980, 700, 0.86], morbida: true },
      { da: [TELO.x + 40, 930, 0.82], a: [TELO.x - 60, 970, 1.0], morbida: true },
      { da: [2010, 830, 2.7], a: [2010, 826, 2.85] },
      { da: [1980, 940, 0.68], a: [1980, 950, 0.71] },
    ]), i.mondo),
    luce: (i) => luceFilm("ep11", "s01", i.t / i.durata),
    meteo: () => ({ vento: 0.12, nebbia: 0.35 }),
    // il titolo si legge sui tetti bianchi perché la mattina è ancora mezza buia
    velo: (i) => ({ colore: "#141b30", forza: 0.42 * (1 - rampa(i.t, 5.2, 7)) }),
    attori,
    cose: (i) => (i.taglio.n === 3 ? [davanti("fiato", { x: 2085, y: 930, u: ((i.t - DUE) % 3.4) / 1.8, verso: -1, grande: 0.8 })] : []),
  },
  { gesti: [{ chi: "zara", gesto: "allerta", su: "Una cosa per pensiero", dopo: 0.1, forza: 0.7 }, { chi: "rocco", gesto: "tenerezza", su: "spazio per due", dopo: 0.5 }] },
);
