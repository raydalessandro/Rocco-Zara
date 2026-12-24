// Il canalone del passo: un salto nella roccia, e sotto niente. Rocco scende sul gradino in mezzo
// e la sua schiena arriva pari ai due orli: ci passano sopra tutti (ep08 s08-s09).

import type { Fotogramma, Luogo, NomeLuce, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { clamp, dado, lerp, mix, rgba } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { nebbia } from "../../attrezzi/mondo/lago";
import { profilo, sotto } from "../../attrezzi/mondo/natura";
import { TAVOLOZZE, tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { massoTondo } from "../vespro/comune/sassi";
import { fondoDeiMonti, montagna } from "../forterocca/comune/monti";
import { pianoDiRoccia } from "../orlo/comune/cresta";

const W = 4800;
const H = 1900;
/** Gli orli del salto (chi passa cammina a `orlo`), e il gradino dove Rocco punta le zampe. */
export const SALTO = { da: 1930, a: 2830, orlo: 800, gradino: 1360, x: 2390 } as const;
const sinistra = profilo([[-40, 770], [700, 790], [1300, 780], [SALTO.da + 40, SALTO.orlo - 40]]);
const destra = profilo([[SALTO.a - 40, SALTO.orlo - 40], [3400, 770], [4100, 740], [W + 40, 690]]);

/** Una parete del canalone, a piani di roccia che scendono nel buio chiaro del fondo. */
function parete(c: CanvasRenderingContext2D, l: NomeLuce, da: number, a: number, alto: (x: number) => number, orlo: number, d: 1 | -1, seme: number): void {
  const t = tono(l);
  const F = TAVOLOZZE[l].foschia.colore;
  const r = dado(seme);
  const bordo = (y: number) => orlo + d * (((Math.floor((y - 760) / 130) * 53) % 70) - 20) - d * Math.max(0, y - 1300) * 0.16;
  c.save();
  c.beginPath();
  c.moveTo(d > 0 ? da : a, H);
  for (let x = da; x <= a; x += 14) c.lineTo(d > 0 ? x : a - (x - da), alto(d > 0 ? x : a - (x - da)));
  for (let y = 780; y <= H; y += 10) c.lineTo(bordo(y), y);
  c.closePath();
  c.fillStyle = t("#8b8279");
  c.fill();
  c.clip();
  for (let i = 0; i < ((a - da) * 1100) / 700; i++) {
    const x = lerp(da, a, r());
    const y = lerp(740, H, r());
    const m = Math.sin(x * 0.012 + Math.sin(y * 0.006) * 2) + Math.sin(y * 0.024 + x * 0.003) * 0.7;
    pennellata(c, x, y, 60 + r() * 90, 26, 0.95 * d + (r() - 0.5) * 0.9, mix(t(mix("#6c645f", "#dccdae", 0.45 + m * 0.24 + (r() - 0.5) * 0.3)), F, Math.max(0, (y - 1250) / 700) * 0.8), r, 0.5);
  }
  // gli strati della pietra, e qualche spacco
  for (let y = 900; y < H; y += 96 + r() * 60) {
    let [x, q] = [d > 0 ? orlo + 60 : orlo - 60, y];
    const fin = x - d * (500 + r() * 900);
    while ((x - fin) * d > 0) {
      const nx = x - d * (70 + r() * 70);
      const nq = q + (r() - 0.5) * 34;
      pennellata(c, (x + nx) / 2, (q + nq) / 2 + 9, 120, 9, Math.atan2(nq - q, nx - x), mix(t("#ece0c4"), F, 0.2), r, 0.45);
      pennellata(c, (x + nx) / 2, (q + nq) / 2, 120, 7, Math.atan2(nq - q, nx - x), mix(t("#4f4a4c"), F, 0.15), r, 0.6);
      [x, q] = [nx, nq];
    }
  }
  // l'ombra sul fianco che guarda il vuoto
  const g = c.createLinearGradient(orlo - d * 260, 0, orlo + d * 40, 0);
  g.addColorStop(0, "rgba(44,42,54,0)");
  g.addColorStop(1, "rgba(44,42,54,.42)");
  c.fillStyle = g;
  c.fillRect(Math.min(orlo - d * 260, orlo + d * 80), 700, 360, H);
  c.restore();
}
export const luogo: Luogo = {
  id: "canalone",
  misura: { w: W, h: H, cx: 2390, cy: 960, z0: 0.68, zMin: 0.61 },
  terra: (x) => (x < SALTO.da || x > SALTO.a ? SALTO.orlo : SALTO.gradino),
  // di qua, il gradino, di là: sugli orli non ci si posa a metà
  tratti: [{ da: -1e5, a: SALTO.da }, { da: SALTO.da, a: SALTO.a }, { da: SALTO.a, a: 1e5 }],
  strati: [
    ...fondoDeiMonti({ w: W, h: H, or: 860, alti: 560, seme: 31, neve: 0.16, nubi: 4 }),
    {
      id: "gola",
      p: 0.6,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        montagna(c, l, { pts: [[-40, 520], [600, 460], [1200, 640], [1700, 700], [2100, 980], [2360, 1240]], base: 1700, seme: 4701, velo: 0.22, neve: -1, scala: 1.7, ombra: "#7c7a80", sole: "#e0d0b2" });
        montagna(c, l, { pts: [[2440, 1240], [2800, 960], [3200, 720], [3700, 560], [4300, 600], [W + 40, 430]], base: 1700, seme: 4703, velo: 0.22, neve: -1, scala: 1.7, ombra: "#7c7a80", sole: "#e0d0b2" });
        const F = TAVOLOZZE[l].foschia.colore;
        const g = c.createLinearGradient(0, 940, 0, 1440);
        g.addColorStop(0, rgba(F, 0));
        g.addColorStop(0.55, rgba(F, 0.7));
        g.addColorStop(1, rgba(F, 1));
        c.fillStyle = g;
        c.fillRect(0, 940, W, H - 940);
        return k;
      },
      // sotto non si vede niente: l'aria della gola si chiude nella foschia
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 1440, h: 420, seme: 4705, forza: 1.6 }),
    },
    {
      id: "salto",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const F = TAVOLOZZE[l].foschia.colore;
        // il gradino: uno sperone solo, che regge un rinoceronte e basta
        const sperone = profilo([[1880, 1400], [2000, 1330], [2390, 1322], [2760, 1334], [2900, 1410]]);
        sotto(c, 1880, 2900, sperone, 1420, t("#7d756e"));
        c.save();
        const giu = new Path2D();
        giu.moveTo(1880, 1330);
        giu.lineTo(2900, 1330);
        giu.quadraticCurveTo(2640, 1500, 2520, H);
        giu.lineTo(2290, H);
        giu.quadraticCurveTo(2160, 1500, 1880, 1330);
        const g = c.createLinearGradient(0, 1340, 0, 1800);
        g.addColorStop(0, t("#6d655f"));
        g.addColorStop(0.5, mix(t("#77757a"), F, 0.6));
        g.addColorStop(1, rgba(F, 0));
        c.fillStyle = g;
        c.fill(giu);
        c.clip(giu);
        const r = dado(4719);
        for (let i = 0; i < 420; i++) {
          const y = 1340 + r() * 330;
          pennellata(c, 1900 + r() * 980, y, 60 + r() * 60, 20, (r() < 0.5 ? 1 : -1) * 1 + (r() - 0.5) * 0.6, mix(t(mix("#5a5552", "#c9bca0", r())), F, clamp((y - 1340) / 330)), r, 0.5);
        }
        c.restore();
        pianoDiRoccia(c, l, { da: 1900, a: 2880, alto: sperone, fondo: 1424, seme: 4707, erba: 0.3 });
        parete(c, l, -40, SALTO.da + 90, sinistra, SALTO.da, 1, 4709);
        parete(c, l, SALTO.a - 90, W + 40, destra, SALTO.a, -1, 4711);
        for (const [da, a, q, s] of [[-40, SALTO.da + 16, sinistra, 4713], [SALTO.a - 16, W + 40, destra, 4715]] as const) pianoDiRoccia(c, l, { da, a, alto: q, fondo: 890, seme: s, erba: 0.8 });
        for (const [x, w, h] of [[640, 260, 220], [900, 120, 80], [3900, 300, 260]]) massoTondo(c, l, { x, y: 800, w, h, seme: x });
        return k;
      },
      vivo(pn: Penna, f: Fotogramma) {
        nebbia(pn, f, { da: 1200, a: 3500, y: 1640, h: 260, seme: 4717, forza: 1.4 });
      },
    },
  ],
  aria,
};
