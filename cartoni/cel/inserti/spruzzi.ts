// La corrente che batte contro qualcosa di grosso (ep04): lingue d'acqua che salgono, ricadono, e le gocce.
// Va nel piano "dietro" se l'acqua arriva da dietro la figura, "davanti" se le arriva addosso da qui.
import { TAVOLOZZE } from "../luoghi/soglia/comune/tavolozza";
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { Forma, tratto } from "../motore/inchiostro";
import { type P, clamp, curva, dado, mix, rgba } from "../motore/numeri";

export interface DatiSpruzzi {
  /** il mezzo, e il pelo dell'acqua da cui salgono */
  x: number;
  y: number;
  largo: number;
  /** fin dove arrivano le lingue più alte (px) */
  alto: number;
  /** 0 niente … 1 la corrente piena */
  forza: number;
  seme?: number;
}

function spruzzi(pn: Penna, { x, y, largo, alto, forza, seme = 1 }: DatiSpruzzi, f: Fotogramma): void {
  if (forza <= 0.01) return;
  const { c } = pn;
  const t = f.mondo - f.t + f.q;
  const T = TAVOLOZZE[f.fondale];
  const chiaro = mix(T.riflesso, "#ffffff", 0.25);
  const r = dado(seme * 31 + 7);
  const n = Math.round(largo / 34);
  c.save();
  // le lingue: ognuna sale in fretta, si piega e torna giù
  for (let i = 0; i < n; i++) {
    const dura = 0.75 + r() * 0.7;
    const giro = Math.floor(t / dura + i * 0.37);
    const u = (t / dura + i * 0.37) % 1;
    const d = dado(seme * 101 + i * 13 + giro * 7);
    const px = x + ((i + d()) / n - 0.5) * largo;
    const h = alto * forza * (0.35 + 0.65 * d()) * Math.sin(Math.PI * Math.pow(u, 0.62));
    const w = 26 + 34 * d();
    const pende = (d() - 0.5) * 70 * u;
    const F = new Forma().poli(curva([[px - w, y + 8], [px - w * 0.7 + pende * 0.3, y - h * 0.55], [px - w * 0.3 + pende * 0.9, y - h * 0.95], [px + w * 0.35 + pende, y - h * 0.88], [px + w * 0.75 + pende * 0.4, y - h * 0.45], [px + w, y + 8]] as P[], 6, true));
    c.globalAlpha = 0.42 * clamp((1 - u) * 3);
    c.fillStyle = mix(T.riflesso, "#3e5878", 0.25);
    c.fill(F.p);
    c.globalAlpha *= 0.9;
    tratto(c, [[px - w * 0.3, y], [px + pende * 0.45, y - h * 0.6], [px + pende, y - h]], w * 0.34, chiaro, [0.5, 0.4]);
    for (let k = 0; k < 4; k++) {
      const v = clamp(u * 1.5 - k * 0.06);
      const gx = px + pende + (d() - 0.5) * 130 * v;
      const gy = y - h * (0.9 + 0.35 * d()) - 26 * v + 120 * v * v;
      if (gy > y || v <= 0) continue;
      c.globalAlpha = 0.9 * (1 - v);
      tratto(c, [[gx, gy - 5], [gx, gy], [gx, gy + 4]], 4 + 5 * d(), chiaro, [0.4, 0.9]);
    }
  }
  // la schiuma al piede
  c.globalAlpha = 1;
  c.fillStyle = rgba(chiaro, 0.75);
  for (let i = 0; i < n * 5; i++) {
    const b = 0.5 + 0.5 * Math.sin(t * (2.2 + r() * 3) + r() * 6.3);
    c.beginPath();
    c.ellipse(x + (r() - 0.5) * largo * 1.05, y + r() * 14, (7 + 15 * b) * (0.5 + 0.5 * forza), 3 + 4 * b, 0, 0, 6.3);
    c.fill();
  }
  c.restore();
}

export const inserto: Inserto<DatiSpruzzi> = { id: "spruzzi", disegna: spruzzi };
