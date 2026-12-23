// Chi passa in cielo, lontano (docs/VITA.md): l'airone, a colpi d'ala lenti, o uno stormo di uccelli piccoli.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { tratto } from "../motore/inchiostro";
import { TAU, dado } from "../motore/numeri";
import { tempoAria } from "../luoghi/soglia/comune/vento";
import type { Volo } from "../vita/abitanti";
import { lontano } from "../vita/tinte";

export interface DatiVitaUccelli {
  volo: Volo;
  x: number;
  y: number;
  s: number;
  verso: number;
  quanti: number;
  seme: number;
  forza: number;
}
/** Un colpo d'ala: giù in fretta, su piano; ogni tanto plana. */
function colpo(t: number, fase: number, ritmo: number): number {
  const u = t * ritmo + fase;
  const plana = Math.max(0, Math.sin(u * 0.13 + fase)) ** 2;
  return (Math.sin(u) + 0.25 * Math.sin(2 * u)) * (1 - 0.75 * plana);
}
function disegna({ c }: Penna, d: DatiVitaUccelli, f: Fotogramma): void {
  const t = tempoAria(f);
  const r = dado(d.seme);
  const T = lontano(f, 0.22);
  const grande = d.volo === "airone";
  const [corpo, ala] = grande ? [T("#8e97a3"), T("#4c5666")] : [T("#6d6a68"), T("#4a5058")];
  c.save();
  c.globalAlpha *= 0.85 * d.forza;
  c.translate(d.x, d.y);
  c.scale(d.s * d.verso, d.s);
  for (let i = 0; i < d.quanti; i++) {
    const fase = r() * TAU;
    const k = 0.8 + r() * 0.35;
    // in fila sbieca dietro al primo, ognuno col suo ondeggiare
    const x = -i * (grande ? 150 : 66) * (0.8 + r() * 0.5) + Math.sin(t * 0.5 + fase) * 10;
    const y = i * (grande ? 46 : 20) * (r() - 0.3) + Math.sin(t * 0.8 + fase * 2) * 7;
    const b = colpo(t, fase, grande ? 4.4 : 11) * k;
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    if (grande) {
      // le zampe dietro, il collo ripiegato, il becco
      tratto(c, [[-20, 2], [-46, 6], [-66, 7]], 2.6, ala, [1, 0.6]);
      tratto(c, [[-26, 0], [0, 3], [22, -2], [30, -6]], 15, corpo, [0.2, 0.5]);
      tratto(c, [[24, -4], [36, -6], [52, -2]], 5, T("#b98f4c"), [1, 0]);
      tratto(c, [[-2, -2], [-10, -20 * b - 6], [-20, -52 * b - 2]], 15, ala, [0.9, 0]);
      tratto(c, [[4, -1], [10, -16 * b - 4], [4, -46 * b]], 13, corpo, [0.9, 0]);
    } else {
      tratto(c, [[-14, 1], [0, 0], [12, -2]], 7, corpo, [0.1, 0.4]);
      tratto(c, [[0, -1], [-4, -13 * b - 3], [-12, -25 * b]], 7, ala, [1, 0]);
      tratto(c, [[2, -1], [6, -11 * b - 2], [2, -23 * b]], 6, ala, [1, 0]);
    }
    c.restore();
  }
  c.restore();
}
export const inserto: Inserto<DatiVitaUccelli> = { id: "vita_uccelli", disegna };
