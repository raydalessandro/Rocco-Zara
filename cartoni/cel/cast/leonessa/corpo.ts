// cartoni/cel/cast/leonessa/corpo.ts — i grandi felini adulti: larghi di spalla, la testa più piccola sul corpo.
//
// Lo usano la Leonessa e Toraki. Le ossa sono quelle di gatto di zara/scheletro.ts; cambiano le misure,
// il muso (più lungo, da grande), e il manto, che può essere unito o a strisce.

import type { Penna, Posto } from "../../motore/contratti";
import { Forma, type Pezzo, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, type Terna, clamp, curva, lerp, mix, palla, terna } from "../../motore/numeri";
import { Cranio, dueOssa } from "../lince/cranio";
import { type Striscia, Tubo, type Vista, ciuffo, pezzoNascente, sfera, strisce, vista, zona } from "../../attrezzi/corpo/pelle";
import { type Zampa, scheletro } from "../zara/scheletro";
import { oltreIlDorso, voltaOcchio } from "../../attrezzi/corpo/attacchi";
import type { PosaFelino } from "./posa";

export interface MantoFelino {
  pelo: string;
  chiaro: string;
  /** gomiti, garretti, orlo delle orecchie */
  scuro: string;
  ink: string;
  striscia: string;
  naso: string;
  iride: string;
  iride2: string;
  pup: number;
  calma: number;
  /** larghezza delle spalle e grandezza della testa rispetto a Zara */
  spalle: number;
  testa: number;
  /** la punta della coda: fiocco (leonessa) o tonda */
  fiocco: boolean;
  codaPunta: string;
  schiena: readonly Striscia[];
  /** [dietro destra, davanti destra, dietro sinistra, davanti sinistra] */
  zampe: readonly (readonly Striscia[])[];
  coda: readonly P[];
  righe: readonly Striscia[];
  /** la calce sotto le zampe davanti */
  calce?: string;
  /** che cosa porta addosso: sul petto, dopo le zampe */
  addosso?(pn: Penna, V: Vista, CORPO: Tubo, posa: PosaFelino, t: number): void;
  /** i segni sul muso, sopra a tutto */
  segni?(c: CanvasRenderingContext2D, H: Terna, w: number, vede: (n: P) => number): void;
}

const CRANIO = new Cranio([
  [-12, -14, -14, 84],
  [12, -14, -14, 84],
  [-42, 20, 4, 55],
  [42, 20, 4, 55],
  [0, 36, 6, 52],
  [0, 26, 58, 47],
  [-14, 38, 96, 30],
  [14, 38, 96, 30],
  [0, 54, 84, 27],
]);
const BORDO: readonly P[] = [[0, -20], [14, -20], [32, -24], [50, -26], [68, -18], [84, -14], [98, -22]];

