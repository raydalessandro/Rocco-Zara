// cartoni/cel/cast/lontra/corpo.ts — la lontra: un fuso di pelo bagnato, zampe corte e svelte.
//
// Lo usano la lontra qualunque (lontra/index.ts) e Brénta (brenta/index.ts), che ci mette i suoi
// segni. Il corpo è una catena di sfere dalla groppa alla nuca; la testa ci poggia sopra; le
// braccia arrivano dove dice la posa (`mani`), così remi, nodi e bordi si toccano davvero.

import type { Penna, Posto } from "../../motore/contratti";
import { Forma, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, clamp, curva, lerp, mix, palla, terna } from "../../motore/numeri";
import { attacca, coda as codaDi, esce, oltreIlDorso, voltaOcchio } from "../../attrezzi/corpo/attacchi";
import { Cranio, dueOssa } from "../lince/cranio";
import { Tubo, ciuffo, sfera, vista, zona } from "../../attrezzi/corpo/pelle";
import { piede } from "../zara/scheletro";
import { RIPOSO } from "./gesti";
import type { PosaLontra } from "./posa";

export interface Mantello {
  pelo: string;
  gola: string;
  iride: string;
  iride2: string;
  /** i segni di Brénta: cicatrice, vibrisse lunghe piegate da una parte, righe di corda, la ruga */
  brenta: boolean;
}

const INK = "#241913";
const NASO = "#2a201c";
const LEGNO = "#a8865c";
const CORDA = "#b59a68";

/** [x,y,z,r] groppa, fianchi, vita, costole, petto, collo, nuca */
const RITTA: readonly P[] = [
  [0, -36, -22, 38],
  [0, -58, -16, 43],
  [0, -94, -8, 42],
  [0, -130, 0, 39],
  [0, -164, 6, 35],
  [0, -194, 10, 31],
  [0, -216, 14, 30],
];
const QUATTRO: readonly P[] = [
  [0, -52, -92, 30],
  [0, -60, -66, 37],
  [0, -64, -26, 38],
  [0, -62, 16, 37],
  [0, -66, 54, 35],
  [0, -84, 84, 31],
  [0, -102, 100, 30],
];
const TESTA = new Cranio([
  [0, -4, -6, 53],
  [-26, 12, 2, 40],
  [26, 12, 2, 40],
  [0, 8, 36, 33],
  [-14, 17, 52, 21],
  [14, 17, 52, 21],
]);
const GOLA: readonly P[] = [
  [0, -10],
  [14, -11],
  [30, -14],
  [48, -10],
  [70, -8],
  [92, -14],
  [104, -24],
];

