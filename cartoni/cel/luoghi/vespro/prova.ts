// Le prove dei luoghi del Lago del Vespro (ep02-ep04), in movimento:
//   RIPRESA=varco npm run cartone:cel -- --prova cartoni/cel/luoghi/vespro/prova.ts
// Per un luogo fermo vale soglia/prova.ts (LUOGO, LUCE, METEO, CIELO, X, Y, Z).
import type { Attore, Istante, Prova, Regia } from "../../motore/contratti";
import { camTra, respiro } from "../../motore/camera";
import { LUCI, mescolaLuce } from "../../motore/luci";
import { batti, lerp, liscio } from "../../motore/numeri";
import { MASSI } from "../rivalba";
import { NODO_BRENTA } from "../../inserti/corda";
import { VARCO } from "../rive_basse";

const E = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;
const zara = (i: Istante, x: number, y: number, posa: object = {}): Attore => ({ chi: "zara", x, y, posa: { yaw: 0.66, testaYaw: 0.6, resp: Math.sin(i.t * 2.3), chiuso: batti(i.t, [1.4, 4.6]), ...posa } });
const rocco = (i: Istante, x: number, y: number, posa: object = {}): Attore => ({ chi: "rocco", x, y, posa: { yaw: -0.85, testaYaw: -0.72, testaPitch: 0.16, resp: Math.sin(i.t * 1.9), chiuso: batti(i.t, [2.2, 5.1]), ...posa } });
const ombre = (l: [number, number, number][]) => () => l.map(([x, y, a]) => ({ x, y, a, b: a * 0.13, forza: 0.6 }));
const gira = (durata: number, regia: Partial<Regia> & Pick<Regia, "luogo" | "camera" | "luce">): Prova => ({ durata, regia: { attori: () => [], tagli: [{ fino: 99 }], ...regia } });

