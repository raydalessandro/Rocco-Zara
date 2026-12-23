// cartoni/cel/cast/martin/index.ts — il martin pescatore di p.1: un lampo azzurro che buca il lago.
//
// Tozzo, testa grande, becco lunghissimo, coda corta: si riconosce dalla sagoma anche
// lontano. È il corpo di Cècca in piccolo: un asse che si inclina, i pezzi per profondità.

import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, clamp, curva, lerp, palla, terna } from "../../motore/numeri";
import { alaAperta } from "../cecca/ali";
import type { PosaMartin } from "./posa";

const MA = { blu: "#2f7391", chiaro: "#5fb6c4", lucido: "#a9e0de", arancio: "#cf7f42", bianco: "#f3ecdc", ink: "#1b2a38", becco: "#2c333d", zampa: "#c4603c" };

function martin(pn: Penna, { x, y, s }: Posto, posa: PosaMartin): void {
  const w = pn.w * 0.72;
  const { yaw = 0.8, testaYaw = yaw, testaPitch = 0, testaRoll = 0, chiuso = 0, gx = 0, gy = 0, pup = 0.6, bocca = 0, busto = 0, tuffo = 0, ali = 0, colpo = 0, raccolte = 0, rollio = 0, resp = 0 } = posa;
  const pitch = lerp(-0.85, 0, busto) + tuffo * 1.12;
  const B = terna([x, y - 52 * s, 0], { yaw, pitch, roll: rollio, s });
  const b = (px: number, py: number, pz: number, r: number) => palla(B, [px, py, pz], r);
  const verso = (p: P) => B.gira(p)[2];
  const pezzi: { z: number; fai: () => void }[] = [];

  // la coda: corta, squadrata
  pezzi.push({
    z: verso([0, 0, -60]),
    fai: () => {
      const F = new Forma().poli([B.pro([-9, -4, -34]), B.pro([-12, -3, -76]), B.pro([-5, -3, -80]), B.pro([5, -3, -80]), B.pro([12, -3, -76]), B.pro([9, -4, -34])]);
      pezzo(pn, F, { base: MA.blu, w, ink: MA.ink, luce: [2 * s, -3 * s], deco: (c) => tratto(c, [B.pro([0, -5, -34]), B.pro([0, -4, -78])], 5 * s, MA.chiaro, [0.8, 0.4]) });
    },
  });
  for (const d of [-1, 1])
    pezzi.push({
      z: -60,
      fai: () => {
        const a = B.pro([d * 10, 26, -4]);
        const su = B.pro([d * 8, 30, -22]);
        const t = [x + d * 9 * Math.cos(yaw) * s, y];
        const p = [lerp(t[0], su[0], raccolte), lerp(t[1], su[1], raccolte)];
        const F = new Forma().gusci([[a[0], a[1], 4 * s], [p[0], p[1] - 3 * s, 2.6 * s]]).gusci([[p[0] - 7 * s, p[1], 2 * s], [p[0] + 9 * s, p[1], 2 * s], [p[0], p[1] - 3 * s, 2.6 * s]]);
        pezzo(pn, F, { base: MA.zampa, w: w * 0.8, ink: MA.ink, forza: 0 });
      },
    });
  // corpo
  pezzi.push({
    z: 0,
    fai: () => {
      const F = new Forma().gusci([b(0, 5, 0, 30 + resp * 0.5), b(0, 0, 20, 27), b(0, -2, -30, 13)]).gusci([b(0, 0, 20, 27), b(0, -12, 38, 24)]);
      pezzo(pn, F, {
        base: MA.arancio,
        w,
        ink: MA.ink,
        luce: [6 * s, -7 * s],
        deco: (c) => {
          c.fillStyle = MA.chiaro;
          if (verso([0, -1, 0]) > -0.35) c.fill(new Forma().catena([b(0, -20, 34, 18), b(0, -17, 0, 18), b(0, -8, -34, 11)]).p);
          // la gola bianca
          c.fillStyle = MA.bianco;
          if (verso([0, 0, 1]) > -0.1) c.fill(new Forma().gusci([b(0, 4, 42, 14), b(0, -4, 46, 16)]).p);
          for (const [px, py, pz] of [[-9, 30, 6], [8, 31, -2], [0, 28, 18]]) if (verso([px, py, pz]) > 0) tratto(c, [B.pro([px - 4, py, pz + 1]), B.pro([px, py + 2, pz - 4]), B.pro([px + 4, py, pz + 1])], w * 0.9, "rgba(130,66,30,.55)");
        },
      });
    },
  });
  // ali
  for (const d of [-1, 1]) {
    const z = verso([d, 0, 0]) * 30 + verso([0, -1, 0]) * 10 + 2;
    if (ali < 0.12)
      pezzi.push({
        z,
        fai: () => {
          const W = (px: number, py: number, pz: number) => B.pro([d * px, py, pz]);
          pezzo(pn, new Forma().poli(curva([W(22, -10, 32), W(18, -24, 10), W(9, -16, -34), W(5, -8, -58), W(17, 4, -30), W(30, 13, 4), W(29, 5, 24)], 6, true)), {
            base: MA.blu,
            w,
            ink: MA.ink,
            luce: [3 * s, -4 * s],
            deco: (c) => {
              for (const q of [0, 1, 2]) tratto(c, [W(30 - q * 2, 7 - q * 6, 4), W(20 - q * 2, 1 - q * 5, -26), W(8, -6 - q * 2, -52 + q * 6)], w, MA.chiaro, [0.6, 0]);
              // i puntini chiari sulla spalla
              c.fillStyle = MA.lucido;
              for (const [py, pz] of [[-10, 20], [-3, 14], [-14, 8], [-6, 3], [4, 8]]) {
                const q = W(29, py, pz);
                c.beginPath();
                c.arc(q[0], q[1], 1.8 * s, 0, 7);
                c.fill();
              }
            },
          });
        },
      });
    else
      pezzi.push({
        z,
        fai: () =>
          alaAperta(pn, B, { spalla: [d * 15, -14, 18], d, apre: clamp(ali) * (1 - tuffo * 0.75), colpo, braccio: 32, mano: 62, corda: 34, remiganti: 7, colori: { base: MA.blu, penne: MA.chiaro, ink: MA.ink, filo: MA.lucido }, w }),
      });
  }
  // testa: grande, col becco a pugnale
  const n = B.pro([0, -17, 44]);
  const H = terna([n[0], n[1], n[2]], { yaw: testaYaw, pitch: testaPitch + (tuffo > 0 || busto > 0.5 ? pitch * 0.95 : 0), roll: testaRoll + rollio * 0.5, s: s * 1.12 });
  const h = (px: number, py: number, pz: number, r: number) => palla(H, [px, py, pz], r);
  const via = H.gira([0, 0, 1])[2] < -0.1;
  const becco = () => {
    const g = bocca * 16;
    pezzo(pn, new Forma().catena([h(0, 6, 20, 6), h(0, 7 + g * 0.5, 46, 3.4), h(0, 6 + g, 74, 0.8)]), { base: MA.zampa, w: w * 0.85, ink: MA.ink, luce: [1 * s, -2 * s] });
    pezzo(pn, new Forma().catena([h(0, 0, 20, 8.5), h(0, 2, 48, 5), h(0, 5, 78, 0.9)]), { base: MA.becco, w: w * 0.85, ink: MA.ink, luce: [2 * s, -3 * s], deco: (c) => tratto(c, [H.pro([1, -5, 26]), H.pro([1, -1, 50]), H.pro([0, 3, 72])], 2.6 * s, "#7d8997", [0.4, 0]) });
  };
  pezzi.push({
    z: Math.max(n[2] / s, 0) + (via ? 0 : 80),
    fai: () => {
      if (via) becco();
      const F = new Forma().gusci([h(0, -3, 0, 28), h(0, 5, 5, 25), h(0, 2, -9, 24)]);
      F.gusci([h(-3, -22, -14, 7), h(-4, -25, -31, 1.4)]).gusci([h(4, -14, -20, 8), h(5, -13, -37, 1.4)]);
      pezzo(pn, F, {
        base: MA.blu,
        w,
        ink: MA.ink,
        luce: [5 * s, -6 * s],
        deco: (c) => {
          for (const d of [-1, 1]) {
            if (H.gira([d, 0, 0.5])[2] < -0.35) continue;
            // la guancia arancio, la macchia bianca dietro
            tratto(c, [H.pro([d * 9, 3, 26]), H.pro([d * 22, 7, 16]), H.pro([d * 28, 8, -2])], 15 * s, MA.arancio, [0.5, 0.3]);
            tratto(c, [H.pro([d * 26, 8, 2]), H.pro([d * 27, 6, -8]), H.pro([d * 22, 2, -18])], 11 * s, MA.bianco, [0.5, 0.2]);
            tratto(c, [H.pro([d * 8, 17, 24]), H.pro([d * 14, 21, 12]), H.pro([d * 16, 21, 0])], 8 * s, MA.bianco, [0.8, 0]);
          }
          c.fillStyle = MA.lucido;
          for (const [px, py, pz] of [[-9, -23, 10], [2, -26, 12], [12, -22, 9], [-4, -29, 0], [8, -28, -2], [-15, -21, -3], [18, -18, -2]]) {
            if (H.gira([px, py, pz])[2] < 0) continue;
            const q = H.pro([px, py, pz]);
            c.beginPath();
            c.arc(q[0], q[1], 1.7 * s, 0, 7);
            c.fill();
          }
        },
      });
      if (via) return;
      for (const d of testaYaw < 0 ? [-1, 1] : [1, -1]) {
        const T = 0.82;
        occhio(pn, H, [d * Math.sin(T) * 26, -6, Math.cos(T) * 26], [Math.cos(T) * 10.5, 0, -d * Math.sin(T) * 10.5], [0, 11.5, 0], { chiuso, gx, gy, iride: "#6b4a34", iride2: "#22170f", pup, pelle: MA.blu, ink: "#101a24", w: w * 0.9, irr: 0.92 });
      }
      becco();
    },
  });
  pezzi.sort((a, q) => a.z - q.z);
  for (const p of pezzi) p.fai();
}

export const pupazzo: Pupazzo<PosaMartin> = { id: "martin", scala: 0.85, disegna: martin };
