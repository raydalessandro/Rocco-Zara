// L'airone cenerino fermo nell'acqua bassa (docs/VITA.md): sta, gira piano il collo, ogni tanto lo abbassa a guardare.
import type { Fotogramma, Inserto, Penna } from "../../motore/contratti";
import { tratto } from "../../motore/inchiostro";
import { lerp, rampa } from "../../motore/numeri";
import { tempoAria } from "../../attrezzi/mondo/vento";
import { lontano } from "../tinte";

export interface DatiVitaAirone {
  x: number;
  /** il pelo dell'acqua, alle zampe */
  y: number;
  s: number;
  verso: number;
  seme: number;
  forza: number;
}
function disegna({ c }: Penna, d: DatiVitaAirone, f: Fotogramma): void {
  const t = tempoAria(f) + (d.seme % 14);
  const T = lontano(f, 0.14);
  const u = t % 14;
  // si china in un secondo e mezzo, guarda l'acqua, torna su
  const giu = rampa(u, 5, 6.6) * (1 - rampa(u, 9.4, 11.4));
  const mx = lerp(40, 66, giu) + Math.sin(t * 0.5) * 2;
  const my = lerp(-150, -78, giu) + Math.sin(t * 0.7) * 1.5;
  const grigio = T("#a9b0ba");
  const scuro = T("#5b6472");
  const chiaro = T("#eef0ee");
  c.save();
  c.globalAlpha *= d.forza;
  c.translate(d.x, d.y);
  c.scale(d.s * d.verso, d.s);
  const corpo = () => {
    tratto(c, [[-6, -62], [-4, -32], [-7, 0]], 4, T("#8f7a55"), [1, 1]);
    tratto(c, [[8, -62], [11, -32], [8, 0]], 4, T("#a48c60"), [1, 1]);
    tratto(c, [[-52, -58], [-20, -76], [12, -86], [30, -92]], 34, grigio, [0.05, 0.6]);
    tratto(c, [[-56, -54], [-24, -68], [4, -80]], 16, scuro, [0, 0.4]);
    // il collo a esse
    tratto(c, [[24, -88], [lerp(44, 52, giu), lerp(-104, -92, giu)], [lerp(28, 58, giu), lerp(-128, -96, giu)], [mx - 2, my]], 11, chiaro, [1, 0.8]);
    tratto(c, [[mx - 8, my], [mx + 8, my + 1]], 13, chiaro, [0.8, 0.6]);
    tratto(c, [[mx + 4, my - 4], [mx - 8, my - 5], [mx - 26, my + 1]], 4, scuro, [1, 0]);
    tratto(c, [[mx + 6, my + 1], [mx + lerp(36, 24, giu), my + lerp(5, 26, giu)]], 6, T("#c99a4e"), [1, 0]);
  };
  c.save();
  c.globalAlpha *= 0.24;
  c.scale(1, -0.6);
  corpo();
  c.restore();
  corpo();
  c.restore();
}
export const inserto: Inserto<DatiVitaAirone> = { id: "vita_airone", disegna };
