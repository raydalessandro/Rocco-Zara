// cartoni/cel/cast/biscia/corpo.ts — un serpente: la spira a terra, il collo che si alza, la testa.
// Un corpo solo per bisce e vipere: cambiano colori e testa.
import type { Appoggio, Penna, PosaBase, Posto } from "../../motore/contratti";
import { Forma, type Pezzo, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, clamp, lerp, mix, palla, terna } from "../../motore/numeri";
import { voltaOcchio } from "../../attrezzi/corpo/attacchi";
import { Tubo, pezzoNascente, sfera, vista, zona } from "../../attrezzi/corpo/pelle";

export interface PosaSerpe extends PosaBase {
  /** quanto alza la testa da terra, 0…1 (0.6) */
  alzata?: number;
  /** 0 arrotolata … 1 distesa, che va */
  striscia?: number;
  /** la fase dell'onda, quando striscia: `strada / 60` */
  onda?: number;
  /** la lingua, 0…1 */
  lingua?: number;
  /** tiene in bocca una sacca: 1 sì. Per scuoterla, muovi `testaRoll` */
  sacca?: number;
  /** la punta della coda che scrive nell'aria, 0…1 */
  coda?: number;
  triste?: number;
  rabbia?: number;
}
export interface Serpe {
  pelle: string;
  ventre: string;
  macchie: string;
  testa: string;
  /** il collare chiaro, della biscia */
  collare?: string;
  orlo?: string;
  ink: string;
  iride: string;
  iride2: string;
  /** la pupilla a fessura, delle vipere */
  fessura: boolean;
  grosso: number;
  lunga: number;
  /** la testa larga a triangolo, 0…1 */
  larga: number;
  /** le losanghe sul dorso, delle vipere */
  zigzag: boolean;
  /** lucida di muta nuova */
  lucida?: boolean;
}

/** Il filo del corpo, dalla coda alla testa, col raggio. */
function spina(posa: PosaSerpe, K: Serpe, t: number): number[][] {
  const { alzata = 0.6, striscia = 0, onda = 0, resp = Math.sin(t * 1.6) } = posa;
  const g = K.grosso;
  const n = 46;
  const spira = 30;
  const C: number[][] = [];
  const oscilla = Math.sin(t * 1.1) * 2.5;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const r = g * lerp(3, 14.5, clamp(u * 4)) * lerp(1, 0.74, clamp((u - 0.62) / 0.38)) * (1 + 0.02 * resp);
    // la spira: due giri e un po', che salgono uno sull'altro
    let q: number[];
    if (i <= spira) {
      const v = i / spira;
      const a = v * TAU * 2.1 - 1.2;
      const R = lerp(62, 27, v) * K.lunga;
      // il primo giro è tutto a terra, il secondo gli sale sopra
      q = [Math.cos(a) * R, -r - 27 * g * Math.pow(clamp((v - 0.42) / 0.58), 0.8), Math.sin(a) * R * 0.95];
    } else {
      // il collo: a esse, verso l'alto e poi avanti
      const v = (i - spira) / (n - spira);
      const a = 2.1 * TAU - 1.2;
      const p0 = [Math.cos(a) * 27 * K.lunga, -14 * g - 27 * g, Math.sin(a) * 27 * K.lunga * 0.95];
      const h = 118 * alzata * K.lunga;
      q = [lerp(p0[0], 0, v) + Math.sin(v * 3) * oscilla, p0[1] - h * v - 6 * v, lerp(p0[2], 26, v) + Math.sin(v * TAU * 0.9) * -20 * alzata];
    }
    // la punta della coda si alza e scrive, piano
    const sc = (posa.coda ?? 0) * Math.pow(clamp(1 - u / 0.16), 1.3) * (1 - striscia);
    q = [q[0] + sc * (Math.sin(t * 2.3) * 5 + 8), q[1] - sc * (44 + Math.sin(t * 3.1) * 4), q[2] + sc * 14];
    const L = 330 * K.lunga;
    const d = [Math.sin(u * 13 - onda) * 24 * (1 - clamp((u - 0.8) * 3)), -r - 58 * alzata * Math.pow(clamp((u - 0.76) / 0.24), 1.6), lerp(-L * 0.72, L * 0.28, u)];
    C.push([...q.map((v, j) => lerp(v, d[j], striscia)), r]);
  }
  return C;
}
/** Dove tocca terra una serpe: il corpo, un pezzo ogni tanto. Per gli `appoggi.ts`. */
export function appoggiSerpe({ x, y, s, t }: Posto, posa: PosaSerpe, K: Serpe): Appoggio[] {
  const V = vista(x, y, s, posa.yaw ?? 0.5);
  return spina(posa, K, t).filter((_, i) => i % 3 === 1).map(([a, b, c, r]) => {
    const q = V.pro([a, 0, c]);
    return { x: q[0], y: q[1], r: r * 1.5 * q[3], carico: 0.8 * clamp(1 - (-b - r - 2) / 12) };
  }).filter((q) => q.carico > 0.05);
}

