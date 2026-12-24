// cartoni/cel/cast/orso/corpo.ts — il corpo tozzo: una schiena sola, quattro zampe, a terra o ritto.
//
// Lo usano l'orso, il tasso, il capocava, i ricci, Sòrcio e Fagotto. Ogni animale è una `Razza`:
// le misure delle ossa, e quello che si dipinge sopra. Le zampe nascono dalla schiena (niente
// cuciture) e quelle davanti arrivano dove dice la posa (`mani`), così nodi, sacche e fasce si
// toccano davvero. Spazio del corpo: x la sua sinistra, y in giù (0 = terra), z avanti.

import type { Appoggio, Penna, Posto } from "../../motore/contratti";
import { Forma, type Pezzo, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, type Terna, clamp, curva, lerp, mix, palla, terna } from "../../motore/numeri";
import { affiora as sale, cambio, daOcchio, passa, ternaNelSet, velo } from "../../motore/passaggio";
import { Cranio, dueOssa } from "../lince/cranio";
import { attacca, coda, esce, oltreIlDorso, spallaInVista, voltaOcchio } from "../../attrezzi/corpo/attacchi";
import { Tubo, type Vista, pezzoNascente, sfera, vista } from "../../attrezzi/corpo/pelle";
import { piede } from "../zara/scheletro";
import type { PosaTozzo } from "./posa";

/** Quello che serve a chi dipinge: le ossa di adesso e i ferri. */
export interface Banco {
  pn: Penna;
  /** lo spessore dell'inchiostro */
  w: number;
  s: number;
  t: number;
  V: Vista;
  CORPO: Tubo;
  /** 0 a quattro zampe … 1 ritto */
  k: number;
  posa: PosaTozzo;
  H: Terna;
  h(a: number, b: number, z: number, r: number): number[];
  pro(p: P): number[];
  /** quanto una direzione della testa guarda verso di noi */
  vede(p: P): number;
  /** dove sono adesso le zampe davanti [destra, sinistra], nello spazio del corpo */
  mani: readonly number[][];
}
interface Arto {
  /** distanza dal mezzo e scarto dall'anello della schiena, a terra e da ritto */
  attacco: readonly [P, P];
  /** dove poggia il piede, a terra e da ritto */
  piede: readonly [P, P];
  /** le due ossa */
  ossa: readonly [number, number];
  /** raggi: attacco, ginocchio, caviglia, piede */
  r: P;
}
export interface Razza {
  pelo: string;
  /** zampe e coda, se diverse dal pelo */
  zampe?: string;
  ink: string;
  /** groppa, fianchi, vita, costole, petto, collo, nuca: [x,y,z,r] */
  quattro: readonly P[];
  ritta: readonly P[];
  dietro: Arto;
  davanti: Arto;
  /** le mani a riposo, da ritto: [x (per lato), y, z] */
  riposo: P;
  /** la strada del piede in un passo, e quanto si alza */
  falcata: number;
  alza: number;
  /** unghie: colore e lunghezza */
  unghie?: readonly [string, number];
  /** quale unghia è spezzata: [zampa (0 destra, 1 sinistra), dito] */
  spezzata?: readonly [number, number];
  /** punti della coda dalla groppa, col raggio; e i suoi decori */
  coda?(b: Pick<Banco, "k" | "t" | "posa">, va: number): readonly P[];
  dipingiCoda?(c: CanvasRenderingContext2D, T: Tubo, b: Banco): void;
  /** aggiunge pelo o aculei alla sagoma del tronco, e ci dipinge sopra */
  sagoma?(F: Forma, b: Banco): void;
  dipingi?(c: CanvasRenderingContext2D, b: Banco): void;
  /** sopra il tronco e sotto le zampe davanti; sopra tutto */
  addosso?(b: Banco, spalle: boolean): void;
  sopra?(b: Banco): void;
  /** polsini, calce, cordoncini: dentro la zampa davanti; gomito e mano nello spazio del corpo */
  dipingiZampa?(c: CanvasRenderingContext2D, b: Banco, i: number, gomito: P, mano: P): void;
  testa: {
    /** le sfere: prima il cranio con le guance (`larghe`), poi il muso */
    cranio: Cranio;
    larghe: number;
    scala: number;
    /** dalla nuca al centro della testa, a terra e da ritto */
    su: readonly [P, P];
    /** l'orecchio: dove, quanto grande; `giu` 0…1 */
    orecchio(b: Banco, d: number, giu: number, quanto?: number): void;
    /** sul set, passando davanti al cranio l'orecchio cresce dalla punta (`quanto` 0…1) invece di sfumare */
    cresce?: boolean;
    sagoma?(F: Forma, b: Banco): void;
    dipingi(c: CanvasRenderingContext2D, b: Banco): void;
    /** bocca e naso: quota, profondità, larghezza */
    bocca: { y: number; z: number; l: number };
    naso: { y: number; z: number; r: number; col: string };
    occhio: { x: number; y: number; z: number; r: number; a: number; iride: string; iride2: string; pup: number; calma: number; pelle: string; irr?: number };
    sopra?(b: Banco): void;
  };
}