/** la notte di piena, a pioggia finita: più chiara della tempesta, che dura quattro minuti e si deve leggere */
const PIENA = mescolaLuce(LUCI.notteTempesta, LUCI.notteLuna, 0.75);
const RIPRESE: Record<string, Prova> = {
  ciglio: gira(5, { luogo: "vespro", cielo: 2, camera: (i) => camTra([2300, 980, 0.92], [2150, 900, 0.66], i.taglio.u, true), luce: () => LUCI.albaFredda, fondale: "albaFredda", meteo: () => ({ vento: 0.3, nebbia: 0.7 }), attori: (i) => [zara(i, 2050, 1240), rocco(i, 2800, 1244)], ombre: ombre([[2050, 1252, 240], [2800, 1258, 430]]) }),
  riva: gira(5, { luogo: "vespro_riva", cielo: 1, camera: (i) => camTra([1500, 910, 0.68], [2900, 910, 0.68], i.taglio.u, true), luce: () => LUCI.giorno, fondale: "giorno", meteo: () => ({ vento: 0.3, nebbia: 0.25 }) }),
  tana: gira(5, { luogo: "vespro_tana", camera: (i) => respiro(camTra([2300, 1000, 0.85], [2050, 920, 0.68], i.taglio.u, true), i.mondo), luce: () => LUCI.notteLuna, fondale: "notteLuna", meteo: () => ({ vento: 0.15, nebbia: 0.25 }), attori: (i) => [zara(i, 2700, 1250), rocco(i, 1500, 1260, { chiuso: 1 })], ombre: ombre([[2700, 1262, 240], [1500, 1274, 430]]) }),
  largo: gira(5, { luogo: "vespro_largo", cielo: 3, camera: (i) => camTra([2400, 1000, 0.85], [2500, 900, 0.64], i.taglio.u, true), luce: () => LUCI.giorno, fondale: "giorno", meteo: () => ({ vento: 0.15, nebbia: 0.3, luccichii: 0.5 }) }),
  rivalba: gira(6, { luogo: "rivalba_alto", cielo: 4, camera: (i) => camTra([2300, 860, 0.64], [2300, 960, 0.95], i.taglio.u, true), luce: () => LUCI.giorno, fondale: "giorno", meteo: () => ({ vento: 0.3, nebbia: 0.2 }) }),
  massi: gira(5, { luogo: "rivalba", cielo: 5, camera: (i) => camTra([2500, 940, 0.74], [3400, 940, 0.74], i.taglio.u, true), luce: () => LUCI.tardoPomeriggio, fondale: "tardoPomeriggio", meteo: () => ({ vento: 0.3 }), attori: (i) => [zara(i, MASSI[3].x, MASSI[3].y)] }),
  coppelle: gira(6, { luogo: "coppelle", camera: (i) => camTra([2200, 1160, 1.35], [2260, 920, 0.7], i.taglio.u, true), luce: () => LUCI.notteLuna, fondale: "notteLuna", meteo: () => ({ vento: 0.15, nebbia: 0.2 }), attori: (i) => [zara(i, 2560, 1232)], ombre: ombre([[2560, 1244, 240]]) }),
  /** l'acqua sale, la corrente entra; Rocco arriva di traverso e dietro di lui si ferma */
  varco: gira(9, { luogo: "rive_basse", camera: (i) => respiro(camTra([2500, 1040, 0.72], [2350, 1060, 0.8], i.taglio.u, true), i.mondo), luce: () => PIENA, fondale: "notteTempesta", meteo: (i) => ({ vento: 0.4, piena: lerp(0.35, 0.8, liscio(i.t / 7)) }), attori: (i) => [rocco(i, lerp(1050, VARCO.x, liscio((i.t - 3) / 3.5)), VARCO.y, { yaw: 0.9, testaYaw: 0.7 })] }),
  piena: gira(5, { luogo: "rivalba", camera: (i) => camTra([2300, 960, 0.8], [2900, 960, 0.8], i.taglio.u, true), luce: () => PIENA, fondale: "notteTempesta", meteo: () => ({ vento: 0.4, piena: 1 }), attori: (i) => [zara(i, MASSI[2].x, MASSI[2].y)] }),
  /** la foglia che tocca lo specchio (ep02 p.7) */
  specchio: gira(6, { luogo: "vespro_specchio", cielo: 2, camera: (i) => camTra([1800, 960, 0.8], [1800, 980, 0.9], i.taglio.u, true), luce: () => LUCI.giorno, fondale: "giorno", meteo: () => ({ vento: 0.15 }), cose: (i) => [{ tipo: "foglia", dati: { x: 1800, y: 960, t: i.t - 2.5 } }] }),
  /** la corda sulle assi, il nodo di Brénta che si fa e lo strappo (ep02 p.11-13) */
  corda: gira(6, { luogo: "vespro_largo", camera: (i) => camTra([2420, 1000, 0.95], [2560, 1000, 1.25], i.taglio.u, true), luce: () => LUCI.giorno, fondale: "giorno", cose: (i) => [{ tipo: "assi", piano: "dietro", dati: { x: 2500, y: 1000 } }, { tipo: "corda", dati: { x: 2500, y: 1010, tira: liscio((i.t - 5) / 0.12) * (1 - liscio((i.t - 5.3) / 0.5)), nuovi: [{ u: NODO_BRENTA, fatto: (i.t - 0.5) / 3.5 }] } }] }),
  /** Rocco dorme in piedi nella luna, e respira */
  fiato: gira(4, { luogo: "vespro_tana", camera: () => ({ x: 1700, y: 960, z: 0.9 }), luce: () => LUCI.notteLuna, fondale: "notteLuna", attori: (i) => [rocco(i, 1500, 1260, { chiuso: 1 })], cose: (i) => [{ tipo: "fiato", dati: { x: 1000, y: 808, u: (i.t - 0.5) / 2.8, verso: -1 } }] }),
};
export const prova: Prova = RIPRESE[E.RIPRESA ?? "ciglio"];
