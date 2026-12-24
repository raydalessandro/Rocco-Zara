// I monti della Conca: la parete del nord con la neve in cima, i costoni di abeti, il cielo.

import type { Luogo, NomeLuce, Strato } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { type P, clamp, dado, lerp, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import { dipingiCielo, dipingiNuvole } from "../../../attrezzi/mondo/cieli";
import { nebbia } from "../../../attrezzi/mondo/lago";
import { foschia, profilo, sotto } from "../../../attrezzi/mondo/natura";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { cieloVivo } from "../../../attrezzi/mondo/tempesta";
import { luna } from "../../vespro/comune/acqua";

type C = CanvasRenderingContext2D;

/** Una montagna di roccia: facce che scendono dalle cime, neve dove il pendio la tiene. */
export function montagna(c: C, luce: NomeLuce, o: { pts: readonly P[]; base: number; seme: number; velo: number; neve: number; scala: number; ombra?: string; sole?: string }): void {
  const t = tono(luce);
  const { lato, foschia: F } = TAVOLOZZE[luce];
  const alt = profilo(o.pts);
  const da = o.pts[0][0];
  const a = o.pts[o.pts.length - 1][0];
  const r = dado(o.seme);
  const s = o.scala;
  const ombra = o.ombra ?? "#6f7c90";
  const sole = o.sole ?? "#cdbfae";
  // la cima non è una linea liscia: denti di roccia
  const D = (x: number) => alt(x) - (Math.abs(Math.sin(x * 0.031 / s + o.seme)) * 13 + Math.abs(Math.sin(x * 0.083 / s)) * 7) * s;
  c.save();
  const aria = (col: string, y: number) => mix(t(col), F.colore, clamp(o.velo + 0.3 * clamp((y - o.base + 260) / 260)));
  sotto(c, da, a, D, o.base, aria(ombra, 0));
  c.clip();
  let area = 0;
  let cima = o.base;
  for (let x = da; x < a; x += 40) {
    area += Math.max(0, o.base - alt(x)) * 40;
    cima = Math.min(cima, alt(x));
  }
  for (let i = 0; i < area / (300 * s * s); i++) {
    const x = lerp(da, a, r());
    const y0 = D(x);
    const y = y0 + r() * (o.base - y0);
    const giu = (y - y0) / s;
    // i costoni: pieghe che scendono allargandosi dalle cime
    const piega = Math.sin((x / s) * 0.022 + Math.sin(giu * 0.013 + o.seme) * 1.6 + giu * 0.006) + 0.5 * Math.sin((x / s) * 0.057 - giu * 0.02);
    const pend = clamp((alt(x + 30 * s) - alt(x - 30 * s)) / (60 * s), -1, 1);
    const l = clamp(0.5 + piega * 0.33 * lato + pend * lato * 0.34 + (r() - 0.5) * 0.16);
    const neve = clamp((o.neve - (y - cima) / (o.base - cima) + piega * 0.09 + (r() - 0.5) * 0.12) * 5);
    const roccia = mix(ombra, sole, l);
    const col = mix(roccia, mix("#a9bcd6", "#fffaf0", l), neve * (l > 0.24 ? 0.95 : 0.6));
    pennellata(c, x, y, (26 + r() * 34) * s, 9 * s, Math.PI / 2 - Math.cos((x / s) * 0.022 + giu * 0.006) * 0.75 + (r() - 0.5) * 0.4, aria(col, y), r, 0.55);
  }
  c.restore();
}

/** Un costone coperto di abeti, a punte. */
export function abetaia(c: C, luce: NomeLuce, o: { pts: readonly P[]; base: number; seme: number; velo: number; scala: number; fitto?: number; gelo?: number }): void {
  const t = tono(luce);
  const { lato, foschia: F } = TAVOLOZZE[luce];
  const alt = profilo(o.pts);
  const da = o.pts[0][0];
  const a = o.pts[o.pts.length - 1][0];
  const r = dado(o.seme);
  const s = o.scala;
  const aria = (col: string) => mix(t(col), F.colore, o.velo);
  sotto(c, da, a, alt, o.base, aria(mix("#4c6350", "#aab9c2", (o.gelo ?? 0) * 0.75)));
  let area = 0;
  for (let x = da; x < a; x += 40) area += Math.max(0, o.base - alt(x)) * 40;
  const L: number[][] = [];
  for (let i = 0; i < (area / (620 * s * s)) * (o.fitto ?? 1); i++) {
    const x = lerp(da, a, r());
    const y0 = alt(x);
    // radure a macchie, dove si vede il prato
    if (Math.sin(x * 0.007 / s + o.seme) + Math.sin(y0 * 0.02 + x * 0.013 / s) > 1.35) continue;
    L.push([x, y0 + Math.pow(r(), 0.9) * (o.base - y0) + 8 * s, r(), r()]);
  }
  for (let i = 0; i < area / (900 * s * s); i++) {
    const x = lerp(da, a, r());
    const y0 = alt(x);
    pennellata(c, x, y0 + r() * (o.base - y0), 44 * s, 12 * s, (r() - 0.5) * 0.4, aria(mix(mix("#7f8d54", "#bcb06a", r()), "#e6edf2", (o.gelo ?? 0) * 0.85)), r, 0.5);
  }
  L.sort((p, q) => p[1] - q[1]);
  for (const [x, y, k, g] of L) {
    const h = (34 + 30 * g) * s;
    for (let i = 0; i < 9; i++) {
      const v = i / 8;
      const largo = (1 - v) * h * 0.24 + s;
      const dx = (r() * 2 - 1) * largo;
      const sole = clamp(0.24 + v * 0.3 + (dx * lato) / (h * 0.4) + (r() - 0.5) * 0.3);
      const col = mix(k < 0.16 ? "#7d6a34" : "#274640", k < 0.16 ? "#d0a349" : "#7c9a66", sole);
      pennellata(c, x + dx, y - v * h, 9 * s * (1.2 - v * 0.7), 5 * s, dx * 0.05, aria(mix(col, "#eef3f8", (o.gelo ?? 0) * (r() < 0.6 ? 0.55 : 0.1))), r, 0.78);
    }
  }
}

export interface FondoMonti {
  w: number;
  h: number;
  /** la quota della valle in fondo */
  or: number;
  seme?: number;
  nubi?: number;
  /** quanto sono alte le cime, in px */
  alti?: number;
  /** quanta neve: 0.25 d'estate, 0.7 col gelo */
  neve?: number;
  gelo?: number;
  luna?: { x: number; y: number; r: number };
  /** senza i costoni di abeti in mezzo */
  nudo?: boolean;
}
/** Cielo, nuvole, luna e la parete dei monti: i primi strati di ogni luogo di qui. */
export function fondoDeiMonti(F: FondoMonti): Strato[] {
  const { w, h, or } = F;
  const s = F.seme ?? 0;
  const A = F.alti ?? 420;
  const L = F.luna ?? { x: w * 0.6, y: or * 0.3, r: 46 };
  const onda = (n: number, seme: number, f: (r: () => number, i: number) => number): P[] => {
    const r = dado(seme);
    return Array.from({ length: n + 1 }, (_, i) => [(-0.03 + (1.06 * (i + (i % n ? (r() - 0.5) * 0.4 : 0))) / n) * w, or - f(r, i)]);
  };
  const cime = (n: number, seme: number, alto: number) => onda(n * 2, seme, (r, i) => (i % 2 ? alto * (0.74 + r() * 0.36) : alto * (0.42 + r() * 0.2)));
  return [
    { id: "cielo", p: 0.1, dipingi: (l) => dipingiCielo(l, { w, h, or }) },
    { id: "nuvole", p: 0.13, deriva: 2.2, dipingi: (l, n) => dipingiNuvole(l, n + (F.nubi ?? 0), { w, h, or }), vivo: (pn, f) => cieloVivo(pn, f, { w, or }) },
    {
      id: "luna",
      p: 0.1,
      dipingi(l) {
        const k = l === "notteLuna" ? tela(w / 2, h / 2) : tela(8, 8);
        const c = contesto(k);
        c.scale(0.5, 0.5);
        if (l === "notteLuna") luna(c, { w, or, ...L, seme: 2003 + s });
        return k;
      },
    },
    {
      id: "monti",
      p: 0.2,
      dipingi(l) {
        const k = tela(w * 0.75, h * 0.75);
        const c = contesto(k);
        c.scale(0.75, 0.75);
        montagna(c, l, { pts: cime(6, 2011 + s, A), base: or + 30, seme: 2013 + s, velo: 0.42, neve: F.neve ?? 0.4, scala: 1.25 });
        montagna(c, l, { pts: cime(5, 2017 + s, A * 0.66), base: or + 40, seme: 2019 + s, velo: 0.24, neve: (F.neve ?? 0.4) - 0.25, scala: 1.1, ombra: "#66757f", sole: "#c4b89c" });
        if (!F.nudo) {
          abetaia(c, l, { pts: onda(9, 2023 + s, (r) => A * (0.16 + r() * 0.26)), base: or + 60, seme: 2027 + s, velo: 0.26, scala: 0.7, gelo: F.gelo });
          abetaia(c, l, { pts: onda(7, 2029 + s, (r) => A * (0.02 + r() * 0.14)), base: or + 120, seme: 2031 + s, velo: 0.12, scala: 0.95, gelo: F.gelo });
        }
        const prati = c.createLinearGradient(0, or + 70, 0, or + 170);
        const verde = mix(tono(l)(F.gelo ? "#c6d2da" : "#7c8a5c"), TAVOLOZZE[l].foschia.colore, 0.2);
        prati.addColorStop(0, `${verde}00`);
        prati.addColorStop(1, verde);
        c.fillStyle = prati;
        c.fillRect(0, or + 70, w, h);
        // il prato in fondo alla valle, a macchie
        const r = dado(2041 + s);
        for (let i = 0; i < w * 0.9; i++) {
          const y = or + 90 + Math.pow(r(), 1.3) * 420;
          const m = Math.sin(y * 0.03 + r() * 2) * 0.5 + 0.5;
          pennellata(c, r() * w, y, 60 + r() * 90, 5 + (y - or) * 0.022, (r() - 0.5) * 0.12, mix(tono(l)(mix(F.gelo ? "#a9b9c4" : "#6a7c50", F.gelo ? "#eef3f6" : "#a9a75e", m * r())), TAVOLOZZE[l].foschia.colore, 0.14), r, 0.42);
        }
        foschia(c, l, w, or + 40, 120, 90);
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: w + 200, y: or, h: 150, seme: 2037 + s }),
    },
  ];
}
export type { Luogo };
