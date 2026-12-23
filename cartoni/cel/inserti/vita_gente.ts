// Chi va e viene per le passerelle, lontano (docs/VITA.md): linci e lontre, a quattro zampe, senza vestiti.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { tratto } from "../motore/inchiostro";
import type { Forma } from "../vita/forme";
import { lontano } from "../vita/tinte";

export interface DatiVitaGente {
  forma: Forma;
  x: number;
  /** dove poggiano le zampe */
  y: number;
  s: number;
  verso: number;
  /** quanta strada ha fatto, nelle misure sue: le zampe vanno con quella */
  passo: number;
  /** una cesta sulla schiena */
  carico: boolean;
  forza: number;
}
function disegna({ c }: Penna, d: DatiVitaGente, f: Fotogramma): void {
  const F = d.forma;
  const T = lontano(f, 0.16);
  const [pelo, scuro, chiaro] = [T(F.pelo), T(F.scuro), T(F.chiaro)];
  const m = F.lunga / 2;
  const falcata = F.alta * 0.62;
  const w = (d.passo / falcata) * Math.PI;
  c.save();
  c.globalAlpha *= d.forza;
  c.translate(d.x, d.y);
  c.scale(d.s * d.verso, d.s);
  const su = Math.abs(Math.sin(w)) * -2;
  const zampa = (x: number, fase: number, col: string) => {
    const k = Math.sin(w + fase);
    const alza = Math.max(0, Math.cos(w + fase)) * 7;
    tratto(c, [[x, -F.alta * 0.6 + su], [x + k * falcata * 0.12 + 2, -F.alta * 0.3], [x + k * falcata * 0.3, -alza]], 11, col, [1, 0.7]);
  };
  // le due zampe di là, poi il corpo, poi quelle di qua
  zampa(-m * 0.72, 0.4, scuro);
  zampa(m * 0.62, Math.PI + 0.4, scuro);
  const h = -F.alta * 0.76 + su;
  tratto(c, [[-m + 4, h], [-m + F.coda[0] * 0.5, h + F.coda[1] * 0.2], [-m + F.coda[0], h + F.coda[1] + Math.sin(w) * 2]], F.coda[2], scuro, [1, 0.4]);
  tratto(c, [[-m - 4, h + 4], [-m * 0.3, h - 2], [m * 0.4, h], [m + 6, h - 3]], F.spessa, pelo, [0.55, 0.55]);
  tratto(c, [[-m * 0.7, h + F.spessa * 0.3], [0, h + F.spessa * 0.34], [m * 0.8, h + F.spessa * 0.26]], F.spessa * 0.26, chiaro, [0.1, 0.1]);
  zampa(-m * 0.78, Math.PI, pelo);
  zampa(m * 0.7, 0, pelo);
  const tx = m + F.testa * 1.25;
  const ty = h - F.testa * F.collo + Math.sin(w * 2) * 1.2;
  tratto(c, [[m - 6, h], [tx - 5, ty + 5]], F.testa * 1.35, pelo, [1, 1]);
  for (const k of [-1, 1]) {
    const ox = tx - 5 + k * F.testa * 0.42;
    if (F.orecchie === "ciuffi") tratto(c, [[ox, ty - F.testa * 0.5], [ox - 2, ty - F.testa * 1.25], [ox - 4, ty - F.testa * 1.75]], 9, k < 0 ? scuro : pelo, [1, 0]);
    else tratto(c, [[ox - 2, ty - F.testa * 0.7], [ox + 3, ty - F.testa * 0.9]], 6, scuro, [1, 1]);
  }
  if (F.corna) tratto(c, [[tx - 2, ty - F.testa * 0.6], [tx - 8, ty - F.testa * 1.7], [tx - 24, ty - F.testa * 2]], 7, T(F.corna), [1, 0]);
  c.fillStyle = pelo;
  c.beginPath();
  c.ellipse(tx, ty, F.testa, F.testa * 0.86, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = chiaro;
  c.beginPath();
  c.ellipse(tx + F.testa * 0.62, ty + F.testa * 0.3, F.testa * 0.5, F.testa * 0.38, 0, 0, Math.PI * 2);
  c.fill();
  if (d.carico) {
    c.fillStyle = T("#a88347");
    c.beginPath();
    c.ellipse(-m * 0.1, h - F.spessa * 0.62, 25, 17, 0, 0, Math.PI * 2);
    c.fill();
    tratto(c, [[-m * 0.1 - 25, h - F.spessa * 0.72], [-m * 0.1, h - F.spessa * 0.92], [-m * 0.1 + 25, h - F.spessa * 0.72]], 6, T("#d3b072"), [0.6, 0.6]);
  }
  c.restore();
}
export const inserto: Inserto<DatiVitaGente> = { id: "vita_gente", disegna };
