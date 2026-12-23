// Il cielo e le nuvole. Le nuvole si dipingono da un numero (`cielo`): un numero, un
// disegno. La tela si ripete in orizzontale, perché le nuvole passano col vento.

import type { NomeLuce } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { TAU, clamp, dado, lerp, liscio, mix, rgba } from "../../../motore/numeri";
import { pennellata, sfuma } from "../../../motore/pittura";
import { TAVOLOZZE } from "./tavolozza";

/** La misura di una tela di cielo: `or` = quota dell'orizzonte. */
export interface Campo {
  w: number;
  h: number;
  or: number;
}

/** Il cielo, dipinto a metà grandezza: è sfumato, non si nota. */
export function dipingiCielo(luce: NomeLuce, { w, h, or }: Campo): HTMLCanvasElement {
  const T = TAVOLOZZE[luce];
  const k = tela(w / 2, h / 2);
  const c = contesto(k);
  c.scale(0.5, 0.5);
  const r = dado(11);
  const col = (x: number, y: number) => {
    const u = clamp(y / or);
    const v = T.lato > 0 ? x / w : 1 - x / w;
    return mix(sfuma(T.cielo.ombra, u), sfuma(T.cielo.sole, u), liscio((v - 0.3) / 0.7));
  };
  for (let y = 0; y < h; y += 12)
    for (let x = 0; x < w; x += 60) {
      c.fillStyle = col(x, y);
      c.fillRect(x, y, 61, 13);
    }
  for (let i = 0; i < w * 1.7; i++) {
    const x = r() * w;
    const y = r() * (or + 40);
    pennellata(c, x, y, 90 + r() * 130, 16 + r() * 22, (r() - 0.5) * 0.25, col(x + r() * 160 - 80, y + r() * 50 - 25), r, 0.35);
  }
  if (T.sole) {
    const x = w / 2 + T.lato * Math.min(w * 0.3, 860);
    const y = or - T.sole.quota;
    const g = c.createRadialGradient(x, y, 0, x, y, T.sole.raggio * 6);
    g.addColorStop(0, rgba(T.sole.colore, 0.85));
    g.addColorStop(0.16, rgba(T.sole.colore, 0.5));
    g.addColorStop(1, rgba(T.sole.colore, 0));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = T.sole.colore;
    c.beginPath();
    c.arc(x, y, T.sole.raggio, 0, TAU);
    c.fill();
  }
  return k;
}

