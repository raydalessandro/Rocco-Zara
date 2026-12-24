// s12 · La nocca dimenticata (p.7): l'acqua cambia, un palo cede, tre lo tengono con la schiena. Gli occhi di Rocco; la nocca
// resta a mezz'aria, poi parte la spalla. La camera resta indietro: è uno sbaglio.
import { MAESTRO, MOLO } from "../../../cel/luoghi/conca_molo_vuoto";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { SUL_MOLO, alla, detta, muto, quadro, rocco, roccoVa, testa, zara } from "./comune";

const Y = MOLO.piedi + 8;
const R = { x: 3910, y: SUL_MOLO };
/** I tre stanno di là dal palo: così il corno di Rocco arriva al palo, e non in faccia a loro. Larghi: più vicini paiono un corpo con tre teste. */
const X = MAESTRO.x - 140;
/** Quanto pende l'impalcatura: cede a scatti, e trema. */
export const pende = (i: Istante): number => 0.05 + 0.05 * rampa(i.t, alla(i, "Un palo"), alla(i, "Un palo") + 1.6) + 0.05 * rampa(i.t, alla(i, "vide la fatica"), alla(i, "vide la fatica") + 2) + 0.003 * Math.sin(i.t * 19) * rampa(i.t, alla(i, "Un palo"), alla(i, "Un palo") + 0.4);
const parte = (i: Istante) => alla(i, "se la dimenticò") - 0.1;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const fatica = rampa(t, alla(i, "Un palo") - 0.2, alla(i, "Un palo") + 1);
  // nell'ultima inquadratura il terzo sarebbe solo una coda al bordo
  const tre = (i.taglio.n === 3 ? [0, 1] : [0, 1, 2]).map((n) =>
    muto(i, X - n * 290, Y - 16 + n * 13, { seme: n + 1, yaw: -1.25, testaYaw: -1.1, spinge: 0.35 + 0.65 * fatica, testaPitch: 0.1 + 0.2 * fatica + 0.03 * Math.sin(t * 11 + n * 2), chiuso: 0.5 * fatica, sorpresa: 0.3 * (1 - fatica), sorriso: -0.5 * fatica, orecchie: [0.6 * fatica, 0.6 * fatica] }),
  );
  const v = parte(i);
  if (i.taglio.n === 3) {
    const su = rampa(t, alla(i, "E la nocca") - 0.4, alla(i, "E la nocca") + 0.3);
    const muove = rampa(t, v - 0.8, v);
    // la zampa torna indietro ancora alta, e solo poi scende
    const [torna, scende] = [rampa(t, v - 0.8, v - 0.35), rampa(t, v - 0.45, v)];
    const alza = rampa(su, 0, 0.45);
    // anche da fermo sta già nel passo che farà: così alla partenza le zampe non saltano
    return [...tre, roccoVa(i, R.x, R.y, { da: v, durata: 1.7, passi: 7, yaw: -1.2 }, {
      testaPitch: lerp(0.01, 0.22, muove), collo: 40 * muove, nocca: su * (1 - torna), zampaAlta: 0.75 * alza * (1 - scende), avanti: 30 * su * (1 - torna), sorriso: -0.12, pup: 0.44, orecchie: [0.5 * muove, 0.5 * muove],
    })];
  }
  const teso = rampa(t, alla(i, "vide il palo"), alla(i, "vide il palo") + 0.8);
  return [...tre, ...(i.taglio.n === 0 ? [zara(i, 1570, Y, { yaw: 0.7, testaYaw: 0.8, testaPitch: -0.2 })] : []), rocco(i, R.x, R.y, { yaw: -1, testaYaw: -0.88, testaPitch: lerp(0.14, 0.02, teso), gx: lerp(-0.3, -0.6, teso), gy: -0.25 * teso, pena: 0.6 * teso, pup: lerp(0.52, 0.62, teso), sorriso: -0.15 * teso, orecchie: [0, 0] })];
}
export const regia: Regia = popola(recita(
  {
    luogo: "conca_molo_vuoto",
    fondale: "giorno",
    cielo: 7,
    mondoDa: 360,
    peso: true,
    terreno: true,
    tagli: [{ fino: 2.55, primoPiano: false }, { fino: 5.1, primoPiano: false }, { fino: 7.45, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [2760, 900, 0.64], a: [2780, 900, 0.66], morbida: true },
          { da: [X - 260, Y - 260, 1.22], a: [X - 270, Y - 265, 1.31], morbida: true },
          quadro("coraggio", [testa("rocco", R.x, R.y)], { verso: -1, stringe: 1.25 }),
          { da: [3290, 900, 0.84], a: [3290, 900, 0.84] },
        ]),
        i.mondo,
      ),
    luce: (i) => luceFilm("ep05", "s12", i.t / i.durata),
    meteo: (i) => ({ vento: 0.3, piena: rampa(i.t, 0.4, detta(i, "Il guaio").a) }),
    attori,
    cose: (i) => [{ tipo: "crollo", piano: "dietro", dati: { u: pende(i), durata: 9 } }],
  },
  { gesti: [{ chi: "rocco", gesto: "allerta", su: "Rocco vide", dopo: 0.1 }] },
));
