// cartoni/cel/cast/rocco/inverno.ts — la notte nella breccia (ep07): la brina, le pelli, il fumo, la pietra sul corno.
import type { Penna } from "../../motore/contratti";
import { Forma, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, clamp, dado, lerp, liscio, mix, ondeggia, palla } from "../../motore/numeri";
import { INK } from "./colori";
import type { Osso, Scheletro, Spazio } from "./scheletro";
import { tra3 } from "./scheletro";

type Pittura = (c: CanvasRenderingContext2D) => void;

// ------------------------------------------------------------------- brina --
/** Un fiocco di brina: un punto della pelle, con la sua normale (per sapere se guarda verso di noi). */
interface Fiocco {
  p: P;
  n: P;
  r: number;
}
const posa = (S: Spazio, F: Fiocco[]): Pittura => {
  const visti = F.map((f) => ({ q: S.pro(f.p), v: S.gira(f.n)[2], r: f.r })).filter((f) => f.v > -0.12);
  return (c) => {
    c.save();
    // prima il velo, poi i cristalli
    c.fillStyle = "rgba(226,236,244,.2)";
    for (const { q, r } of visti) {
      c.beginPath();
      c.ellipse(q[0], q[1], r * 3.1 * q[3], r * 2.2 * q[3], 0, 0, TAU);
      c.fill();
    }
    c.fillStyle = "rgba(246,250,253,.88)";
    for (const { q, v, r } of visti) {
      c.beginPath();
      c.ellipse(q[0], q[1], r * q[3], r * q[3] * lerp(0.5, 0.85, clamp(v)), 0, 0, TAU);
      c.fill();
    }
    c.restore();
  };
};
/** La brina sta dove guarda il cielo: schiena, cranio, muso, il dorso delle zampe. */
export function brina(S: Scheletro, quanta: number): { testa: Pittura; tronco: Pittura; zampa: (o: Osso) => Pittura } {
  const r = dado(97);
  const molti = (n: number, uno: () => Fiocco) => Array.from({ length: n }, uno).filter((_, i) => i < n * quanta);
  // più si va in basso, più è rada
  const giro = () => (r() + r() - 1) * 1.35;
  const schiena = molti(190, () => {
    const a = -Math.PI / 2 + giro();
    const z = 92 - r() * 268;
    return { p: [Math.cos(a) * 130, -240 + Math.sin(a) * 122, z], n: [Math.cos(a), Math.sin(a), z > 50 ? 0.3 : z < -140 ? -0.3 : 0], r: 1.6 + r() * 3.6 };
  });
  const cranio = molti(120, () => {
    const a = -Math.PI / 2 + giro();
    const z = -80 + r() * 215;
    const k = z < 40 ? 100 * Math.sqrt(1 - Math.pow((z + 2) / 112, 2) * 0.75) : lerp(88, 48, (z - 40) / 95);
    return { p: [Math.cos(a) * k, lerp(-10, 34, clamp(z / 120)) + Math.sin(a) * k * 0.98, z], n: [Math.cos(a), Math.sin(a), z / 130], r: 1.4 + r() * 2.8 };
  });
  return {
    tronco: posa(S.corpo, schiena),
    testa: posa(S.testa, cranio),
    zampa: (o) => {
      const d = dado(o.zampa.charCodeAt(0) * 7 + o.zampa.charCodeAt(1));
      const F = Array.from({ length: 34 }, () => {
        const a = d() * TAU;
        const m = tra3(o.ginocchio, o.caviglia, Math.pow(d(), 0.7) * 1.35);
        return { p: [m[0] + Math.cos(a) * 50, m[1], m[2] + Math.sin(a) * 50], n: [Math.cos(a), 0, Math.sin(a)], r: 1.3 + d() * 2.4 };
      });
      return posa(S.terra, F.slice(0, Math.round(34 * quanta)));
    },
  };
}

