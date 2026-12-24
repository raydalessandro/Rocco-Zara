// s24 sul set · Vengo anch'io (p.18): lei dice dove va il resto. Lui sta zitto, il più a lungo di tutti: la camera gli gira
// piano attorno mentre decide, e si ferma prima che lo dica. «Vengo anch'io» arriva a camera ferma, con tutti e due nel quadro.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { PosaZara } from "../../../cel/cast/zara/posa";
import { clamp } from "../../../cel/motore/numeri";
import { giroLento } from "../../../cel/set/mosse";
import { attori as aStrati } from "../cel/s24";
import { DUE, rocco, sulSet, zara } from "./comune";

const [PARLA, TACE] = [3.8, 7.85];
function attori(i: Istante): Attore[] {
  const [lui, lei] = aStrati(i);
  const Z = zara(lei.posa as PosaZara);
  // da vicino lei è sola: il muso di lui, più avanti, la coprirebbe
  if (i.taglio.n === 0) return [Z];
  return [Z, rocco(lui.posa as PosaRocco)];
}
const MOSSE = [
  DUE.controcampo("coraggio", 0, { testa: 0.42, stringe: 1, fuori: 38, alto: 0.46 }),
  // mai di fronte: il corno in piena luce, dritto verso di noi, si vede per la prima volta in ep07
  giroLento(DUE.controcampo("coraggio", 1, { testa: 0.42, stringe: 1, fuori: 66, alto: 0.44, posto: 0.54 }), 20),
  DUE.campo("quiete", { tra: 0.36, testa: 0.3, sopra: 60, alto: 0.44, lente: 1900, stringe: 1, fuori: 8 }),
];
export const regia: Regia = sulSet("s24", {
  mondoDa: 357.3,
  tagli: [{ fino: PARLA }, { fino: TACE }, { fino: 99 }],
  obiettivo: (i) => MOSSE[i.taglio.n].a(i.taglio.n === 1 ? clamp((i.t - PARLA) / (TACE - 0.4 - PARLA)) : 0),
  sfoca: (i) => [6, 3, 1][i.taglio.n],
  attori,
}, [
  { chi: "rocco", gesto: "esita", su: "il più lungo", dopo: -0.5 },
  { chi: "zara", gesto: "capisce", su: "Vengo", dopo: 0.5 },
]);
