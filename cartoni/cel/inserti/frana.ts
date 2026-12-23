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
  const scura = t("#33271f");
  const r = dado(61);
  // il vuoto lasciato
  const v = clamp(u * 3);
  c.fillStyle = scura;
  c.fill(new Forma().poli(curva([[x - 110 * v, y - 6 * v], [x - 62 * v, y - 40 * v], [x - 10, y - 34 * v], [x + 34 * v, y - 6 * v], [x + 62 * v, y + 14 * v], [x + 70 * v, y + 78 * v], [x + 52 * v, y + 150 * v], [x - 30 * v, y + 170 * v], [x - 80 * v, y + 90 * v]] as P[], 6, true)).p);
  // l'orlo di terra fresca, dove si è staccata
  const s = dado(67);
  for (let i = 0; i < 15; i++) {
    const q = i / 14;
    const [ox, oy] = [lerp(-100, 74, q), lerp(-20, 120, q * q) - 26 * Math.sin(Math.PI * q)];
    pennellata(c, x + ox * v, y + oy * v, 26 + 12 * s(), 10, 0.5 + q * 0.9, t(mix("#a5835c", "#7d6246", s())), s, 0.8);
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
