// cartoni/cel/cast/rana/index.ts — le rane del canneto: il coro di ogni sera (ep01 s15b, ep04).
//
// Verde canna, il ventre chiaro, i due sacchi ai lati della bocca che si gonfiano (`gonfia`).
// Il coro: `coro(t, k)` dà a ogni rana il suo tempo, sempre lo stesso; `voce` 0 = tacciono.
import type { Penna, PosaBase, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, dado, lerp, mix, palla, rampa, terna } from "../../motore/numeri";

export interface PosaRana extends PosaBase {
  /** i sacchi della voce, 0…1 */
  gonfia?: number;
  /** seduta nell'acqua: `y` è il pelo dell'acqua, sotto non si vede niente. 0 o 1 */
  acqua?: number;
  /** ogni rana il suo verde */
  seme?: number;
}
/** Il gracidio della rana `k`, al secondo `t`: due o tre colpi, un respiro, da capo. */
export function coro(t: number, k: number, voce = 1): Pick<PosaRana, "gonfia"> {
  const d = dado(k * 17 + 3);
  const giro = 1.5 + d() * 0.7;
  const u = (((t + d() * giro) / giro) % 1) * giro;
  let g = 0;
  for (const a of [0, 0.36, 0.72]) g = Math.max(g, rampa(u, a, a + 0.12) * (1 - rampa(u, a + 0.16, a + 0.34)));
  return { gonfia: g * voce };
}
const INK = "#26301f";

