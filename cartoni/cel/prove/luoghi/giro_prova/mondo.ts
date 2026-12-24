// cartoni/cel/prove/luoghi/giro_prova/mondo.ts — un prato che si può guardare da ogni parte (il motore è in set/mondo.ts).
//
// L'orizzonte: monti e lago da un lato, l'Aperto dall'altro, il bosco dietro. Il terreno: prato d'acqua, prato d'oro, il sentiero.

import type { NomeLuce } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { TAU, clamp, dado, lerp, liscio, mix, rgba } from "../../../motore/numeri";
import { pennellata, sfuma } from "../../../motore/pittura";
import { OR, PH, PW, type Pianta, type Volume, ciuffo } from "../../../set/mondo";
import { dipingiNuvole } from "../../../attrezzi/mondo/cieli";
import { albero, bosco, cresta, foschia, masso } from "../../../attrezzi/mondo/natura";
import { TAVOLOZZE } from "../../../attrezzi/mondo/tavolozza";

const LUCE: NomeLuce = "giorno";
const T = TAVOLOZZE[LUCE];

// ------------------------------------------------------------- l'orizzonte --
/** la striscia comincia guardando da questa parte (0 = verso +z, π/2 = verso +x) */
const INIZIO = Math.PI / 4;
const SOLE = (-140 * Math.PI) / 180;

function dipingiOrizzonte(): HTMLCanvasElement {
  const k = tela(PW, PH);
  const c = contesto(k);
  const r = dado(11);
  const col = (x: number, y: number) => {
    const a = INIZIO + (x / PW) * TAU;
    return mix(sfuma(T.cielo.ombra, clamp(y / OR)), sfuma(T.cielo.sole, clamp(y / OR)), liscio(0.5 + 0.62 * Math.cos(a - SOLE)));
  };
  for (let y = 0; y < PH; y += 10)
    for (let x = 0; x < PW; x += 64) {
      c.fillStyle = col(x, y);
      c.fillRect(x, y, 65, 11);
    }
  for (let i = 0; i < 9000; i++) {
    const x = r() * PW;
    const y = r() * (OR + 30);
    pennellata(c, x, y, 90 + r() * 130, 14 + r() * 20, (r() - 0.5) * 0.25, col(x, y + r() * 40 - 20), r, 0.3);
  }
  const N = dipingiNuvole(LUCE, 3, { w: PW, h: PH, or: OR });
  c.drawImage(N, 0, 0, PW, PH);
  const L = tela(PW, PH);
  const l = contesto(L);
  const u = (v: number) => v * PW;
  const cime = (da: number, a: number, alta: number, n: number, seme: number) => {
    const q = dado(seme);
    return Array.from({ length: n + 1 }, (_, i) => {
      const v = i / n;
      return [u(lerp(da, a, v)), OR - 2 - alta * Math.pow(Math.sin(Math.PI * v), 0.8) * (i % 2 ? 0.75 + 0.35 * q() : 0.4 + 0.25 * q())];
    });
  };
  // i monti dietro il lago, a tre quinte; le colline azzurre in fondo all'Aperto
  cresta(l, LUCE, { pts: cime(0.4, 0.84, 215, 16, 3), y0: OR + 8, ombra: "#8fb0c4", sole: "#c9d6d6", n: 4200, w: 32, seme: 3 });
  cresta(l, LUCE, { pts: cime(0.44, 0.8, 120, 18, 5), y0: OR + 10, ombra: "#6d9aa6", sole: "#9dbcb2", n: 3400, w: 26, seme: 5 });
  cresta(l, LUCE, { pts: cime(0.005, 0.46, 44, 14, 9), y0: OR + 8, ombra: "#a9bcc4", sole: "#d3d3bf", n: 1800, w: 28, seme: 9 });
  cresta(l, LUCE, { pts: cime(0.76, 0.998, 96, 9, 12), y0: OR + 10, ombra: "#7fa08c", sole: "#c1c08a", n: 1700, w: 28, seme: 12 });
  // la sponda di là, e il bosco dell'altro versante
  const dosso = (da: number, a: number, h: number) => (x: number) => h * Math.sin(Math.PI * clamp((x / PW - da) / (a - da))) * (0.75 + 0.2 * Math.sin(x * 0.011) + 0.15 * Math.sin(x * 0.037));
  bosco(l, LUCE, { da: u(0.47), a: u(0.76), y: () => OR + 12, h: dosso(0.47, 0.76, 48), seme: 1 });
  bosco(l, LUCE, { da: u(0.74), a: u(0.985), y: () => OR + 16, h: dosso(0.74, 0.985, 92), seme: 4, scala: 1.1 });
  foschia(l, LUCE, PW, OR, 100, 60);
  c.drawImage(L, 0, 0);
  return k;
}

