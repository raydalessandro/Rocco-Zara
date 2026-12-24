// s19 · Di torre in torre (p.13): lui piccolo e saldo nell'acqua. Un grido. Zara, una freccia sul bianco; e le luci si
// accendono una dopo l'altra, verso il fondo.
import { passoZara } from "../../../cel/cast/zara/posa";
import { P_LONTANE, P_VICINE, TERRA, TORRI } from "../../../cel/luoghi/torri";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, agganciato, dice, sta, zara } from "./comune";

/** Il grido: da qui in poi passa di torre in torre. */
const grido = (i: Istante) => dice(i, "TIENE!");
function attori(i: Istante): Attore[] {
  if (i.taglio.n === 0) {
    const g = rampa(i.t, 3.6, 4.4);
    return [
      agganciato(i, {}),
      sta(i, "capocava", 1, 2080, 1300, { yaw: 0.9, testaYaw: 0.95, testaPitch: -0.18 - 0.1 * g, sorpresa: 0.6, gx: 0.5 }, { bocca: "gente" }),
      sta(i, "riccio", 2, 1890, 1330, { capo: 1, yaw: 0.9, testaPitch: -0.3, sorpresa: 0.5, ritti: 0.4 * (1 - g) }, { bocca: "gente" }),
      zara(i, 2330, 1340, { yaw: 0.8, testaYaw: 0.85, testaPitch: -0.16, inPiedi: 1, coda: 0.7, gx: 0.4, gy: -0.3, sorpresa: 0.5, pup: 0.4 }),
    ];
  }
  const d = 980 * (i.t - i.taglio.da);
  return [zara(i, 640 + d, TERRA, { inPiedi: 1, corsa: 1, yaw: 1.35, testaYaw: 1.2, passo: passoZara(d, 1) + 0.001, orecchie: [0.8, 0.8], coda: 0.6, testaPitch: -0.05, pup: 0.45 })];
}
function cose(i: Istante): Cosa[] {
  if (i.taglio.n === 0) return [];
  const u = i.t - grido(i);
  return [
    { tipo: "lumi", piano: "lontano", p: P_LONTANE, dati: { dove: TORRI.lontane.map((q) => q.lume), accesi: (u - 1.7) * 1.35 } },
    { tipo: "lumi", piano: "lontano", p: P_VICINE, dati: { dove: TORRI.vicine.map((q) => q.lume), accesi: (u - 0.25) * 1.4 } },
  ];
}
export const regia: Regia = popola(recita({
  ...FILM("s19"),
  luogo: "argine",
  mondoDa: 370,
  tagli: [{ fino: 4.16, primoPiano: false }, { fino: 99, luogo: "torri", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [2800, 890, 0.72], a: [2820, 890, 0.66], morbida: true }, { da: [1900, 900, 0.64], a: [2450, 890, 0.64], morbida: true }]), i.mondo),
  meteo: (i) => ({ vento: 0.3, nebbia: 0.2, piena: i.taglio.n ? 0 : 1 }),
  attori,
  cose,
}));
