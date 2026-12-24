// La tana degli ospiti: una volta di pietra bassa e larga, la paglia, un lume (ep05 s26).

import type { Fotogramma, Luogo, NomeLuce, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { TAU, clamp, dado, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import type { Citta } from "../forterocca/comune/citta";
import { dietroLaConca } from "../forterocca/comune/conche";
import { chiarore, fiamma } from "../forterocca/comune/fuochi";
import { OCRA, blocco, cordoncino, eNotte, lastrico, muro, tetto } from "../forterocca/comune/pietra";

const W = 4600;
const H = 1800;
export const TERRA = 1290;
/** La bocca della tana: ci entra Rocco, e avanza posto. */
export const BOCCA = { x: 2500, w: 1500, h: 860, base: 1190 } as const;
export const LUME = { x: 1640, y: 930 } as const;
const CITTA: Citta = {
  seme: 2901,
  fondo: 1190,
  gradoni: [
    { y: 640, da: 100, a: 1500, vasca: 760, mezza: 100, casa: 120 },
    { y: 840, da: -100, a: 4700, vasca: 700, mezza: 150, casa: 150 },
  ],
};
function arco(k = 0): Path2D {
  const f = new Path2D();
  const L = BOCCA.w / 2 + k;
  const y = BOCCA.base - BOCCA.h * 0.42;
  f.moveTo(BOCCA.x - L, BOCCA.base + 4);
  f.lineTo(BOCCA.x - L, y);
  f.ellipse(BOCCA.x, y, L, BOCCA.h * 0.58 + k, 0, Math.PI, TAU);
  f.lineTo(BOCCA.x + L, BOCCA.base + 4);
  f.closePath();
  return f;
}
function dentro(c: CanvasRenderingContext2D, l: NomeLuce): void {
  const t = tono(l);
  const notte = eNotte(l);
  c.save();
  c.clip(arco());
  muro(c, l, { da: BOCCA.x - 800, a: BOCCA.x + 800, alto: () => 280, fondo: BOCCA.base, corso: 70, seme: 2903, vecchio: 0.9, tinta: ["#4e443f", "#7d6a58", "#a98d6c"] });
  const g = c.createRadialGradient(BOCCA.x, BOCCA.base - 160, 100, BOCCA.x, BOCCA.base - 200, 900);
  g.addColorStop(0, notte ? "rgba(190,108,52,.42)" : "rgba(60,46,44,.2)");
  g.addColorStop(0.6, "rgba(46,36,42,.35)");
  g.addColorStop(1, "rgba(24,20,30,.78)");
  c.fillStyle = g;
  c.fillRect(BOCCA.x - 800, 200, 1600, 1000);
  // la paglia
  const r = dado(2905);
  for (let i = 0; i < 2600; i++) {
    const u = r() * 2 - 1;
    const v = r();
    pennellata(c, BOCCA.x + u * 690, BOCCA.base - v * 120 * (1 - u * u * 0.7), 60 + r() * 50, 4 + r() * 3, (r() - 0.5) * 1.1, t(mix("#8a6636", "#f0cf86", clamp(v * 0.7 + r() * 0.5))), r, 0.8);
  }
  c.restore();
}
export const luogo: Luogo = {
  id: "forterocca_tana",
  misura: { w: W, h: H, cx: 2400, cy: 900, z0: 0.68, zMin: 0.61 },
  terra: () => TERRA,
  strati: [
    ...dietroLaConca({ w: W, h: H, or: 640, seme: 19, citta: CITTA }),
    {
      id: "tana",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const r = dado(2907);
        lastrico(c, l, { da: 0, a: W, alto: () => 1160, fondo: H, seme: 2909, prima: 22, ultima: 92, erba: "#7f8a52" });
        const [da, a, cima] = [1480, 3560, 230];
        muro(c, l, { da, a, alto: () => cima, fondo: 1194, corso: 72, seme: 2911, vecchio: 0.9 });
        tetto(c, l, { x: (da + a) / 2, y: cima + 40, w: a - da + 190, h: 330, cima: 1700, seme: 2913 });
        dentro(c, l);
        const n = 21;
        const y = BOCCA.base - BOCCA.h * 0.42;
        for (let i = 0; i < n; i++) {
          const P = (u: number, q: number): [number, number] => [BOCCA.x + Math.cos(u) * (BOCCA.w / 2 + q), y + Math.sin(u) * (BOCCA.h * 0.58 + q)];
          const [u0, u1] = [Math.PI * (1 + (i + 0.04) / n), Math.PI * (1 + (i + 0.96) / n)];
          blocco(c, l, [P(u0, 84), P(u1, 84), P(u1, 0), P(u0, 0)], r, { tinta: OCRA });
        }
        for (const d of [-1, 1]) for (let q = BOCCA.base; q > y + 8; q -= 96) {
          const [x0, x1] = d < 0 ? [BOCCA.x - BOCCA.w / 2 - 84, BOCCA.x - BOCCA.w / 2] : [BOCCA.x + BOCCA.w / 2, BOCCA.x + BOCCA.w / 2 + 84];
          const su = Math.max(y, q - 92);
          blocco(c, l, [[x0, su], [x1, su], [x1, q], [x0, q]], r, { tinta: OCRA });
        }
        for (let i = 0; i < 4; i++) cordoncino(c, l, 3330 + i * 44, 720 + (i % 2) * 16, 130 + (i % 3) * 20, 2915 + i);
        // la mensola del lume
        blocco(c, l, [[LUME.x - 46, LUME.y], [LUME.x + 46, LUME.y], [LUME.x + 34, LUME.y + 30], [LUME.x - 34, LUME.y + 30]], r, { tinta: OCRA });
        muro(c, l, { da: 0, a: 1300, alto: (x) => 1030 + Math.sin(x * 0.02) * 6, fondo: 1186, corso: 44, seme: 2917, vecchio: 1 });
        return k;
      },
      vivo(pn: Penna, f: Fotogramma) {
        if (!eNotte(f.fondale)) return;
        fiamma(pn, f, { ...LUME, h: 70, seme: 5, lume: 9 });
        chiarore(pn.c, BOCCA.x, BOCCA.base - 200, 1000, 0.5, 0.7);
      },
    },
  ],
  aria,
};