/** Le nuvole di una luce. `cielo`: quale disegno. */
export function dipingiNuvole(luce: NomeLuce, cielo: number, { w, h, or }: Campo): HTMLCanvasElement {
  const { nuvole: N, lato } = TAVOLOZZE[luce];
  const k = tela(w * 0.75, h * 0.75);
  const c = contesto(k);
  c.scale(0.75, 0.75);
  const r = dado(1009 * (cielo + 1) + 23);

  /** ogni pennellata vicina al bordo si ripete dall'altra parte */
  const tocco = (x: number, y: number, l: number, g: number, a: number, col: string, q: () => number, al: number) => {
    const X = ((x % w) + w) % w;
    pennellata(c, X, y, l, g, a, col, q, al);
    if (X < l) pennellata(c, X + w, y, l, g, a, col, q, al);
    else if (X > w - l) pennellata(c, X - w, y, l, g, a, col, q, al);
  };

  /** un cumulo: base piatta, cime tonde, luce da un lato */
  const nube = (cx: number, cy: number, W: number, H: number, al = 1) => {
    const q = dado(Math.floor(r() * 1e6));
    const L: number[][] = [];
    const torri = [r() * 1.2 - 0.6, r() * 1.4 - 0.7];
    for (let i = 0; i < 30; i++) {
      const u = i < 20 ? q() * 2 - 1 : clamp(torri[i % 2] + (q() - 0.5) * 0.5, -1, 1);
      const m = Math.pow(1 - u * u, 0.8) * (i < 20 ? 0.8 : 1.15);
      L.push([cx + u * W, cy - q() * m * H, (0.16 + 0.2 * m * q() + 0.08) * H + 18]);
    }
    L.sort((a, b) => a[1] - b[1]); // prima le cime, poi giù
    const giro = (f: (x: number, y: number, X: number, Y: number, R: number) => void) => {
      for (const [x, y, R] of L)
        for (let j = 0; j < R * 0.9; j++) {
          const a = q() * TAU;
          const d = Math.sqrt(q()) * R;
          f(x + Math.cos(a) * d, Math.min(cy + 8, y + Math.sin(a) * d * 0.85), x, y, R);
        }
    };
    giro((x, y, _X, _Y, R) => {
      const v = clamp((y - (cy - H * 1.15)) / (H * 1.25));
      // sulla base le pennellate si stendono: una nuvola è piatta sotto
      const base = y > cy - R * 0.2;
      tocco(x, base ? cy - q() * R * 0.2 : y, R * (base ? 0.9 : 0.55), R * (base ? 0.12 : 0.28), base ? (q() - 0.5) * 0.16 : q() * TAU, mix(N.ombra, N.fondo, v), q, 0.5 * al);
    });
    giro((x, y, X, Y, R) => {
      const l = ((x - X) * 0.75 * lato - (y - Y)) / R + 0.05 - ((y - cy + H * 0.4) / H) * 0.35;
      if (l > 0.1) tocco(x, y, R * 0.42, R * 0.22, q() * TAU, l > 0.62 ? N.luce : mix(N.mezza, N.luce, clamp(l * 0.8)), q, 0.62 * al);
    });
    for (let i = 0; i < W * 0.5; i++)
      tocco(cx + (q() * 2 - 1) * W * 0.98, cy - 2 + q() * 14, 40 + q() * 70, 7 + q() * 7, (q() - 0.5) * 0.3, mix(N.fondo, N.mezza, q()), q, 0.16 * al);
  };

  /** una striscia lunga: scura sopra, accesa dal sotto (il sole è basso) */
  const striscia = (cx: number, cy: number, W: number, H: number, al = 1) => {
    const q = dado(Math.floor(r() * 1e6));
    const fase = q() * TAU;
    for (let i = 0; i < W * 1.1; i++) {
      const u = q() * 2 - 1;
      const g = Math.pow(1 - Math.abs(u), 0.7);
      const v = q() * 2 - 1;
      const y = cy + v * H * g + Math.sin(u * 5 + fase) * H * 0.5;
      const sotto = clamp(v * 0.7 + 0.35 + u * lato * 0.25);
      const col = sotto > 0.72 ? mix(N.mezza, N.luce, (sotto - 0.72) * 3.4) : mix(N.ombra, N.mezza, sotto);
      tocco(cx + u * W, y, 70 + q() * 150 * g, 5 + H * 0.24 * q(), (q() - 0.5) * 0.12, col, q, (0.3 + 0.3 * g) * al);
    }
  };

  /** un cielo tutto chiuso: pance scure una sull'altra */
  const coperto = () => {
    for (let i = 0; i < w * 1.9; i++) {
      const y = Math.pow(r(), 0.8) * (or - 40);
      const x = r() * w;
      const n = Math.sin((x / w) * TAU * 3 + y * 0.011 + cielo) + Math.sin((x / w) * TAU * 5 - y * 0.017 + cielo * 2.1) * 0.7;
      const col = mix(mix(N.fondo, N.ombra, clamp(0.5 + n * 0.4)), N.mezza, clamp((y / or - 0.55) * 1.2 + (n > 1 ? 0.25 : 0)));
      tocco(x, y, 120 + r() * 160, 34 + r() * 40, (r() - 0.5) * 0.5, col, r, 0.42);
    }
    for (let j = 0; j < 9; j++) {
      const cx = ((j + r() * 0.8) / 9) * w;
      const cy = or * (0.16 + 0.55 * r());
      const W = 260 + r() * 260;
      for (let i = 0; i < 260; i++) {
        const a = r() * Math.PI;
        const d = Math.sqrt(r());
        const l = d * Math.sin(a);
        tocco(cx + Math.cos(a) * d * W, cy + l * 95, 60 + r() * 70, 20 + r() * 18, Math.cos(a) * -0.5, l > 0.72 ? mix(N.mezza, N.luce, r() * 0.7) : mix(N.fondo, N.ombra, l), r, 0.4);
      }
    }
  };

  const giro = (n: number, f: (x: number, i: number) => void) => {
    const da = r() * w;
    for (let i = 0; i < n; i++) f(da + ((i + (r() - 0.5) * 0.7) / n) * w, i);
  };
  const largo = w / 3000;
  if (N.tipo === "coperto") coperto();
  else if (N.tipo === "strisce") {
    giro(Math.round(5 * largo), (x) => striscia(x, or * (0.2 + 0.35 * r()), 420 + r() * 420, 14 + r() * 22, 0.8));
    giro(Math.round(7 * largo), (x) => striscia(x, or * (0.62 + 0.27 * r()), 300 + r() * 460, 9 + r() * 20));
  } else if (N.tipo === "stracci") {
    giro(Math.round(5 * largo), (x) => striscia(x, or * (0.15 + 0.35 * r()), 300 + r() * 380, 12 + r() * 16, 0.7));
    giro(Math.round(5 * largo), (x) => nube(x, or * (0.8 + r() * 0.08), 150 + r() * 200, 80 + r() * 120, 0.85));
  } else {
    giro(Math.round(2 * largo), (x) => striscia(x, or * (0.2 + 0.2 * r()), 260 + r() * 260, 10 + r() * 12, 0.45));
    giro(Math.round((4 + r() * 2) * largo), (x, i) => {
      const grande = (i + cielo) % 2 === 0;
      nube(x, or * lerp(0.74, 0.88, r()), grande ? 300 + r() * 150 : 170 + r() * 110, grande ? 220 + r() * 170 : 110 + r() * 80);
    });
    giro(Math.round(2 * largo), (x) => nube(x, or * (0.36 + 0.14 * r()), 170 + r() * 110, 60 + r() * 40));
  }
  return k;
}
