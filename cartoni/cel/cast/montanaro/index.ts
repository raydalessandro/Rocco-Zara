// cartoni/cel/cast/montanaro/index.ts — il Montanaro delle incisioni (Cote).
//
// Comanda la scheda (saga/bible/comprimari/il-montanaro-delle-incisioni.md, «Morfologia di reference»): stambecco
// tarchiato, tutto garretti e collo, grigio-bruno roccia, barba corta, zoccoli neri spaccati; IL SEGNO:
// le corna ad arco con gli anelli molto marcati, il QUARTO più scuro. Occhi coricati di capra, che
// guardano prima il cielo e poi te. `conta: n` porta lo zoccolo sull'anello n (con `zoccoloSu` 0…1).
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, pezzo, tratto } from "../../motore/inchiostro";
import { lerp, palla, type Terna } from "../../motore/numeri";
import { type RazzaZoccoli, falcata, zoccoli } from "./corpo";
import { type Corna, anello, corno } from "./corna";
import type { PosaZoccoli } from "./posa";

export interface PosaMontanaro extends PosaZoccoli {
  /** lo zoccolo sta sull'anello `conta` delle corna: 1…9, anche a metà fra due */
  conta?: number;
}

const CORNA: Corna = { lunghe: 1.12, grosse: 1.25, anelli: 9, scuro: 4, segno: 1.2, colore: "#a3937a", ombra: "rgba(74,60,48,.42)" };

export function barba(lunga: number, colore: string, ink: string) {
  return (pn: Penna, H: Terna, w: number): void => {
    const h = (a: number, b: number, z: number, r: number) => palla(H, [a, b, z], r);
    pezzo(pn, new Forma().gusci([h(0, 22, 28, 9), h(0, 25 + 13 * lunga, 29, 6.5), h(0, 25 + 27 * lunga, 24, 1.5)]), { base: colore, w: w * 0.9, ink, forza: 0.5, luce: [2 * H.s, -2 * H.s], deco: (c) => {
      for (const a of [-2.5, 2]) tratto(c, [[a, 28, 35], [a * 0.8, 28 + 14 * lunga, 34], [a * 0.3, 25 + 22 * lunga, 28]].map((p) => H.pro(p)), w * 0.7, ink, [0.2, 0.1]);
    } });
  };
}

export const STAMBECCO: RazzaZoccoli = {
  scala: 1.75,
  pelo: "#8d7f6b", calze: "#5a5148", ventre: "#b3a68f", faccia: "#9a8c77", muso: "#b8ab95", naso: "#3a322c", zoccolo: "#2b2623", ink: "#2c251f",
  iride: "#8f9a98", iride2: "#4a5553", pup: 0.4, capra: true, palpebra: 0.2, occhio: 0.95,
  gamba: 122, lungo: 60, grosso: 1.12, zampa: 1.28, collo: 74, colloGrosso: 1.14, colloVia: 0.72, testa: 0.98, musoLungo: 0.95, orecchio: 0.85,
  spaccato: true, coda: "corta",
  mantello(c, { V, CORPO, pn }) {
    // la riga scura del dorso, e il pelo da roccia sulle spalle
    for (const [u, a, l] of [[0.5, 0.35, 0.07], [0.56, 0.8, 0.06], [0.62, 0.4, 0.07], [0.68, 0.9, 0.06], [0.74, 0.45, 0.07], [0.8, 1.1, 0.06], [0.86, 0.6, 0.06]])
      for (const d of [-1, 1]) if (V.verso(CORPO.fuori(u, a * d)) > 0.1) tratto(c, [V.pro(CORPO.pelle(u, a * d)), V.pro(CORPO.pelle(u - l, a * d * 1.12))], pn.w * 1.5, "rgba(90,81,72,.75)", [0.1, 0.1]);
  },
  segni(c, H, w) {
    // le rughe attorno agli occhi: vecchio quanto le sue corna
    for (const d of [-1, 1]) if (H.gira([d * 0.8, 0, 0.5])[2] > 0.1) for (const [b, z] of [[4, 20], [8, 17]]) tratto(c, [[d * 15, b, z + 8], [d * 23, b + 2, z - 4], [d * 27, b - 1, z - 14]].map((p) => H.pro(p)), w * 0.8, "rgba(60,48,40,.55)", [0.1, 0.1]);
  },
  corno: (pn, H, w, d) => corno(pn, H, w, d, CORNA),
  barba: barba(0.8, "#6b6156", "#2c251f"),
  segnoTesta: (posa, d) => ((posa as PosaMontanaro).conta === undefined ? null : anello(CORNA, (posa as PosaMontanaro).conta!, d)),
};

export const FALCATA_MONTANARO = falcata(STAMBECCO);
export const pupazzo: Pupazzo<PosaMontanaro> = {
  id: "montanaro",
  scala: STAMBECCO.scala,
  disegna: (pn: Penna, posto: Posto, posa: PosaMontanaro) => {
    // per contare è la testa che va alla zampa: si abbassa, si volta dal nostro lato e si china di fianco.
    // Così la zampa resta lunga com'è e passa accanto al collo, senza coprire il muso
    const k = posa.conta === undefined ? 0 : (posa.zoccoloSu ?? 1);
    if (!k) return zoccoli(pn, posto, posa.conta === undefined ? posa : { ...posa, zoccoloSu: 0 }, STAMBECCO);
    const { yaw = 0.7, testaYaw = yaw * 0.9 } = posa;
    const mano = posa.occhio?.mano ?? (yaw > 0 ? -1 : 1);
    const verso = yaw - Math.max(-1.35, Math.min(1.35, yaw * 1.25));
    zoccoli(pn, posto, { ...posa, zoccoloSu: k, testaYaw: lerp(testaYaw, verso, k), testaRoll: (posa.testaRoll ?? 0) + 0.5 * mano * k, testaPitch: (posa.testaPitch ?? 0) + 0.28 * k, collo: (posa.collo ?? 0) - 0.72 * k }, STAMBECCO);
  },
};