/** Le ciglia e le sopracciglia gelate: un filo bianco sulla riga scura. `su` = di quanto è alzato il sopracciglio di quel lato. */
export function cigliaGelate({ c, w }: Penna, H: Spazio, quanta: number, chiusoDi: (d: number) => number, pena: number, su: (d: number) => number): void {
  const col = `rgba(248,251,253,${0.95 * clamp(quanta * 1.4)})`;
  for (const d of [-1, 1]) {
    if (H.gira([d * 0.66, 0, 0.75])[2] < 0.34) continue;
    const chiuso = chiusoDi(d);
    const a = 0.72;
    const occhio = (u: number, v: number) => H.pro([d * 67 + Math.cos(a) * 25 * u, -8 + 28 * v, 74 - d * Math.sin(a) * 25 * u + 4 * v]);
    for (let i = 0; i < 6; i++) {
      const u = d * lerp(-0.55, 1.12, i / 5);
      // dov'è adesso il bordo della palpebra (come lo disegna `occhio`)
      const v = chiuso > 0.92 ? 0.25 + 0.42 * (1 - u * u) : (lerp(-1.02, 0.8, chiuso) * Math.sqrt(Math.max(0.05, 1.22 - u * u))) / 1.1 + chiuso * 0.12;
      const lungo = 0.24 + 0.1 * (i % 2);
      tratto(c, [occhio(u, v), occhio(u + d * lungo * 0.5, v - lungo * (chiuso > 0.6 ? -0.6 : 1))], w * 1.5, col, [1, 0.1]);
    }
    tratto(c, [[d * 44, -56 - pena * 16 - su(d) * 0.8, 88], [d * 64, lerp(-65, -61, pena) - su(d), 73], [d * 84, -51 + pena * 8 - su(d) * 0.7, 48]].map((p) => H.pro(p)), w * 1.3, col, [0.2, 0.1]);
  }
}

// ------------------------------------------------------------ pietra sul corno --
/** La polvere e le schegge della pietra madre rimaste sul corno. Il corno è intero: sotto non manca niente. */
export function pietra(H: Spazio, CORNO: readonly P[], quanta: number): Pittura {
  const r = dado(31);
  const su = (u: number): number[] => {
    const i = Math.min(CORNO.length - 2, Math.floor(u * (CORNO.length - 1)));
    const v = u * (CORNO.length - 1) - i;
    return CORNO[i].map((q, j) => lerp(q, CORNO[i + 1][j], v));
  };
  const Q = Array.from({ length: 46 }, () => {
    const [x, y, z, a] = su(0.08 + 0.84 * r());
    const giro = r() * TAU;
    const n = [Math.sin(giro), 0, Math.cos(giro)];
    return { q: H.pro([x + n[0] * a, y, z + n[2] * a * 0.85]), v: H.gira(n)[2], g: 1.4 + r() * 3.4, giro: r() * 3, chiaro: r() };
  }).filter((_, i) => i < 46 * quanta);
  const graffi = [0.3, 0.47, 0.62, 0.74].map((u, i) => {
    const [x, y, z, a] = su(u);
    return [-1, -0.2, 0.7].map((k) => H.pro([x + k * a * 0.8, y + k * (i % 2 ? 7 : -4), z + a * 0.8 * (1 - k * k * 0.5)]));
  });
  return (c) => {
    c.save();
    for (const [i, g] of graffi.entries()) tratto(c, g, (i % 2 ? 1.8 : 2.6) * H.s, `rgba(96,88,84,${0.55 * quanta})`, [0, 0]);
    for (const { q, v, g, giro, chiaro } of Q) {
      if (v < 0) continue;
      c.fillStyle = chiaro > 0.6 ? "rgba(232,226,214,.9)" : chiaro > 0.3 ? "rgba(138,130,124,.85)" : "rgba(98,92,90,.85)";
      c.beginPath();
      for (let k = 0; k < 4; k++) {
        const a = giro + (k / 4) * TAU;
        const l = g * q[3] * (k % 2 ? 0.65 : 1.1);
        c.lineTo(q[0] + Math.cos(a) * l, q[1] + Math.sin(a) * l);
      }
      c.fill();
    }
    c.restore();
  };
}

// ------------------------------------------------------------------- pelli --
const PELLI = { base: "#8b6c50", chiara: "#a98a68", scura: "#6b503c", collo: "#c2a884" } as const;
/** Dove arriva l'orlo, e di quanto le pelli stanno larghe. */
const ORLO = -138;

