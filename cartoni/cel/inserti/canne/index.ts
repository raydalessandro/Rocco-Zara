// cartoni/cel/inserti/canne/index.ts — il canneto da vicino: le canne che si piegano al vento e che cadono dove passa qualcuno (p.11).
//
// Puro anche nella caduta: ogni canna guarda dov'è arrivato il `fronte` (il petto di
// Rocco) e da quello sa quanto è piegata. Una volta giù resta giù. Per farci stare
// dentro qualcuno se ne mettono due file: una nel piano «dietro», una «davanti».

import type { Fotogramma, Inserto, Penna } from "../../motore/contratti";
import { Forma, pezzo, tratto } from "../../motore/inchiostro";
import { type P, clamp, curva, dado, lerp, mix } from "../../motore/numeri";

export interface DatiCanne {
  /** da x a x, e la riga di terra */
  da: number;
  a: number;
  y: number;
  quante: number;
  seme: number;
  /** quanto sono alte (px del mondo) */
  alte?: number;
  /** fin dove è arrivato chi le schiaccia; senza, stanno tutte in piedi */
  fronte?: number;
  /** da che parte va: 1 verso destra, −1 verso sinistra */
  verso?: number;
  /** stanno nell'acqua: ognuna col suo riflesso e un cerchio al piede, così non sembrano sospese */
  acqua?: boolean;
}

