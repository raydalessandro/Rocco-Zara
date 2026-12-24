// cartoni/cel/cast/marmotta/index.ts — la marmotta di guardia: ritta sul sasso, fischia lungo (p.13).

import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, clamp, curva, curva3, lerp, palla, terna } from "../../motore/numeri";
import { attacca, coda as codaDi, esce, oltreIlDorso, voltaOcchio } from "../../attrezzi/corpo/attacchi";
import { Tubo } from "../../attrezzi/corpo/pelle";
import type { PosaMarmotta } from "./posa";

const MM = { pelo: "#a17f57", scuro: "#6a4f3b", pancia: "#cfa468", muso: "#e2d2b2", naso: "#3a2a26", ink: "#38261d", denti: "#f3e6c4", bocca: "#74302f" };

function marmotta(pn: Penna, { x, y, s, t }: Posto, posa: PosaMarmotta): void {
  const { c } = pn;
  const w = pn.w * 0.88;
  const { yaw = 0.7, testaYaw = yaw, testaPitch = 0, testaRoll = 0, chiuso = 0, gx = 0, gy = 0, pup = 0.55, bocca = 0, sorriso = 0.2, orecchie = [0, 0], resp = 0, ritta = 1, fischio = 0, sorpresa = 0 } = posa;
  const k = ritta;
  const f = fischio;
  const B = terna([x, y, 0], { yaw, s });
  const tra = (a: P, q: P): number[] => a.map((v, i) => lerp(v, q[i], k));
  // il corpo: a terra è lungo, ritto è una pera
  const groppa = tra([0, -45, -34, 45], [0, -44, -2, 48]);
  const vita = tra([0, -48, 8, 40], [0, -88 - f * 4, 2, 39]);
  const petto = tra([0, -46, 42, 34], [0, -120 - f * 9, 6, 31 + f * 3]);
  const b = (p: P, r = p[3]) => palla(B, p, r * (1 + resp * 0.012));
  const verso = (p: P) => B.gira(p)[2];
  // le spalle sono del tronco: stanno nella sua sagoma, col suo pelo
  const spalle = [-1, 1].map((d) => tra([d * 20, -46, 40, 20], [d * 19, -112 - f * 8, 8, 17]));
  const massa = [groppa, vita, petto, ...[0.33, 0.67].flatMap((u) => [[groppa, vita], [vita, petto]].map(([p, q]) => p.map((v, i) => lerp(v, q[i], u)))), ...spalle];
  const V = { pro: B.pro, verso, s };
  const pezzi: { z: number; fai: () => void }[] = [];

  // coda folta, punta scura: nasce dalla groppa
  const onda = Math.sin(t * 2.2) * 4 + f * 16;
  const Q = curva3([[0, -20, groppa[2] - 26], [2, -16, groppa[2] - 46], [6, -13 - onda * 0.3, groppa[2] - 66], [12, -14 - onda, groppa[2] - 96]], 6);
  const C = Q.map((q, i) => [...q, lerp(13, 15, Math.sin((i / (Q.length - 1)) * Math.PI)) * lerp(1, 0.6, clamp((i / (Q.length - 1) - 0.8) * 5))]);
  const laCoda = codaDi(pn, V, massa, C, {
    base: MM.pelo, w, ink: MM.ink, luce: [4 * s, -5 * s],
    deco: (c) => {
      c.fillStyle = MM.scuro;
      c.fill(new Forma().catena(C.slice(-6).map((q) => b(q, 26))).p);
    },
  });
  pezzi.push({ z: Math.min(-1, verso([0, 0, -80])), fai: laCoda.sotto });
  if (verso([0, 0, -80]) > 0) pezzi.push({ z: 60, fai: laCoda.sopra });
  // zampe dietro
  const dita = (c: CanvasRenderingContext2D, p: P, n = 3) => {
    for (let i = 0; i < n; i++) {
      const q = [p[0] + (i - (n - 1) / 2) * 7, p[1], p[2]];
      tratto(c, [B.pro([q[0], q[1] - 6, q[2] + 2]), B.pro([q[0], q[1] + 1, q[2] + 4]), B.pro([q[0], q[1] + 6, q[2] + 3])], w * 0.9, MM.ink, [0.4, 0.4]);
    }
  };
  for (const d of [-1, 1])
    pezzi.push({
      z: verso([d * 30, 0, 20]) + 4,
      fai: () => {
        const z0 = groppa[2];
        const F = new Forma().gusci([b([d * 27, -10, z0 + 16], 12), b([d * 30, -9, z0 + 48], 12.5)]);
        pezzo(pn, F, { base: MM.scuro, w, ink: MM.ink, luce: [3 * s, -4 * s], deco: (c) => dita(c, [d * 30, -10, z0 + 60]) });
        const G = new Forma().gusci([b([d * 27, -36, z0 + 2], 27), b([d * 30, -20, z0 + 14], 20)]);
        // la coscia nasce dal fianco: in alto niente contorno
        const g = B.pro([d * 27, -36, z0 + 2]);
        pezzo(pn, G, { base: MM.pelo, w, ink: MM.ink, luce: [6 * s, -7 * s], sfuma: [g[0], g[1] - 27 * s, g[0], g[1] - 2 * s] });
      },
    });
  // tronco
  const tronco = (su = pn) => {
      const F = new Forma().gusci([b(groppa), b(vita)]).gusci([b(vita), b(petto)]).gusci([b(spalle[0])]).gusci([b(spalle[1])]);
      // i ciuffi sui fianchi
      for (const d of [-1, 1])
        for (const u of [0.15, 0.5, 0.85]) {
          const p = [lerp(groppa[0], petto[0], u), lerp(groppa[1], petto[1], u), lerp(groppa[2], petto[2], u), lerp(43, 28, u)];
          const q = B.pro([p[0], p[1], p[2]]);
          F.gusci([[q[0] + d * (p[3] - 9) * s, q[1], 9 * s], [q[0] + d * (p[3] + 5) * s, q[1] + 15 * s, 1.4 * s]]);
        }
      pezzo(su, F, {
        base: MM.pelo,
        w,
        ink: MM.ink,
        luce: [9 * s, -10 * s],
        deco: (c) => {
          // la pancia, più calda
          const A = tra([0, -14, 34], [0, -14, 40]);
          const C = tra([0, -26, 62], [0, -78, 40]);
          const D = tra([0, -40, 72], [0, -136, 30]);
          if (verso([0, 0, 1]) > -0.2) {
            c.fillStyle = MM.pancia;
            c.fill(new Forma().catena([b([A[0], A[1], A[2] - 12], 25), b([C[0], C[1], C[2] - 12], 27), b([D[0], D[1], D[2] - 12], 16)]).p);
          }
          for (const [px, u] of [[-10, 0.35], [9, 0.55], [-4, 0.75], [14, 0.2]]) {
            const q = [px, lerp(A[1], D[1], u), lerp(A[2], D[2], u) + 6];
            if (verso([px, 0, 30]) > 0) tratto(c, [B.pro([q[0] - 5, q[1], q[2]]), B.pro([q[0], q[1] + 6, q[2]]), B.pro([q[0] + 5, q[1], q[2]])], w * 0.9, "rgba(110,76,44,.6)");
          }
        },
      });
  };
  pezzi.push({ z: 0, fai: () => tronco() });
  // zampe davanti: a terra, o raccolte sul petto
  for (const [i, d] of [-1, 1].entries()) {
    const sp = spalle[i];
    const go = tra([d * 25, -24, 46], [d * 33, -86 - f * 5, 26]);
    const ma = tra([d * 25, -8, 54], [d * 15, -84 - f * 7, 46]);
    const A = attacca(V, massa, new Tubo([[...sp.slice(0, 3), 15], [...go, 12], [...ma, 9.5]], [0, 0, 1], 9).C);
    for (const F of [A.sotto, A.sopra]) F?.gusci([b(ma, 9.5), b([ma[0] - d * 2 * k, ma[1] + 5 * k, ma[2] + 7], 8.5)]);
    const o = {
      base: MM.pelo,
      w,
      ink: MM.ink,
      luce: [4 * s, -4 * s],
      deco: (c: CanvasRenderingContext2D) => {
        const q = B.pro([ma[0], ma[1] + 3, ma[2] + 5]);
        c.fillStyle = MM.scuro;
        c.beginPath();
        c.arc(q[0], q[1], 11 * s, 0, TAU);
        c.fill();
        dita(c, [ma[0] - d * 2 * k, ma[1] + 6 * k, ma[2] + 11]);
      },
    };
    if (!A.nasce) pezzi.push({ z: -30, fai: () => pezzo(pn, A.sotto, o) });
    pezzi.push({ z: verso([d * 26, 0, 20 + 10 * k]) * 2 + 30, fai: () => esce(pn, A, o) });
  }
  // testa
  const no = B.pro([petto[0], petto[1] - lerp(24, 36, k) - f * 3, petto[2] + lerp(34, 10, k)]);
  const H = terna([no[0], no[1], no[2]], { yaw: testaYaw, pitch: testaPitch - f * 0.3, roll: testaRoll, s: s * 1.14 });
  const h = (px: number, py: number, pz: number, r: number) => palla(H, [px, py, pz], r);
  const via = H.gira([0, 0, 1])[2] < -0.05;
  const diSpalle = via && k < 0.5 && Math.cos(yaw) < 0;
  let sagomaTesta: Forma | null = null;
  if (diSpalle) pezzi.push({ z: 0.2, fai: () => oltreIlDorso(pn, sagomaTesta, tronco) });
  pezzi.push({
    z: diSpalle ? 0.1 : via && k < 0.5 ? -1 : 90,
    fai: () => {
      const orecchio = (d: number, giu: number) => {
        const F = new Forma().gusci([h(d * 26, -20 + giu * 6, -8, 11), h(d * 30, -26 + giu * 13, -10, 9)]);
        pezzo(pn, F, { base: MM.scuro, w, ink: MM.ink, luce: [2 * s, -3 * s], deco: (c) => { const q = h(d * 29, -23 + giu * 11, -2, 6); c.fillStyle = "#c9967a"; c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); if (H.gira([0, 0, 1])[2] > 0.1) c.fill(); } });
      };
      for (const d of [-1, 1]) orecchio(d, d < 0 ? orecchie[0] : orecchie[1]);
      const F = new Forma().gusci([h(0, -4, 0, 33), h(-15, 10, 4, 25), h(15, 10, 4, 25), h(0, 11, 30, 15.5)]);
      if (f > 0.05 || bocca > 0.05) F.gusci([h(0, 18 + Math.max(f, bocca) * 11, 22, 13), h(0, 14, 8, 24)]);
      for (const d of [-1, 1]) for (const [py, l] of [[14, 10], [25, 9]]) F.gusci([h(d * 30, py, 0, 8), h(d * (37 + l * 0.4), py + l, -4, 1.4)]);
      sagomaTesta = F;
      // oltre il profilo il naso e i denti spuntano da dietro il muso: prima loro, poi la testa
      const musetto = () => {
        // la bocca: il fischio è un tondo coi due denti
        const ap = Math.max(f, bocca);
        if (ap > 0.05) {
          const M = new Forma().poli(curva([[-8, 21, 38], [0, 19, 41], [8, 21, 38], [9, 22 + ap * 9, 36], [0, 23 + ap * 15, 36], [-9, 22 + ap * 9, 36]].map((p) => H.pro(p)), 6, true));
          pezzo(pn, M, { base: MM.bocca, w: w * 0.7, ink: MM.ink, forza: 0 });
        } else {
          tratto(c, [[-11, 21 - sorriso * 4, 35], [-5, 23, 39], [0, 20, 41], [5, 23, 39], [11, 21 - sorriso * 4, 35]].map((p) => H.pro(p)), w * 1.3, MM.ink, [0.1, 0.1]);
        }
        const D = [[-5, 20, 41], [5, 20, 41], [4.4, 28, 40.5], [-4.4, 28, 40.5]].map((p) => H.pro(p));
        pezzo(pn, new Forma().poli(D), { base: MM.denti, w: w * 0.6, ink: MM.ink, forza: 0 });
        tratto(c, [H.pro([0, 20, 41.5]), H.pro([0, 28, 41])], w * 0.8, MM.ink, [0.8, 0.8]);
        const N = new Forma().poli(curva([[-8, 5, 40], [0, 3, 43], [8, 5, 40], [4, 12, 43], [0, 14, 43], [-4, 12, 43]].map((p) => H.pro(p)), 5, true));
        pezzo(pn, N, { base: MM.naso, w: w * 0.7, ink: MM.ink, forza: 0, deco: (c) => { const q = H.pro([2, 6, 43]); c.fillStyle = "rgba(255,240,225,.7)"; c.beginPath(); c.ellipse(q[0], q[1], 2.6 * s, 1.4 * s, 0, 0, TAU); c.fill(); } });
      };
      if (via) musetto();
      pezzo(pn, F, {
        base: MM.pelo,
        w,
        ink: MM.ink,
        luce: [7 * s, -8 * s],
        deco: (c) => {
          const macchia = (P: readonly P[], col: string) => {
            c.fillStyle = col;
            c.beginPath();
            for (const q of curva(P.map((p) => H.pro(p)), 6, true)) c.lineTo(q[0], q[1]);
            c.fill();
          };
          // la calotta scura fino al naso, il muso chiaro
          c.fillStyle = MM.scuro;
          c.fill(new Forma().catena([h(0, -17, -10, 29), h(0, -15, 10, 22), h(0, -4, 32, 9)]).p);
          if (H.gira([0, 0, 1])[2] < -0.45) return;
          macchia([[-9, 0, 38], [9, 0, 38], [20, 14, 30], [17, 32, 20], [0, 38, 20], [-17, 32, 20], [-20, 14, 30]], MM.muso);
        },
      });
      for (const d of testaYaw < 0 ? [-1, 1] : [1, -1]) {
        const T = 0.56;
        const R = 10.5 * (1 + sorpresa * 0.15);
        occhio(pn, H, [d * 20, -6, 27], [Math.cos(T) * R, 0, -d * Math.sin(T) * R], [0, R * 1.12, 1], { chiuso: Math.max(chiuso, f * 0.45, voltaOcchio((n) => H.gira(n)[2], d, T)), gx, gy, iride: "#a06c3a", iride2: "#4a2d1b", pup, pelle: MM.scuro, w: w * 0.95, sotto: f * 0.5, irr: 0.9 });
      }
      if (!via) musetto();
      for (const d of [-1, 1]) {
        if (H.gira([d * 0.6, 0, 0.8])[2] < 0) continue;
        for (const [py, e] of [[12, 6], [15, 15], [18, 24]]) tratto(c, [H.pro([d * 13, py, 37]), H.pro([d * 28, (py + e) / 2, 34]), H.pro([d * 45, e + 3, 24])], w * 0.6, "rgba(56,38,29,.75)", [0.8, 0]);
      }
    },
  });
  pezzi.sort((a, q) => a.z - q.z);
  for (const p of pezzi) p.fai();
}

export const pupazzo: Pupazzo<PosaMarmotta> = { id: "marmotta", scala: 1.0, disegna: marmotta };
