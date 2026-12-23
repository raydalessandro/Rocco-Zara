// s10 · Quanti nodi portate? (p.9): il fuoco in mezzo, due musi. Il giovane guarda la corda, Zara gli guarda i polsi. Lui
// comincia a contare; il fuoco cala, lui parla ancora. Zara resta sul bordo, ad ascoltare.
import { FUOCO, TERRA } from "../../../cel/luoghi/fuochi_alti";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio, ondeggia, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, dice, rocco, sta, tra, zara } from "./comune";

function attori(i: Istante): Attore[] {
  const chiede = liscio(da(i, "chiese a Zara", -0.2, 0.8)) * (1 - da(i, "E voi?", -0.4, 0.5));
  const polsi = liscio(da(i, "E voi?", 0, 0.8));
  const conta = liscio(da(i, "Il giovane cominciò", -0.3, 0.9));
  const t = i.t - dice(i, "Il giovane cominciò");
  const nodo = conta * (0.5 + 0.5 * Math.sin(t * 2.6));
  // racconta: la testa va dai polsi a lei, e poi verso il fuoco
  const alza = liscio(rampa(t, 2.2, 3.2));
  // «parla ancora»: si vede la bocca che si muove, sotto la voce di chi narra
  const parla = t > 2.4 ? 0.28 * Math.max(0, Math.sin(t * 7.3) * Math.sin(t * 1.9 + 1)) : 0;
  return [
    ...(i.taglio.n === 0 ? [rocco(i, 3480, 1300, { yaw: -0.95, testaYaw: -0.8, siede: 1, testaPitch: 0.08, sorriso: 0.2, chiuso: 0.12 })] : []),
    zara(i, FUOCO.x - 440, TERRA + 24, {
      yaw: 0.75, testaYaw: tra(0.85, 0.75, polsi), testaPitch: tra(-0.04, 0.12, polsi * (1 - conta)) - 0.05 * alza, gx: 0.35, gy: tra(tra(0.3 * chiede, 0.55, polsi), -0.05, alza), sorriso: 0.12 + 0.3 * conta, pup: 0.58,
    }),
    sta(i, "giurato", 2, FUOCO.x + 430, TERRA + 24, {
      giovane: 1, polsi: 7, seme: 2, yaw: -0.65, testaYaw: tra(-0.8, tra(-0.45, -0.7, alza), conta), testaPitch: 0.1 * chiede + tra(0, tra(0.4, 0, alza), conta) + 0.03 * ondeggia(i.t * 1.4, 3) * alza, gx: -0.35, gy: tra(0.2, 0.6, conta * (1 - alza)),
      zoccoloA: [-20, -70 - 8 * nodo, 96], zoccoloSu: conta * (1 - 0.4 * alza), sorriso: 0.1 + 0.3 * alza, sorpresa: 0.35 * polsi * (1 - conta), bocca: parla,
    }, { bocca: "" }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s10"),
    luogo: "fuochi_alti",
    mondoDa: 260,
    tagli: [{ fino: 8.25, primoPiano: false }, { fino: 14.45, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2560, 900, 0.68], a: [2500, 960, 0.82], morbida: true }, { da: [2360, 1080, 1.2], a: [2380, 1080, 1.26] }, { da: [2480, 1070, 1.12], a: [2580, 1080, 1.3], morbida: true }]), i.mondo),
    // il fuoco cala mentre lui racconta
    meteo: (i) => ({ vento: 0.15, piena: 0.75 * liscio(rampa(i.t, dice(i, "Il giovane cominciò"), i.durata)) }),
    attori,
  },
  { gesti: [{ chi: "giurato", gesto: "imbarazzo", su: "E voi?", dopo: 0.5, forza: 0.6 }, { chi: "zara", gesto: "tenerezza", su: "raccontò lui", dopo: 0.2 }] },
));