function rana(pn: Penna, { x, y, s, t }: Posto, posa: PosaRana): void {
  const { c } = pn;
  const w = pn.w * 0.8;
  const { yaw = 0.6, testaPitch = 0, chiuso = 0, gx = 0, gy = 0, gonfia = 0, acqua = 0, seme = 0, resp = Math.sin(t * 5 + seme) } = posa;
  const d0 = dado(seme * 7 + 2);
  const pelle = mix("#7f9a4a", mix("#93a558", "#6f7f48", d0()), 0.8);
  const scura = mix(pelle, "#34401f", 0.55);
  const chiara = "#e6e2bd";
  const B = terna([x, y + (acqua ? 20 * s : 0), 0], { yaw, pitch: testaPitch * 0.5, s });
  const b = (p: P) => palla(B, p, p[3]);
  const pro = (p: P) => B.pro(p);
  const z = (p: P) => B.gira(p)[2];
  const o0 = { base: pelle, w, ink: INK, luce: [4 * s, -5 * s] as P, ombra: "rgb(168,164,150)" };
  c.save();
  if (acqua) {
    c.beginPath();
    c.rect(x - 200 * s, y - 300 * s, 400 * s, 300 * s);
    c.clip();
  }
  const pezzi: { z: number; fai: () => void }[] = [];
  for (const d of [-1, 1]) {
    // la coscia piegata e il piede lungo
    pezzi.push({ z: z([d * 30, 0, -14]), fai: () => {
      pezzo(pn, new Forma().arto([b([d * 27, -5, -16, 5]), b([d * 35, -3, 6, 4]), b([d * 40, -2, 24, 3])]).gusci([b([d * 33, -2, 24, 3]), b([d * 46, -2, 20, 3])]), o0);
      pezzo(pn, new Forma().gusci([b([d * 24, -18, -18, 14]), b([d * 30, -14, 4, 10])]), { ...o0, deco: (c) => {
        for (const q of [-14, -4, 5]) tratto(c, [pro([d * 36, -25, q]), pro([d * 40, -14, q + 3])], 4.5 * s, scura, [0.4, 0.1]);
      } });
    } });
    // la zampa davanti, dritta
    pezzi.push({ z: z([d * 18, 0, 26]) + 22, fai: () => pezzo(pn, new Forma().arto([b([d * 15, -24, 18, 7]), b([d * 22, -12, 24, 5]), b([d * 19, -3, 29, 4])]).gusci([b([d * 13, -2, 35, 2.6]), b([d * 20, -2, 37, 2.6]), b([d * 27, -2, 33, 2.6])]), o0) });
  }
  const guarda = z([0, 0, 1]);
  const sacco = (d: number) => {
    if (gonfia < 0.06) return;
    pezzo(pn, new Forma().gusci([b([d * lerp(22, 33, gonfia), -33, 22, lerp(4, 17, gonfia)])]), { base: mix(chiara, "#c9cfc0", 0.4), w, ink: INK, luce: [4 * s, -5 * s], deco: (c) => {
      const q = pro([d * 33 + 5, -40, 30]);
      c.fillStyle = "rgba(255,255,255,.7)";
      c.beginPath();
      c.ellipse(q[0], q[1], 4 * s * gonfia, 2.6 * s * gonfia, -0.4, 0, TAU);
      c.fill();
    } });
  };
  pezzi.push({ z: 10, fai: () => {
    for (const d of [-1, 1]) if (z([d, 0, 0.5]) < 0) sacco(d);
    const F = new Forma().gusci([[0, -15, -24, 14], [0, -24, -4, 24 + resp * 0.4], [0, -34, 14, 22]].map(b));
    F.gusci([[-13, -38, 18, 15], [13, -38, 18, 15], [0, -36, 28, 14]].map(b));
    for (const d of [-1, 1]) F.gusci([b([d * 15, -54, 15, 9.5]), b([d * 13, -44, 14, 12])]);
    pezzo(pn, F, { ...o0, deco: (c) => {
      // la gola e il ventre
      c.fillStyle = chiara;
      if (guarda > -0.2) c.fill(new Forma().gusci([[0, -23, 36, 13 + resp * 0.8], [-13, -23, 26, 11], [13, -23, 26, 11], [0, -10, 24, 15]].map(b)).p);
      // macchie e la riga sulla schiena
      const m = dado(seme + 5);
      for (let i = 0; i < 9; i++) {
        const a = (m() - 0.5) * 2.2;
        const q = [Math.sin(a) * 24, -30 - Math.cos(a) * 15, -26 + m() * 34];
        if (z([Math.sin(a), -0.5, -0.4]) < -0.1) continue;
        const p = pro(q);
        c.fillStyle = scura;
        c.beginPath();
        c.ellipse(p[0], p[1], (3 + m() * 2.5) * s, (2 + m() * 1.4) * s, 0, 0, TAU);
        c.fill();
      }
    } });
    if (guarda > -0.05) {
      const lon = Math.sin(yaw) < 0 ? -1 : 1;
      const lati = guarda < 0.45 ? [-lon] : [-1, 1];
      for (const d of lati) tratto(c, [[0, -33, 42], [d * 13, -32, 38], [d * 26, -36 - gonfia, 22]].map(pro), w * 1.3, INK, [0.9, 0.1]);
      for (const d of [-1, 1]) if (z([d * 0.2, 0, 1]) > 0.1) tratto(c, [pro([d * 4, -41, 41]), pro([d * 5, -42, 40])], w * 1.4, INK, [0.8, 0.8]);
    }
    for (const d of Math.sin(yaw) < 0 ? [-1, 1] : [1, -1]) {
      const T = 0.75;
      if (z([d * Math.sin(T), 0, Math.cos(T)]) < 0.3) continue; // di taglio sarebbe una scheggia
      occhio(pn, B, [d * 17, -55, 21], [Math.cos(T) * 8.4, 0, -d * Math.sin(T) * 8.4], [0, 8.4, 0], { chiuso: Math.max(chiuso, gonfia * 0.35), gx, gy, iride: "#d9b45a", iride2: "#8a6424", pup: 0.55, pelle, ink: INK, w: w * 0.9, sotto: gonfia * 0.2, irr: 0.95 });
    }
    for (const d of [-1, 1]) if (z([d, 0, 0.5]) >= 0) sacco(d);
  } });
  pezzi.sort((a, q) => a.z - q.z).forEach((p) => p.fai());
  c.restore();
  if (acqua) for (const [l, q] of [[1, 0], [1.4 + gonfia * 0.5, 6]]) tratto(c, [[x - 46 * l * s, y + q * s], [x, y + (4 + q) * s], [x + 46 * l * s, y + q * s]], 2.6 * s, "rgba(238,244,242,.7)", [0, 0]);
}
export const pupazzo: Pupazzo<PosaRana> = { id: "rana", scala: 0.95, disegna: rana };
