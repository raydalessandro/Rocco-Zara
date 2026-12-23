// Le prove dei luoghi della terza puntata (ep09-ep12), in movimento:
//   RIPRESA=nuvola npm run cartone:cel -- --prova cartoni/cel/luoghi/aperto/prova.ts
// Fanno vedere anche come si usano le cose che si muovono: `cerchietto`, `capovolta`, `orme`, `meteo.piena`.
import type { Attore, Istante, Prova, Regia } from "../../motore/contratti";
import { camTra, respiro } from "../../motore/camera";
import { LUCI } from "../../motore/luci";
import { batti, clamp, lerp, liscio } from "../../motore/numeri";
import { SEGNO } from "../abbeveratoio";
import { LATO } from "../anguicorte_soglia";
import { SOGLIE, luogo as vie } from "../anguicorte_vie";
import { LUCE_GELO, LUCE_TORCE } from "../forterocca/comune/fuochi";
import { luogo as piana } from "../piana";
import { CERCHIO, RIPARO } from "../valico";

const E = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;
const zara = (i: Istante, x: number, y: number, posa: object = {}): Attore => ({ chi: "zara", x, y, posa: { yaw: 0.66, testaYaw: 0.6, resp: Math.sin(i.t * 2.3), chiuso: batti(i.t, [1.4, 4.6]), ...posa } });
const rocco = (i: Istante, x: number, y: number, posa: object = {}): Attore => ({ chi: "rocco", x, y, posa: { yaw: -0.85, testaYaw: -0.72, testaPitch: 0.16, resp: Math.sin(i.t * 1.9), chiuso: batti(i.t, [2.2, 5.1]), ...posa } });
const ombre = (l: [number, number, number][]) => () => l.map(([x, y, a]) => ({ x, y, a, b: a * 0.13, forza: 0.6 }));
const gira = (durata: number, regia: Partial<Regia> & Pick<Regia, "luogo" | "camera" | "luce">): Prova => ({ durata, regia: { attori: () => [], tagli: [{ fino: 99 }], ...regia } });

const giorno = { luce: () => LUCI.giorno, fondale: "giorno" } as const;
const torce = { luce: () => LUCE_TORCE, fondale: "notteLuna" } as const;
const gelo = { luce: () => LUCE_GELO, fondale: "albaLavata" } as const;
const inverno = { luce: () => LUCI.albaLavata, fondale: "albaLavata" } as const;
const sera = { luce: () => LUCI.tramonto, fondale: "tramonto" } as const;
const centro = { x: LATO / 2, y: LATO / 2 };