/** Le pelli buttate addosso: coprono schiena e fianchi fin sopra i ginocchi. Si disegnano dopo le zampe vicine. */
export function pelli(pn: Penna, S: Scheletro, t: number, vento: number): void {
  const { c, w } = pn;
  const B = S.corpo;
  const s = B.s;
  const N = 72;
  const orlo = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * TAU;
    const mosso = 5 * ondeggia(t * 1.1 + Math.cos(a) * 1.7, 6) * (1 + Math.abs(vento));
    const q = B.pro([Math.cos(a) * 146, ORLO + 12 * Math.sin(a * 3 + 0.8) + mosso, -34 + Math.sin(a) * 206]);
    return [q[0] + vento * 9 * s, q[1], q[2]];
  });
  const capo = (k: number) => orlo.reduce((m, p, i) => (k * p[0] > k * orlo[m][0] ? i : m), 0);
  const [sx, dx] = [capo(-1), capo(1)];
  const arco = (da: number, a: number) => Array.from({ length: ((a - da + N) % N) + 1 }, (_, i) => orlo[(da + i) % N]);
  const [uno, due] = [arco(sx, dx), arco(dx, sx).reverse()];
  const vicino = uno[uno.length >> 1][2] > due[due.length >> 1][2] ? uno : due;
  // l'orlo a ciuffi
  const r = dado(53);
  const ciuffi: number[][] = [];
  for (let i = 1; i < vicino.length; i++) {
    const [p, q] = [vicino[i - 1], vicino[i]];
    ciuffi.push([p[0], p[1]], [lerp(p[0], q[0], 0.55) + (r() - 0.3) * 5 * s, lerp(p[1], q[1], 0.5) + (9 + r() * 13) * s]);
  }
  ciuffi.push(vicino[vicino.length - 1]);
  const b = (y: number, z: number, a: number) => [-16, 16].map((x) => palla(B, [x, y, z], a));
  const F = new Forma()
    .gusci([...b(-246, 60, 118), ...b(-236, -60, 134), ...b(-160, 60, 112), ...b(-160, -60, 126)])
    .gusci([...b(-236, -60, 134), ...b(-248, -140, 122), ...b(-160, -60, 126), ...b(-160, -134, 112)]);
  F.arto([palla(B, [0, -304, 56], 84), palla(B, [0, -290, -40], 88), palla(B, [0, -296, -130], 80)], 4);
  const via = 3000 * s;
  const sopra = new Path2D();
  sopra.moveTo(ciuffi[0][0] - via, ciuffi[0][1] - via);
  sopra.lineTo(ciuffi[0][0] - via, ciuffi[0][1]);
  for (const q of ciuffi) sopra.lineTo(q[0], q[1]);
  sopra.lineTo(ciuffi[ciuffi.length - 1][0] + via, ciuffi[ciuffi.length - 1][1]);
  sopra.lineTo(ciuffi[ciuffi.length - 1][0] + via, ciuffi[0][1] - via);
  sopra.closePath();
  c.save();
  c.clip(sopra);
  pezzo(pn, F, {
    base: PELLI.base,
    ombra: "rgb(168,142,150)",
    luce: [18 * s, -24 * s],
    ink: INK,
    w,
    deco: (c) => {
      const lato = B.gira([1, 0, 0])[2] >= 0 ? 1 : -1;
      const pro = (z: number, a: number) => {
        // il lato che si vede
        const k = 139;
        const y = a > 0 ? -238 + (a / 0.9) * 96 : -238 + Math.sin(a) * k;
        return B.pro([lato * Math.cos(Math.min(0, a)) * k, y, z]);
      };
      // tre pelli diverse, cucite
      const toppa = (z0: number, z1: number, col: string) => {
        const P = [...Array.from({ length: 9 }, (_, i) => pro(z0 + 7 * Math.sin(i * 1.3), lerp(-1.57, 1.1, i / 8))), ...Array.from({ length: 9 }, (_, i) => pro(z1 + 7 * Math.sin(i * 1.7), lerp(1.1, -1.57, i / 8)))];
        const f = new Path2D();
        P.forEach((q, i) => (i ? f.lineTo(q[0], q[1]) : f.moveTo(q[0], q[1])));
        c.fillStyle = col;
        c.fill(f);
      };
      // davanti e dietro si vede una pelle sola
      c.fillStyle = B.gira([0, 0, 1])[2] > 0 ? PELLI.chiara : PELLI.scura;
      c.fillRect(F.b[0], F.b[1], F.b[2] - F.b[0], F.b[3] - F.b[1]);
      toppa(9, -97, PELLI.base);
      toppa(200, 8, PELLI.chiara);
      toppa(-96, -300, PELLI.scura);
      // il pelo: pennellate corte che scendono
      const d = dado(71);
      for (let i = 0; i < 210; i++) {
        const z = 170 - d() * 400;
        const a = -1.5 + d() * 2.5;
        const [p, q] = [pro(z, a), pro(z - 6 + d() * 12, a + 0.1 + d() * 0.09)];
        tratto(c, [p, q], (1.6 + d() * 1.6) * s, d() > 0.5 ? "rgba(58,40,28,.34)" : "rgba(226,204,172,.3)", [0.6, 0]);
      }
      for (let i = 0; i < 130; i++) {
        const capo = B.gira([0, 0, 1])[2] > 0 ? 1 : -1;
        const a = (d() - 0.5) * 2.6;
        const y = -345 + d() * 205;
        const k = y < -238 ? Math.sqrt(Math.max(0, 1 - Math.pow((y + 238) / 125, 2))) : 1;
        const p = (g: number) => B.pro([Math.sin(a) * 132 * k, y + g, capo > 0 ? 60 + Math.cos(a) * 112 * k : -140 - Math.cos(a) * 116 * k]);
        const col = d() > 0.5 ? "rgba(58,40,28,.34)" : "rgba(226,204,172,.3)";
        if (B.gira([Math.sin(a), 0, capo * Math.cos(a)])[2] > 0.1) tratto(c, [p(0), p(11 + d() * 9)], (1.6 + d() * 1.6) * s, col, [0.6, 0]);
      }
      for (const z0 of [8, -96]) {
        const cuci = Array.from({ length: 12 }, (_, i) => pro(z0 + 7 * Math.sin(i * 0.95), lerp(-1.5, 1.05, i / 11)));
        tratto(c, cuci, w * 0.8, "rgba(50,34,24,.75)");
        for (let i = 1; i < 11; i++) {
          const [p, q] = [cuci[i], cuci[i + 1] ?? cuci[i]];
          const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
          const n = [(-(q[1] - p[1]) / l) * 7 * s, ((q[0] - p[0]) / l) * 7 * s];
          tratto(c, [[p[0] - n[0], p[1] - n[1]], [p[0] + n[0], p[1] + n[1]]], w * 0.8, "rgba(232,212,176,.8)");
        }
      }
    },
  });
  c.restore();
  // la riga dell'orlo, solo dove le pelli ci sono
  const dentro = ciuffi.filter((q) => q[0] > F.b[0] + 2 && q[0] < F.b[2] - 2);
  tratto(c, dentro, w * 1.05, INK, [0.2, 0.2]);
}

