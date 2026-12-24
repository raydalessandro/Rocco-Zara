// cartoni/cel/cast/lince/corpo.ts — la lince: compatta, larga di spalla, zamponi da neve, coda mozza.
//
// Lo usano le linci delle rive (lince/index.ts) e Cervara (cervara/index.ts). Le ossa sono quelle
// di gatto di zara/scheletro.ts, con le misure della lince; il manto è a macchie, mai a strisce.

import type { Penna, Posto } from "../../motore/contratti";
import { Forma, type Pezzo, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, clamp, curva, dado, lerp, mix, palla, terna } from "../../motore/numeri";
import { type Striscia, Tubo, type Vista, ciuffo, dritto, pezzoNascente, sfera, strisce, vista, zona } from "../../attrezzi/corpo/pelle";
import { type Zampa, scheletro } from "../zara/scheletro";
import { carico } from "./carico";
import { Cranio, dueOssa } from "./cranio";
import { coda as codaDi, oltreIlDorso, voltaOcchio } from "../../attrezzi/corpo/attacchi";
import type { PosaLince } from "./posa";

export interface Manto {
  pelo: string;
  chiaro: string;
  macchia: string;
  /** punte delle orecchie e della coda */
  nero: string;
  iride: string;
  iride2: string;
  /** quanto sono lunghi i ciuffi (1), e quanto sono piegate le punte [destra, sinistra] a riposo */
  ciuffi: number;
  piega: readonly [number, number];
  /** quanto le palpebre stanno basse: lo sguardo calmo */
  calma: number;
  seme: number;
  /** quante macchie sulla schiena */
  fitte: number;
}

const INK = "#35281f";
const CRANIO = new Cranio([
  [-14, -10, -12, 88],
  [14, -10, -12, 88],
  [-46, 24, 6, 60],
  [46, 24, 6, 60],
  [0, 38, 4, 54],
  [0, 33, 60, 47],
  [-13, 41, 90, 29],
  [13, 41, 90, 29],
]);

/** Le macchie su un tubo: brevi e nitide, sparse a file sfalsate. */
function macchie(seme: number, n: number, da: number, a: number, giro: number, larga: number): Striscia[] {
  const r = dado(seme);
  return Array.from({ length: n }, (_, i): Striscia => {
    const u = lerp(da, a, (i + 0.2 + r() * 0.6) / n);
    const an = (((i * 0.618) % 1) * 2 - 1) * giro + (r() - 0.5) * 0.3;
    const l = 0.012 + r() * 0.014;
    return [[[u - l, an + (r() - 0.5) * 0.1], [u, an], [u + l, an + (r() - 0.5) * 0.1]], larga * (0.75 + r() * 0.5), [0.5, 0.35]];
  });
}

