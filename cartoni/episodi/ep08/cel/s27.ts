// s27 · Uguali di mano (p.19): la zampa sull'involto; poi un passo indietro nel tempo, lei che si volta verso i segni. In
// dissolvenza, i segni delle Coppelle: gli stessi.
import { PIETRA } from "../../../cel/luoghi/coppelle";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { LUCI } from "../../../cel/motore/luci";
import { luceFilm } from "../../../film/colori";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, rocco, tra, zara } from "./comune";

function attori(i: Istante): Attore[] {
  const n = i.taglio.n;
  if (n === 1 || n === 2) return [];
  if (n === 0) {
    const volta = liscio(da(i, "si era voltata", -0.2, 1.3));
    return [
      zara(i, 2180, 1235, { yaw: tra(-0.9, 0.5, volta), testaYaw: tra(-1, 0.55, volta), testaPitch: tra(0, 0.26, volta), gx: 0.2 * volta, gy: 0.5 * volta, inPiedi: 1 - volta, ampiezza: 0, coda: 0.2, pup: 0.58 }),
    ];
  }
  const u = i.t - i.taglio.da;
  const alza = liscio(rampa(u, 0.2, 1));
  return [
    rocco(i, 2820, 1240, { yaw: -0.75, testaYaw: tra(-0.5, -0.75, alza), testaPitch: tra(0.34, 0.1, alza), collo: 24 * (1 - alza), gx: tra(-0.1, -0.35, alza), gy: tra(0.5, 0.1, alza), pup: 0.57, sorriso: 0.05 }),
    zara(i, 2130, 1255, { yaw: 0.6, testaYaw: tra(0.5, 0.9, alza), testaPitch: tra(0.18, -0.14, alza), gx: 0.35, gy: tra(0.5, -0.3, alza), sorpresa: 0.3 * alza, pup: 0.6 }),
  ];
}
function cose(i: Istante): Cosa[] {
  if (i.taglio.n !== 1) return [];
  const u = i.t - i.taglio.da;
  return [{ tipo: "zampa", piano: "davanti", dati: { x: 2140 + 36 * u, y: 1440 - 14 * u, angolo: 0.45, preme: 0.3, scala: 1.15 } }];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s27"),
    // il ricordo delle Coppelle porta con sé la sua notte
    luce: (i) => (i.taglio.n === 2 ? LUCI.notteLuna : luceFilm("ep08", "s27", i.t / i.durata)),
    luogo: "pietre_incise_lastra",
    mondoDa: 570,
    // i cerchi stanno nello stesso posto del quadro, di qua e di là dalla dissolvenza
    tagli: [{ fino: 6.48, primoPiano: false }, { fino: 8.3, primoPiano: true, sfuma: 0.8 }, { fino: 11.94, primoPiano: true, luogo: "coppelle", fondale: "notteLuna", sfuma: 1.3 }, { fino: 99, primoPiano: false, sfuma: 0.8 }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [2300, 920, 0.8], a: [2260, 970, 0.98], morbida: true },
          { da: [2300, 1385, 1.32], a: [2300, 1385, 1.36] },
          { da: [PIETRA.x, PIETRA.y - 10, 2.3], a: [PIETRA.x, PIETRA.y - 10, 2.36] },
          { da: [2460, 860, 0.86], a: [2460, 855, 0.9] },
        ]),
        i.mondo,
      ),
    meteo: () => ({ vento: 0.15 }),
    attori,
    cose,
  },
  { gesti: [{ chi: "zara", gesto: "capisce", su: "si era voltata", dopo: 1.2, forza: 0.7 }, { chi: "rocco", gesto: "dubbio", su: "Allora chi", dopo: 0.3 }] },
), { quanto: 0.6 });
