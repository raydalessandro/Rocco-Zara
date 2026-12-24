// Il fuoco: torce, falò, lumi lontani. La tinta della notte passa sopra a tutto e lo spegne:
// con le torce accese si gira con LUCE_TORCE, che lascia la notte blu e il fuoco caldo.

import type { Fotogramma, Luce, Penna } from "../../../motore/contratti";
import { LUCI } from "../../../motore/luci";
import { TAU, dado } from "../../../motore/numeri";
import { tempoAria } from "../../../attrezzi/mondo/vento";

/** La notte alla luce dei fuochi (fondale: "notteLuna"). */
export const LUCE_TORCE: Luce = {
  ...LUCI.notteLuna,
  ombra: "#a9a6cc",
  filo: { colore: "#ffc98a", forza: 0.8 },
  tinta: { alto: "#66749f", mezzo: "#b3a4b0", basso: "#a08fa0", forza: 0.5 },
};
/** Il giorno di gelo: bianco e pulito (fondale: "albaLavata"). */
export const LUCE_GELO: Luce = {
  ...LUCI.albaLavata,
  ombra: "#d9e2f6",
  filo: { colore: "#f4f8ff", forza: 0.85 },
  tinta: { alto: "#cfdcf2", mezzo: "#e9eef6", basso: "#ccd8e8", forza: 0.6 },
  alone: { ...LUCI.albaLavata.alone, colore: "#fff0dc", forza: 0.2 },
  raggi: 0,
  polline: 0,
};

/** L'alba rosa dell'Orlo (fondale: "tramonto", che ha lo stesso cielo, con una luce più chiara). */
export const LUCE_ALBA_ROSA: Luce = {
  ...LUCI.tramonto,
  ombra: "#d8c0dc",
  filo: { colore: "#ffd9c4", forza: 0.9 },
  tinta: { alto: "#d9b4cf", mezzo: "#f6d3cb", basso: "#c9a9bf", forza: 0.5 },
  alone: { ...LUCI.tramonto.alone, colore: "#ffc9b0", forza: 0.22 },
};

/** Un chiarore tondo, che respira piano: niente sfarfallii. */
export function chiarore(c: CanvasRenderingContext2D, x: number, y: number, R: number, forza: number, schiaccia = 1): void {
  c.save();
  c.globalCompositeOperation = "screen";
  c.translate(x, y);
  c.scale(R, R * schiaccia);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, `rgba(255,176,92,${0.8 * forza})`);
  g.addColorStop(0.35, `rgba(236,130,66,${0.4 * forza})`);
  g.addColorStop(1, "rgba(200,90,50,0)");
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

export interface Fiamma {
  x: number;
  /** la base della fiamma */
  y: number;
  /** quanto è alta */
  h: number;
  seme: number;
  /** quanto chiarore butta attorno (raggio in altezze; 0 = niente) */
  lume?: number;
  /** 0 spenta … 1 */
  forza?: number;
}
/** Una fiamma: tre lingue una dentro l'altra, che ondeggiano lente. */
export function fiamma({ c }: Penna, f: Fotogramma, o: Fiamma): void {
  const k = o.forza ?? 1;
  if (k <= 0) return;
  const t = tempoAria(f) + o.seme * 1.37;
  const h = o.h * (0.92 + 0.08 * Math.sin(t * 2.6) + 0.05 * Math.sin(t * 4.3)) * (0.4 + 0.6 * k);
  const piega = (0.1 * Math.sin(t * 1.7) + 0.06 * Math.sin(t * 3.4) + 0.22 * f.meteo.vento * f.meteo.verso) * h;
  if (o.lume !== 0) chiarore(c, o.x, o.y - h * 0.4, o.h * (o.lume ?? 5), k * (0.9 + 0.06 * Math.sin(t * 1.9)));
  c.save();
  c.globalAlpha = Math.min(1, k * 1.4);
  for (const [col, s, d] of [["#e8702e", 1, 0], ["#ffae3e", 0.74, 0.3], ["#fff0a8", 0.44, 0.7]] as const) {
    const H = h * s;
    const L = o.h * 0.3 * s;
    const q = piega * s + Math.sin(t * 2.9 + d * 4) * L * 0.18;
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(o.x, o.y);
    c.bezierCurveTo(o.x - L * 1.5, o.y - H * 0.06, o.x - L * 0.95, o.y - H * 0.52, o.x + q, o.y - H);
    c.bezierCurveTo(o.x + L * 0.75 + q * 0.4, o.y - H * 0.56, o.x + L * 1.5, o.y - H * 0.1, o.x, o.y);
    c.fill();
  }
  c.restore();
}
/** Le faville che salgono. */
export function faville({ c }: Penna, f: Fotogramma, o: { x: number; y: number; alto: number; largo: number; n: number; seme: number }): void {
  const t = tempoAria(f);
  const r = dado(o.seme);
  c.save();
  c.fillStyle = "#ffc46a";
  for (let i = 0; i < o.n; i++) {
    const v = (t * (0.1 + r() * 0.1) + r()) % 1;
    c.globalAlpha = Math.sin(v * Math.PI) * 0.8;
    c.beginPath();
    c.arc(o.x + (r() - 0.5) * o.largo + Math.sin(t + i * 2) * 14 + v * o.alto * 0.4 * f.meteo.vento * f.meteo.verso, o.y - v * o.alto, 2 + r() * 2.4, 0, TAU);
    c.fill();
  }
  c.restore();
}
