// Le prove dei luoghi della seconda puntata (ep05-ep08), in movimento:
//   RIPRESA=molo npm run cartone:cel -- --prova cartoni/cel/luoghi/forterocca/prova.ts
// Fanno vedere anche come si usano le cose che si muovono: `crollo`, `lumi`, `meteo.piena`.
import type { Attore, Istante, Prova, Regia } from "../../motore/contratti";
import { camTra, respiro } from "../../motore/camera";
import { LUCI } from "../../motore/luci";
import { batti, clamp, lerp, liscio } from "../../motore/numeri";
import { INCASTRO } from "../argine";
import { SALTO } from "../canalone";
import { FINESTRE } from "../forterocca_porta";
import { DISPARTE } from "../pietre_incise";
import { TAPPE, luogo as salita } from "../salita_pietre";
import { P_LONTANE, P_VICINE, TORRI } from "../torri";
import { LUCE_ALBA_ROSA, LUCE_GELO, LUCE_TORCE } from "./comune/fuochi";

const E = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;
const zara = (i: Istante, x: number, y: number, posa: object = {}): Attore => ({ chi: "zara", x, y, posa: { yaw: 0.66, testaYaw: 0.6, resp: Math.sin(i.t * 2.3), chiuso: batti(i.t, [1.4, 4.6]), ...posa } });
const rocco = (i: Istante, x: number, y: number, posa: object = {}): Attore => ({ chi: "rocco", x, y, posa: { yaw: -0.85, testaYaw: -0.72, testaPitch: 0.16, resp: Math.sin(i.t * 1.9), chiuso: batti(i.t, [2.2, 5.1]), ...posa } });
const ombre = (l: [number, number, number][]) => () => l.map(([x, y, a]) => ({ x, y, a, b: a * 0.13, forza: 0.6 }));
const gira = (durata: number, regia: Partial<Regia> & Pick<Regia, "luogo" | "camera" | "luce">): Prova => ({ durata, regia: { attori: () => [], tagli: [{ fino: 99 }], ...regia } });

const giorno = { luce: () => LUCI.giorno, fondale: "giorno" } as const;
const torce = { luce: () => LUCE_TORCE, fondale: "notteLuna" } as const;
const gelo = { luce: () => LUCE_GELO, fondale: "albaLavata" } as const;
const passo = (i: Istante, da: number, a: number, dur: number) => lerp(da, a, liscio(i.t / dur));