export const punta = (p: P, v: P, l: number): number[] => p.map((q, j) => (j < 3 ? q + v[j] * l : q));

const LATI = [-1, 1] as const;
/** Dove posano le zampe (nel corpo; la terra è y = 0): [la destra, la sinistra]. */
function dovePosa(posa: PosaTozzo, M: Razza): Record<"davanti" | "dietro", number[][]> {
  const { mani, opera = 1, ampiezza = 1, passo = 0 } = posa;
  const k = clamp(posa.ritta ?? 1);
  const va = passo ? clamp(ampiezza) : 0;
  const fase = passo / TAU;
  /** dove la vuole il terreno (`piante`) */
  const posata = (q: number[], z: "a" | "d", d: number): number[] => {
    const v = posa.piante?.[`${z}${d > 0 ? "s" : "d"}`];
    return v ? [q[0] + v[0], q[1] + v[1], q[2] + v[2]] : q;
  };
  return {
    davanti: LATI.map((d, i) => {
      const pf = piede(fase + (d < 0 ? 0.5 : 0) + 0.18, 0.62, M.falcata, M.alza);
      const [T] = M.davanti.piede;
      const terra = [T[0] * d, T[1] + pf.y * va, T[2] + pf.z * va];
      const riposo = [M.riposo[0] * d + Math.sin(TAU * fase) * 4 * va, M.riposo[1], M.riposo[2] - (piede(fase + (d < 0 ? 0.5 : 0), 0.5, 30, 0).z || 0) * va];
      const m = mani?.[i];
      const r = m ? riposo.map((v, j) => lerp(v, m[j], opera)) : riposo;
      return posata(r.map((v, j) => lerp(terra[j], v, k)), "a", d);
    }),
    dietro: LATI.map((d) => {
      const f0 = piede(fase + (d < 0 ? 0 : 0.5), 0.62, M.falcata * lerp(1, 0.5, k), M.alza * lerp(1, 0.7, k));
      const A = M.dietro.piede;
      const p = [0, 1, 2].map((j) => lerp(A[0][j], A[1][j], k) * (j ? 1 : d));
      return posata([p[0], p[1] + f0.y * va, p[2] + f0.z * va], "d", d);
    }),
  };
}
/** Il corpo a quattro zampe in catene di palle [x, y, z, raggio], per chi ne vuole l'ombra: la schiena, la testa col muso, le zampe. */
export function ossaTozzo(posa: PosaTozzo, M: Razza): number[][][] {
  const { collo = 0, testaYaw = 0, yaw = 0 } = posa;
  const alto = Math.abs(M.quattro[4][1]);
  const T = M.quattro.map((q, i) => [q[0], q[1] - (i >= 5 ? collo * alto * (i - 4) * (collo > 0 ? 0.1 : 0.17) : 0), q[2], q[3]]);
  const [n, a, k] = [T[6], testaYaw - yaw, M.testa.scala];
  const testa = M.testa.cranio.sfere.slice(0, 5).map(([x, y, z, r]) => [n[0] + (x * Math.cos(a) + (z + 22) * Math.sin(a)) * k, n[1] + (y - 20) * k, n[2] + (-x * Math.sin(a) + (z + 22) * Math.cos(a)) * k, r * k]);
  const P = dovePosa({ ...posa, ritta: 0 }, M);
  return [T, testa, ...(["davanti", "dietro"] as const).flatMap((quali) => P[quali].map((p, i) => {
    const [A, v] = [M[quali], T[quali === "davanti" ? 4 : 1]];
    const da = [v[0] + LATI[i] * A.attacco[0][0], v[1] + A.attacco[0][1], v[2] + A.attacco[0][2]];
    return [[...da, A.r[0]], [...da.map((q, j) => lerp(q, p[j], 0.5)), A.r[1]], [...p.slice(0, 3), A.r[3]]];
  }))];
}
/** Dove tocca terra un tozzo: le zampe che posano, e il sedere da ritto. Per gli `appoggi.ts`. */
export function appoggiTozzo({ x, y, s }: Posto, posa: PosaTozzo, M: Razza): Appoggio[] {
  const V = vista(x, y, s, posa.yaw ?? 0.6);
  const k = clamp(posa.ritta ?? 1);
  const P = dovePosa(posa, M);
  const out: Appoggio[] = (["davanti", "dietro"] as const).flatMap((quali) => P[quali].map((p, i) => {
    const r = M[quali].r[3];
    const [a, b] = M[quali].piede;
    const posata = quali === "dietro" ? lerp(a[1], b[1], k) : lerp(a[1], -r, k);
    const suola = Math.max(0, posata + r * 0.95);
    const q = V.pro([p[0], suola, p[2] + r * 0.6]);
    return { zampa: `${quali === "davanti" ? "a" : "d"}${LATI[i] > 0 ? "s" : "d"}`, x: q[0], y: q[1], r: r * 1.5 * q[3], carico: clamp(1 - Math.max(0, posata - p[1] - 2) / 14), alta: (posata - p[1]) * q[3] };
  }));
  const [, gy, gz, gr] = M.ritta[0];
  if (k > 0.5 && -gy < gr + 8) {
    const q = V.pro([0, 0, gz]);
    out.push({ x: q[0], y: q[1], r: gr * q[3], carico: 0.8 * (2 * k - 1) });
  }
  return out;
}