/** Il collo di pelo, alto fin sotto le orecchie: va dopo le pelli e prima della testa. */
export function colletto(pn: Penna, S: Scheletro): void {
  const { c, w } = pn;
  const s = S.terra.s;
  const A = S.corpo.terra([0, -286, 74]);
  const asse = [0, 1, 2].map((i) => S.collo[i] - A[i]);
  const l = Math.hypot(...asse) || 1;
  const n = asse.map((q) => q / l);
  const M = tra3(A, S.collo, 0.42);
  const N = 22;
  const anello = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * TAU;
    const dir = [Math.cos(a), -n[2] * Math.sin(a), n[1] * Math.sin(a)];
    return { p: [0, 1, 2].map((j) => M[j] + dir[j] * 96), v: S.terra.gira(dir)[2], dir };
  });
  const F = new Forma();
  for (let i = 0; i < N; i++) F.gusci([palla(S.terra, anello[i].p, 33 + 5 * (i % 2)), palla(S.terra, anello[(i + 1) % N].p, 33 + 5 * ((i + 1) % 2))]);
  F.gusci([palla(S.terra, M, 90)]);
  pezzo(pn, F, {
    base: PELLI.collo,
    ombra: "rgb(176,152,154)",
    luce: [12 * s, -14 * s],
    ink: INK,
    w,
    deco: (c) => {
      const r = dado(19);
      for (const { p, dir } of anello)
        for (let k = 0; k < 6; k++) {
          const da = [0, 1, 2].map((j) => p[j] + (r() - 0.5) * 40 + n[j] * 8);
          const a = [0, 1, 2].map((j) => da[j] - n[j] * 24 + dir[j] * 12);
          tratto(c, [S.terra.pro(da), S.terra.pro(a)], 2.4 * s, r() > 0.45 ? "rgba(96,70,48,.45)" : "rgba(250,238,214,.6)", [0.7, 0]);
        }
    },
  });
}

// ------------------------------------------------------------------- fumo --
/** Il caldo che gli esce di dosso nel freddo: fili di vapore dalla schiena, piano. `t` li fa salire. */
export function fumo({ c }: Penna, S: Scheletro, quanto: number, t: number): void {
  const r = dado(83);
  const s = S.terra.s;
  for (let i = 0; i < 16; i++) {
    const giro = 2.8 + r() * 1.8;
    const u = (t / giro + r()) % 1;
    const da = S.corpo.pro([(r() - 0.5) * 120, -345, 60 - r() * 210]);
    const forza = quanto * 0.34 * liscio(clamp(u / 0.2)) * (1 - liscio(clamp((u - 0.4) / 0.6)));
    const x = da[0] + 22 * s * ondeggia(u * 2.4 + i, i) * (0.4 + u) + u * 26 * s;
    const y = da[1] + (18 - u * 190) * s;
    const a = (22 + u * 52) * s;
    if (forza <= 0.004) continue;
    c.save();
    c.translate(x, y);
    c.scale(0.72, 1.25);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, a);
    g.addColorStop(0, `rgba(240,244,250,${forza})`);
    g.addColorStop(1, "rgba(240,244,250,0)");
    c.fillStyle = g;
    c.fillRect(-a, -a, 2 * a, 2 * a);
    c.restore();
  }
}

/** Il gelo che schiarisce la pelle. */
export const gelido = (col: string, quanta: number): string => mix(col, "#c3cfda", 0.24 * clamp(quanta));