function canne(pn: Penna, { da, a, y, quante, seme, alte = 420, fronte, verso = 1, acqua = false }: DatiCanne, f: Fotogramma): void {
  const { c } = pn;
  const r = dado(seme);
  const t = f.mondo - f.t + f.q;
  const w = pn.w * 0.75;
  const C = Array.from({ length: quante }, (_, i) => ({ x: lerp(da, a, (i + r()) / quante), y: y + (r() - 0.5) * 34, h: alte * (0.7 + r() * 0.42), f: r() * 6.28, k: r(), p: r(), g: r() }));
  C.sort((p, q) => p.y - q.y);
  for (const n of C) {
    const passato = fronte === undefined ? -1 : (fronte - n.x) * verso;
    // si piega prima piano, poi si spezza e batte a terra
    const u = clamp(passato / (90 + n.k * 70) + 0.12);
    const giu = u < 1 ? u * u : 1 - 0.07 * Math.exp(-(passato - 160) / 60) * Math.abs(Math.sin(passato * 0.06));
    const rotta = giu > 0.55;
    const vento = (Math.sin(n.x * 0.006 - t * 1.7) * 0.5 + 0.35 + Math.sin(t * 2.6 + n.f) * 0.12) * 0.13 * (1 - giu);
    const an = vento + verso * giu * (1.5 + (n.g - 0.5) * 0.12);
    const piede = rotta ? 0.05 + n.p * 0.08 : 0.28;
    // il gambo: un pezzo dritto, il gomito, poi il resto
    const gx = n.x + Math.sin(an * 0.25) * n.h * piede;
    const gy = n.y - Math.cos(an * 0.25) * n.h * piede;
    const lungo = (q: number): number[] => {
      const l = n.h * (1 - piede) * q;
      const b = an + vento * q * 0.8 + verso * (1 - giu) * giu * q * 1.4;
      return [gx + Math.sin(b) * l, Math.min(n.y + 6 + n.g * 8, gy - Math.cos(b) * l)];
    };
    const Q: P[] = rotta ? [[n.x, n.y + 6], [gx, gy], lungo(0.02), lungo(0.35), lungo(0.7), lungo(1)] : curva([[n.x, n.y + 6], [gx, gy], lungo(0.5), lungo(1)], 5);
    const verde = mix(mix("#7f9a4e", "#c0b45e", n.k), "#b09a5a", giu * 0.3);
    const foglia = (q: number, d: number, l: number) => {
      const o = lungo(q);
      const b = an + d * (0.55 + 0.25 * Math.sin(t * 2.2 + n.f + q * 5) * (1 - giu));
      const m = [o[0] + Math.sin(b) * l * 0.55, Math.min(n.y + 10, o[1] - Math.cos(b) * l * 0.5)];
      const e = [o[0] + Math.sin(b + d * 0.5) * l, Math.min(n.y + 14, o[1] - Math.cos(b + d * 0.75) * l * 0.62)];
      tratto(c, [o, m, e], 15 + w * 2.4, "#33401f", [1, 0]);
      tratto(c, [o, m, e], 14, mix(verde, "#5b7c3c", 0.35 + n.g * 0.4), [1, 0]);
      tratto(c, [o, m, e], 3, "rgba(236,228,150,.5)", [1, 0]);
    };
    foglia(0.24, n.p < 0.5 ? 1 : -1, n.h * 0.4);
    pezzo(pn, new Forma().catena(Q.map((q, i) => [q[0], q[1], lerp(5, 3, i / (Q.length - 1))])), {
      base: verde,
      w,
      ink: "#33401f",
      luce: [2.5, -1],
      deco: (c) => {
        for (const q of [0.3, 0.62]) {
          const o = lungo(q);
          c.fillStyle = "rgba(70,72,34,.7)";
          c.fillRect(o[0] - 7, o[1] - 1.6, 14, 3.2);
        }
      },
    });
    foglia(0.5, n.p < 0.5 ? -1 : 1, n.h * 0.36);
    if (acqua && !rotta) {
      // sotto il pelo dell'acqua resta il riflesso, che trema e si perde; il piede lo chiude un cerchio
      c.save();
      c.lineCap = "round";
      for (let k = 0; k < 7; k++) {
        const v = (k + 0.5) / 7;
        c.globalAlpha = 0.7 * (1 - v) ** 1.3;
        c.strokeStyle = mix(verde, "#3a4630", 0.55);
        c.lineWidth = 10 - 3 * v;
        const x = n.x - Math.sin(an * 0.25) * 90 * v + Math.sin(t * 1.9 + n.f + k * 1.3) * (1 + 4 * v);
        c.beginPath();
        c.moveTo(x, n.y + 8 + v * 92 - 5);
        c.lineTo(x, n.y + 8 + v * 92 + 3);
        c.stroke();
      }
      for (const [col, a, dy] of [["#2e3a34", 0.4, 2], ["#fff3d6", 0.5, 0]] as const) {
        c.globalAlpha = a;
        c.strokeStyle = col;
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(n.x, n.y + 7 + dy, 15 + 3 * Math.sin(t * 1.1 + n.f), 4, 0, 0, Math.PI * 2);
        c.stroke();
      }
      c.restore();
    }
    // il pennacchio
    const P0 = lungo(0.93);
    const P1 = lungo(1);
    const dx = (P1[0] - P0[0]) / (n.h * 0.07);
    const dy = (P1[1] - P0[1]) / (n.h * 0.07);
    const cade = (1 - giu) * 10 + 2;
    const F = new Forma().poli(curva([[P0[0], P0[1]], [P1[0] + dx * 8 - dy * 13, P1[1] + dy * 8 + dx * 13], [P1[0] + dx * 58 + 5, P1[1] + dy * 58 + cade], [P1[0] + dx * 14 + dy * 13, P1[1] + dy * 14 - dx * 13]], 5, true));
    pezzo(pn, F, {
      base: mix("#8d6a45", "#b59163", n.g),
      w,
      ink: "#3b2a1c",
      luce: [3, -4],
      deco: (c) => {
        for (const v of [-7, 0, 7]) tratto(c, [[P1[0] - dy * v, P1[1] + dx * v], [P1[0] + dx * 24 - dy * v * 1.2, P1[1] + dy * 24 + dx * v * 1.2], [P1[0] + dx * 48, P1[1] + dy * 48 + cade * 0.7]], 3.4, v ? "rgba(226,200,150,.75)" : "rgba(80,54,34,.6)");
      },
    });
  }
}

export const inserto: Inserto<DatiCanne> = { id: "canne", disegna: canne };