export function lince(pn: Penna, { x: x0, y, s, t }: Posto, posa: PosaLince, M: Manto): void {
  const x = x0 + Math.sin(t * 41) * 2 * s * (posa.trema ?? 0);
  const { c, w: ow } = pn;
  const { yaw = 0.62, testaYaw = yaw * 0.85, testaPitch = 0, testaRoll = 0, bagnato = 0, male = 0, piccola = 0, zampaAlCiuffo = 0, dorme = 0 } = posa;
  const bagna = (col: string, k = 0.34) => mix(col, "#4a3d30", k * bagnato);
  const pelo = bagna(M.pelo);
  const lontano = mix(pelo, "#6b5644", 0.3);
  const chiaro = bagna(M.chiaro, 0.3);
  const macchia = bagna(M.macchia, 0.2);
  const O = scheletro({ ...posa, collo: (posa.collo ?? 0) - 0.45 * male - 0.3 * zampaAlCiuffo, involto: 0 }, t);
  const V: Vista = vista(x, y, s, yaw);
  const siede = 1 - clamp((posa.inPiedi ?? 0) + (posa.acquattata ?? 0) + dorme);
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const vicina = yaw > 0 ? -1 : 1;
  const basso = 1 - 0.16 * piccola; // le zampe corte dei piccoli

  // ---- le misure della lince: più larga di spalla, il corpo raccolto, e tutto un poco più basso
  const corta = (p: P): number[] => [p[0], p[1] * basso, p[2] * 0.93, p[3]];
  const T = O.tronco.map((q, i) => {
    const p = corta(q);
    p[3] *= [1.02, 1.0, 1.05, 1.1, 1.17, 1.22, 1.16][i];
    if (male) {
      p[1] += male * [0, 2, 8, 16, 20, 20, 18][i] * siede;
      p[2] += male * [0, -4, -6, 0, 8, 14, 18][i] * siede;
    }
    return p;
  });
  const CORPO = new Tubo(T, [0, -0.7, -0.7]);
  const nuca = V.pro(T[6]);

  // ---- la testa: gira attorno alla nuca
  const NS = nuca[3] * 0.74 * (1 + 0.24 * piccola);
  const o = { yaw: testaYaw, pitch: testaPitch + O.cenno + dorme * 0.3 + 0.16 * male + 0.2 * zampaAlCiuffo, roll: testaRoll + dorme * 0.13 + vicina * 0.36 * zampaAlCiuffo, s: NS };
  const su = terna([0, 0, 0], o).gira([0, lerp(-54, -34, dorme), 24]);
  const H = terna([nuca[0] + su[0] * NS, nuca[1] + su[1] * NS, nuca[2] + su[2] * NS], o);

  const base: Pezzo = { base: pelo, w: ow, ink: INK, ombra: "rgb(196,166,166)" };

  // ---- la coda: corta, a punta nera
  const coda = (() => {
    const sale = clamp(posa.coda ?? 0);
    const G = T[0];
    const onda = Math.sin(t * 1.6) * 5;
    const ossa = [0, 1, 2, 3].map((i) => {
      const u = i / 3;
      const p = [G[0] * 1 + onda * u, G[1] - 6 + lerp(lerp(26, 20, siede) * u * u, -58 * u, sale), G[2] - lerp(24, 26, siede) - u * lerp(56, 26, sale), lerp(18, 13.5, u)];
      if (dorme) return [G[0] + 26 + u * 6, -17, G[2] + 10 + u * 52, 15];
      return [p[0] + siede * u * vicina * 30, Math.min(p[1], -14), p[2], p[3]];
    });
    const C = new Tubo(ossa, [0, -1, 1], 5);
    return codaDi(pn, V, CORPO.C, C.C, {
      ...base,
      luce: [4.5 * s, -5 * s],
      deco: (c) => {
        zona(V, C, 0.1, 0.6, () => 2.4, () => 3.9, 8, 5).colora(c, chiaro);
        zona(V, C, 0.6, 1, () => 0, () => TAU, 8, 14).colora(c, M.nero, 2);
        const p = sfera(V, C.C[C.C.length - 1]);
        c.fillStyle = M.nero;
        c.beginPath();
        c.arc(p[0], p[1], p[2] * 1.4, 0, TAU);
        c.fill();
      },
    });
  })();

  // ---- le zampe
  const orecchioVicino = H.pro([vicina * 78, -62, 34]);
  const zampe = O.zampe.map((z0): Zampa => {
    const largo = z0.davanti ? 1.2 : 1.1;
    const g = z0.giunti.map((q, i) => {
      const p = corta(q);
      p[0] *= largo;
      p[3] *= [z0.davanti ? 1.08 : 1, 1.1, 1.22, 1.42][i];
      if (i === 3) p[1] -= 6; // lo zampone poggia, non affonda
      return p;
    });
    g[0][1] += (z0.davanti ? 14 : 4) * male * siede;
    let punta = corta(z0.punta);
    punta = [punta[0] * largo, punta[1] - 6, punta[2] + 4, punta[3] * 1.42];
    if (piccola) for (const q of g) q[3] *= 1.06;
    let avanti = z0.avanti;
    if (z0.davanti && z0.d === vicina && zampaAlCiuffo > 0) {
      // la zampa sale al ciuffo: si torna dallo schermo al corpo, alla profondità della spalla
      const k = zampaAlCiuffo;
      const m = V.pro([g[0][0], 0, g[0][2] + 34]);
      const q = [(orecchioVicino[0] - x) / m[3], (orecchioVicino[1] - m[1]) / m[3]];
      const z1 = g[0][2] + 34;
      const meta = [clamp((q[0] - z1 * sinY) / (Math.abs(cosY) < 0.25 ? 0.25 * Math.sign(cosY || 1) : cosY), -92, 92), q[1], z1];
      const piede = [0, 1, 2].map((j) => lerp(g[3][j], meta[j], k) + (j === 2 ? Math.sin(Math.PI * k) * 26 : 0));
      const gomito = dueOssa(g[0], piede, 64, 68, [vicina * 2.2, 0.35, -0.5]);
      const polso = [0, 1, 2].map((j) => lerp(gomito[j], piede[j], 0.78));
      g[0] = [...g[0].slice(0, 3), g[0][3] * lerp(1, 1.1, k)];
      g[1] = [...gomito, g[1][3] * lerp(1, 0.96, k)];
      g[2] = [...polso, g[2][3] * lerp(1, 0.84, k)];
      g[3] = [...piede, g[3][3]];
      const via = piede.map((v, j) => v - gomito[j]);
      const l = Math.hypot(...via) || 1;
      avanti = [0, 1, 2].map((j) => lerp(z0.avanti[j], via[j] / l, k));
      punta = [...piede.map((v, j) => v + avanti[j] * 13), punta[3]];
    }
    return { ...z0, giunti: g, punta, avanti };
  });
  const zampa = (z: Zampa, modo: "dietro" | "nasce" | "lontana") => {
    const Z = new Tubo(z.giunti, z.davanti ? [0, 0.1, 1] : [0, -0.3, 1], 6);
    const F = Z.sagoma(V).gusci([sfera(V, z.giunti[3]), sfera(V, z.punta)]);
    const lo = modo === "lontana";
    const o: Pezzo = {
      ...base,
      base: lo ? lontano : pelo,
      luce: z.davanti ? [7 * s, -6 * s] : [9 * s, -9 * s],
      deco: (c) => {
        const cr = lo ? mix(chiaro, "#8a7462", 0.32) : chiaro;
        const dentro = -z.d;
        // il chiaro del petto scende a punta sulla spalla, come in zara/index.ts; sulla zampa alzata si ritira, se no sale sul braccio
        if (z.davanti && modo === "nasce") {
          // in piedi, di fianco, sarebbe una striscia lungo la pancia
          const giu = lerp(lerp(0.42, 0.34, siede), 0.95, Math.max(z.d === vicina ? zampaAlCiuffo : 0, Math.max(1 - siede, posa.sporge ?? 0) * clamp((Math.abs(sinY) - 0.4) / 0.35)));
          const punta = (u: number) => lerp(Math.PI, pancia(u), Math.sqrt(clamp((u - giu) / 0.28)));
          zona(V, CORPO, giu, 1, punta, (u) => TAU - punta(u), 30, 14).colora(c, cr);
        }
        // di fianco l'interno della zampa vicina non si vede: senza questo, dove la zampa si piega ne spunta una scheggia chiara
        const coperto = clamp((dentro * sinY - 0.45) / 0.35);
        const orlo = (u: number) => dentro * (z.davanti ? lerp(0.3, 1.2, clamp(u / 0.42)) : 1.2);
        if (coperto < 1) zona(V, Z, z.davanti ? 0 : lerp(0.4, 0.72, siede), 0.96, orlo, (u) => lerp(dentro * 2.1, orlo(u), coperto), 16, 6).colora(c, cr);
        strisce(V, Z, macchie(M.seme * 7 + (z.davanti ? 3 : 5) + z.d, z.davanti ? 13 : 15, 0.2, 0.82, 1.5, 6.5).map(([P, l, k]) => [P.map(([u, a]) => [u, z.d * (a * 0.8 + 1.15)]), l, k] as Striscia)).colora(c, lo ? mix(macchia, "#4a3b30", 0.2) : macchia);
        const q = sfera(V, z.punta);
        c.fillStyle = mix(cr, lo ? lontano : pelo, 0.35);
        c.beginPath();
        c.ellipse(q[0], q[1] + 3 * s, q[2] * 1.05, q[2] * 0.9, 0, 0, TAU);
        c.fill();
      },
    };
    if (modo === "nasce") {
      const a = V.pro(z.giunti[0]);
      const g = V.pro(z.giunti[1]);
      const p = V.pro(z.giunti[3]);
      const alza = z.davanti && z.d === vicina ? zampaAlCiuffo : 0;
      const m = [lerp((g[0] + p[0]) / 2, g[0], alza), lerp((g[1] + p[1]) / 2, g[1] + 12 * s, alza)];
      const [da, al] = z.davanti ? [[lerp(a[0], m[0], 0.1), lerp(a[1], m[1], 0.1)], [lerp(a[0], m[0], 0.95), lerp(a[1], m[1], 0.95)]] : [[a[0], a[1] - 16 * s], [lerp(a[0], g[0], 0.55), lerp(a[1], Math.max(g[1], a[1] + 24 * s), 0.75)]];
      if (alza > 0.25) pezzoNascente(pn, F, o, [a[0], a[1]], [lerp(a[0], g[0], 0.9), lerp(a[1], g[1], 0.9)]);
      else pezzoNascente(pn, F, o, da, al);
    } else pezzo(pn, F, o);
    // le dita dello zampone
    const { punta, avanti } = z;
    if (V.verso(avanti) > -0.1)
      for (const k of [-0.5, 0, 0.48]) {
        const Q = [-0.2, 0.2, 0.62].map((v) => {
          const h = Math.sqrt(Math.max(0, 1 - k * k - v * v));
          const giu = [0, avanti[2], -avanti[1]];
          return V.pro([0, 1, 2].map((j) => punta[j] + (avanti[j] * h + giu[j] * v + (j === 0 ? k : 0)) * punta[3]));
        });
        tratto(c, Q, ow * 0.85, INK, [0.2, 0.5]);
      }
  };
  const davantiAlTronco = (z: Zampa) =>
    dorme > 0.5 ? V.pro(z.giunti[3])[2] > 20 * s : -z.d * sinY + cosY * (z.davanti ? 0.72 : -0.5) > 0.02;
  const fondo = (z: Zampa) => V.pro(z.giunti[3])[2];
  const ordine = [...zampe].sort((a, b) => fondo(a) - fondo(b));
  const sopra = ordine.filter(davantiAlTronco);

  // ---- il tronco
  const via = H.gira([0, 0, 1])[2] < -0.3 && cosY < 0;
  const pancia = (u: number) => lerp(3.0, 1.75, Math.pow(clamp((u - 0.1) / 0.9), 0.8));
  const SCHIENA = macchie(M.seme, M.fitte, 0.04, 0.9, 1.75, 8.5);
  const tronco = (fino = 1, su = pn) => {
    const F = CORPO.sagoma(V, new Forma(), 0, fino);
    // la gorgiera e il pelo del petto: fitti, morbidi
    if (fino === 1) for (const [u, a, l] of [[0.93, 0, 9], [0.86, 0.6, 9], [0.86, -0.6, 9], [0.78, 0.1, 8], [0.74, 2.8, 15], [0.78, -2.8, 15], [0.68, 3.14, 14], [0.88, 1.5, 11], [0.88, -1.5, 11], [0.8, 1.75, 10], [0.8, -1.75, 10], [0.86, 2.4, 13], [0.86, -2.4, 13]])
      F.poli(ciuffo(V.pro, CORPO.pelle(u, a, 0.9), CORPO.fuori(u, a), CORPO.lungo(u).map((v) => -v), 12, l * (1 - bagnato * 0.8)));
    pezzo(su, F, {
      ...base,
      luce: [11 * s, -12 * s],
      deco: (c) => {
        zona(V, CORPO, 0.1, 1, pancia, (u) => TAU - pancia(u), 30, 14).colora(c, chiaro);
        strisce(V, CORPO, SCHIENA).colora(c, macchia);
        for (const [u, a] of [[0.83, 2.9], [0.77, 3.4], [0.7, 2.85], [0.65, 3.3], [0.88, 3.45], [0.58, 2.95]])
          if (V.verso(CORPO.fuori(u, a)) > 0.2) tratto(c, [[u + 0.012, a - 0.2], [u - 0.02, a], [u + 0.008, a + 0.18]].map(([p, q]) => V.pro(CORPO.pelle(p, q, 1.01))), ow * 0.8, "rgba(130,104,76,.55)");
        if (via) return; // la testa è di là: niente ombra sul dorso
        c.save();
        c.globalCompositeOperation = "multiply";
        c.fillStyle = "rgba(172,140,132,.55)";
        c.beginPath();
        const q = H.pro([0, 0, 0]);
        c.ellipse(q[0] - 5 * s * pn.luce.lato, q[1] + 15 * s, 92 * NS, 92 * NS, 0, 0, TAU);
        c.fill();
        c.restore();
      },
    });
  };

  const bassa = dorme > 0.5 || (posa.collo ?? 0) < -0.4;
  const dietro = bassa && nuca[2] - V.pro(T[2])[2] < -52 * s;
  const col = { pelo, lontano, chiaro, macchia };
  if (dietro) testa(pn, H, posa, M, col, t);
  // quello che porta pende dalla bocca: sotto il mento, davanti al petto
  const cesta = () => posa.porta && carico(pn, H, posa.porta, t, (piccola ? 0.92 : 0.8) * (posa.porta === "cesta" ? 1.25 : 1));
  if (via) cesta(); // di spalle il corpo la copre
  coda.sotto();
  for (const z of ordine) if (!davantiAlTronco(z)) zampa(z, "lontana");
  for (const z of sopra) zampa(z, "dietro");
  tronco();
  const inAria = (z: Zampa) => zampaAlCiuffo > 0.25 && z.davanti && z.d === vicina;
  for (const z of sopra.filter((z) => !z.davanti)) zampa(z, "nasce");
  for (const z of sopra.filter((z) => z.davanti && !inAria(z))) zampa(z, "nasce");
  if (sopra.length) {
    c.save();
    c.clip(CORPO.sagoma(V).p);
    strisce(V, CORPO, SCHIENA).colora(c, macchia);
    c.restore();
  }
  if (cosY <= -0.1) coda.sopra();
  if (!via) cesta();
  if (!dietro) {
    const sagoma = testa(pn, H, posa, M, col, t);
    // di spalle la groppa sta davanti alla testa
    if (via && dorme < 0.5) oltreIlDorso(pn, sagoma, (su) => tronco(0.58, su));
  }
  // la zampa che sistema il ciuffo passa davanti alla testa
  for (const z of zampe.filter(inAria)) zampa(z, "nasce");
}

