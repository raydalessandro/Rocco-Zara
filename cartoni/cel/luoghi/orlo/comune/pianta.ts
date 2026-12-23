// Il mercato dell'Orlo: dove stanno i banchi.

import type { Banco } from "../../forterocca/comune/banchi";

export const W = 6400;
export const H = 1800;
export const TERRA = 1310;
/** Il banco delle castagne: Cècca da una parte, la biscia dall'altra (s02, s04). */
export const CASTAGNE: Banco = { x: 900, y: 1200, w: 700, seme: 3301, merce: "castagne", tinte: ["#a9502f", "#f0dcae"] };
/** Il banco grande: sotto c'è il buio dove finisce la terza sacca, sopra ci issano Fagotto (s11, s20-s22). */
export const GRANDE: Banco = { x: 3000, y: 1206, w: 1060, h: 250, seme: 3303, merce: "niente", scoperto: true };
/** Il banco delle pelli, dove un pezzo ha i baffi (s18). */
export const PELLI: Banco = { x: 5560, y: 1200, w: 820, seme: 3305, merce: "pelli", tinte: ["#6d7f63", "#e9dcb6"] };
export const ALTRI: readonly Banco[] = [
  { x: 1840, y: 1196, w: 620, seme: 3307, merce: "frutta", tinte: ["#c79a45", "#f3e6c2"] },
  { x: 100, y: 1194, w: 560, seme: 3309, merce: "ceste", tinte: ["#5f7f8c", "#e9dfc2"] },
  { x: 6300, y: 1196, w: 480, seme: 3311, merce: "corde", tinte: ["#b4603f", "#ecdcb2"] },
];
/** La piazza: il largo vuoto in mezzo ai banchi. La slitta si ferma al centro. */
export const PIAZZA = { da: 3640, a: 5080, x: 4360, y: 1330 } as const;