export function tozzo(pn: Penna, { x, y, s, t }: Posto, posa: PosaTozzo, M: Razza): void {
  const { c } = pn;
  const w = pn.w * 0.94;
  const { yaw = 0.6, testaYaw = yaw * 0.85, testaPitch = 0, testaRoll = 0, chiuso = 0, gx = 0, gy = 0, bocca = 0, sorriso = 0.15, felice = 0, orecchie = [0, 0], resp = 0, passo = 0 } = posa;
  const { china = 0, mani, collo = 0, triste = 0, rabbia = 0, sorpresa = 0, ampiezza = 1, bagnato = 0 } = posa;
  const k = clamp(posa.ritta ?? 1);
  const va = passo ? clamp(ampiezza) : 0;
  const fase = passo / TAU;
  // sul set la camera sta in un punto vero: gli angoli che contano sono quelli da cui la si vede, e niente cambia posto di colpo
  const { occhio: set } = posa;
  const V = vista(x, y, s, yaw, set);
  const scarto = daOcchio(set).yaw;
  const testaVista = testaYaw + scarto;
  const pelo = mix(M.pelo, "#40352c", 0.3 * bagnato);
  const zampePelo = mix(M.zampe ?? M.pelo, "#40352c", 0.3 * bagnato);
  const base: Pezzo = { base: pelo, w, ink: M.ink, ombra: "rgb(180,154,160)" };
  const cosY = Math.cos(yaw + scarto);
  const sinY = Math.sin(yaw + scarto);

  // ---- la schiena
  const ossa = M.ritta.map((q, i) => {
    const p = q.map((v, j) => lerp(M.quattro[i][j], v, k));
    const u = i / 6;
    const alto = Math.abs(M.quattro[4][1]);
    // va: dondola di lato, e sale e scende due volte per ciclo
    p[0] += Math.sin(TAU * fase - u * 3 * (1 - k)) * alto * lerp(0.045, 0.1 * u, k) * va;
    p[1] += Math.cos(2 * TAU * (fase - 0.06)) * alto * lerp(0.022, 0.035, k) * va;
    if (china && i >= 2) {
      const [, py, pz] = M.ritta[1];
      const a = china * k * lerp(0.6, 1, u);
      const [dy, dz] = [p[1] - py, p[2] - pz];
      p[1] = py + dy * Math.cos(a) + dz * Math.sin(a);
      p[2] = pz - dy * Math.sin(a) + dz * Math.cos(a);
    }
    if (i >= 5 && collo) p[1] -= collo * (1 - k) * alto * (i - 4) * (collo > 0 ? 0.1 : 0.17);
    if (i > 1 && i < 5) p[3] *= 1 + resp * 0.014;
    return p;
  });
  const CORPO = new Tubo(ossa, [0, lerp(-1, -0.5, k), lerp(-0.2, -1, k)]);
  const nuca = V.pro(ossa[6]);
  const fondo = (p: P) => V.pro(p)[2] / s;

  // ---- la testa: gira attorno alla nuca
  const NS = s * M.testa.scala;
  const o = { yaw: testaYaw, pitch: testaPitch + 0.12 * triste, roll: testaRoll, s: NS };
  const su = terna([0, 0, 0], o).gira(M.testa.su[0].map((v, j) => lerp(v, M.testa.su[1][j], k)));
  const girata = terna([0, 0, 0], { yaw }).gira(ossa[6]);
  const H = set ? ternaNelSet(set, { x, y, s }, su.map((v, j) => girata[j] + v * M.testa.scala), o, M.testa.scala) : terna([nuca[0] + su[0] * NS, nuca[1] + su[1] * NS, nuca[2] + su[2] * NS], o);
  const h = (a: number, b: number, z: number, r: number) => palla(H, [a, b, z], r);
  const pro = (p: P) => H.pro(p);
  const vede = (p: P) => H.gira(p)[2];

  // ---- dove vanno le zampe davanti
  const { davanti: dove, dietro } = dovePosa(posa, M);
  const B: Banco = { pn, w, s, t, V, CORPO, k, posa, H, h, pro, vede, mani: dove };
  const pezzi: { z: number; fai: () => void }[] = [];

  // ---- la coda
  if (M.coda) {
    const G = ossa[0];
    const C = M.coda(B, va).map((q) => [G[0] + q[0], G[1] + q[1], G[2] + q[2], q[3]]);
    // la coda che striscia non entra nella terra
    for (const q of C) q[1] = Math.min(q[1], -q[3]);
    const T = new Tubo(C, [0, -0.6, 1], 6);
    const zc = fondo(C[Math.min(2, C.length - 1)]) - 8;
    const laCoda = coda(pn, V, CORPO.C, T.C, { ...base, luce: [5 * s, -6 * s], deco: (c) => M.dipingiCoda?.(c, T, B) });
    pezzi.push({ z: Math.min(-1, zc), fai: laCoda.sotto });
    if (zc > 0) pezzi.push({ z: zc, fai: laCoda.sopra });
  }

  // ---- un piede con le dita
  const zampone = (F: Forma, p: P, n: readonly number[], r: number) => {
    F.gusci([sfera(V, [...p.slice(0, 3), r]), sfera(V, [...punta(p, n, r * 0.75).slice(0, 3), r * 0.92])]);
    for (const q of [-0.62, 0, 0.62]) F.gusci([sfera(V, [...dito(p, n, r, q).slice(0, 3), r * 0.42])]);
  };
  const dito = (p: P, n: readonly number[], r: number, q: number) => {
    const lato = Math.hypot(n[0], n[2]) || 1;
    const avanti = r * (1.42 - 0.3 * q * q);
    return [p[0] + n[0] * avanti + (n[2] / lato) * q * r, p[1] + n[1] * avanti + r * 0.3 * (1 - Math.abs(n[1])), p[2] + n[2] * avanti - (n[0] / lato) * q * r];
  };
  const unghiate = (c: CanvasRenderingContext2D, p: P, n: readonly number[], r: number, quale: number) => {
    if (V.verso([n[0], n[1] * 0.4, n[2]]) < -0.25) return;
    for (const [j, q] of [-0.62, 0, 0.62].entries()) {
      const a = dito(p, n, r, q);
      if (M.unghie) {
        const rotta = M.spezzata && M.spezzata[0] === quale && M.spezzata[1] === j;
        const l = M.unghie[1] * (rotta ? 0.35 : 1);
        const A = V.pro(punta(a, n, r * 0.25));
        const Z = V.pro([a[0] + n[0] * (r * 0.25 + l), a[1] + n[1] * l + l * 0.42, a[2] + n[2] * (r * 0.25 + l)]);
        tratto(c, [A, [(A[0] + Z[0]) / 2, (A[1] + Z[1]) / 2 - l * 0.12 * s], Z], r * 0.36 * s, M.ink, [1, rotta ? 0.9 : 0.05]);
        tratto(c, [A, [(A[0] + Z[0]) / 2, (A[1] + Z[1]) / 2 - l * 0.12 * s], Z], r * 0.36 * s - w * 0.9, M.unghie[0], [1, rotta ? 0.9 : 0.05]);
      }
      if (j < 2) {
        const e = [0, 1, 2].map((m) => (a[m] + dito(p, n, r, q + 0.62)[m]) / 2);
        tratto(c, [V.pro([e[0] - n[0] * r * 0.6, e[1] - n[1] * r * 0.6 - r * 0.45, e[2] - n[2] * r * 0.6]), V.pro([e[0], e[1] - r * 0.1, e[2]]), V.pro([e[0] + n[0] * r * 0.4, e[1] + r * 0.2, e[2] + n[2] * r * 0.4])], w * 0.8, M.ink, [0.2, 0.6]);
      }
    }
  };

  // ---- le zampe
  const spalle: number[][] = [];
  const zampa = (dav: boolean, i: number) => {
    const d = LATI[i];
    const A = dav ? M.davanti : M.dietro;
    const anello = ossa[dav ? 4 : 1];
    const at = A.attacco[0].map((v, j) => lerp(v, A.attacco[1][j], k));
    const a = [anello[0] + d * at[0], anello[1] + at[1], anello[2] + at[2]];
    const p = dav ? dove[i] : dietro[i];
    let nd: number[];
    const verso = dav ? [d * lerp(0.15, 0.85, k), lerp(0, 0.7, k), lerp(-1, -0.3, k)] : [d * lerp(0.1, 0.5, k), lerp(-0.1, -0.7, k), 1];
    const g = dueOssa(a, p, A.ossa[0], A.ossa[1], verso);
    if (dav && k > 0.5) {
      // la mano continua l'avambraccio
      const v = [0, 1, 2].map((j) => p[j] - g[j]);
      const l = Math.hypot(...v) || 1;
      // e quando poggia a terra si piega avanti
      const terra = clamp((p[1] + 44) / 22);
      nd = v.map((q, j) => lerp(q / l, [d * 0.12, 0, 0.99][j], terra));
    } else nd = [d * 0.12, 0, 0.99];
    const R = A.r;
    // sta davanti al tronco? conta il lato; da ritto, conta dov'è la mano
    const lato = -d * sinY + cosY * (dav ? 0.7 : -0.5);
    /** quanto sta dalla nostra parte del tronco, 0…1: sul set ci passa in qualche grado */
    const qua = set && k <= 0.5 ? cambio(lato, -0.06, 0.1, 0.02, set) : 1;
    const vicina = set && k <= 0.5 ? qua > 0 : k > 0.5 ? (dav ? Math.max(fondo(p), fondo(g)) > -6 : cosY > -0.15 || lato > 0.4) : lato > 0.02;
    const col = vicina ? pelo : mix(pelo, "#1f1712", 0.24);
    const sotto = mix(pelo, "#1f1712", 0.24 * (1 - qua));
    const calza = M.zampe ? (vicina ? zampePelo : mix(zampePelo, "#1f1712", 0.24)) : null;
    const ultima = [0, 1, 2].map((j) => lerp(g[j], p[j], 0.82));
    const spina = Array.from({ length: 19 }, (_, j) => (j < 9 ? [...a, R[0]].map((v, m) => lerp(v, [...g, R[1]][m], j / 9)) : [...g, R[1]].map((v, m) => lerp(v, [...ultima, R[2]][m], (j - 9) / 9))));
    const attacco = attacca(V, CORPO.C, spina);
    // la zampa davanti piantata a terra è una colonna del petto: affiora sempre dalla pelle
    const affiora = attacco.nasce || (dav && p[1] > -40);
    if (vicina && affiora) spalle.push([...a, R[0]]);
    const fai = (nasce: boolean, su = pn) => () => {
      const pn = su;
      const F = new Forma().catena([sfera(V, [...a, R[0]]), sfera(V, [...g, R[1]]), sfera(V, [...ultima, R[2]])]);
      zampone(F, p, nd, R[3]);
      const pezzoZampa: Pezzo = {
        ...base,
        base: nasce ? col : vicina ? sotto : col,
        luce: [R[1] * 0.32 * s, -R[1] * 0.36 * s],
        deco: (c) => {
          if (calza) {
            // la calza: l'altro colore comincia sotto la spalla, a ciuffetti
            const [q, e] = [V.pro(a), V.pro(g)];
            const lungo = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1;
            const u = lungo > R[0] * 0.5 * s ? [(e[0] - q[0]) / lungo, (e[1] - q[1]) / lungo] : [0, 1];
            const r = R[0] * s;
            const da = lerp(q[0], e[0], 0.45);
            const db = lerp(q[1], e[1], 0.45);
            const orlo = [-1.5, -1.05, -0.65, -0.25, 0.2, 0.6, 1.05, 1.5].map((m, j) => [da - u[1] * m * r + u[0] * (j % 2 ? 0.16 : -0.14) * r, db + u[0] * m * r + u[1] * (j % 2 ? 0.16 : -0.14) * r]);
            const v = lungo > R[0] * 0.5 * s ? u : [0, 1];
            c.fillStyle = calza;
            c.beginPath();
            [...orlo, [da - u[1] * 9 * r + v[0] * 12 * r, db + u[0] * 9 * r + v[1] * 12 * r], [da + u[1] * 9 * r + v[0] * 12 * r, db - u[0] * 9 * r + v[1] * 12 * r]].forEach((m, j) => (j ? c.lineTo(m[0], m[1]) : c.moveTo(m[0], m[1])));
            c.fill();
          }
          if (dav) M.dipingiZampa?.(c, B, i, g, p);
        },
      };
      if (nasce && !affiora) {
        // la radice sta dietro il corpo: se ne vede solo quello che gira davanti
        if (attacco.sopra) zampone(attacco.sopra, p, nd, R[3]);
        esce(pn, attacco, pezzoZampa);
      } else if (nasce) {
        const q = V.pro(a);
        const m = V.pro(g);
        const e = V.pro(p);
        const via = Math.hypot(m[0] - q[0], m[1] - q[1]) > R[0] * 0.8 * s ? m : [lerp(m[0], e[0], 0.5), lerp(m[1], e[1], 0.5)];
        const l = Math.hypot(via[0] - q[0], via[1] - q[1]) || 1;
        const u = [(via[0] - q[0]) / l, (via[1] - q[1]) / l];
        pezzoNascente(pn, F, pezzoZampa, [q[0] - u[0] * R[0] * 0.5 * s, q[1] - u[1] * R[0] * 0.5 * s], [q[0] + u[0] * R[0] * 0.95 * s, q[1] + u[1] * R[0] * 0.95 * s]);
      } else pezzo(pn, F, pezzoZampa);
      unghiate(pn.c, p, nd, R[3], dav ? i : -1);
    };
    const z = fondo(p) * 0.05;
    if (vicina) {
      // sotto il tronco c'è già la zampa intera: quello che sporge ha il suo contorno
      pezzi.push({ z: -40 + z, fai: fai(false) });
      // una zampa che lavora sul petto passa davanti a tutto quello che c'è sulle spalle
      const lavora = dav && k > 0.5 && !!mani?.[i] && p[1] < ossa[4][1] + ossa[4][3];
      pezzi.push({ z: (dav ? (lavora ? 76 : 60) : 30) + z, fai: () => velo(pn, qua, (su) => fai(true, su)()) });
    } else pezzi.push({ z: -60 + z, fai: fai(false) });
  };
  for (const i of [0, 1]) {
    zampa(false, i);
    zampa(true, i);
  }

  // ---- il tronco
  const tronco = (fino = 1, su = pn) => {
      const F = CORPO.sagoma(V, new Forma(), 0, fino);
      M.sagoma?.(F, B);
      const r = ossa[3][3] * s;
      pezzo(su, F, {
        ...base,
        luce: [r * 0.26, -r * 0.27],
        deco: (c) => {
          M.dipingi?.(c, B);
          // attorno a spalle e anche il pelo torna del suo colore: la zampa affiora da lì
          c.fillStyle = pelo;
          for (const q of spalle) {
            const [x, y, r] = spallaInVista(V, CORPO.C, q);
            c.beginPath();
            c.arc(x, y, r, 0, TAU);
            c.fill();
          }
          // l'ombra della testa sul collo
          c.save();
          c.globalCompositeOperation = "multiply";
          c.fillStyle = "rgba(160,130,126,.55)";
          // di spalle la testa non fa ombra sulla schiena
          c.globalAlpha = clamp(Math.cos(testaVista) + 0.6);
          c.beginPath();
          const q = H.pro([0, 0, 0]);
          const R = 58 * NS;
          c.ellipse(q[0] - 4 * s * pn.luce.lato, q[1] + R * 0.2, R, R, 0, 0, TAU);
          if (fino === 1) c.fill();
          c.restore();
        },
      });
  };
  pezzi.push({ z: 0, fai: () => tronco() });
  const diSpalle = !set && vede([0, 0, 1]) < -0.35 && cosY < 0 && k < 0.5 && collo > -0.3 && china <= 0.5;
  let sagomaTesta: Forma | null = null;
  if (diSpalle) pezzi.push({ z: 0.3, fai: () => oltreIlDorso(pn, sagomaTesta, (su) => tronco(0.58, su)) });
  // quello che porta passa sotto le zampe davanti, ma sopra le spalle
  if (M.addosso) pezzi.push({ z: 45, fai: () => M.addosso!(B, false) }, { z: diSpalle ? 0.1 : 70, fai: () => M.addosso!(B, true) });

  // ---- la testa
  const lon = Math.sin(testaVista) < 0 ? -1 : 1;
  pezzi.push({
    z: diSpalle ? 0.2 : vede([0, 0, 1]) < -0.35 && (k < 0.5 || collo < -0.3 || china > 0.5) ? -80 : k > 0.5 && dove.some((p) => V.pro(p)[1] < H.pro([0, 40, 0])[1] && fondo(p) > 0) ? 58 : 90,
    fai: () => {
      const T = M.testa;
      const orecchio = (d: number, su = pn, quanto = 1) => T.orecchio(su === pn ? B : { ...B, pn: su }, d, orecchie[d < 0 ? 0 : 1] + 0.35 * triste, quanto);
      const avanti = (d: number) => passa(cambio(vede([d * 0.9, -0.2, -0.4]), 0.08, 0.32, 0.2, set));
      for (const d of [lon, -lon]) if (avanti(d).dietro) orecchio(d);
      const S = T.cranio.sfere;
      const F = new Forma();
      const sf = (Q: readonly P[]) => F.gusci(Q.map(([a, b, z, r]) => h(a, b, z, r)));
      if (bocca > 0.05) F.gusci([h(0, T.bocca.y + bocca * T.bocca.l * 0.5, T.bocca.z - 22, T.bocca.l * 0.62), h(0, T.bocca.y - 4, T.bocca.z - 48, T.bocca.l)]);
      sf(S.slice(0, T.larghe));
      sf([[S[0][0], S[0][1] + 6, S[0][2], S[0][3] * 0.72], ...S.slice(T.larghe)]);
      T.sagoma?.(F, B);
      sagomaTesta = F;
      // oltre il profilo il naso e la bocca spuntano da dietro il muso: prima loro, poi la testa
      const muso = passa(set ? sale(vede([0, 0, 1]), -0.12, 0.06) : vede([0, 0, 1]) < -0.05 ? 0 : 1);
      const oltre = !muso.sopra;
      const { y: by, z: bz, l } = T.bocca;
      const sor = sorriso - 0.75 * triste;
      const labbro = (d: number) => [[0, by, bz], [d * l * 0.3, by + 5, bz - 2], [d * l * 0.68, by + 4, bz - 11], [d * l * 1.06, by - 2 - sor * 9, bz - 25]].map(pro);
      const musetto = (su = pn) => {
        const pn = su;
        const { c } = pn;
        if (bocca > 0.05) {
          const m = bocca * l * 0.68;
          pezzo(pn, new Forma().poli(curva([[-l * 0.62, by + 2, bz - 12], [0, by + 1, bz], [l * 0.62, by + 2, bz - 12], [l * 0.4, by + 4 + m, bz - 14], [-l * 0.4, by + 4 + m, bz - 14]].map(pro), 6, true)), {
            base: "#6a2f2c", w: w * 0.7, ink: M.ink, forza: 0,
            deco: (c) => {
              const q = h(0, by + 10 + m, bz - 16, l * 0.38);
              c.fillStyle = "#d9857a";
              c.beginPath();
              c.arc(q[0], q[1], q[2], 0, TAU);
              c.fill();
            },
          });
        }
        const giro = Math.atan2(H.gira([0, 0, 1])[0], vede([0, 0, 1]));
        for (const d of Math.abs(giro) > 1.05 ? [-lon] : [-1, 1]) tratto(c, labbro(d), w * 1.3, M.ink, [0.8, 0.1]);
        const N = T.naso;
        tratto(c, [[0, N.y + N.r, N.z + 1], [0, (N.y + by) / 2 + 2, Math.max(N.z, bz)], [0, by, bz]].map(pro), w * 0.95, M.ink, [0.6, 0.6]);
        pezzo(pn, new Forma().gusci([h(-N.r * 0.9, N.y, N.z, N.r * 0.72), h(N.r * 0.9, N.y, N.z, N.r * 0.72), h(0, N.y + N.r * 0.75, N.z + 2, N.r * 0.6)]), {
          base: N.col, w: w * 0.7, ink: M.ink, forza: 0,
          deco: (c) => {
            const q = pro([N.r * 0.3, N.y - N.r * 0.25, N.z + N.r]);
            c.fillStyle = "rgba(255,240,230,.6)";
            c.beginPath();
            c.ellipse(q[0], q[1], N.r * 0.45 * NS, N.r * 0.24 * NS, 0, 0, TAU);
            c.fill();
          },
        });
      };
      if (muso.dietro) musetto();
      pezzo(pn, F, { ...base, luce: [9 * NS, -10 * NS], deco: (c) => T.dipingi(c, B) });
      for (const d of [lon, -lon]) {
        const { sopra } = avanti(d);
        if (!(set && T.cresce)) velo(pn, sopra, (su) => orecchio(d, su));
        else if (sopra > 0) orecchio(d, pn, sopra);
      }
      if (!oltre) velo(pn, muso.sopra, musetto);
      else if (vede([-lon * 0.7, 0, 0.7]) > 0.2) tratto(c, labbro(-lon).slice(1), w * 1.3, M.ink, [0.1, 0.1]);
      // gli occhi
      const O = T.occhio;
      for (const d of [lon, -lon]) {
        const R = O.r * (1 + sorpresa * 0.16);
        occhio(pn, H, [d * O.x, O.y, O.z], [Math.cos(O.a) * R, d * 2.4 * triste, -d * Math.sin(O.a) * R], [0, R * 1.04, 2], {
          chiuso: Math.max(chiuso, O.calma * (1 - sorpresa), voltaOcchio(vede, d, O.a)), gx, gy, iride: O.iride, iride2: O.iride2, pup: posa.pup ?? O.pup, pelle: O.pelle, ink: "#1c130f", w: w * 0.95, rabbia: rabbia - 1.1 * triste, felice, sotto: felice * 0.4 + 0.06, irr: O.irr ?? 0.93,
        });
      }
      if (!oltre) T.sopra?.(B);
    },
  });
  if (M.sopra) pezzi.push({ z: 100, fai: () => M.sopra!(B) });

  pezzi.sort((a, b) => a.z - b.z);
  for (const p of pezzi) p.fai();
}

