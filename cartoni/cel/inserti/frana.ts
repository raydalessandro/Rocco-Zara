// Una tana che cede un angolo (ep04 p.4): la crepa, la terra che scivola giù, il mucchio che resta. `u`: 0…1.
import { tono } from "../luoghi/soglia/comune/tavolozza";
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo } from "../motore/inchiostro";
import { type P, clamp, curva, dado, lerp, mix } from "../motore/numeri";
import { pennellata } from "../motore/pittura";

export interface DatiFrana {
  /** l'angolo in alto che si stacca */
  x: number;
  y: number;
  /** dove finisce la terra */
  fondo: number;
  u: number;
}

function frana(pn: Penna, { x, y, fondo, u }: DatiFrana, f: Fotogramma): void {
  const { c } = pn;
  if (u <= 0) return;
  const t = tono(f.fondale);
  const terra = t("#7d6246");
  const scura = t("#4a392f");
  const r = dado(61);
  // il vuoto lasciato
  const v = clamp(u * 3);
  c.fillStyle = scura;
  c.fill(new Forma().poli(curva([[x - 96 * v, y + 26], [x - 70 * v, y - 34 * v], [x + 6, y - 58 * v], [x + 84 * v, y - 22 * v], [x + 104 * v, y + 60 * v], [x + 40, y + 96 * v], [x - 40 * v, y + 70 * v]] as P[], 6, true)).p);
  // la terra viva della ferita, a pennellate: scura sotto, chiara dove si è staccata
  const s = dado(67);
  for (let i = 0; i < 46; i++) {
    const a = s() * 6.283;
    const k = Math.sqrt(s());
    pennellata(c, x + 4 + Math.cos(a) * 88 * v * k, y + 18 + Math.sin(a) * 66 * v * k, 44 * v + 6, 11, 0.9 + s() * 0.5, t(mix("#8a6a4a", "#4c392d", s())), s, 0.7);
  }
  // le zolle: cadono una dopo l'altra e fanno il mucchio
  const Z = Array.from({ length: 26 }, () => ({ da: r() * 0.45, dx: (r() - 0.5) * 150, giu: r(), g: 14 + 24 * r(), k: r(), a: r() * 6 }));
  Z.sort((p, q) => q.giu - p.giu);
  for (const z of Z) {
    const k = clamp((u - z.da) / 0.5);
    if (k <= 0) continue;
    const cade = k * k;
    const zx = x + z.dx * lerp(0.6, 1.25, k);
    const zy = lerp(y - 20 + z.k * 40, fondo - z.giu * 62 * (1 - Math.abs(z.dx) / 110), cade);
    const g = z.g;
    const Q = Array.from({ length: 7 }, (_, i): P => [zx + Math.cos((i / 7) * 6.283 + z.a + k * 2) * g * (0.8 + 0.3 * Math.sin(i * 2.7 + z.a)), zy + Math.sin((i / 7) * 6.283 + z.a + k * 2) * g * 0.8]);
    pezzo(pn, new Forma().poli(curva(Q, 4, true)), { base: mix(terra, scura, z.k * 0.4), w: pn.w * 0.7, ink: scura, luce: [3, -4] });
  }
  // la polvere bagnata, bassa
  for (let i = 0; i < 10; i++) {
    const k = clamp(u * 1.3 - 0.2);
    c.globalAlpha = 0.28 * Math.sin(Math.PI * k);
    c.fillStyle = mix(terra, "#b9a68a", 0.4);
    c.beginPath();
    c.ellipse(x + (r() - 0.5) * 300 * (0.5 + k), fondo - r() * 60 * k, 40 + 40 * r(), 16 + 16 * r(), 0, 0, 6.3);
    c.fill();
  }
  c.globalAlpha = 1;
}

export const inserto: Inserto<DatiFrana> = { id: "frana", disegna: frana };