// --------------------------------------------------------------- il terreno --
/** la riva del lago, dalla parte di −x */
const riva = (z: number) => -1750 + 190 * Math.sin(z / 900) + 90 * Math.sin(z / 370 + 1);
/** il sentiero, dove i due mondi si toccano */
const sentiero = (z: number) => 60 + 150 * Math.sin(z / 1100 + 0.5) + 40 * Math.sin(z / 430);
const onda = (x: number, z: number) => Math.sin(x * 0.0021 + 1.3 * Math.sin(z * 0.0013)) * 0.6 + Math.sin(z * 0.0034 + x * 0.0011) * 0.4;
/** quanto è Aperto, quanto è prato d'acqua */
const oro = (x: number, z: number) => liscio(clamp((x + 420 * onda(x, z) + 500) / 2300));

function prato(x: number, z: number, u: number): string {
  const o = oro(x, z);
  const verde = mix("#6b8c42", "#a6a94c", clamp(0.45 + 0.4 * onda(x * 1.7, z * 1.3) + (u - 0.5) * 0.4));
  const giallo = mix("#c9a54e", "#e6cb7c", clamp(0.5 + 0.4 * onda(z, x) + (u - 0.5) * 0.4));
  return mix(verde, giallo, o);
}
function terra(x: number, z: number, u: number): string {
  const d = x - riva(z);
  if (d < 0) return mix(sfuma(T.acqua, clamp(0.35 + 0.35 * u + 0.2 * onda(x * 2, z * 3))), "#6fa3ad", 0.3);
  if (d < 95) return mix("#cdb887", "#a99a6c", u);
  const s = Math.abs(x - sentiero(z)) / (62 + 10 * Math.sin(z / 190));
  const p = prato(x, z, u);
  return s < 1.25 ? mix(mix("#cbb083", "#b2946a", u), p, liscio(clamp((s - 0.72) / 0.5))) : p;
}

