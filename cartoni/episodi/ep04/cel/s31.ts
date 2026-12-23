// s31 · Seconda (p.19): la fila torna sui massi lucidi. Zara, Cervara, e dietro tutti. La marmotta fischia: esce solo fiato.
import { VEDETTA } from "../../../cel/luoghi/altura";
import { passoZara } from "../../../cel/cast/zara/posa";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { LUCI } from "../../../cel/motore/luci";
import { batti, rampa } from "../../../cel/motore/numeri";
import { type Attore, ombra, pausa, portatrice, quando, scena, sullaFila, zaraFerma } from "./comune";

const { b } = scena("s31");
const [testa, finita] = b;
const SECONDA = quando(testa, "E Cervara") - 0.25;
const TUTTI = quando(testa, "col passo") + 0.3;
const MARMOTTA = pausa(testa, finita);
/** Quando ci prova (due volte), e non esce niente. */
export const FIATI = [MARMOTTA + 1.2, MARMOTTA + 3.4] as const;
const V = 118;
const X0 = 4150;
const DIETRO = [["lince", 4], ["lince", 2], ["lince", 6], ["lince", 3], ["lince", 5]] as const;

export const regia: Regia = {
  luogo: "rivalba",
  fondale: "giorno",
  cielo: 6,
  tagli: [{ fino: SECONDA, primoPiano: false }, { fino: TUTTI, primoPiano: false }, { fino: MARMOTTA, primoPiano: false }, { fino: 99, luogo: "altura", sfuma: 1, primoPiano: false }],
  camera(i) {
    const z = X0 - V * i.t;
    if (i.taglio.n === 1) return respiro({ x: z + 330, y: 890, z: 0.98 }, i.mondo);
    return respiro(perTaglio(i, [{ da: [3900, 950, 0.95], a: [3500, 950, 0.9] }, { da: [0, 0, 1], a: [0, 0, 1] }, { da: [3500, 920, 0.7], a: [3250, 920, 0.64], morbida: true }, { da: [VEDETTA.x - 40, 840, 1.75], a: [VEDETTA.x - 40, 845, 2.0], morbida: true }]), i.mondo);
  },
  luce: () => LUCI.giorno,
  meteo: (i) => ({ vento: 0.18, luccichii: 0.9, piena: i.taglio.n === 3 ? 0 : 0.3 }),
  attori(i): Attore[] {
    const { t } = i;
    if (i.taglio.n === 3) {
      const f = Math.max(...FIATI.map((a) => rampa(t, a - 0.15, a) * (1 - rampa(t, a + 0.7, a + 0.95))));
      const poi = rampa(t, FIATI[1] + 1, FIATI[1] + 1.4);
      return [{ chi: "marmotta", x: VEDETTA.x, y: VEDETTA.y, posa: { ritta: 1, yaw: -0.6, testaYaw: -0.7 + 0.9 * poi, fischio: f, sorpresa: 0.4 * poi, resp: Math.sin(t * 2.6), chiuso: batti(t, [FIATI[0] + 1.4, FIATI[1] + 1.6]) } }];
    }
    const d = V * t;
    const xz = X0 - d;
    const { y, volo } = sullaFila(xz);
    const zara: Attore = { chi: "zara", x: xz, y: y + 4, posa: { ...zaraFerma(i, -1, [2.2, 7.8]), yaw: -1.1, testaYaw: -0.95, testaPitch: 0.02 - 0.08 * volo, leggero: 1, passo: passoZara(d / 0.89, 0, 1) + 0.01, coda: 0.2, sorriso: 0.35 } };
    const c = portatrice(i, xz + 540, X0 + 540, { seme: 0, sorriso: 0.2 }, -1);
    const cervara: Attore = { ...c, chi: "cervara" };
    const gli = DIETRO.map(([, seme], k) => portatrice(i, xz + 1010 + 430 * k, X0 + 1010 + 430 * k, { seme }, -1));
    return [...gli.reverse(), cervara, zara];
  },
  ombre: (i) => (i.taglio.n === 3 ? [ombra(VEDETTA.x, VEDETTA.y - 6, 90, 0.4)] : []),
  cose: (i) => (i.taglio.n === 3 ? FIATI.map((a) => ({ tipo: "fiato", dati: { x: VEDETTA.x - 46, y: VEDETTA.y - 168, u: (i.t - a) / 1.3, verso: -1, grande: 0.45 } })) : []),
};