export function serpe(pn: Penna, { x, y, s, t }: Posto, posa: PosaSerpe, K: Serpe): void {
  const { c, w } = pn;
  const { yaw = 0.5, testaYaw = yaw, testaPitch = 0, testaRoll = 0, chiuso = 0, gx = 0, gy = 0, bocca = 0, felice = 0, sorriso = 0.2, alzata = 0.6, striscia = 0, onda = 0, lingua = 0, sacca = 0, triste = 0, rabbia = 0, resp = Math.sin(t * 1.6) } = posa;
  const V = vista(x, y, s, yaw);
  const g = K.grosso;
  const C = spina(posa, K, t);
  const n = C.length - 1;
  const base: Pezzo = { base: K.pelle, w, ink: K.ink, ombra: "rgb(186,166,170)", luce: [4 * s, -5 * s] };
  const SU: P = [0, -1, 0];
  const tratti = striscia > 0.5 ? 9 : 18; // arrotolata gira stretta: un pezzo lungo sfumerebbe anche dove torna indietro
  const passo = n / tratti;
  /** un pezzo di corpo, dal più basso al più alto; l'attacco sfuma sull'altro */
  const via = striscia > 0.5 && Math.cos(yaw) < 0; // se ne va: la coda è davanti, e si disegna dalla testa indietro
  const corpo = (k: number) => {
    const da = Math.max(0, Math.round(k * passo) - (via ? 0 : 2));
    const a = Math.min(n, Math.round((k + 1) * passo) + (via ? 2 : 0));
    const Q = C.slice(da, a + 1);
    const Z = new Tubo(Q, SU, 3);
    const F = new Forma().catena(Z.C.map((q) => sfera(V, q)));
    const o: Pezzo = { ...base, deco: (c) => {
      const collo = k >= tratti * 0.67 && striscia < 0.5;
      // il ventre: sul collo alzato guarda avanti
      if (!collo) zona(V, Z, 0, 1, () => 2.2, () => TAU - 2.2, 14, 6).colora(c, K.ventre);
      else {
        const P1 = Q.map((q) => V.pro([q[0], q[1] + 1, q[2] + q[3] * 0.9]));
        if (V.verso([0, 0, 1]) > 0.1) tratto(c, P1, Q[0][3] * 1.15 * s * V.verso([0, 0, 1]), K.ventre, [1, 1]);
      }
      if (K.lucida) tratto(c, Q.map((q) => { const p = V.pro([q[0], q[1] - q[3] * 0.55, q[2]]); return [p[0] + pn.luce.lato * q[3] * 0.25 * s, p[1]]; }), 3.4 * s, "rgba(255,240,205,.55)", [0.6, 0.6]);
      Q.forEach((q, i) => {
        const j = da + i;
        if (K.zigzag) {
          if (i) tratto(c, [V.pro([C[j - 1][0] + (j % 2 ? 5 : -5), C[j - 1][1] - C[j - 1][3] * 0.85, C[j - 1][2]]), V.pro([q[0] + (j % 2 ? -5 : 5), q[1] - q[3] * 0.85, q[2]])], 7 * s * g, K.macchie, [0.8, 0.8]);
          return;
        }
        // le barrette sui fianchi, da biscia
        for (const e of [-1, 1]) {
          const b = [q[0] + e * q[3] * 0.8, q[1] - q[3] * 0.45, q[2]];
          const T = C[Math.min(n, j + 1)].map((v, m) => v - C[Math.max(0, j - 1)][m]);
          const l = Math.hypot(T[0], T[1], T[2]) || 1;
          const fuori = [T[2] / l, 0, -T[0] / l];
          const f = [0, 1, 2].map((m) => fuori[m] * e);
          if (V.verso(f) < 0.1) continue;
          const pp = [-0.5, 0.35].map((v) => V.pro([q[0] + f[0] * q[3] * 0.9, q[1] + v * q[3], q[2] + f[2] * q[3] * 0.9]));
          void b;
          tratto(c, pp, 4.2 * s * g, K.macchie, [0.3, 0.3]);
        }
      });
    } };
    if (k === (via ? tratti - 1 : 0)) return pezzo(pn, F, o);
    if (via) return pezzoNascente(pn, F, o, V.pro(C[a]), V.pro(C[Math.max(0, a - 3)]));
    pezzoNascente(pn, F, o, V.pro(C[da]), V.pro(C[Math.min(n, da + 3)]));
  };
  // la testa va dietro al collo solo se guarda via da noi
  const N = V.pro(C[n]);
  const H = terna([N[0], N[1] - 3 * s, 0], { yaw: testaYaw, pitch: testaPitch, roll: testaRoll, s: s * lerp(0.98, 1.06, K.larga) });
  const h = (a: number, q: number, z: number, r: number) => palla(H, [a, q, z], r);
  const pro = (p: P) => H.pro(p);
  const vede = (p: P) => H.gira(p)[2];
  const guarda = vede([0, 0, 1]);
  const ordine = [...Array(tratti)].map((_, k) => k);
  if (via) ordine.reverse();
  const L = K.larga;
  const testa = () => {
    if (sacca > 0.5) {
      const p = pro([0, 14, 38]);
      const giro = testaRoll * 1.6 + Math.sin(t * 2) * 0.04;
      const q = (a: number, b: number) => [p[0] + (a * Math.cos(giro) - b * Math.sin(giro)) * s, p[1] + (a * Math.sin(giro) + b * Math.cos(giro)) * s];
      const S = (a: number, b: number, r: number) => [...q(a, b), r * s];
      pezzo(pn, new Forma().gusci([S(0, 0, 4), S(0, 16, 6)]).gusci([S(0, 16, 6), S(-13, 44, 17), S(13, 44, 17)]), { ...base, base: "#b08a5c", luce: [5 * s, -5 * s], deco: (c) => {
        tratto(c, [q(-9, 15), q(0, 18), q(9, 15)], 4 * s, "#6e4d31", [0.8, 0.8]);
        for (const a of [-10, 2, 12]) tratto(c, [q(a * 0.4, 22), q(a, 38), q(a * 1.1, 50)], w * 0.8, "rgba(70,46,28,.5)", [0.2, 0.1]);
      } });
    }
    if (lingua > 0.05 && guarda > -0.2) for (const d of [-1, 1]) tratto(c, [[0, 11, 36], [0, 12, 36 + 16 * lingua], [d * 5 * lingua, 10, 36 + 25 * lingua]].map(pro), w * 1.5, "#a8343c", [0.8, 0.3]);
    if (bocca > 0.05) pezzo(pn, new Forma().gusci([h(0, 10, 0, 15), h(0, 14 + bocca * 9, 28, 8)]), { ...base, base: K.ventre, deco: (c) => {
      c.fillStyle = "#8a3f3c";
      c.fill(new Forma().gusci([h(0, 10 + bocca * 3, 12, 9), h(0, 12 + bocca * 5, 30, 7)]).p);
    } });
    pezzo(pn, new Forma().gusci([h(0, -2, -4, 20), h(-9 - 6 * L, 3, -4, 15), h(9 + 6 * L, 3, -4, 15), h(0, 4, 27, lerp(11.5, 9, L))]), { ...base, base: K.testa, luce: [4 * s, -5 * s], deco: (c) => {
      c.fillStyle = K.orlo ?? K.ventre;
      if (guarda > -0.4) c.fill(new Forma().gusci([h(-13 - 5 * L, 15, 0, 8), h(0, 15, 28, 8), h(13 + 5 * L, 15, 0, 8), h(0, 20, 5, 12)]).p);
      if (K.collare) for (const d of [-1, 1]) if (vede([d * 0.8, 0, -0.2]) > -0.35) {
        tratto(c, [[d * 7, -17, -15], [d * 19, -6, -13], [d * 22, 10, -10]].map(pro), 9 * s, K.collare, [0.4, 0.5]);
        tratto(c, [[d * 5, -18, -21], [d * 18, -7, -21], [d * 21, 9, -18]].map(pro), 5 * s, K.macchie, [0.4, 0.5]);
      }
    } });
    const so = sorriso - 0.6 * triste;
    const lon = Math.sin(testaYaw) < 0 ? -1 : 1;
    for (const d of guarda < -0.05 ? [] : Math.abs(Math.sin(testaYaw)) > 0.9 ? [-lon] : [-1, 1]) {
      tratto(c, [[0, 11, 38], [d * 11, 12, 29], [d * 20, 10 - so * 4, 10], [d * (22 + 4 * L), 6 - so * 9, 0]].map(pro), w * 1.2, K.ink, [0.7, 0.1]);
      const p = pro([d * 4, 0, 37]);
      c.fillStyle = K.ink;
      c.beginPath();
      c.arc(p[0], p[1], 1.4 * s, 0, 7);
      c.fill();
    }
    for (const d of [lon, -lon]) {
      const a = 0.85;
      const r = 10.5;
      occhio(pn, H, [d * 15, -5, 12], [Math.cos(a) * r, 0, -d * Math.sin(a) * r], [0, r, 2], { chiuso: Math.max(chiuso, 0.2, voltaOcchio(vede, d, a)), gx, gy, iride: K.iride, iride2: K.iride2, pup: K.fessura ? 0.3 : (posa.pup ?? 0.52), pelle: mix(K.testa, K.ink, 0.1), ink: K.ink, w: w * 0.9, irr: 0.94, felice, rabbia: rabbia + 0.12 - triste });
    }
  };
  // chi alza il collo ha la testa in cima: anche di spalle sta sopra. Va dietro solo se striscia via da noi
  const girata = guarda < -0.2 && (striscia > 0.5 || alzata < 0.25);
  if (girata) testa();
  for (const k of ordine) corpo(k);
  if (!girata) testa();
}
