// s02 · Un nodo da proporre (p.2): la Conca che si prepara. La Leonessa sale sulla pedana e parla guardando i due, piccoli,
// in fondo dall'altra parte. La folla in mezzo.
import { PEDANA, TERRA } from "../../../cel/luoghi/forterocca_piazza";
import { passoFelino } from "../../../cel/cast/leonessa/posa";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, dice, rocco, sta, tra, uno, va, zara } from "./comune";

function attori(i: Istante): Attore[] {
  const inizio = dice(i, "Noi della Conca");
  const parlo = i.t > inizio - 0.4;
  const ascolta = liscio(rampa(i.t, inizio - 0.2, inizio + 0.8));
  const duri = da(i, "Ma non si giura", -0.2, 0.7);
  if (i.taglio.n === 1) {
    // i due, in fondo: guardano su
    const nodo = da(i, "Ma non si giura", 0.2, 0.8);
    return [
      zara(i, 3560, 1330, { yaw: -0.75, testaYaw: tra(-0.8, -0.6, nodo), testaPitch: -0.18, gx: -0.4, gy: -0.3, sorriso: tra(0.1, -0.2, nodo), rabbia: 0.15 * nodo, coda: 0.2 + 0.2 * nodo }),
      rocco(i, 4060, 1330, { yaw: -0.95, testaYaw: tra(-1, -0.8, nodo), testaPitch: 0.02, gx: -0.4, gy: -0.2, sorriso: 0.05, pena: 0.2 + 0.3 * nodo, orecchie: [0.05 + 0.2 * nodo, 0.05 + 0.2 * nodo] }),
    ];
  }
  const m = va(i.t, inizio - 4.6, 3.4, 560);
  const siede = liscio(rampa(i.t, inizio - 1.1, inizio - 0.3));
  const d = Math.max(0, i.t) * 95;
  return [
    // chi si prepara: vanno e vengono dietro, coi basti
    sta(i, "mulo", 13, 3300 + (parlo ? 0 : 0), 1255, { yaw: -0.7, basto: 3, seme: 2, testaYaw: tra(-0.6, -0.9, ascolta) }, { scala: 0.85, bocca: "" }),
    uno(i, "giurato", 1, 1500 + Math.min(d, 420), 1262, Math.min(d, 420), d < 420 ? 1 : 0, { yaw: tra(1.2, 0.9, ascolta) }, { scala: 0.9 }),
    sta(i, "leonessa", 1, PEDANA.x - 560 + m.d, tra(TERRA, PEDANA.y - 20, liscio(m.d / 420)), {
      yaw: tra(1.2, 0.75, siede), testaYaw: tra(1.1, 0.95, siede), testaPitch: tra(0.02, 0.1, siede), inPiedi: 1 - siede, passo: siede < 1 ? passoFelino("leonessa", m.d) : 0, ampiezza: m.vivo, gx: 0.45, collo: 0.6, sorriso: -0.05 - 0.15 * duri, coda: 0.1,
    }, { appoggia: true }),
    sta(i, "capocava", 1, 1660, 1370, { yaw: 1.1, testaYaw: tra(0.4, 1.15, ascolta), testaPitch: -0.15 * ascolta, mani: [[-20, -90, 50], [16, -84, 54]], opera: 1 - ascolta }, { bocca: "" }),
    sta(i, "riccio", 2, 1900, 1392, { capo: 1, yaw: 0.9, testaYaw: tra(0.2, 1, ascolta), testaPitch: -0.3 * ascolta }, { bocca: "" }),
    sta(i, "riccio", 5, 3010, 1392, { corda: 1, yaw: -0.8, testaYaw: tra(0.1, -0.9, ascolta), testaPitch: -0.3 * ascolta }, { bocca: "" }),
    sta(i, "tasso", 1, 3260, 1372, { yaw: -0.8, testaYaw: -0.8, testaPitch: -0.1 }, { bocca: "" }),
    sta(i, "giurato", 4, 3560, 1350, { yaw: -0.9, seme: 4, testaPitch: -0.1 * ascolta }, { bocca: "" }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s02"),
    luogo: "forterocca_piazza",
    mondoDa: 40,
    tagli: [{ fino: 12.76, primoPiano: false }, { fino: 15.83, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2500, 850, 0.64], a: [2560, 880, 0.78], morbida: true }, { da: [3800, 980, 0.92], a: [3790, 980, 0.95] }, { da: [2560, 880, 0.98], a: [2560, 870, 1.05] }]), i.mondo),
    meteo: () => ({ vento: 0.3 }),
    attori,
  },
  { gesti: [{ chi: "leonessa", gesto: "fierezza", su: "Ma non si giura", dopo: 0.2, forza: 0.7 }, { chi: "zara", gesto: "dubbio", su: "sporco", dopo: 0.3 }] },
), { quanto: 0.7 });