export function felino(pn: Penna, { x, y, s, t }: Posto, posa: PosaFelino, M: MantoFelino): void {
  const { c, w: ow } = pn;
  const { yaw = 0.62, testaYaw = yaw * 0.85, testaPitch = 0, testaRoll = 0, bagnato = 0, zampaA, dorme = 0, triste = 0 } = posa;
  const zs = zampaA ? clamp(posa.zampaSu ?? 1) : 0;
  const bagna = (col: string) => mix(col, "#4a3d30", 0.3 * bagnato);
  const pelo = bagna(M.pelo);
  const lontano = mix(pelo, M.scuro, 0.42);
  const chiaro = bagna(M.chiaro);
  const O = scheletro({ ...posa, involto: 0 }, t);
  const V: Vista = vista(x, y, s, yaw);
  const siede = 1 - clamp((posa.inPiedi ?? 0) + (posa.acquattata ?? 0) + dorme);
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const vicina = yaw > 0 ? -1 : 1;

  const T = O.tronco.map((q, i) => {
    const p = [...q];
    p[3] *= [1.04, 1.06, 1.02, M.spalle, M.spalle * 1.05, M.spalle * 1.12, M.spalle * 1.04][i];
    return p;
  });
  const CORPO = new Tubo(T, [0, -0.7, -0.7]);
  const nuca = V.pro(T[6]);
  const NS = (nuca[3] * 31 * 1.0 * M.testa) / 31;
  const o = { yaw: testaYaw, pitch: testaPitch + O.cenno + dorme * 0.3 + 0.1 * triste, roll: testaRoll + dorme * 0.13, s: NS };
  const su = terna([0, 0, 0], o).gira([0, lerp(-46, -30, dorme), 26]);
  const H = terna([nuca[0] + su[0] * NS, nuca[1] + su[1] * NS, nuca[2] + su[2] * NS], o);
  const base: Pezzo = { base: pelo, w: ow, ink: M.ink, ombra: "rgb(196,164,162)" };

  // ---- la coda, con le ossa di Zara
  const CODA = new Tubo(O.coda.map((q, i) => [q[0], Math.min(q[1], -14), q[2], q[3] * lerp(1.05, M.fiocco ? 0.66 : 1.05, i / (O.coda.length - 1))]), [0, -1, 1], 7);
  const nC = CODA.C.length - 1;
  const coda = (da: number, a: number, nasce: boolean) => {
    if (a - da < 2) return;
    const F = new Forma().catena(CODA.C.slice(da, a + 1).map((q) => sfera(V, q)));
    const finale = a === nC;
    if (finale && M.fiocco) {
      const [p, q] = [V.pro(CODA.C[nC - 5]), V.pro(CODA.C[nC])];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
      F.gusci([[q[0] - u[0] * 8 * s, q[1] - u[1] * 8 * s, 13 * s], [q[0] + u[0] * 12 * s, q[1] + u[1] * 12 * s, 16 * s]]).gusci([[q[0] + u[0] * 12 * s, q[1] + u[1] * 12 * s, 15 * s], [q[0] + u[0] * 40 * s, q[1] + u[1] * 40 * s, 2 * s]]);
    }
    const o: Pezzo = {
      ...base,
      luce: [4.5 * s, -5.5 * s],
      deco: (c) => {
        zona(V, CODA, 0.05, 0.85, () => 2.5, () => 3.78, 24, 6).colora(c, mix(pelo, chiaro, 0.75));
        strisce(V, CODA, M.coda.flatMap(([u, l]): Striscia[] => [-1, 1].map((k) => [[[u, 0], [u + 0.012 * k, k * 1.3], [u, k * 2.8]], l, [1, 0.25]] as Striscia))).colora(c, M.striscia);
        const q = sfera(V, CODA.C[nC]);
        if (finale) {
          zona(V, CODA, M.fiocco ? 0.94 : 0.86, 1, () => 0, () => TAU, 6, 14).colora(c, M.codaPunta, 2);
          c.fillStyle = M.codaPunta;
          c.beginPath();
          c.arc(q[0], q[1], (M.fiocco ? 60 : 20) * s, 0, TAU);
          if (M.fiocco) {
            c.save();
            c.clip(new Forma().gusci([[q[0], q[1], 46 * s]]).p);
            c.fill();
            c.restore();
          } else c.fill();
        }
      },
    };
    if (!nasce) return pezzo(pn, F, o);
    const [p, q] = [V.pro(CODA.C[da]), V.pro(CODA.C[Math.min(a, da + (da ? 5 : 13))])];
    // puntata verso di noi si vede in scorcio: niente da sfumare, è un tondo intero
    if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 14 * s) return pezzo(pn, F, o);
    pezzoNascente(pn, F, o, p, q);
  };
  const davantiCoda: [number, number][] = [];
  {
    const soglia = lerp(cosY < -0.2 ? 0 : 60, 26, siede) * s;
    let da = -1;
    CODA.C.forEach((q, i) => {
      const v = V.pro(q)[2] > soglia;
      if (v && da < 0) da = i;
      if ((!v || i === nC) && da >= 0) {
        davantiCoda.push([Math.max(0, da - 2), i]);
        da = -1;
      }
    });
  }

  // ---- le zampe
  const zampe = O.zampe.map((z0): Zampa => {
    const largo = z0.davanti ? M.spalle : 1.06;
    const g = z0.giunti.map((q, i) => [q[0] * largo, q[1] - (i === 3 ? 2 : 0), q[2], q[3] * [z0.davanti ? 1.12 : 1.04, 1.16, 1.22, 1.28][i]]);
    let punta = [z0.punta[0] * largo, z0.punta[1] - 2, z0.punta[2] + 2, z0.punta[3] * 1.28];
    let avanti = z0.avanti;
    if (z0.davanti && z0.d === vicina && zs > 0 && zampaA) {
      const piede = [0, 1, 2].map((j) => lerp(g[3][j], zampaA[j], zs) + (j === 2 ? Math.sin(Math.PI * zs) * 22 : 0));
      // tesa resta un po' piegata, e si assottiglia dal gomito al polso: dritta e tutta uguale è un tubo
      const tira = Math.max(1, (Math.hypot(...[0, 1, 2].map((j) => piede[j] - g[0][j])) / 140) * 1.05);
      const gomito = dueOssa(g[0], piede, 68 * tira, 72 * tira, [vicina * 0.5, 0.9, 0.1]);
      g[0] = [...g[0].slice(0, 3), g[0][3] * lerp(1, 1.12, zs)];
      g[1] = [...gomito, g[1][3] * lerp(1, 0.98, zs)];
      g[2] = [...[0, 1, 2].map((j) => lerp(gomito[j], piede[j], 0.78)), g[2][3] * lerp(1, 0.84, zs)];
      g[3] = [...piede, g[3][3]];
      const via = piede.map((v, j) => v - gomito[j]);
      const l = Math.hypot(...via) || 1;
      // la zampa si posa: in fondo le dita ricadono
      const giu = [0, 1, 2].map((j) => via[j] / l + (j === 1 ? 0.7 * zs : 0));
      const l2 = Math.hypot(...giu) || 1;
      avanti = [0, 1, 2].map((j) => lerp(z0.avanti[j], giu[j] / l2, zs));
      punta = [...piede.map((v, j) => v + avanti[j] * 14), punta[3]];
    }
    return { ...z0, giunti: g, punta, avanti };
  });
  const quale = (z: Zampa) => (z.d < 0 ? 0 : 2) + (z.davanti ? 1 : 0);
  const zampa = (z: Zampa, modo: "dietro" | "nasce" | "lontana") => {
    const Z = new Tubo(z.giunti, z.davanti ? [0, 0.1, 1] : [0, -0.3, 1], 6);
    const F = Z.sagoma(V).gusci([sfera(V, z.giunti[3]), sfera(V, z.punta)]);
    const lo = modo === "lontana";
    const o: Pezzo = {
      ...base,
      base: lo ? lontano : pelo,
      luce: z.davanti ? [7 * s, -6 * s] : [9 * s, -9 * s],
      deco: (c) => {
        const cr = lo ? mix(chiaro, M.scuro, 0.32) : chiaro;
        const dentro = -z.d;
        // il chiaro del petto scende a punta sulla spalla, come in zara/index.ts; sulla zampa alzata si ritira, se no sale sul braccio
        if (z.davanti && modo === "nasce") {
          // in piedi, di fianco, sarebbe una striscia lungo la pancia
          const giu = lerp(lerp(0.42, 0.34, siede), 0.95, Math.max(z.d === vicina ? zs : 0, Math.max(1 - siede, posa.sporge ?? 0) * clamp((Math.abs(sinY) - 0.4) / 0.35)));
          const punta = (u: number) => lerp(Math.PI, pancia(u), Math.sqrt(clamp((u - giu) / 0.28)));
          zona(V, CORPO, giu, 1, punta, (u) => TAU - punta(u), 30, 14).colora(c, cr);
        }
        // di fianco l'interno della zampa vicina non si vede: senza questo, dove la zampa si piega ne spunta una scheggia chiara
        const coperto = clamp((dentro * sinY - 0.45) / 0.35);
        const orlo = (u: number) => dentro * (z.davanti ? lerp(0.35, 1.25, clamp(u / 0.42)) : 1.2);
        if (coperto < 1) zona(V, Z, z.davanti ? 0 : lerp(0.4, 0.72, siede), 0.96, orlo, (u) => lerp(dentro * 2.1, orlo(u), coperto), 16, 6).colora(c, cr);
        // gomiti e garretti più scuri: si vedono di fianco, sull'orlo di dietro
        const fianco = clamp((Math.abs(sinY) - 0.55) / 0.3);
        if (fianco > 0) {
          const e = V.pro(z.giunti[z.davanti ? 1 : 2]);
          c.fillStyle = M.scuro;
          c.globalAlpha = 0.5 * fianco;
          c.beginPath();
          c.ellipse(e[0] - Math.sign(sinY) * z.giunti[z.davanti ? 1 : 2][3] * 1.05 * s, e[1], 11 * s, 17 * s, 0, 0, TAU);
          c.fill();
          c.globalAlpha = 1;
        }
        strisce(V, Z, M.zampe[quale(z)].map(([P, l, k]) => [P.map(([u, a]) => [u, a * z.d]), l, k] as Striscia)).colora(c, M.striscia);
        const q = sfera(V, z.punta);
        c.fillStyle = mix(cr, lo ? lontano : pelo, 0.3);
        c.beginPath();
        c.ellipse(q[0], q[1] + 3 * s, q[2] * 1.08, q[2] * 0.92, 0, 0, TAU);
        c.fill();
        if (M.calce && z.davanti) {
          c.fillStyle = M.calce;
          c.beginPath();
          c.ellipse(q[0], q[1] + q[2] * 0.92, q[2] * 1.25, q[2] * 0.6, 0, 0, TAU);
          c.fill();
        }
      },
    };
    if (modo === "nasce") {
      const a = V.pro(z.giunti[0]);
      const g = V.pro(z.giunti[1]);
      const p = V.pro(z.giunti[3]);
      const alza = z.davanti && z.d === vicina ? zs : 0;
      const m = [lerp((g[0] + p[0]) / 2, g[0], alza), lerp((g[1] + p[1]) / 2, g[1] + 12 * s, alza)];
      const [da, al] = z.davanti ? [[lerp(a[0], m[0], 0.1), lerp(a[1], m[1], 0.1)], [lerp(a[0], m[0], 0.95), lerp(a[1], m[1], 0.95)]] : [[a[0], a[1] - 16 * s], [lerp(a[0], g[0], 0.55), lerp(a[1], Math.max(g[1], a[1] + 24 * s), 0.75)]];
      pezzoNascente(pn, F, o, da, al);
    } else pezzo(pn, F, o);
    const { punta, avanti } = z;
    if (V.verso(avanti) > -0.1)
      for (const k of [-0.5, 0, 0.48]) {
        const Q = [-0.2, 0.2, 0.62].map((v) => {
          const h = Math.sqrt(Math.max(0, 1 - k * k - v * v));
          const giu = [0, avanti[2], -avanti[1]];
          return V.pro([0, 1, 2].map((j) => punta[j] + (avanti[j] * h + giu[j] * v + (j === 0 ? k : 0)) * punta[3]));
        });
        tratto(c, Q, ow * 0.85, M.ink, [0.2, 0.5]);
      }
  };
  const davantiAlTronco = (z: Zampa) => (dorme > 0.5 ? V.pro(z.giunti[3])[2] > 20 * s : -z.d * sinY + cosY * (z.davanti ? 0.72 : -0.5) > 0.02);
  const fondo = (z: Zampa) => V.pro(z.giunti[3])[2];
  const ordine = [...zampe].sort((a, b) => fondo(a) - fondo(b));
  const sopra = ordine.filter(davantiAlTronco);

  // ---- il tronco
  const via = H.gira([0, 0, 1])[2] < -0.3 && cosY < 0;
  const pancia = (u: number) => lerp(3.0, 2.0, Math.pow(clamp((u - 0.1) / 0.9), 0.8));
  const tronco = (fino = 1, su = pn) => {
    const F = CORPO.sagoma(V, new Forma(), 0, fino);
    if (fino === 1) for (const [u, a, l] of [[0.93, 0, 7], [0.86, 0.6, 7], [0.86, -0.6, 7], [0.76, 2.9, 10], [0.7, -2.9, 10], [0.9, 1.5, 7], [0.9, -1.5, 7]])
      F.poli(ciuffo(V.pro, CORPO.pelle(u, a, 0.9), CORPO.fuori(u, a), CORPO.lungo(u).map((v) => -v), 11, l * (1 - bagnato * 0.8)));
    pezzo(su, F, {
      ...base,
      luce: [12 * s, -13 * s],
      deco: (c) => {
        zona(V, CORPO, 0.1, 1, pancia, (u) => TAU - pancia(u), 30, 14).colora(c, chiaro);
        strisce(V, CORPO, M.schiena).colora(c, M.striscia);
        for (const [u, a] of [[0.83, 2.9], [0.77, 3.4], [0.7, 2.85], [0.65, 3.3], [0.3, -1.3], [0.36, 1.2], [0.5, -1.1], [0.55, 1.4]])
          if (V.verso(CORPO.fuori(u, a)) > 0.2) tratto(c, [[u + 0.012, a - 0.16], [u - 0.02, a], [u + 0.008, a + 0.14]].map(([p, q]) => V.pro(CORPO.pelle(p, q, 1.01))), ow * 0.8, "rgba(120,92,64,.5)");
        if (via) return; // la testa è di là: niente ombra sul dorso
        c.save();
        c.globalCompositeOperation = "multiply";
        c.fillStyle = "rgba(172,140,132,.55)";
        c.beginPath();
        const q = H.pro([0, 0, 0]);
        c.ellipse(q[0] - 5 * s * pn.luce.lato, q[1] + 14 * s, 88 * NS, 88 * NS, 0, 0, TAU);
        c.fill();
        c.restore();
      },
    });
  };

  const bassa = dorme > 0.5 || (posa.collo ?? 0) < -0.4;
  const dietro = bassa && nuca[2] - V.pro(T[2])[2] < -52 * s;
  if (dietro) testaFelina(pn, H, posa, M, { pelo, chiaro }, t);
  coda(0, nC, false);
  for (const z of ordine) if (!davantiAlTronco(z)) zampa(z, "lontana");
  for (const z of sopra) zampa(z, "dietro");
  tronco();
  const inAria = (z: Zampa) => zs > 0.2 && z.davanti && z.d === vicina;
  for (const z of sopra.filter((z) => !z.davanti)) zampa(z, "nasce");
  for (const z of sopra.filter((z) => z.davanti && !inAria(z))) zampa(z, "nasce");
  if (sopra.length && M.schiena.length) {
    c.save();
    c.clip(CORPO.sagoma(V).p);
    strisce(V, CORPO, M.schiena).colora(c, M.striscia);
    c.restore();
  }
  M.addosso?.(pn, V, CORPO, posa, t);
  if (!dietro) {
    const sagoma = testaFelina(pn, H, posa, M, { pelo, chiaro }, t);
    // di spalle la groppa sta davanti alla testa
    if (via && dorme < 0.5) oltreIlDorso(pn, sagoma, (su) => tronco(0.58, su));
  }
  for (const [da, a] of davantiCoda) coda(da, a, true);
  for (const z of zampe.filter(inAria)) zampa(z, zampaA && V.pro(z.giunti[0])[2] < 0 && cosY < 0 ? "dietro" : "nasce");
}

