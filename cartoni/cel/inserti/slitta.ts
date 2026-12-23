// La slitta di rami dei due ladri, stracarica di sacche (ep06). (x, y) è il suo mezzo, a terra; alla scala 1 è
// lunga 720. Guarda a destra: `gira` la inclina. `carico` 0…1: quante sacche ci sono su, una alla volta.
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { clamp, curva, liscio } from "../motore/numeri";
import { ombretta } from "../luoghi/soglia/comune/figurina";
import { foglio } from "../luoghi/soglia/comune/girata";
import { CO, treccia } from "./corda";
import { sacco } from "./sacco";

export interface DatiSlitta {
  x: number;
  y: number;
  scala?: number;
  gira?: number;
  carico?: number;
}
/** Dove sta ogni sacca, in ordine: tre sotto, tre sopra, una in bilico. */
const POSTI = [[-190, -84, 0.92, -0.05], [6, -86, 1, 0.03], [196, -84, 0.9, 0.08], [-104, -236, 0.86, -0.14], [96, -240, 0.9, 0.1], [-10, -384, 0.8, 0.05], [172, -376, 0.66, 0.42]] as const;

function slitta(pn: Penna, { x, y, scala: s = 1, gira = 0, carico = 1 }: DatiSlitta): void {
  const g = foglio(x, y, s, gira);
  const ramo = (P: readonly (readonly number[])[], r: number, base: string) => pezzo(pn, new Forma().arto(g.B(P.map(([a, b], i) => [a, b, r * (1 - i * 0.07)]))), { base, ink: "#2f2017", luce: [3 * s, -5 * s], deco: (c) => tratto(c, g.Q(P.map(([a, b]) => [a, b + r * 0.25])), 2.4 * s, "rgba(52,34,22,.6)", [0.1, 0.1]) });
  ombretta(pn.c, x, y + 4 * s, 400 * s, 34 * s, 0.6);
  // il pattino lontano, poi le traverse, poi quello vicino: rami storti, non assi
  ramo([[-330, -30], [-150, -22], [90, -28], [290, -26], [372, -62], [388, -112]], 13, "#6b4d35");
  for (const u of [-250, -110, 40, 180, 290]) ramo([[u - 12, -34], [u - 6, -58], [u + 4, -86]], 10, "#7b5a3d");
  ramo([[-340, -80], [-120, -88], [120, -80], [330, -92]], 12, "#7b5a3d");
  ramo([[-350, -8], [-170, -12], [60, -6], [270, -14], [366, -48], [400, -104]], 16, "#8e6a48");
  ramo([[-352, -62], [-130, -70], [110, -62], [340, -74]], 13, "#8e6a48");
  // il rametto con la foglia ancora attaccata
  ramo([[-300, -66], [-338, -98], [-346, -134]], 6, "#8e6a48");
  pezzo(pn, new Forma().poli(curva(g.Q([[-346, -130], [-372, -150], [-368, -180], [-344, -164]]), 4, true)), { base: "#a88a44", ink: "#2f2017", w: pn.w * 0.8, luce: [2 * s, -3 * s] });
  const q = clamp(carico) * POSTI.length;
  POSTI.forEach(([a, b, k, an], i) => {
    const u = liscio(clamp(q - i));
    if (u <= 0.02) return;
    const [px, py] = g.q(a, b + 8 - (1 - u) * 110);
    pn.c.save();
    pn.c.globalAlpha *= clamp(u * 4);
    sacco(pn, { x: px, y: py, scala: k * s * 0.92, gira: gira + an, ombra: false });
    pn.c.restore();
  });
  // una corda sola le tiene tutte, e si vede che non basta
  if (q >= 5) treccia(pn, curva(g.Q([[-300, -70], [-214, -236], [-70, -330], [86, -332], [214, -224], [306, -78]]), 9), 8 * s, 1, CO);
  // la corda per tirarla, davanti
  treccia(pn, curva(g.Q([[388, -92], [430, -30], [500, -6], [590, -10]]), 7), 8 * s, 1, CO);
}
export const inserto: Inserto<DatiSlitta> = { id: "slitta", disegna: slitta };