const RIPRESE: Record<string, Prova> = {
  aperto: gira(5, { luogo: "aperto", ...giorno, camera: (i) => camTra([2300, 900, 0.64], [2700, 900, 0.7], i.taglio.u, true), meteo: () => ({ vento: 0.5 }) }),
  crocevia: gira(4, { luogo: "aperto_crocevia", ...giorno, camera: (i) => camTra([2500, 900, 0.64], [3300, 900, 0.64], i.taglio.u, true), meteo: () => ({ vento: 0.35 }) }),
  /** il cerchio che si traccia con una zampa (ep09) */
  cerchietto: gira(5, { luogo: "abbeveratoio", ...giorno, camera: (i) => camTra([SEGNO.x, SEGNO.y - 160, 0.8], [SEGNO.x, SEGNO.y - 60, 1.1], i.taglio.u, true), cose: (i) => [{ tipo: "cerchietto", piano: "dietro", dati: { ...SEGNO, fatto: clamp((i.t - 0.8) / 2.8) } }] }),
  guado: gira(5, { luogo: "gran_guado", ...giorno, camera: (i) => camTra([1900, 900, 0.64], [3300, 920, 0.66], i.taglio.u, true), meteo: () => ({ vento: 0.3 }) }),
  /** la città che esce dalla nebbia (ep10 s01) */
  citta: gira(7, { luogo: "anguicorte", ...gelo, camera: (i) => camTra([2650, 900, 0.66], [2650, 860, 0.74], i.taglio.u, true), meteo: (i) => ({ vento: 0.2, nebbia: lerp(1, 0.3, liscio((i.t - 1) / 5)) }) }),
  mercato: gira(5, { luogo: "anguicorte_mercato", ...gelo, camera: (i) => camTra([2100, 930, 0.66], [3500, 930, 0.7], i.taglio.u, true), attori: (i) => [zara(i, 2900, 1340)], ombre: ombre([[2900, 1352, 240]]) }),
  crepa: gira(4, { luogo: "anguicorte_crepa", ...torce, camera: (i) => camTra([2000, 1020, 0.8], [1990, 1180, 1.2], i.taglio.u, true) }),
  /** la brina che si ritira, e basta (ep10 s16) */
  cerchio: gira(6, { luogo: "anguicorte_cerchio", ...gelo, camera: (i) => camTra([1900, 1100, 0.62], [1900, 1100, 0.74], i.taglio.u, true), meteo: (i) => ({ piena: liscio((i.t - 1) / 4) }) }),
  vie: gira(7, { luogo: "anguicorte_vie", ...giorno, camera: (i) => { const x = lerp(SOGLIE[1].x, SOGLIE[6].x, liscio(i.t / 7)); return { x, y: vie.terra(x) - 430, z: 0.62 }; } }),
  /** la nuvola che piove all'insù, e la testa che si gira (ep10 s12) */
  nuvola: gira(6, { luogo: "anguicorte_soglia", ...giorno, camera: (i) => ({ ...centro, z: lerp(0.8, 1, liscio(i.t / 6)) }), cose: (i) => [{ tipo: "capovolta", piano: "dietro", dati: { che: "nuvola", giro: clamp((i.t - 1.6) / 3) } }] }),
  /** la lastra del palazzo: sotto il liscio, i segni (ep10 s18) */
  lastra: gira(7, { luogo: "anguicorte_lastra", luce: () => LUCI.tardoPomeriggio, fondale: "tardoPomeriggio", camera: () => ({ ...centro, z: 0.78 }), cose: (i) => [{ tipo: "capovolta", piano: "dietro", dati: { che: "lastra", giro: clamp((i.t - 0.8) / 3), segni: liscio((i.t - 2.4) / 3) } }] }),
  telo: gira(4, { luogo: "anguicorte_telo", ...gelo, camera: (i) => camTra([1950, 960, 0.68], [2000, 1000, 0.8], i.taglio.u, true), attori: (i) => [zara(i, 1500, 1420), rocco(i, 2500, 1420)] }),
  /** le ombre che prendono posto (ep11 s02) */
  imbuto: gira(6, { luogo: "anguicorte_alto", ...gelo, camera: (i) => camTra([2000, 1200, 0.5], [2500, 1200, 0.6], i.taglio.u, true), meteo: (i) => ({ piena: clamp((i.t - 0.6) / 4.6) }) }),
  /** le grate che scendono (ep11 s04) */
  loggia: gira(6, { luogo: "anguicorte_mercato_grande", ...giorno, camera: (i) => camTra([3500, 880, 0.62], [2100, 900, 0.7], i.taglio.u, true), meteo: (i) => ({ vento: 0.2, piena: clamp((i.t - 2) / 3) }) }),
  /** la riga di luce fino a metà (ep11 s12) */
  varco: gira(6, { luogo: "anguicorte_varco", ...giorno, camera: (i) => camTra([2800, 930, 0.64], [2900, 960, 0.72], i.taglio.u, true), meteo: (i) => ({ vento: 0.2, piena: lerp(0.2, 0.5, liscio(i.t / 5)) }), attori: (i) => [zara(i, 2720, 1350), rocco(i, 3260, 1370)], ombre: ombre([[2720, 1362, 240], [3260, 1384, 430]]) }),
  ombra: gira(4, { luogo: "anguicorte_ombra", ...giorno, camera: (i) => camTra([2300, 960, 0.68], [1900, 960, 0.92], i.taglio.u, true) }),
  valico: gira(5, { luogo: "valico", ...inverno, camera: (i) => camTra([1500, 960, 0.62], [4700, 930, 0.62], i.taglio.u, true), meteo: () => ({ vento: 0.6 }), attori: (i) => [zara(i, RIPARO.x - 220, RIPARO.y), rocco(i, CERCHIO.rocco, CERCHIO.y)], ombre: ombre([[RIPARO.x - 220, RIPARO.y + 12, 240], [CERCHIO.rocco, CERCHIO.y + 14, 430]]) }),
  /** le orme: entrano, e poi escono (ep12 s17) */
  orme: gira(7, { luogo: "valico_alto", ...inverno, camera: (i) => camTra([1700, 1200, 0.52], [2500, 1200, 0.52], i.taglio.u, true), cose: (i) => [{ tipo: "orme", piano: "dietro", dati: { entrano: clamp(i.t / 3), escono: clamp((i.t - 3.4) / 3) } }] }),
  piana: gira(5, { luogo: "piana", ...inverno, camera: (i) => { const x = lerp(1500, 3600, liscio(i.t / 5)); return { x, y: piana.terra(x) - 400, z: 0.64 }; }, meteo: () => ({ vento: 0.4 }) }),
  fiume: gira(5, { luogo: "gran_fiume", ...sera, camera: (i) => camTra([2300, 900, 0.64], [3300, 900, 0.64], i.taglio.u, true), meteo: () => ({ vento: 0.35 }), attori: (i) => [zara(i, 3020, 1400), rocco(i, 3560, 1420)], ombre: ombre([[3020, 1412, 240], [3560, 1434, 430]]) }),
  /** l'ultima inquadratura del primo film: si tiene, senza gesti (ep12 s23) */
  fine: gira(8, { luogo: "gran_fiume", luce: () => LUCI.notteLuna, fondale: "notteLuna", camera: (i) => respiro({ x: 3250, y: 820, z: 0.68 }, i.mondo), meteo: () => ({ vento: 0.2 }) }),
};
export const prova: Prova = RIPRESE[E.RIPRESA ?? "aperto"];