function semina(): Pianta[] {
  const r = dado(83);
  const tinte = 7;
  const verdi = Array.from({ length: tinte }, (_, i) => mix("#6f8f45", "#d5b45c", i / (tinte - 1)));
  const erbe = verdi.map((v, i) => [1, 2, 3, 4].map((s) => ciuffo(v, i * 10 + s)));
  const fiori = verdi.map((v, i) => ["#fffaf0", "#ffd24d", "#b3a8ea"].map((f, j) => ciuffo(v, i * 10 + j + 5, f)));
  const P: Pianta[] = [];
  for (let i = 0; i < 26000; i++) {
    const a = r() * TAU;
    const d = 3300 * Math.pow(r(), 0.62);
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    if (x < riva(z) + 60 || Math.abs(x - sentiero(z)) < 46 + r() * 34) continue;
    const t = clamp(Math.round(oro(x, z) * (tinte - 1) + (r() - 0.5) * 1.6), 0, tinte - 1);
    // verso l'orlo del prato l'erba si abbassa fino a sparire: da in alto non si deve vedere dove finisce
    const h = (34 + 50 * Math.pow(r(), 1.4) + 22 * clamp(onda(x * 2, z * 2))) * Math.sqrt(clamp((3300 - d) / 1300));
    P.push({ x, z, h, img: r() < 0.05 ? fiori[t][(r() * 3) | 0] : erbe[t][(r() * 4) | 0], molle: 0.22, fase: r() * TAU });
  }
  // le canne sulla riva
  for (let i = 0; i < 900; i++) {
    const z = (r() * 2 - 1) * 4200;
    P.push({ x: riva(z) + (r() - 0.6) * 130, z, h: 110 + r() * 110, img: erbe[2 + ((r() * 3) | 0)][(r() * 4) | 0], molle: 0.16, fase: r() * TAU });
  }
  for (const [x, z, w, seme] of [[-760, -520, 130, 5], [-880, -430, 70, 12], [980, -700, 150, 8], [1150, 260, 80, 21], [-560, 900, 95, 17], [420, 1080, 60, 31]]) {
    const k = tela(w * 2 * 1.6, w * 1.6);
    const c = contesto(k);
    masso(c, LUCE, { x: k.width / 2, y: k.height - 12, w: w * 1.25, h: w * 1.05, seme });
    P.push({ x, z, h: w * 1.28, img: k, molle: 0, fase: 0 });
  }
  const legni = (["betulla", "abete", "betulla", "abete", "betulla", "abete"] as const).map((tipo, i) => {
    const k = tela(620, 940);
    const c = contesto(k);
    albero(c, LUCE, tipo, 310, 930, 900, 40 + i * 7);
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = rgba(T.foschia.colore, 0.16);
    c.fillRect(0, 0, 620, 940);
    return k;
  });
  for (const [g, d, h, n] of [
    [18, 3700, 1250, 0], [30, 4300, 1500, 1], [-8, 4600, 1500, 3], [-22, 3600, 1300, 2], [-34, 4400, 1550, 5], [-48, 3900, 1200, 4], [6, 5400, 1500, 1],
    [168, 4700, 1200, 0], [176, 5200, 1350, 4], [104, 5200, 1150, 2], [62, 5600, 1200, 0], [-160, 3500, 1100, 1], [-150, 4200, 1300, 3],
  ]) {
    const a = (g * Math.PI) / 180;
    P.push({ x: Math.sin(a) * d, z: Math.cos(a) * d, h, img: legni[n], molle: 0.012, fase: n });
  }
  return P;
}

const POLLINE = (() => {
  const r = dado(19);
  return Array.from({ length: 150 }, () => [(r() * 2 - 1) * 1500, 40 + r() * 900, (r() * 2 - 1) * 1500, r() * TAU]);
})();
const LUCCICHII = (() => {
  const r = dado(53);
  return Array.from({ length: 900 }, () => {
    const z = (r() * 2 - 1) * 6500;
    return [riva(z) - 60 - 5200 * r() * r(), z, r() * TAU, 14 + r() * 26];
  });
})();

export const mondo: Volume = {
  base: "#c9d6c8",
  inizio: INIZIO,
  orizzonte: dipingiOrizzonte,
  terra,
  acqua: (x, z) => x < riva(z),
  piante: semina,
  lontano(c, { V }, f) {
    c.fillStyle = T.riflesso;
    for (const [x, z, a, l] of LUCCICHII) {
      const v = V(x, 0, z);
      const k = Math.pow(clamp(Math.sin(f.mondo * 1.6 + a)), 2);
      if (v.d < 600 || k < 0.05) continue;
      c.globalAlpha = 0.6 * k;
      c.beginPath();
      c.ellipse(v.x, v.y, Math.max(1.5, l * v.k), Math.max(0.7, l * v.k * 0.1), 0, 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1;
  },
  aria(c, { V }, f) {
    c.globalCompositeOperation = "screen";
    for (const [x, y, z, a] of POLLINE) {
      const v = V(x + 60 * Math.sin(f.mondo * 0.21 + a), y + 24 * Math.sin(f.mondo * 0.8 + a), z + 60 * Math.cos(f.mondo * 0.17 + a));
      if (v.d < 400) continue;
      c.fillStyle = `rgba(255,238,180,${0.35 + 0.3 * Math.sin(f.mondo * 1.7 + a)})`;
      c.beginPath();
      c.arc(v.x, v.y, 2.6 * v.k, 0, TAU);
      c.fill();
    }
  },
};