function testaFelina(pn: Penna, H: Terna, posa: PosaFelino, M: MantoFelino, K: { pelo: string; chiaro: string }, t: number): Forma {
  const { c, w: ow } = pn;
  const { gx = 0, gy = 0, bocca = 0, orecchie = [0, 0], rabbia = 0, felice = 0, sorpresa = 0, dorme = 0, triste = 0, bagnato = 0 } = posa;
  const sorriso = (posa.sorriso ?? 0.08) - 0.75 * triste;
  const chiuso = Math.max(posa.chiuso ?? 0, dorme > 0.6 ? 1 : 0, M.calma * (1 - sorpresa));
  const s = H.s;
  const pro = (p: P) => H.pro(p);
  const vede = (n: P) => H.gira(n)[2];
  const h = (q: P) => palla(H, q, q[3]);
  const guarda = vede([0, 0, 1]);
  const giro = Math.atan2(H.gira([0, 0, 1])[0], guarda);
  const lon = Math.sin(giro) < 0 ? -1 : 1;

  // ---- orecchie tonde, l'orlo scuro
  const orecchio = (d: number) => {
    const gi = orecchie[d < 0 ? 0 : 1] + 0.3 * triste;
    const [a, b, z] = [d * (62 + gi * 10), -74 + gi * 24, -16 - gi * 8];
    const dentro = vede([d * 0.4, 0, 1]) > 0.05;
    const F = new Forma().gusci([h([a - d * 8, b + 16, z + 4, 28]), h([a, b, z, 28])]);
    pezzo(pn, F, { base: dentro ? K.pelo : M.scuro, w: ow, ink: M.ink, luce: [5 * s, -6 * s], deco: (c) => {
      const q = h([a - d * 2, b + 6, z + 18, 19]);
      c.beginPath();
      c.arc(q[0], q[1], q[2], 0, TAU);
      if (!dentro) return;
      c.fillStyle = "#d3a189";
      c.fill();
      for (let i = 0; i < 4; i++) tratto(c, [pro([a - d * 18, b + 22 - i * 3, z + 22]), pro([a - d * (12 - i * 2), b + 10 - i * 3, z + 24]), pro([a - d * (3 - i * 4), b + 2 - i * 2, z + 22])], 8 * s, K.chiaro, [1, 0]);
    } });
  };
  const nasce = (d: number) => vede([d * 0.9, -0.3, -0.45]) > 0.28;
  for (const d of [lon, -lon]) if (!nasce(d)) orecchio(d);

  const F = new Forma();
  if (bocca > 0.05) F.gusci([h([0, 58 + bocca * 20, 74, 25]), h([0, 42, 44, 44])]);
  F.gusci(CRANIO.sfere.slice(0, 5).map(h)).gusci([[0, -6, 0, 66] as P, ...CRANIO.sfere.slice(5)].map(h));
  for (const d of [-1, 1])
    for (const [a, b, z, l, an] of [[88, 14, -8, 13, 0.5], [84, 38, -4, 17, 0.75], [68, 60, 0, 17, 1.0]])
      F.poli(ciuffo(pro, [d * a, b, z], [d * Math.cos(an - 0.3), Math.sin(an - 0.3), -0.15], [-d * Math.sin(an) * 0.3, 0.8, -0.1], 17, l * (1 - bagnato * 0.6)));
  // oltre il profilo il naso e la bocca spuntano da dietro il muso: prima loro, poi la testa
  const oltre = guarda < -0.05;
  const musetto = () => {

    // ---- bocca e naso
    const ya = 53;
    if (bocca > 0.05) {
      const mo = bocca * 30;
      pezzo(pn, new Forma().poli(curva([[-28, ya + 3, 104], [-12, ya + 6, 118], [0, ya, 123], [12, ya + 6, 118], [28, ya + 3, 104], [14, ya + 8 + mo, 106], [-14, ya + 8 + mo, 106]].map(pro), 7, true)), { base: "#6a2f2c", w: ow * 0.8, ink: M.ink, forza: 0, deco: (c) => {
        const l = pro([0, ya + 16 + mo, 100]);
        c.fillStyle = "#d9857a";
        c.beginPath();
        c.ellipse(l[0], l[1], 20 * s, 13 * s, 0, 0, TAU);
        c.fill();
      } });
    }
    for (const d of Math.abs(giro) > 1.0 ? [-lon] : [-1, 1]) tratto(c, [[0, ya - 3, 126], [d * 12, ya + 5, 122], [d * 26, ya + 5, 112], [d * 40, ya - 2 - sorriso * 14, 94]].map(pro), ow * 1.6, M.ink, [0.9, 0.1]);
    tratto(c, [[0, 34, 127], [0, 43, 127], [0, ya - 2, 126]].map(pro), ow * 1.2, M.ink, [0.6, 0.6]);
    pezzo(pn, new Forma().gusci([[-13, 18, 120, 7], [13, 18, 120, 7], [0, 15, 123, 6.5], [0, 31, 126, 5.5]].map(h)), { base: M.naso, w: ow * 0.8, ink: M.ink, luce: [2 * s, -4 * s] });
  };
  if (oltre) musetto();
  pezzo(pn, F, {
    base: K.pelo, w: ow, ink: M.ink, luce: [13 * s, -13 * s], ombra: "rgb(200,168,162)",
    deco: (c) => {
      CRANIO.sotto(H, BORDO, 76).colora(c, K.chiaro);
      if (guarda > -0.45)
        for (const d of [-1, 1])
          if (vede([d * 0.5, -0.3, 0.8]) > 0.05) {
            c.fillStyle = K.chiaro;
            c.globalAlpha = 0.72;
            c.beginPath();
            curva([[d * 20, -22, 84], [d * 30, -46, 72], [d * 54, -46, 60], [d * 72, -22, 48], [d * 60, 8, 60], [d * 34, 12, 80]].map(pro), 7, true).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
            c.fill();
            c.globalAlpha = 1;
          }
      CRANIO.righe(H, M.righe).colora(c, M.striscia, 0.6);
      if (guarda > 0)
        for (const d of [-1, 1]) {
          if (vede([d * 0.7, 0, 0.7]) < 0.12) continue;
          // la canna del naso, lunga, da grande
          tratto(c, [[d * 17, -18, 84], [d * 15, 4, 102], [d * 19, 18, 112]].map(pro), ow * 0.9, "rgba(104,72,46,.5)");
          for (const [a, b] of [[26, 38], [36, 42], [29, 48], [39, 50]]) {
            const p = pro([d * a, b, 116 - a * 0.34]);
            c.fillStyle = "rgba(52,38,28,.65)";
            c.beginPath();
            c.arc(p[0], p[1], 2.1 * s, 0, TAU);
            c.fill();
          }
        }
    },
  });
  for (const d of [lon, -lon]) if (nasce(d)) orecchio(d);
  if (!oltre) musetto();
  else if (vede([-lon * 0.7, 0, 0.7]) > 0.2) tratto(c, [[-lon * 12, 58, 122], [-lon * 26, 58, 112], [-lon * 40, 51 - sorriso * 14, 94]].map(pro), ow * 1.6, M.ink, [0.1, 0.1]);

  // ---- gli occhi: meno grandi di quelli di Zara, da adulti
  for (const d of [lon, -lon]) {
    const a = 0.56;
    const k = 1 + sorpresa * 0.12;
    occhio(pn, H, [d * 41, -14, 66], [Math.cos(a) * 21.5 * k, d * lerp(-5, 4, triste), -d * Math.sin(a) * 21.5 * k], [d * 2, 18.5 * k, 5], {
      chiuso: Math.max(chiuso, voltaOcchio(vede, d, a)), gx, gy, iride: M.iride, iride2: M.iride2, pup: posa.pup ?? M.pup, pelle: K.pelo, ink: "#231a14", w: ow * 1.12, rabbia: rabbia - 1.1 * triste, felice, sotto: felice * 0.4 + 0.08, irr: 0.92,
    });
  }
  M.segni?.(c, H, ow, vede);
  for (const d of [-1, 1]) {
    if (vede([d * 0.6, 0, 0.8]) < 0) continue;
    for (const [b, e, k] of [[40, 32, 0], [46, 52, 1], [51, 70, 2]]) tratto(c, [[d * 34, b, 104], [d * 72, (b + e) / 2 - 3, 96], [d * 112, e + Math.sin(t * 2 + k) * 2 + bagnato * 16, 72]].map(pro), ow * 0.55, "rgba(255,252,244,.9)", [0.9, 0]);
  }
  return F;
}