export function lontra(pn: Penna, { x, y, s, t }: Posto, posa: PosaLontra, M: Mantello): void {
  const { c } = pn;
  const w = pn.w * 0.92;
  const { yaw = 0.6, testaYaw = yaw * 0.85, testaPitch = 0, testaRoll = 0, chiuso = 0, gx = 0, gy = 0, pup = 0.52, bocca = 0, sorriso = 0.35, felice = 0, orecchie = [0, 0], resp = 0, passo = 0 } = posa;
  const { nuota = 0, china = 0, mani, remi, rete = 0, scheggia = 0, sorpresa = 0 } = posa;
  const k = nuota ? 0 : clamp(posa.ritta ?? 1);
  const va = passo ? 1 - k : 0;
  const fase = passo / TAU;
  const V = vista(x, nuota ? y + 58 * s : y, s, yaw);
  const pelo = M.pelo;
  const lontano = mix(pelo, "#1c1412", 0.28);
  const lucido = mix(pelo, "#d8cdbb", 0.42);
  const o0 = { base: pelo, w, ink: INK, ombra: "rgb(168,146,158)" };

  // ---- la schiena: dalla groppa alla nuca; chinandosi gira attorno ai fianchi
  /** il giro attorno ai fianchi di chi si china */
  const inchina = (p: P, a: number): number[] => {
    const [dy, dz] = [p[1] + 50, p[2] + 16];
    return [p[0], -50 + dy * Math.cos(a) + dz * Math.sin(a), -16 - dy * Math.sin(a) + dz * Math.cos(a), ...p.slice(3)];
  };
  const ossa = RITTA.map((q, i) => {
    let p = q.map((v, j) => lerp(QUATTRO[i][j], v, k));
    const u = i / 6;
    if (nuota) p[1] += Math.sin(t * 2.4 - i * 0.6) * 2.5;
    p[0] += Math.sin(TAU * fase - u * 4) * 7 * va;
    p[1] += Math.cos(2 * TAU * fase - u * 3) * 3 * va;
    if (i >= 2 && china) p = inchina(p, china * lerp(0.6, 1, u));
    if (i > 1 && i < 5) p[3] *= 1 + resp * 0.018;
    return p;
  });
  const CORPO = new Tubo(ossa, [0, -0.5, -1]);
  const nuca = V.pro(ossa[6]);
  const petto = ossa[4];
  // le spalle sono del tronco: stanno nella sua sagoma, col suo pelo
  const spalle = ([-1, 1] as const).map((d) => [petto[0] + d * lerp(21, 20, k), petto[1] + lerp(2, 13, k), petto[2] + lerp(2, -4, k), lerp(23, 20, k)]);
  const massa = [...CORPO.C, ...spalle];
  const pezzi: { z: number; fai: () => void }[] = [];
  const fondo = (p: P) => V.pro(p)[2] / s;

  // ---- la coda: grossa alla radice, a punta
  const coda = [0, 1, 2, 3, 4, 5].map((i) => {
    const u = i / 5;
    const G = ossa[0];
    const onda = Math.sin(t * (nuota ? 3 : 1.5) - i * 0.8) * u;
    const r = lerp(30, 6, Math.pow(u, 0.8));
    return [onda * (nuota || va ? 26 : 13) + u * u * 20 * k, Math.min(-r * 0.9, lerp(G[1], -12, Math.min(1, u * 2.2)) + (nuota ? -18 * u : 0)), G[2] - 12 - i * 28, r];
  });
  const T = new Tubo(coda, [0, -1, 0]);
  const laCoda = codaDi(pn, V, massa, T.C, {
    ...o0,
    luce: [5 * s, -6 * s],
    deco: (c) => zona(V, T, 0.12, 0.7, () => -0.5, () => -0.12, 16, 3).colora(c, lucido, 0),
  });
  pezzi.push({ z: Math.min(-1, fondo(coda[3])), fai: laCoda.sotto });
  if (fondo(coda[3]) > 0) pezzi.push({ z: fondo(coda[3]), fai: laCoda.sopra });

  // ---- le zampe di dietro: corte, palmate
  const dita = (c: CanvasRenderingContext2D, p: number[], n = 4) => {
    for (let i = 1; i < n; i++) {
      const dx = (i - n / 2) * 7.5;
      tratto(c, [V.pro([p[0] + dx * 0.5, p[1] - 7, p[2] - 8]), V.pro([p[0] + dx, p[1] - 4, p[2] + 6]), V.pro([p[0] + dx * 1.2, p[1] + 3, p[2] + 12])], w * 0.8, INK, [0.3, 0.6]);
    }
  };
  for (const d of [-1, 1] as const) {
    const passoD = piede(fase + (d < 0 ? 0 : 0.5), 0.6, 62, 20);
    const z0 = lerp(-92, 16, k) + passoD.z * va;
    const y0 = -9 + passoD.y * va;
    const anca = [d * lerp(20, 24, k), ossa[1][1] + lerp(10, 22, k), ossa[1][2] + 4];
    const F = [d * lerp(27, 31, k), y0, z0 + 6];
    pezzi.push({
      z: fondo([d * 30, 0, z0]) + (k > 0.5 ? 6 : -d * Math.sin(yaw) * 30),
      fai: () => {
        const G = new Forma().gusci([sfera(V, [...F, 11]), sfera(V, [F[0] + d * 5, F[1] + 1, F[2] + 25, 9]), sfera(V, [F[0] - d * 6, F[1] + 1, F[2] + 25, 9])]);
        pezzo(pn, G, { ...o0, base: lontano, luce: [3 * s, -4 * s], deco: (c) => dita(c, [F[0], F[1], F[2] + 18]) });
        const C = new Forma().catena([sfera(V, [...anca, lerp(27, 30, k)]), sfera(V, [d * 29, lerp(-26, -27, k), lerp(anca[2] - 4, 8, k), 19]), sfera(V, [F[0], F[1] - 5, F[2] - 6, 12])]);
        const a = V.pro(anca);
        pezzo(pn, C, { ...o0, luce: [6 * s, -7 * s], sfuma: [a[0], a[1] - 26 * s, a[0], a[1] + 6 * s] });
      },
    });
  }

  // ---- il tronco
  const tronco = (fino = 1, su = pn) => {
      const F = CORPO.sagoma(V, new Forma(), 0, fino).gusci([sfera(V, spalle[0])]).gusci([sfera(V, spalle[1])]);
      // il pelo bagnato si raccoglie in ciuffetti: pochi, bassi
      for (const [u, a, l] of [[0.12, 0.7, 9], [0.12, -0.7, 9], [0.3, 1.5, 7], [0.34, -1.5, 8], [0.52, 1.3, 7], [0.56, -1.3, 7], [0.74, 1.6, 6], [0.72, -1.6, 7]])
        F.poli(ciuffo(V.pro, CORPO.pelle(u, a, 0.92), CORPO.fuori(u, a), CORPO.lungo(u).map((v) => -v), 9, l));
      pezzo(su, F, {
        ...o0,
        luce: [11 * s, -11 * s],
        deco: (c) => {
          // la crema gira attorno alle spalle: lì sotto l'arto deve trovare il pelo
          const largo = (u: number) => Math.PI - lerp(0.35, u > 0.78 ? 0.8 + (u - 0.78) * 1.8 : 0.8, clamp((u - 0.22) / 0.4)) + 0.26 * Math.exp(-(((u - 0.66) / 0.1) ** 2));
          zona(V, CORPO, 0.2, 1, largo, (u) => TAU - largo(u), 30, 12).colora(c, M.gola);
          // ciuffetti di crema sul petto
          for (const [u, a] of [[0.72, 2.9], [0.62, 3.45], [0.5, 2.95], [0.4, 3.35]])
            if (V.verso(CORPO.fuori(u, a)) > 0.2) tratto(c, [[u + 0.012, a - 0.2], [u - 0.02, a], [u + 0.008, a + 0.18]].map(([p, q]) => V.pro(CORPO.pelle(p, q, 1.01))), w * 0.8, "rgba(120,94,62,.55)");
          // il lucido del bagnato: pennellate che scendono col pelo
          for (const [u, a, l] of [[0.86, -0.9, 0.1], [0.78, 0.5, 0.13], [0.7, -0.35, 0.12], [0.6, -1.25, 0.14], [0.56, 1.0, 0.12], [0.44, -0.6, 0.14], [0.36, 1.35, 0.1], [0.3, -1.2, 0.12], [0.28, 0.3, 0.12]])
            if (V.verso(CORPO.fuori(u, a)) > 0.12) tratto(c, [V.pro(CORPO.pelle(u, a)), V.pro(CORPO.pelle(u - l / 2, a * 1.04)), V.pro(CORPO.pelle(u - l, a * 1.02))], w * 1.7, lucido, [0.1, 0.1]);
          // l'ombra della testa sul collo
          c.save();
          c.globalCompositeOperation = "multiply";
          c.fillStyle = "rgba(150,118,118,.6)";
          c.beginPath();
          c.ellipse(nuca[0] - 3 * s, nuca[1] - 4 * s, 44 * s, 34 * s, 0, 0, TAU);
          if (fino === 1) c.fill();
          c.restore();
        },
      });
  };
  pezzi.push({ z: 0, fai: () => tronco() });

  // ---- le braccia: corte, palmate, sempre in opera
  const M0 = mani ?? RIPOSO.map((q) => inchina(q, china * 0.85));
  const dove = ([-1, 1] as const).map((d, i) => {
    const cammina = piede(fase + (d < 0 ? 0.5 : 0) + 0.12, 0.6, 62, 20);
    const terra = [d * 22, -8 + cammina.y * va, petto[2] + 12 + cammina.z * va];
    // chinandosi, le zampe che non toccano niente vengono col busto
    return M0[i].map((v, j) => lerp(terra[j], v, k));
  });
  const legno = (A: P, B: P, r: number) => {
    const a = V.pro(A);
    const b = V.pro(B);
    pezzo(pn, new Forma().gusci([[a[0], a[1], r * s], [b[0], b[1], r * s]]), { base: LEGNO, w: w * 0.85, ink: "#3b2a1c", luce: [2 * s, -2.5 * s] });
  };
  ([-1, 1] as const).forEach((d, i) => {
    const spalla = spalle[i];
    const mano = dove[i];
    const gomito = dueOssa(spalla, mano, 34, 34, [d * 0.8, lerp(-0.1, 0.9, k), lerp(-1, -0.25, k)]);
    const B = new Tubo([[...spalla.slice(0, 3), lerp(20, 18, k)], [...gomito, 14.5], [...mano, 11]], [0, 0, 1], 9);
    const A = attacca(V, massa, B.C);
    const v = [0, 1, 2].map((j) => mano[j] - gomito[j]);
    const l = Math.hypot(...v) || 1;
    const n = v.map((q) => q / l);
    if (k < 0.5) n.splice(0, 3, 0, 0.1, 1);
    const punta = (o: number, a: number) => [mano[0] + n[0] * a + o * (1 - Math.abs(n[0]) * 0.6), mano[1] + n[1] * a + o * n[0] * 0.8, mano[2] + n[2] * a];
    for (const F of [A.sotto, A.sopra]) F?.gusci([sfera(V, [...mano, 12.5]), sfera(V, [...punta(-8, 13), 5.5]), sfera(V, [...punta(0, 17), 5.5]), sfera(V, [...punta(8, 13), 5.5])]);
    const o = {
      ...o0,
      base: mix(lontano, pelo, clamp(fondo(spalla) / 24 + 0.6)),
      luce: [4.5 * s, -5 * s],
      deco: (c: CanvasRenderingContext2D) => {
        for (const a of [-4, 4]) tratto(c, [V.pro(punta(a * 0.8, 3)), V.pro(punta(a, 11)), V.pro(punta(a * 1.3, 20))], w * 0.8, INK, [0.2, 0.7]);
        const a = V.pro(gomito);
        const b = V.pro(mano);
        tratto(c, [[lerp(a[0], b[0], 0.1) + 3 * s, lerp(a[1], b[1], 0.1) - 6 * s], [lerp(a[0], b[0], 0.6) + 2 * s, lerp(a[1], b[1], 0.6) - 6 * s]], w * 1.4, lucido, [0.1, 0.1]);
        // le righe chiare che la corda ha lasciato sulle palmature
        if (M.brenta) for (const q of [5, 9.5]) tratto(c, [V.pro(punta(-10, q)), V.pro(punta(0, q + 2.5)), V.pro(punta(10, q))], w * 0.95, mix(M.gola, pelo, 0.15), [0.3, 0.3]);
      },
    };
    // sotto il tronco l'arto intero; sopra, solo da dove esce dal corpo
    if (!A.nasce) pezzi.push({ z: -30, fai: () => pezzo(pn, A.sotto, o) });
    const remo = remi?.[i];
    if (A.sopra || remo)
      pezzi.push({
        z: Math.max(fondo(mano), fondo(gomito)) + (fondo(mano) > 0 ? 40 : -20),
        fai: () => {
          if (remo) legno(remo[0], remo[1], 5.5);
          esce(pn, A, o);
        },
      });
  });
  // la rete: appesa tra le due zampe, sotto le dita
  if (rete > 0.02)
    pezzi.push({
      z: Math.min(...dove.map((p) => fondo(p))) + 38,
      fai: () => {
        const [a, b] = dove.map((p) => V.pro([p[0], p[1] + 4, p[2] + 6]));
        const giu = 92 * rete * s;
        const n = 8;
        const nodo = (i: number, j: number) => {
          const u = i / n;
          const v = j / 8;
          const lato = (u - 0.5) * 44 * s * Math.sin(Math.PI * Math.min(0.9, v * 0.8 + 0.1));
          return [lerp(a[0], b[0], u) + lato + Math.sin(t * 1.7 + v * 2) * 3 * s * v, lerp(a[1], b[1], u) + Math.sin(Math.PI * u) * 12 * s + giu * v * (0.82 + 0.18 * Math.sin(Math.PI * u))];
        };
        for (const [col, sp] of [[INK, 1.25], [CORDA, 0.75]] as const)
          for (let j = 0; j < 8; j++)
            for (let i = 0; i < n; i++) {
              // a rombi: ogni maglia passa da un nodo all'altro della riga sotto
              const m = (i + j) % 2;
              tratto(c, [nodo(i + m, j), nodo(i + 1 - m, j + 1)], w * sp, col, [0.8, 0.8]);
            }
        const orlo = Array.from({ length: n + 1 }, (_, i) => nodo(i, 0));
        tratto(c, orlo, w * 3, INK, [0.8, 0.8]);
        tratto(c, orlo, w * 1.9, CORDA, [0.8, 0.8]);
      },
    });

  // ---- la testa: larga e piatta, il muso corto
  const NS = nuca[3] * 0.98;
  const o = { yaw: testaYaw, pitch: testaPitch, roll: testaRoll, s: NS };
  const su = terna([0, 0, 0], o).gira([0, -30, lerp(20, 16, k)]);
  const H = terna([nuca[0] + su[0] * NS, nuca[1] + su[1] * NS, nuca[2] + su[2] * NS], o);
  const h = (a: number, b: number, z: number, r: number) => palla(H, [a, b, z], r);
  const pro = (p: P) => H.pro(p);
  const vede = (p: P) => H.gira(p)[2];
  const lon = Math.sin(testaYaw) < 0 ? -1 : 1;
  const diSpalle = vede([0, 0, 1]) < -0.3 && Math.cos(yaw) < 0 && k < 0.5;
  let sagomaTesta: Forma | null = null;
  if (diSpalle) pezzi.push({ z: 0.2, fai: () => oltreIlDorso(pn, sagomaTesta, (su) => tronco(0.58, su)) });
  pezzi.push({
    z: diSpalle ? 0.1 : vede([0, 0, 1]) < -0.3 && k < 0.5 ? -200 : 300,
    fai: () => {
      const orecchio = (d: number) => {
        const g = orecchie[d < 0 ? 0 : 1];
        const F = new Forma().gusci([h(d * 42, -28 + g * 7, -14, 11), h(d * 48, -33 + g * 13, -16, 10)]);
        pezzo(pn, F, { ...o0, base: lontano, luce: [2 * s, -3 * s], deco: (c) => {
          if (vede([d * 0.5, 0, 1]) < 0.15) return;
          const q = h(d * 48, -31 + g * 11, -8, 5.5);
          c.fillStyle = mix(pelo, "#c08a70", 0.55);
          c.beginPath();
          c.arc(q[0], q[1], q[2], 0, TAU);
          c.fill();
        } });
      };
      for (const d of [lon, -lon]) if (vede([d * 0.9, 0, -0.4]) <= 0.25) orecchio(d);
      const F = new Forma();
      if (bocca > 0.05) F.gusci([h(0, 26 + bocca * 13, 44, 15), h(0, 22, 20, 30)]);
      F.gusci(TESTA.sfere.slice(0, 3).map(([a, b, z, r]) => h(a, b, z, r))).gusci(TESTA.sfere.slice(0, 1).concat(TESTA.sfere.slice(3)).map(([a, b, z, r]) => h(a, b, z, r * (z < 0 ? 0.8 : 1))));
      for (const [a, l] of [[-7, 8], [4, 11]]) F.poli(ciuffo(pro, [a, -54, -2], [0, -1, 0], [0.2, -0.1, -0.8], 6, l));
      sagomaTesta = F;
      // oltre il profilo il naso e la bocca spuntano da dietro il muso: prima loro, poi la testa
      const oltre = vede([0, 0, 1]) < -0.05;
      const musetto = () => {
        // la bocca
        if (bocca > 0.05) {
          const m = bocca * 17;
          const f = new Forma().poli(curva([[-17, 31, 62], [0, 30, 73], [17, 31, 62], [10, 33 + m, 60], [-10, 33 + m, 60]].map(pro), 6, true));
          pezzo(pn, f, { base: "#6a2f2c", w: w * 0.7, ink: INK, forza: 0, deco: (c) => {
            const q = h(0, 38 + m, 58, 9);
            c.fillStyle = "#d9857a";
            c.beginPath();
            c.arc(q[0], q[1], q[2], 0, TAU);
            c.fill();
          } });
        }
        const lati = Math.abs(Math.atan2(vede([1, 0, 0]) * -1, vede([0, 0, 1]))) > 1.05 ? [-lon] : [-1, 1];
        for (const d of lati) tratto(c, [[0, 29, 74], [d * 9, 34, 72], [d * 20, 33, 64], [d * 32, 27 - sorriso * 9, 49]].map(pro), w * 1.35, INK, [0.8, 0.1]);
        tratto(c, [[0, 14, 76], [0, 22, 75], [0, 29, 74]].map(pro), w * 1.0, INK, [0.6, 0.6]);
        // il naso largo
        pezzo(pn, new Forma().gusci([h(-9, 4, 70, 6), h(9, 4, 70, 6), h(0, 12, 73, 5)]), { base: NASO, w: w * 0.7, ink: INK, forza: 0, deco: (c) => {
          const q = pro([4, 2, 77]);
          c.fillStyle = "rgba(255,240,230,.65)";
          c.beginPath();
          c.ellipse(q[0], q[1], 4 * s, 2 * s, 0, 0, TAU);
          c.fill();
        } });
        if (scheggia > 0.02) {
          const S = [[-20, 30, 74], [10, 27, 78], [34 * scheggia, 28, 72], [8, 34, 77]].map(pro);
          pezzo(pn, new Forma().poli(S), { base: "#d9bd8e", w: w * 0.7, ink: "#4b3522", forza: 0 });
        }
      };
      if (oltre) musetto();
      pezzo(pn, F, {
        ...o0,
        luce: [8 * s, -9 * s],
        deco: (c) => {
          TESTA.sotto(H, GOLA).colora(c, M.gola);
          // il lucido sulla testa
          for (const [a, b, e, g] of [[-34, 44, -52, 34], [-6, 58, -16, 74], [20, 50, 34, 60], [48, 40, 62, 28], [96, 34, 104, 14], [-98, 36, -108, 16]])
            if (vede(Cranio.verso(a, b)) > 0.1) tratto(c, [pro(TESTA.pelle(a, b)), pro(TESTA.pelle((a + e) / 2, (b + g) / 2 + 3)), pro(TESTA.pelle(e, g))], w * 1.6, lucido, [0.1, 0.1]);
          if (vede([0, 0, 1]) < 0) return;
          for (const d of [-1, 1]) {
            if (vede([d * 0.6, 0, 0.8]) < 0.1) continue;
            for (const [a, b] of [[14, 14], [21, 18], [17, 24], [25, 25]]) {
              const q = pro([d * a, b, 72 - a * 0.32]);
              c.fillStyle = "rgba(52,34,24,.55)";
              c.beginPath();
              c.arc(q[0], q[1], 1.2 * s, 0, TAU);
              c.fill();
            }
          }
          // la vecchia cicatrice da amo, sulla guancia destra
          if (M.brenta && vede([-0.6, 0, 0.8]) > 0.05) {
            const R = TESTA.pelle(-40, 4);
            const Q = (a: number, b: number) => pro([R[0] + a, R[1] + b, R[2] + a * 0.7]);
            tratto(c, [Q(-9, -11), Q(-3, -5), Q(-1, 3), Q(-6, 10), Q(-11, 8)], w * 1.9, "#c98f7c", [0.3, 0.2]);
          }
        },
      });
      for (const d of [lon, -lon]) if (vede([d * 0.9, 0, -0.4]) > 0.25) orecchio(d);
      if (!oltre) musetto();
      else if (vede([-lon * 0.7, 0, 0.7]) > 0.2) tratto(c, [[-lon * 9, 34, 72], [-lon * 20, 33, 64], [-lon * 32, 27 - sorriso * 9, 49]].map(pro), w * 1.35, INK, [0.1, 0.1]);
      // gli occhi: grandi, che ridono
      for (const d of [lon, -lon]) {
        const T = 0.52;
        const R = 14.5 * (1 + sorpresa * 0.14);
        occhio(pn, H, [d * 28, -15, 43], [Math.cos(T) * R, 0, -d * Math.sin(T) * R], [0, R * 1.04, 2], {
          chiuso: Math.max(chiuso, M.brenta ? 0.1 * (1 - sorpresa) : 0, voltaOcchio(vede, d, T)),
          gx, gy, iride: M.iride, iride2: M.iride2, pup, pelle: pelo, ink: "#1c120e", w: w * 0.95, felice, sotto: felice * 0.4 + (M.brenta ? 0.24 * (1 - sorpresa) : 0.08), irr: 0.93,
        });
        // la ruga di chi guarda controluce: ferma, anche quando non ride
        if (M.brenta && vede([d * 0.8, 0, 0.6]) > 0.12)
          for (const [b, e] of [[-11, -17], [-5, -4]]) tratto(c, [TESTA.pelle(d * 58, -b + 4), TESTA.pelle(d * 64, -(b + e) / 2 + 4), TESTA.pelle(d * 71, -e + 4)].map(pro), w * 1.1, INK, [0.7, 0]);
      }
      // le vibrisse: di Brénta più lunghe, e piegate TUTTE verso la sua destra, il lato del remo
      for (const d of [-1, 1]) {
        if (vede([d * 0.6, 0, 0.8]) < -0.05) continue;
        for (const [b, e, i] of [[15, 2, 0], [19, 16, 1], [23, 30, 2], [26, 44, 3]]) {
          const m = Math.sin(t * 1.9 + i) * 1.6;
          const via = M.brenta
            ? d < 0
              ? [[-22, b, 64], [-62, e * 0.7 + 4, 66], [-102, e + 16 + m, 42]]
              : [[22, b, 64], [55 - i * 3, b - 6 + i * 5, 72], [60 - i * 6, e + 22 + m, 84]]
            : [[d * 22, b, 64], [d * 46, (b + e) / 2 - 1, 62], [d * 72, e + 4 + m, 48]];
          tratto(c, via.map(pro), w * 0.55, "rgba(250,240,220,.92)", [0.9, 0]);
        }
      }
    },
  });

  c.save();
  if (nuota) {
    // sotto il pelo dell'acqua non si vede niente
    c.beginPath();
    c.rect(x - 900 * s, y - 900 * s, 1800 * s, 900 * s);
    c.clip();
  }
  pezzi.sort((a, b) => a.z - b.z);
  for (const p of pezzi) p.fai();
  c.restore();
  if (nuota)
    // l'acqua che le gira attorno
    for (const [a, l, q] of [[0.1, 1, 0], [-0.25, 1.35, 1], [0.32, 0.75, 2]]) {
      const X = x + Math.sin(yaw) * a * 150 * s + Math.sin(t * 1.6 + q) * 5 * s;
      tratto(c, [[X - 92 * l * s, y + (1 + q * 5) * s], [X, y + (5 + q * 6) * s], [X + 92 * l * s, y + (1 + q * 5) * s]], 3.4 * s, "rgba(238,244,242,.75)", [0, 0]);
    }
}
