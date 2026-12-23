// s06 · Due denti (p.3): la corrente che entra dritta e butta indietro una lontra; poi i massi, a filo d'acqua.
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { lerp, ondeggia, rampa } from "../../../cel/motore/numeri";
import { type Attore, NOTTE, pausa, pelo, scena } from "./comune";

const { b } = scena("s06");
const [denti, varco, massi] = b;
const AL_VARCO = pausa(denti, varco);
const AI_MASSI = massi.da - 0.9;
const PIENA = 0.62;
/** Ci prova, controcorrente; poi la corrente se la porta via. */
export const PRESA = lerp(varco.da, varco.a, 0.5);

export const regia: Regia = {
  luogo: "rive_basse",
  fondale: "notteTempesta",
  cielo: 9,
  tagli: [{ fino: AL_VARCO, primoPiano: false }, { fino: AI_MASSI, primoPiano: false }, { fino: 99, sfuma: 1.3, luogo: "rivalba", primoPiano: false }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [2150, 900, 0.62], a: [2100, 930, 0.7], morbida: true },
        { da: [2160, 1190, 1.0], a: [2330, 1210, 1.12], morbida: true },
        { da: [2300, 1000, 0.8], a: [3050, 1000, 0.8], morbida: true },
      ]),
      i.mondo,
    ),
  luce: () => NOTTE,
  meteo: (i) => ({ vento: 0.45, piena: i.taglio.n === 2 ? 0.93 : PIENA }),
  attori(i): Attore[] {
    const { t } = i;
    if (i.taglio.n === 2) return [];
    const via = rampa(t, PRESA, PRESA + 1.9);
    const lotta = 1 - via;
    const x = 2360 - 150 * rampa(t, AL_VARCO - 0.6, PRESA) + 30 * ondeggia(t * 1.7, 2) * lotta + 640 * via;
    const giro = via * Math.PI * 2;
    const altra: Attore = { chi: "lontra", x: 2960 + 8 * ondeggia(t, 5), y: pelo(PIENA) + 4, posa: { nuota: 1, seme: 4, yaw: -0.9, testaYaw: -0.8, sorpresa: 0.5 * via } };
    return [altra, { chi: "lontra", x, y: pelo(PIENA) + 4 + 9 * Math.sin(t * 5) * (0.5 + via), posa: { nuota: 1, seme: 2, yaw: -1.05 + giro, testaYaw: -0.95 + giro, testaRoll: 0.35 * Math.sin(t * 6) * Math.sin(Math.PI * via), testaPitch: -0.12, sorpresa: 0.3 + 0.7 * via, chiuso: 0.35 * lotta } }];
  },
  cose: (i) => (i.taglio.n === 2 ? [] : [{ tipo: "tuffo", dati: { x: 2240, y: pelo(PIENA) + 6, u: i.q - PRESA, scala: 1.5 } }, { tipo: "spruzzi", dati: { x: 1900, y: pelo(PIENA) - 14, largo: 760, alto: 150, forza: 1, seme: 5 } }]),
};