type Colori = Record<"pelo" | "lontano" | "chiaro" | "macchia", string>;

/** Fin dove arriva il chiaro del muso e delle basette. */
const BORDO: readonly P[] = [
  [0, -12],
  [12, -13],
  [30, -20],
  [46, -20],
  [62, -8],
  [78, 2],
  [92, 0],
  [104, -16],
];
/** Il disegno del muso: le righe sottili della fronte e della guancia. [lon, lat], larghezza, capi */
const RIGHE: readonly Striscia[] = [
  [[[-9, 34], [-11, 46], [-15, 58]], 6],
  [[[10, 35], [11, 48], [16, 61]], 6],
  [[[0, 42], [1, 52], [0, 64]], 5],
  // la riga che parte dall'occhio
  [[[-52, 10], [-66, 6], [-82, -2]], 8, [0.7, 0]],
  [[[52, 10], [67, 5], [83, -3]], 8, [0.7, 0]],
  // l'orlo scuro delle basette
  [[[-70, -14], [-78, -26], [-76, -40]], 10, [0.2, 0.1]],
  [[[70, -14], [79, -27], [77, -41]], 10, [0.2, 0.1]],
  // la nuca
  [[[-140, 40], [-146, 30]], 8],
  [[[146, 44], [150, 33]], 8],
  [[[-168, 22], [-172, 12]], 8],
  [[[164, 14], [168, 4]], 8],
  [[[-124, 14], [-128, 4]], 8],
  [[[126, 10], [130, 0]], 8],
];

