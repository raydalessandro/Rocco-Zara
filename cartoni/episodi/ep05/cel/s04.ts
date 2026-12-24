// s04 · Questa la porto io (p.2): Rocco misura la porta con gli occhi, poi Zara. Lei guarda lui, e non dice di no.
import { quadro, taglio } from "../../../cel/inquadrature";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { alla, detta, rocco, testa, zara } from "./comune";

const Z = { x: 1900, y: 1320 };
const R = { x: 2740, y: 1330 };
const Q = [quadro("intesa", [testa("zara", Z.x, Z.y), testa("rocco", R.x, R.y)], { stringe: 1.05 })];
function attori(i: Istante): Attore[] {
  const { t } = i;
  const giu = rampa(t, detta(i, "la porto io").da - 0.3, detta(i, "la porto io").da + 0.5);
  const lei = rampa(t, alla(i, "lo guardò") - 0.2, alla(i, "lo guardò") + 0.5);
  return [
    zara(i, Z.x, Z.y, { yaw: 0.6, testaYaw: lerp(0.15, 0.75, lei), testaPitch: lerp(-0.18, -0.24, lei), gx: lerp(-0.1, 0.5, lei), gy: -0.4, sorriso: 0.12 * lei }),
    rocco(i, R.x, R.y, { testaYaw: lerp(-1.05, -0.75, giu), testaPitch: lerp(-0.12, 0.2, giu), gx: lerp(-0.3, -0.5, giu), gy: lerp(-0.6, 0.5, giu), sorriso: 0.25 * giu }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "forterocca_porta",
    fondale: "giorno",
    cielo: 2,
    mondoDa: 150,
    peso: true,
    terreno: true,
    tagli: [taglio(Q[0], 99, { primoPiano: false, fuoco: "tutto" })],
    camera: (i) => respiro(perTaglio(i, Q), i.mondo),
    luce: (i) => luceFilm("ep05", "s04", i.t / i.durata),
    meteo: () => ({ vento: 0.2 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "fierezza", su: "la porto io", dopo: 0.3 }, { chi: "zara", gesto: "dubbio", su: "lo guardò", dopo: 0.4, forza: 0.7 }, { chi: "zara", gesto: "tenerezza", su: "Non disse", dopo: 0.5 }] },
));