/** Un orecchio tondo: fuori del colore dato, dentro più chiaro. */
export function orecchioTondo(b: Banco, d: number, giu: number, [x, y, z, r]: P, col: string, dentro: string, orlo = false): void {
  const { pn, w, h, s, vede } = b;
  const F = new Forma().gusci([h(d * (x - 4), y + 8 + giu * r * 0.5, z + 2, r * 0.95), h(d * (x + giu * 5), y + giu * r, z, r)]);
  pezzo(pn, F, {
    base: col, w, ink: "#1c130f", luce: [r * 0.22 * s, -r * 0.26 * s],
    deco: (c) => {
      if (vede([d * 0.35, 0, 1]) < 0.1) return;
      const q = h(d * (x + giu * 5), y + 2 + giu * r, z + r * 0.55, r * 0.58);
      c.beginPath();
      c.arc(q[0], q[1], q[2], 0, TAU);
      if (orlo) {
        // solo l'orlo: un tondo chiaro in un orecchio nero sembra un altro occhio
        c.strokeStyle = dentro;
        c.lineWidth = r * 0.24 * s;
        c.beginPath();
        c.arc(q[0], q[1] + r * 0.2 * s, r * 0.95 * s, Math.PI * 1.08, Math.PI * 1.92);
        c.stroke();
        return;
      }
      c.fillStyle = dentro;
      c.fill();
    },
  });
}