/** Le macchie sopra gli occhi fanno da sopracciglia: di chi è triste salgono verso il centro. */
const sopracciglia = (k: number): Striscia[] => [
  [[[lerp(-24, -17, k), lerp(44, 57, k)], [-30, lerp(54, 51, k)], [lerp(-38, -45, k), lerp(62, 41, k)]], 6 + 2 * k],
  [[[lerp(25, 18, k), lerp(45, 58, k)], [32, lerp(56, 52, k)], [lerp(42, 47, k), lerp(63, 42, k)]], 6 + 2 * k],
];

function testa(pn: Penna, H: ReturnType<typeof terna>, posa: PosaLince, M: Manto, K: Colori, t: number): Forma {
  const { c, w: ow } = pn;
  const { gx = 0, gy = 0, bocca = 0, orecchie = [0, 0], ciuffi = [0, 0], rabbia = 0, pup = 0.4, felice = 0, sorpresa = 0, dorme = 0, bagnato = 0, piccola = 0, triste = 0 } = posa;
  const sorriso = (posa.sorriso ?? 0.1) - 0.75 * triste;
  const chiuso = Math.max(posa.chiuso ?? 0, dorme > 0.6 ? 1 : 0, M.calma * (1 - sorpresa));
  const s = H.s;
  const pro = (p: P) => H.pro(p);
  const z = (n: P) => H.gira(n)[2];
  const h = (q: P) => palla(H, q, q[3]);
  const guarda = z([0, 0, 1]);
  const giro = Math.atan2(H.gira([0, 0, 1])[0], guarda);
  const lon = Math.sin(giro) < 0 ? -1 : 1;

  // ---- le orecchie: a punta, col ciuffo nero
  const orecchio = (d: number, giu: number, nasce: boolean) => {
    const gi = clamp(giu, -0.3, 1.2);
    const ap = d * (0.36 + gi * 0.75);
    const gira = 0.45 + gi * 0.45;
    const nd = [d * Math.sin(gira), -0.1, Math.cos(gira)];
    const G = 1 + 0.16 * piccola;
    const A = (u: number, v: number, q: number) => {
      const [a, b] = [u * G, v * G];
      const lx = Math.cos(ap) * a + Math.sin(ap) * b;
      const ly = Math.sin(ap) * a - Math.cos(ap) * b;
      return [d * 58 + lx * Math.cos(gira) + nd[0] * q, -64 + gi * 20 + ly, -8 - gi * 12 - lx * d * Math.sin(gira) + nd[2] * q];
    };
    const conca = (k: number, q: number, sotto = 0) => [[-34, -24], [-32, 14], [-17, 52], [-4, 78], [4, 78], [17, 52], [32, 14], [34, -24]].map(([u, v]) => A(u * k, (v - 10) * k + 10 + sotto, q));
    const lin = (P: number[][], n = 5) => dritto(curva(P.map(pro), n, true));
    const dentro = z(nd) > 0;
    // il ciuffo: nero, lungo, la punta un filo piegata
    const lungo = 50 * M.ciuffi * (1 - bagnato * 0.2) * (1 - 0.35 * piccola);
    const pk = M.piega[d < 0 ? 0 : 1] + ciuffi[d < 0 ? 0 : 1];
    const vento = Math.sin(t * 1.8 + d) * 1.5;
    const via = [0, 0.25, 0.5, 0.75, 1].map((u) => A(-d * (0 - pk * 40 * u * u * u) * -1 + vento * u, 70 + lungo * u * (1 - 0.35 * clamp(pk) * u), 0)).map(pro);
    const ciuffoNero = () => tratto(c, via, (u) => 17 * s * Math.pow(1 - u, 0.75) + 1.2 * s, M.nero);
    if (!dentro) ciuffoNero();
    const F = new Forma().poli(lin(conca(1, 0))).poli(lin(conca(0.8, -12, -3)));
    const area = (c: CanvasRenderingContext2D, P: number[][], col: string) => {
      c.fillStyle = col;
      c.beginPath();
      lin(P).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
      c.fill();
    };
    const o: Pezzo = {
      base: dentro ? K.pelo : mix(K.macchia, M.nero, 0.4),
      w: ow, ink: INK, luce: [5 * s, -5 * s], forza: dentro ? 0.8 : 0.4,
      deco: (c) => {
        // la punta è già nera
        area(c, [[-26, 50], [0, 60], [26, 50], [20, 96], [-20, 96]].map(([u, v]) => A(u, v, 1)), M.nero);
        if (dentro) {
          area(c, conca(0.72, 3, -4), "#d9b39c");
          area(c, conca(0.44, 4, -12), "rgba(96,60,46,.42)");
          for (let i = 0; i < 6; i++) {
            const u = -d * (30 - i * 8);
            tratto(c, [A(u, -22, 5), A(u + d * 4, 8 + i * 3, 7), A(u + d * (15 - i * 2.4), 36 - i * 4, 5)].map(pro), 9 * s, K.chiaro, [1, 0]);
          }
        } else {
          // la base è del manto, scura solo la punta: tutta nera col tondo chiaro pareva un occhio
          area(c, conca(0.9, -13, -26), K.pelo);
          area(c, [[-17, 16], [-7, 24], [7, 24], [17, 16], [8, 9], [-8, 9]].map(([u, v]) => A(u, v, -15)), mix(K.chiaro, K.pelo, 0.3));
        }
      },
    };
    if (nasce) pezzoNascente(pn, F, o, pro(A(0, -32, -6)), pro(A(0, -8, -6)));
    else pezzo(pn, F, o);
    if (dentro) ciuffoNero();
  };
  const vicino = (d: number) => z([d * 0.9, -0.3, -0.45]) > 0.28;
  const orecchi = (sopra: boolean) => {
    for (const d of [lon, -lon]) if (vicino(d) === sopra) orecchio(d, orecchie[d < 0 ? 0 : 1], sopra);
  };
  orecchi(false);

  // ---- la sagoma, con le basette larghe che incorniciano il muso
  const F = new Forma();
  if (bocca > 0.05) F.gusci([h([0, 56 + bocca * 18, 70, 24]), h([0, 42, 44, 44])]);
  F.gusci(CRANIO.sfere.slice(0, 5).map(h)).gusci(CRANIO.sfere.slice(5).map(h));
  const folto = (1 - bagnato * 0.6) * (1 - 0.3 * piccola);
  const BASETTE = [[94, 18, -8, 26, 0.42], [92, 40, -4, 36, 0.62], [80, 62, 2, 40, 0.86], [58, 78, 6, 30, 1.1], [86, 34, -36, 24, 0.6], [66, 62, -38, 26, 0.9]];
  for (const d of [-1, 1])
    for (const [a, b, zz, l, an] of BASETTE)
      F.poli(ciuffo(pro, [d * a, b, zz], [d * Math.cos(an - 0.3), Math.sin(an - 0.3), -0.15], [-d * Math.sin(an) * 0.3, Math.cos(an - 0.5) * 0.9, -0.1], 21, l * folto + 5));
  for (const [a, zz, l, k] of [[-11, 22, 9, -0.5], [2, 20, 13, 0.35], [13, 22, 8, 0.7]]) F.poli(ciuffo(pro, [a, -93, zz], [0, -1, 0.1], [k, -0.1, -0.7], 8, l));
  // oltre il profilo il naso e la bocca spuntano da dietro il muso: prima loro, poi la testa
  const oltre = guarda < -0.05;
  const musetto = () => {

    // ---- la bocca, il naso
    const avanti = ([a, b, q]: P) => pro([a, b, q + 5]);
    const ya = 56;
    if (bocca > 0.05) {
      const mo = bocca * 28;
      const Q = curva([[-26, ya + 3, 96], [-12, ya + 6, 107], [0, ya - 1, 112], [12, ya + 6, 107], [26, ya + 3, 96], [13, ya + 7 + mo, 98], [-13, ya + 7 + mo, 98]].map(avanti), 7, true);
      pezzo(pn, new Forma().poli(Q), { base: "#6a2f2c", w: ow * 0.8, ink: INK, forza: 0, deco: (c) => {
        const l = avanti([0, ya + 15 + mo, 92]);
        c.fillStyle = "#d9857a";
        c.beginPath();
        c.ellipse(l[0], l[1], 19 * s, 13 * s, 0, 0, TAU);
        c.fill();
      } });
    }
    for (const d of Math.abs(giro) > 1.0 ? [-lon] : [-1, 1]) tratto(c, [[0, ya - 3, 112], [d * 11, ya + 5, 109], [d * 24, ya + 5, 100], [d * 37, ya - 3 - sorriso * 14, 86]].map(avanti), ow * 1.6, INK, [0.9, 0.1]);
    tratto(c, [[0, 38, 116], [0, 46, 115], [0, ya - 2, 112]].map(avanti), ow * 1.2, INK, [0.6, 0.6]);
    pezzo(pn, new Forma().gusci([[-10, 26, 110, 6.5], [10, 26, 110, 6.5], [0, 23, 113, 6], [0, 36, 114, 5]].map(h)), { base: "#b07a66", w: ow * 0.8, ink: INK, luce: [2 * s, -4 * s] });
  };
  if (oltre) musetto();
  pezzo(pn, F, {
    base: K.pelo, w: ow, ink: INK, luce: [13 * s, -13 * s], ombra: "rgb(200,170,166)",
    deco: (c) => {
      CRANIO.sotto(H, BORDO, 74).colora(c, K.chiaro);
      // le basette sono chiare, con la punta scura
      for (const d of [-1, 1]) {
        if (z([d * 0.9, 0, 0.2]) < -0.35) continue;
        c.fillStyle = K.chiaro;
        c.fill(new Forma().gusci([[88, 34, 6, 24], [76, 60, 8, 26], [92, 78, 0, 18], [70, 92, 0, 16]].map(([a, b, q, r]) => h([d * a, b, q, r]))).p);
      }
      if (guarda > -0.45)
        for (const d of [-1, 1])
          if (z([d * 0.5, -0.3, 0.8]) > 0.05) {
            // il chiaro attorno all'occhio
            c.fillStyle = K.chiaro;
            c.beginPath();
            curva([[d * 18, -26, 88], [d * 30, -46, 80], [d * 58, -46, 66], [d * 76, -22, 54], [d * 70, 12, 60], [d * 46, 22, 76], [d * 26, 10, 86]].map(pro), 7, true).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
            c.globalAlpha = 0.75;
            c.fill();
            c.globalAlpha = 1;
          }
      CRANIO.righe(H, [...RIGHE, ...sopracciglia(triste)]).colora(c, K.macchia, 0.6);
      if (guarda > 0)
        for (const d of [-1, 1]) {
          if (z([d * 0.7, 0, 0.7]) < 0.12) continue;
          tratto(c, [[d * 15, -10, 94], [d * 16, 8, 103], [d * 18, 22, 106]].map(pro), ow * 0.8, "rgba(104,72,46,.45)");
          for (const [a, b] of [[27, 40], [37, 44], [30, 50], [40, 52]]) {
            const p = pro([d * a, b, 105 - a * 0.34]);
            c.fillStyle = "rgba(52,38,28,.7)";
            c.beginPath();
            c.arc(p[0], p[1], 2 * s, 0, TAU);
            c.fill();
          }
        }
    },
  });
  // la frangia nera delle basette
  for (const d of [-1, 1])
    if (z([d * 0.95, 0, 0.3]) > -0.1)
      for (const [a, b, q, l] of [[98, 62, 2, 26], [88, 84, 4, 24]]) tratto(c, [[d * (a - 6), b - 14, q + 6], [d * a, b, q], [d * (a - 3), b + l * folto * 0.6, q - 2]].map(pro), 8 * s, K.macchia, [0.2, 0]);
  orecchi(true);
  if (!oltre) musetto();
  else if (z([-lon * 0.7, 0, 0.7]) > 0.2) tratto(c, [[-lon * 11, 61, 114], [-lon * 24, 61, 105], [-lon * 37, 53 - sorriso * 14, 91]].map(pro), ow * 1.6, INK, [0.1, 0.1]);

  // ---- gli occhi: il taglio calmo, orlato di scuro
  for (const d of [lon, -lon]) {
    const a = 0.52;
    const k = 1 + sorpresa * 0.1 + 0.08 * piccola;
    occhio(pn, H, [d * 43, -4, 74], [Math.cos(a) * 26 * k, d * lerp(-4.5, 4.5, triste), -d * Math.sin(a) * 26 * k], [d * 2, 23.5 * k, 5], {
      chiuso: Math.max(chiuso, voltaOcchio(z, d, a)), gx, gy, iride: M.iride, iride2: M.iride2, pup, pelle: K.pelo, ink: "#231a14", w: ow * 1.12, rabbia: rabbia - 1.15 * triste, felice, sotto: felice * 0.4, irr: 0.88,
    });
  }
  // ---- i baffi, bianchi
  for (const d of [-1, 1]) {
    if (z([d * 0.6, 0, 0.8]) < 0) continue;
    for (const [b, e, k] of [[42, 34, 0], [48, 54, 1], [53, 72, 2]]) tratto(c, [[d * 34, b, 94], [d * 72, (b + e) / 2 - 3, 88], [d * 112, e + Math.sin(t * 2 + k) * 2 + bagnato * 16, 66]].map(pro), ow * 0.55, "rgba(255,252,244,.9)", [0.9, 0]);
  }
  return F;
}
