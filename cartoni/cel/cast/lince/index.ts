// cartoni/cel/cast/lince/index.ts — le linci delle rive: ognuna col suo manto (`seme`), e la piccola.
//
//   { chi: "lince", posa: { seme: 3 } }                          una di Rivalba
//   { chi: "lince", scala: 0.6, posa: { seme: 8, piccola: 1 } }  la lince piccola (ep02 p.6, ep04)
import type { Pupazzo } from "../../motore/contratti";
import { dado, mix } from "../../motore/numeri";
import { type Manto, lince } from "./corpo";
import type { PosaLince } from "./posa";

const IRIDI = [["#c9a85e", "#6e5426"], ["#b9b36a", "#5f6330"], ["#cf9a52", "#754618"], ["#a9b088", "#56613f"]];
function manto(seme: number): Manto {
  const d = dado(seme * 13 + 5);
  const pelo = mix(mix("#b99a74", "#c78f5e", d()), "#a39a8c", d() * 0.75);
  const [iride, iride2] = IRIDI[Math.floor(d() * IRIDI.length)];
  return { pelo, chiaro: mix("#ece2cf", "#f3ece0", d()), macchia: mix("#6f5238", "#4d4138", d()), nero: "#221d1a", iride, iride2, ciuffi: 0.62 + d() * 0.2, piega: [d() * 0.12, d() * 0.12], calma: 0.08 + d() * 0.1, seme: seme + 2, fitte: 30 + Math.floor(d() * 26) };
}
export const pupazzo: Pupazzo<PosaLince> = { id: "lince", scala: 1.42, disegna: (pn, posto, posa) => lince(pn, posto, posa, manto(posa.seme ?? 0)) };