/** Pennellate di pelo sulla schiena: [u, a, lunghezza]. */
export function peli(c: CanvasRenderingContext2D, { V, CORPO, w }: Banco, Q: readonly P[], col: string, grossa = 1): void {
  for (const [u, a, l] of Q)
    if (V.verso(CORPO.fuori(u, a)) > 0.12) tratto(c, [V.pro(CORPO.pelle(u, a)), V.pro(CORPO.pelle(u - l / 2, a * 1.03)), V.pro(CORPO.pelle(u - l, a * 1.01))], w * grossa, col, [0.1, 0.1]);
}

/** Vibrisse: `V` [quota di partenza, quota d'arrivo], lunghe `l`, dalla parte d. */
export function baffi({ pn, pro, vede, w, t }: Banco, d: number, x: number, z: number, V: readonly P[], l: number, col: string): void {
  if (vede([d * 0.6, 0, 0.8]) < -0.05) return;
  V.forEach(([a, b, k = 1], i) => {
    const m = Math.sin(t * 1.9 + i * 1.7) * 1.4;
    tratto(pn.c, [[d * x, a, z], [d * (x + l * k * 0.5), (a + b) / 2 - 2, z - 6], [d * (x + l * k), b + m, z - 24]].map(pro), w * 0.55, col, [0.9, 0]);
  });
}
