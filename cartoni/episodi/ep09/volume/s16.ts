// s16 sul set · Tu sei partito (p.12): Sodo esce dal buio, visto da dietro Rocco. Un movimento solo, alla fine: mentre si
// siede, e nessuno parla, la camera gira piano attorno al fuoco, e i due stanno ai suoi due lati.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { FALCATA_BUFALO } from "../../../cel/cast/bufalo";
import { passoDi } from "../../../cel/cast/montanaro/posa";
import { giroLento, passaA } from "../../../cel/set/mosse";
import { EP09 } from "../copione";
import { rocco, tempi, va, zara } from "../cel/comune";
import { sodo } from "../cel/s14";
import { seduto } from "../cel/s16";
import { A_TERRA, IN_PIEDI, ROCCO, SODO, ZARA, sulSet } from "./comune";

const T = tempi(EP09, "s16");
const VIA = 1900;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const m = va(t, 0.6, T.su(0, "bordo") - 0.8, VIA);
  const siede = rampa(t, T.su(4, "si sedette") - 0.3, T.su(4, "si sedette") + 1.4);
  const sfoga = rampa(t, T.a(1), T.a(1) + 1.2);
  return [
    // da dietro la spalla di Rocco lei starebbe tagliata sul bordo: lì sta fuori
    zara(i, ZARA[0], ZARA[1] + (i.taglio.n === 0 ? -500 : 0), { yaw: 1.3, testaYaw: 1.4, testaPitch: -0.04, gx: 0.1, orecchie: [0.1, 0.1], pup: 0.62 }),
    rocco(i, ...ROCCO, { ...seduto, yaw: 1.3, testaYaw: 1.5, pup: 0.56, gx: 0, gy: 0.05 }),
    sodo(i, SODO[0] + VIA - m.d, SODO[1], {
      ...(m.vivo > 0 && m.d > 0 ? { passo: passoDi(m.d, FALCATA_BUFALO), ampiezza: m.vivo } : {}),
      yaw: -1.5, testaYaw: -1.45, testaPitch: 0.06 + 0.06 * sfoga, collo: lerp(0.05, -0.25, Math.max(siede, 0.4 * sfoga)), accucciato: siede, gx: 0, pup: 0.5, sorriso: -0.15,
    }),
  ];
}
/** Il giro finisce un secondo prima della scena, e resta fermo. */
const FINE = T.durata - 1;
const giro = giroLento(passaA(IN_PIEDI.campo("quiete", { tra: 0.42, testa: 0.3, sopra: 90, alto: 0.46, lente: 1750, fuori: -8 }), A_TERRA.campo("quiete", { tra: 0.39, testa: 0.3, sopra: 170, alto: 0.44, lente: 1750, fuori: -8 })), 34);
const MOSSE = [
  IN_PIEDI.spalla("diffidenza", 1, { testa: 0.17, fuori: 18, posto: 0.52, stringe: 1, alto: 0.42, sopra: 90 }),
  IN_PIEDI.controcampo("vergogna", 1, { testa: 0.34, posto: 0.6, stringe: 1, alto: 0.4, sopra: 20 }),
  IN_PIEDI.campo("quiete", { tra: 0.42, testa: 0.3, sopra: 60, alto: 0.46, lente: 1900 }),
  IN_PIEDI.controcampo("tenerezza", 0, { testa: 0.44, stringe: 1, fuori: 58 }),
  giro,
];
export const regia: Regia = sulSet(T, {
  mondoDa: 400,
  tagli: [{ fino: T.a(0) + 0.1 }, { fino: T.a(1) + 0.4 }, { fino: T.a(2) + 0.1 }, { fino: T.a(3) + 0.35 }, { fino: 99 }],
  obiettivo: (i) => MOSSE[i.taglio.n].a(i.taglio.n === 4 ? rampa(i.t, T.a(3) + 0.35, FINE) : i.taglio.u),
  sfoca: (i) => [1.5, 3.5, 1, 4, 1][i.taglio.n],
  attori,
}, { vita: { rocco: 0.5, bufalo: 0.6 } });
