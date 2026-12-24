// s21 · La fila si rovescia (p.14): gli occhi di Zara si allargano piano; e va a guardare Cervara davvero.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { cervara, quando, zara } from "./comune";
import { FACCIA } from "./s17";
import { STORTA } from "./s18";

function attori(i: Istante): Attore[] {
  const { t } = i;
  const [fila, vanto] = i.battute;
  const r = quando(fila, "sentì la fila");
  const apre = rampa(t, r, r + 2.2);
  const v = rampa(t, vanto.da - 0.9, vanto.da + 0.7);
  const si = rampa(t, vanto.a - 1.5, vanto.a + 0.2);
  const lei = cervara(i, FACCIA.lei, FACCIA.y, { ...STORTA, yaw: 0.35, testaYaw: 0.15, testaPitch: 0.2, chiuso: batti(t, [11.6, 15.2]) });
  return [
    ...(i.taglio.n ? [lei] : []),
    zara(i, FACCIA.zara, FACCIA.y, {
      storta: 1, involto: 0, yaw: -0.3, testaYaw: lerp(-0.1, -0.85, v), testaPitch: lerp(0.14, -0.02, apre), gy: lerp(0.5, 0, apre), gx: -0.5 * v,
      pup: lerp(0.42, 0.68, apre), sorpresa: 0.55 * apre * (1 - 0.7 * si), chiuso: Math.max(0.02, batti(t, [2.2, vanto.da - 0.7, vanto.a])), orecchie: [-0.05 * apre, -0.05 * apre], testaRoll: 0.08 * si, sorriso: 0.12 * si,
    }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "coppelle",
    fondale: fondaleFilm("ep03", "s21"),
    mondoDa: 672,
    tagli: [{ fino: 7.6, fuoco: "figure", primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [FACCIA.zara - 10, 890, 1.55], a: [FACCIA.zara - 20, 850, 2.1], morbida: true }, { da: [2260, 900, 1.2], a: [2270, 890, 1.36], morbida: true }]), i.mondo),
    luce: (i) => luceFilm("ep03", "s21", i.t / i.durata),
    peso: true,
    terreno: true,
    inerzia: true,
    meteo: () => ({ vento: 0.08, nebbia: 0.22 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "capisce", su: "rovesciarsi", dopo: 0.3, forza: 0.7 }, { chi: "zara", gesto: "tenerezza", su: "per sentirsi", dopo: 0.4 }] },
);
