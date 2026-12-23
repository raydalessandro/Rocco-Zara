// Le foglie d'autunno che scendono piano, dietro alle figure (docs/VITA.md). Con più vento vanno di lato.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { TAU, dado } from "../motore/numeri";
import { tempoAria } from "../luoghi/soglia/comune/vento";
import { lontano } from "../vita/tinte";

export interface DatiVitaFoglie {
  /** quante se ne vedono, più o meno, in un campo largo */
  quante: number;
  seme: number;
  forza: number;
}
const TINTE = ["#c9803a", "#b9592f", "#d8a648", "#a9702f"];
/** La strada di una foglia: larga e alta quanto un campo largo, e poi ricomincia altrove. */
const GIRO = { w: 3400, h: 1250 };
function disegna({ c }: Penna, d: DatiVitaFoglie, f: Fotogramma): void {
  const t = tempoAria(f);
  const T = lontano(f, 0.05);
  const { vento, verso } = f.meteo;
  const cx = f.camera.x;
  const r = dado(d.seme);
  for (let i = 0; i < d.quante; i++) {
    const [a, b, k, fase, col] = [r(), r(), r(), r() * TAU, TINTE[Math.floor(r() * TINTE.length)]];
    const cade = t * (46 + 30 * k) + b * GIRO.h;
    const giro = Math.floor(cade / GIRO.h);
    const y = cade - giro * GIRO.h;
    const dondolo = Math.sin(t * 1.5 + fase);
    const x0 = a * GIRO.w + giro * 1130 + dondolo * 46 + verso * vento * y * 0.55;
    // il giro di foglie segue la camera, a passi interi: una foglia che si vede non salta
    const x = x0 + Math.round((cx - x0) / GIRO.w) * GIRO.w;
    c.save();
    c.globalAlpha *= d.forza * Math.min(1, y / 120, (GIRO.h - y) / 160) * 0.95;
    c.translate(x, y + 10);
    c.rotate(dondolo * 0.7 + fase);
    const g = 1 + 0.45 * k;
    c.scale(g, g * (0.35 + 0.6 * Math.abs(Math.cos(t * 1.1 + fase))));
    c.fillStyle = T(col);
    c.beginPath();
    c.moveTo(-15, 0);
    c.quadraticCurveTo(-3, -10, 14, 0);
    c.quadraticCurveTo(-3, 10, -15, 0);
    c.fill();
    c.strokeStyle = T("#7a4a24");
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-21, 1);
    c.lineTo(9, 0);
    c.stroke();
    c.restore();
  }
}
export const inserto: Inserto<DatiVitaFoglie> = { id: "vita_foglie", disegna };
