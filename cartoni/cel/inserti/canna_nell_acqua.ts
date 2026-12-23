// Una canna da vicino, piantata nell'acqua (ep04 s02): il segno chiaro dov'era il pelo, e l'acqua che lo supera.
import { TAVOLOZZE, tono } from "../luoghi/soglia/comune/tavolozza";
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, curva, mix, rgba } from "../motore/numeri";

export interface DatiCanna {
  x: number;
  /** il pelo dell'acqua adesso */
  y: number;
  alta: number;
  /** il pelo di prima: lì la canna cambia colore */
  segno: number;
}

function canna(pn: Penna, { x, y, alta, segno }: DatiCanna, f: Fotogramma): void {
  const { c } = pn;
  const t = f.mondo - f.t + f.q;
  const T = tono(f.fondale);
  const chiaro = mix(TAVOLOZZE[f.fondale].riflesso, "#ffffff", 0.35);
  const piega = Math.sin(t * 0.9) * 7;
  const asse = (k: number): P => [x + piega * k * k + 10 * k * k, segno + 24 - alta * k, 13 - 4 * k];
  const verde = T("#93904a");
  // il riflesso, spezzato
  for (let i = 0; i < 7; i++) {
    const yy = y + 8 + i * 17;
    tratto(c, [[x - 15 + Math.sin(t * 2 + i) * 6, yy], [x + 2, yy + 2], [x + 16 + Math.sin(t * 2.3 + i) * 6, yy]], 9 - i, rgba(T("#4b4a2c"), 0.42 - i * 0.05), [0.3, 0.3]);
  }
  c.save();
  c.beginPath();
  c.rect(x - 400, y - 900, 800, 900);
  c.clip();
  // una foglia lunga dietro
  const [fx, fy] = asse(0.35);
  pezzo(pn, new Forma().poli(curva([[fx, fy + 6], [fx + 44, fy - 74], [fx + 104, fy - 104], [fx + 190, fy - 74 + piega], [fx + 108, fy - 82], [fx + 58, fy - 50]] as P[], 6, true)), { base: T("#7f8440"), w: pn.w * 0.8, ink: T("#3b3a20"), luce: [2, -3] });
  pezzo(pn, new Forma().catena([0, 0.15, 0.35, 0.6, 0.85, 1.2].map(asse)), {
    base: verde,
    w: pn.w,
    ink: T("#3b3a20"),
    luce: [4, -2],
    deco: (d) => {
      // sotto il segno di sempre è scura di bagnato
      d.fillStyle = T("#5d5c33");
      d.fillRect(x - 40, segno - 7, 80, 60);
      d.fillStyle = rgba(T("#d8cfa0"), 0.7);
      d.fillRect(x - 40, segno - 12, 80, 4);
      for (const k of [0.22, 0.52, 0.82]) {
        const [a, b, r] = asse(k);
        tratto(d, [[a - r, b], [a, b + 4], [a + r, b]], 5, T("#5f5d2e"), [0.5, 0.5]);
      }
    },
  });
  c.restore();
  // i cerchi dove l'acqua la tocca: si allargano piano
  c.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.45 + i / 3) % 1;
    c.strokeStyle = rgba(chiaro, 0.75 * (1 - u) * Math.min(1, u * 6));
    c.lineWidth = 4 * (1 - u) + 1;
    c.beginPath();
    c.ellipse(x, y, 18 + 74 * u, 5 + 17 * u, 0, 0, 6.3);
    c.stroke();
  }
}

export const inserto: Inserto<DatiCanna> = { id: "canna_nell_acqua", disegna: canna };
