// L'Aperto: verde fino in fondo all'aria, e in mezzo le Vie, righe chiare e dritte che non
// chiedono il permesso di una curva (ep09). D'inverno la stessa terra è secca e grigia (ep10-ep12).

import type { Fotogramma, NomeLuce, Penna, Strato } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { type P, clamp, dado, lerp, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import { dipingiCielo, dipingiNuvole } from "../../../attrezzi/mondo/cieli";
import { nebbia } from "../../../attrezzi/mondo/lago";
import { mandrie, ombreDiNuvole } from "../../soglia/comune/lontano";
import { type Quota, foschia, sotto } from "../../../attrezzi/mondo/natura";
import type { Verdi } from "../../../attrezzi/mondo/prateria";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { cieloVivo } from "../../../attrezzi/mondo/tempesta";
import { luna } from "../../vespro/comune/acqua";

type C = CanvasRenderingContext2D;
/** Verde tenero e giallo nuovo, a primavera. */
export const PRIMAVERA: Verdi = { ombra: "#658a49", sole: "#b5c763", fondo: "#587a3b", secco: "#dccb5e", punta: "#eef0a2" };
/** Erba secca d'inverno. */
export const INVERNO: Verdi = { ombra: "#7f7860", sole: "#bcae86", fondo: "#6c6550", secco: "#cdbd94", punta: "#e8dcb8" };
/** La pietra battuta delle Vie. */
const VIA = ["#a99f8c", "#efe4c8"] as const;

/** Una riga di Via lontana: due punti, e quanto è larga in ciascuno. */
export type Riga = readonly [number, number, number, number, number, number];
export function riga(c: C, l: NomeLuce, [x0, y0, g0, x1, y1, g1]: Riga, velo: number, seme: number): void {
  const t = tono(l);
  const F = TAVOLOZZE[l].foschia.colore;
  const d = Math.hypot(x1 - x0, y1 - y0);
  const [nx, ny] = [-(y1 - y0) / d, (x1 - x0) / d];
  c.save();
  c.beginPath();
  c.moveTo(x0 + nx * g0, y0 + ny * g0);
  c.lineTo(x1 + nx * g1, y1 + ny * g1);
  c.lineTo(x1 - nx * g1, y1 - ny * g1);
  c.lineTo(x0 - nx * g0, y0 - ny * g0);
  c.closePath();
  c.fillStyle = mix(t("#e2d6b8"), F, velo);
  c.fill();
  c.clip();
  const r = dado(seme);
  for (let i = 0; i < d / 9; i++) {
    const u = r();
    const g = lerp(g0, g1, u);
    pennellata(c, lerp(x0, x1, u) + (r() - 0.5) * 2 * g * nx, lerp(y0, y1, u) + (r() - 0.5) * 2 * g * ny, 40 + g * 2, 2 + g * 0.5, Math.atan2(y1 - y0, x1 - x0), mix(t(mix(VIA[0], VIA[1], 0.35 + r() * 0.65)), F, velo), r, 0.5);
  }
  c.restore();
}
/** L'erba bassa vista da lontano: fasce larghe, che si schiariscono verso l'orizzonte. */
export function verde(c: C, l: NomeLuce, V: Verdi, o: { da: number; a: number; alto: Quota; fondo: number; seme: number; velo: number; scala: number }): void {
  const t = tono(l);
  const F = TAVOLOZZE[l].foschia.colore;
  const r = dado(o.seme);
  c.save();
  sotto(c, o.da, o.a, o.alto, o.fondo, mix(t(mix(V.ombra, V.sole, 0.6)), F, o.velo));
  c.beginPath();
  c.moveTo(o.da, o.fondo);
  for (let x = o.da; x <= o.a; x += 20) c.lineTo(x, o.alto(x));
  c.lineTo(o.a, o.fondo);
  c.clip();
  const h = o.fondo - o.alto((o.da + o.a) / 2);
  for (let i = 0; i < ((o.a - o.da) * h) / (130 * o.scala); i++) {
    const x = lerp(o.da, o.a, r());
    const v = Math.pow(r(), 1.6);
    const m = Math.sin(Math.log(v + 0.04) * 8 + x * 0.0013 + o.seme) + Math.sin(Math.log(v + 0.06) * 15 - x * 0.0009) * 0.6;
    const col = m > 0.75 ? V.secco : mix(V.ombra, V.sole, clamp(0.55 + m * 0.35 + (r() - 0.5) * 0.3));
    pennellata(c, x, o.alto(x) + v * h, (40 + v * 150 * (0.5 + r())) * o.scala, (2.5 + v * 13) * o.scala, (r() - 0.5) * 0.06, mix(t(mix(col, V.fondo, v * 0.35)), F, o.velo * (1 - v * 0.8)), r, 0.5);
  }
  c.restore();
}

export interface Distesa {
  w: number;
  h: number;
  or: number;
  seme: number;
  nubi?: number;
  verdi?: Verdi;
  /** le Vie lontane (y sotto l'orizzonte) */
  vie?: readonly Riga[];
  mandrie?: boolean;
  /** neve a chiazze, 0…1 */
  neve?: number;
  /** quello che sta in fondo, all'orizzonte: monti, mura */
  fondo?(c: C, l: NomeLuce): void;
}
/** Cielo, nuvole, luna e la pianura fino in fondo. */
export function distesa(D: Distesa): Strato[] {
  const { w, h, or } = D;
  const V = D.verdi ?? PRIMAVERA;
  return [
    { id: "cielo", p: 0.1, dipingi: (l) => dipingiCielo(l, { w, h, or }) },
    { id: "nuvole", p: 0.13, deriva: 2.2, dipingi: (l, n) => dipingiNuvole(l, n + (D.nubi ?? 0), { w, h, or }), vivo: (pn, f) => cieloVivo(pn, f, { w, or }) },
    {
      id: "luna",
      p: 0.1,
      dipingi(l) {
        const k = l === "notteLuna" ? tela(w / 2, h / 2) : tela(8, 8);
        const c = contesto(k);
        c.scale(0.5, 0.5);
        if (l === "notteLuna") luna(c, { w, or, x: w * 0.58, y: or * 0.34, r: 44, seme: 5001 });
        return k;
      },
    },
    {
      id: "pianura",
      p: 0.2,
      dipingi(l) {
        const k = tela(w, h);
        const c = contesto(k);
        D.fondo?.(c, l);
        verde(c, l, V, { da: 0, a: w, alto: (x) => or + Math.sin(x * 0.0011 + D.seme) * 4, fondo: or + 620, seme: 5003 + D.seme, velo: 0.42, scala: 1 });
        const r = dado(5007 + D.seme);
        for (let i = 0; i < w * 0.5 * (D.neve ?? 0); i++) {
          const v = r() ** 1.5;
          const x = r() * w;
          if (Math.sin(x * 0.004 + v * 9) + Math.sin(x * 0.011 - v * 5) * 0.6 > 0.1) pennellata(c, x, or + 6 + v * 560, 50 + v * 130, 4 + v * 14, 0, mix(tono(l)("#eef3f7"), TAVOLOZZE[l].foschia.colore, 0.3 * (1 - v)), r, 0.6);
        }
        (D.vie ?? []).forEach((q, i) => riga(c, l, [q[0], or + q[1], q[2], q[3], or + q[4], q[5]], 0.24, 5011 + i));
        foschia(c, l, w, or + 8, 90, 90);
        return k;
      },
      vivo(pn: Penna, f: Fotogramma) {
        ombreDiNuvole(pn, f, { da: 0, a: w, or: or + 20, fondo: or + 500 });
        if (D.mandrie) for (const [x, y, n, s] of [[0.1, 40, 14, 1], [0.44, 74, 16, 1.4], [0.7, 26, 12, 0.8]] as const) mandrie(pn, f, { x: w * x, largo: w * 0.26, or: or + y, quante: n, s });
        nebbia(pn, f, { da: -200, a: w + 200, y: or + 40, h: 110, seme: 5009, forza: 0.7 });
      },
    },
  ];
}
/** La Via dov'è passata sotto di noi: pietra battuta, coi bordi tirati a filo. */
export function via(c: C, l: NomeLuce, o: { da: number; a: number; alto: number; fondo: number; seme: number; gelo?: number }): void {
  const t = tono(l);
  const r = dado(o.seme);
  const H = o.fondo - o.alto;
  c.save();
  c.fillStyle = t("#cfc3a8");
  c.fillRect(o.da, o.alto, o.a - o.da, H);
  c.beginPath();
  c.rect(o.da, o.alto, o.a - o.da, H);
  c.clip();
  for (let i = 0; i < ((o.a - o.da) * H) / 300; i++) {
    const v = r();
    const x = lerp(o.da, o.a, r());
    const m = Math.sin(x * 0.006 + v * 6) * 0.5 + Math.sin(x * 0.017 - v * 11) * 0.3;
    pennellata(c, x, o.alto + v * H, 70 + r() * 120, 6 + v * 12, (r() - 0.5) * 0.04, t(mix(VIA[0], VIA[1], clamp(0.55 + m * 0.35 + (r() - 0.5) * 0.35))), r, 0.5);
  }
  for (let i = 0; i < ((o.a - o.da) * H * (o.gelo ?? 0)) / 700; i++) pennellata(c, lerp(o.da, o.a, r()), lerp(o.alto, o.fondo, r()), 50 + r() * 80, 7, 0, t("#f0f4f8"), r, 0.5);
  // gli zoccoli, tutti nello stesso verso
  c.fillStyle = t("#8b7f6d");
  for (let i = 0; i < ((o.a - o.da) * H) / 3600; i++) {
    const v = r();
    c.globalAlpha = 0.28 + r() * 0.2;
    c.beginPath();
    c.ellipse(lerp(o.da, o.a, r()), o.alto + 14 + v * (H - 28), 7 + v * 7, 3 + v * 3, 0, 0, 7);
    c.fill();
  }
  c.restore();
  // i cordoli: due file di pietre tagliate
  for (const [y, g] of [[o.alto, 13], [o.fondo, 26]] as const)
    for (let x = o.da - r() * 90; x < o.a; ) {
      const w = g * (4 + r() * 1.4);
      c.fillStyle = t(mix("#8f8a80", "#d8cfba", 0.3 + r() * 0.5));
      c.fillRect(x, y - g * 0.7, w - 3, g);
      c.fillStyle = t("#f0e8d2");
      c.fillRect(x + 2, y - g * 0.7, w - 7, g * 0.22);
      c.fillStyle = "rgba(48,42,46,.34)";
      c.fillRect(x, y + g * 0.3, w, g * 0.24);
      x += w;
    }
}
export type { P };

/** Una strada che va verso il fondo: gli estremi sono orizzontali (centro, quota, mezza larghezza). */
export function verso(c: C, l: NomeLuce, o: { da: readonly [number, number, number]; a: readonly [number, number, number]; velo: number; seme: number }): void {
  const t = tono(l);
  const F = TAVOLOZZE[l].foschia.colore;
  const r = dado(o.seme);
  const [[x0, y0, g0], [x1, y1, g1]] = [o.da, o.a];
  c.save();
  c.beginPath();
  c.moveTo(x0 - g0, y0);
  c.lineTo(x0 + g0, y0);
  c.lineTo(x1 + g1, y1);
  c.lineTo(x1 - g1, y1);
  c.closePath();
  c.fillStyle = mix(t(mix(VIA[0], VIA[1], 0.55)), F, o.velo);
  c.fill();
  c.clip();
  for (let i = 0; i < ((g0 + g1) * (y1 - y0)) / 90; i++) {
    const v = Math.sqrt(r());
    const g = lerp(g0, g1, v);
    pennellata(c, lerp(x0, x1, v) + (r() - 0.5) * 2 * g, lerp(y0, y1, v), 20 + g * 0.4, 3 + v * 8, 0, mix(t(mix(VIA[0], VIA[1], r())), F, o.velo), r, 0.45);
  }
  c.restore();
}