const RIPRESE: Record<string, Prova> = {
  citta: gira(5, { luogo: "forterocca", ...giorno, camera: (i) => camTra([2500, 860, 0.64], [2700, 900, 0.8], i.taglio.u, true), meteo: () => ({ vento: 0.3, nebbia: 0.3 }) }),
  porta: gira(4, { luogo: "forterocca_porta", ...giorno, camera: (i) => camTra([2300, 860, 0.66], [2300, 960, 0.86], i.taglio.u, true), meteo: () => ({ vento: 0.3 }), attori: (i) => [zara(i, 1900, 1300), rocco(i, 2700, 1310)], ombre: ombre([[1900, 1312, 240], [2700, 1324, 430]]) }),
  mercato: gira(4, { luogo: "forterocca_mercato", ...giorno, camera: (i) => camTra([1900, 900, 0.7], [2900, 900, 0.7], i.taglio.u, true), meteo: () => ({ vento: 0.3 }) }),
  /** il molo che si siede in acqua, un pezzo alla volta (ep06) */
  molo: gira(11, { luogo: "conca_molo_vuoto", ...giorno, camera: (i) => respiro(camTra([2750, 900, 0.66], [2750, 960, 0.72], i.taglio.u, true), i.mondo), meteo: () => ({ vento: 0.25 }), cose: (i) => [{ tipo: "crollo", piano: "dietro", dati: { u: clamp((i.t - 1) / 9), durata: 9 } }] }),
  /** e i pezzi nuovi rimessi su */
  rifatto: gira(5, { luogo: "conca_molo_vuoto", ...giorno, camera: () => ({ x: 2750, y: 920, z: 0.66 }), cose: (i) => [{ tipo: "crollo", piano: "dietro", dati: { u: 0, nuovo: true, fatti: clamp(i.t / 4.4) } }] }),
  gelata: gira(4, { luogo: "conca_gelata", ...torce, camera: (i) => camTra([2500, 900, 0.66], [2700, 900, 0.72], i.taglio.u, true) }),
  orlo: gira(5, { luogo: "orlo_mercato", ...giorno, camera: (i) => camTra([2300, 900, 0.66], [3900, 900, 0.66], i.taglio.u, true), meteo: () => ({ vento: 0.5 }) }),
  /** la breccia: dal filo d'acqua alla piena */
  breccia: gira(7, { luogo: "argine", ...gelo, camera: (i) => camTra([2950, 900, 0.64], [3000, 940, 0.76], i.taglio.u, true), meteo: (i) => ({ vento: 0.3, piena: liscio((i.t - 1.5) / 4) }) }),
  corno: gira(4, { luogo: "argine", ...gelo, camera: (i) => camTra([2900, 900, 0.7], [INCASTRO.x + 160, 880, 1], i.taglio.u, true), attori: (i) => [rocco(i, 3120, 1300)], ombre: ombre([[3120, 1314, 430]]) }),
  /** le torri che si chiamano, una dopo l'altra */
  torri: gira(6, { luogo: "torri", ...torce, camera: (i) => camTra([2400, 900, 0.64], [2600, 860, 0.66], i.taglio.u, true), cose: (i) => [{ tipo: "lumi", piano: "lontano", p: P_LONTANE, dati: { dove: TORRI.lontane.map((q) => q.lume), accesi: (i.t - 3) * 1.2 } }, { tipo: "lumi", piano: "lontano", p: P_VICINE, dati: { dove: TORRI.vicine.map((q) => q.lume), accesi: (i.t - 0.6) * 1.1 } }] }),
  neve: gira(4, { luogo: "neve_antica", ...gelo, camera: (i) => camTra([2300, 900, 0.68], [2500, 980, 0.86], i.taglio.u, true), meteo: () => ({ vento: 0.4, nebbia: 0.3 }) }),
  /** la salita: l'erba, il sole, la nuvola, la lastra */
  salita: gira(9, { luogo: "salita_pietre", ...giorno, camera: (i) => { const x = passo(i, TAPPE.inizio.x + 200, TAPPE.lastra.x, 9); return { x, y: salita.terra(x) - 300, z: 0.68 }; }, meteo: () => ({ vento: 0.35 }), attori: (i) => { const x = passo(i, TAPPE.inizio.x + 200, TAPPE.lastra.x, 9); return [zara(i, x - 60, salita.terra(x))]; } }),
  canalone: gira(5, { luogo: "canalone", ...giorno, camera: (i) => camTra([2390, 960, 0.64], [2390, 960, 0.76], i.taglio.u, true), meteo: () => ({ vento: 0.4 }), attori: (i) => [rocco(i, SALTO.x, SALTO.gradino), zara(i, 1600, SALTO.orlo)] }),
  fuochi: gira(5, { luogo: "fuochi_alti", ...torce, camera: (i) => camTra([2400, 920, 0.68], [2420, 960, 0.82], i.taglio.u, true), meteo: (i) => ({ vento: 0.2, piena: liscio((i.t - 1.5) / 3) }), attori: (i) => [zara(i, 1760, 1310), rocco(i, 3180, 1310)], ombre: ombre([[1760, 1322, 240], [3180, 1324, 430]]) }),
  pietre: gira(5, { luogo: "pietre_incise", ...giorno, camera: (i) => camTra([1500, 900, 0.64], [3300, 940, 0.7], i.taglio.u, true), meteo: () => ({ vento: 0.4 }), attori: (i) => [zara(i, DISPARTE.zara, DISPARTE.y), rocco(i, DISPARTE.rocco, DISPARTE.y)], ombre: ombre([[DISPARTE.zara, DISPARTE.y + 12, 240], [DISPARTE.rocco, DISPARTE.y + 14, 430]]) }),
  lastra: gira(4, { luogo: "pietre_incise_lastra", luce: () => LUCI.tardoPomeriggio, fondale: "tardoPomeriggio", camera: (i) => camTra([2300, 1000, 0.7], [2300, 1160, 0.9], i.taglio.u, true) }),
  /** la sera della porta: le finestre si spengono una alla volta (ep08 s25) */
  finestre: gira(5, { luogo: "forterocca_porta", ...torce, camera: () => ({ x: 2300, y: 860, z: 0.64 }), cose: (i) => [{ tipo: "lumi", dati: { dove: FINESTRE, accesi: 4 - clamp((i.t - 1) / 3) * 4, lume: 5 } }] }),
  alba: gira(4, { luogo: "orlo_ciglio", luce: () => LUCE_ALBA_ROSA, fondale: "tramonto", camera: (i) => camTra([2380, 900, 0.68], [2380, 860, 0.62], i.taglio.u, true), attori: (i) => [zara(i, 2060, 1262), rocco(i, 2720, 1262)], ombre: ombre([[2060, 1274, 240], [2720, 1276, 430]]) }),
};
export const prova: Prova = RIPRESE[E.RIPRESA ?? "citta"];
