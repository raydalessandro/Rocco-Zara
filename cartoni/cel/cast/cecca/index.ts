// cartoni/cel/cast/cecca/index.ts — Cècca, la gazza: la miglior spia, tradita dal proprio occhio.
//
// Sulla scheda (saga/bible/comprimari/cecca.md): nero con riflessi blu-verdi, spalle e
// ventre bianchi netti, coda a cuneo lunga metà di lei, tre timoniere di SINISTRA
// con le barbe spezzate, un luccichio infilato nel petto. Occhi grandi solo nei cartoni.
//
// Il corpo è un asse orizzontale (z = avanti) che si inclina: petto alto da
// posata, disteso in volo. I pezzi si ordinano per profondità: gira a ogni angolo.

import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, clamp, curva, lerp, palla, terna } from "../../motore/numeri";
import { alaAperta } from "./ali";
import type { PosaCecca } from "./posa";

const CE = {
  nero: "#1c2430",
  bianco: "#f0ece1",
  riflesso: "#3f6d7a",
  lucido: "#6d9dab",
  ink: "#0d1219",
  becco: "#343b47",
  zampa: "#2a303a",
  gola: "#a8574f",
};
/** I luccichii: mica, scaglia di pesce, ala di coleottero, scheggia di conchiglia. */
const TESORI = [
  ["#dfe9f2", "#8fa9c4"],
  ["#f0dfae", "#b98a3c"],
  ["#8fd0a4", "#2f7a5c"],
  ["#f3d3cf", "#b98699"],
];

/** Una scheggia che brilla: sfaccettata, coi suoi due colori. Niente aloni: è luce del sole. */
function scheggia(pn: Penna, x: number, y: number, r: number, a: number, quale: number, w: number): void {
  const { c } = pn;
  const [chiaro, scuro] = TESORI[((quale % 4) + 4) % 4];
  const q = (u: number, v: number) => [x + (u * Math.cos(a) - v * Math.sin(a)) * r, y + (u * Math.sin(a) + v * Math.cos(a)) * r];
  const F = new Forma().poli([q(0, -1.25), q(0.62, -0.2), q(0.3, 1), q(-0.4, 0.85), q(-0.6, -0.3)]);
  pezzo(pn, F, {
    base: chiaro,
    w,
    ink: CE.ink,
    forza: 0,
    deco: (c) => {
      c.fillStyle = scuro;
      c.beginPath();
      for (const [u, v] of [[0.05, -0.1], [0.62, -0.2], [0.3, 1], [-0.05, 0.9]]) c.lineTo(...(q(u, v) as [number, number]));
      c.fill();
    },
  });
  c.fillStyle = "#fff";
  c.beginPath();
  const h = q(-0.2, -0.35);
  c.arc(h[0], h[1], r * 0.2, 0, TAU);
  c.fill();
}

function cecca(pn: Penna, { x, y, s, t }: Posto, posa: PosaCecca): void {
  const { c } = pn;
  const w = pn.w * 0.82;
  const {
    yaw = 0.7,
    testaYaw = yaw,
    testaPitch = 0,
    testaRoll = 0,
    chiuso = 0,
    gx = 0,
    gy = 0,
    pup = 0.62,
    bocca = 0,
    felice = 0,
    resp = 0,
    busto = 0,
    giu = 0,
    ali = 0,
    colpo = 0,
    coda = 0.15,
    ventaglio = 0,
    cresta = 0,
    raccolte = 0,
    rollio = 0,
    furba = 0,
    sorpresa = 0,
    preda = 0,
    tesoro = 0,
  } = posa;
  const pitch = lerp(-0.86, 0, busto);
  const alta = lerp(84, 74, busto) - giu * 24;
  const B = terna([x, y - alta * s, 0], { yaw, pitch, roll: rollio, s });
  const b = (px: number, py: number, pz: number, r: number) => palla(B, [px, py, pz], r);
  /** verso di noi? la profondità di una direzione del corpo */
  const verso = (p: P) => B.gira(p)[2];
  const pezzi: { z: number; fai: () => void }[] = [];

  // ---------------------------------------------------------------- coda --
  const alzata = pitch + coda * 0.95;
  const radice = B.pro([0, -4, -52]);
  const K = terna([radice[0], radice[1], radice[2]], { yaw, pitch: alzata, roll: rollio, s });
  pezzi.push({
    z: K.gira([0, 0, -80])[2] - 6,
    fai: () => {
      // a cuneo: le due in mezzo sono le più lunghe e stanno sopra
      const N = [-3, 3, -2, 2, -1, 1, 0];
      const sotto = K.gira([0, -1, 0])[2] < 0; // vista da sotto: l'ordine si rovescia
      for (const i of sotto ? [...N].reverse() : N) {
        const lun = 176 - Math.abs(i) * 25;
        const an = i * lerp(0.035, 0.2, ventaglio);
        const A = (l: number, lat: number) => K.pro([i * 4.2 + Math.sin(an) * l + Math.cos(an) * lat, Math.abs(i) * 1.6 + (l / 170) ** 2 * 6, -Math.cos(an) * l]);
        const R = 10.5;
        const bordo: P[] = [];
        // le tre di sinistra (x positivo: la sua sinistra) hanno le barbe spezzate
        const rotta = i > 0;
        const giro = (lato: number, da: number, a: number) => {
          const passi = 9;
          for (let j = 0; j <= passi; j++) {
            const u = lerp(da, a, j / passi);
            const largo = R * Math.min(1, 0.45 + u * 1.6) * Math.min(1, (1 - u) * 7 + 0.35);
            const tacca = rotta && u > 0.38 && u < 0.97 ? [0, 0.62, 0.12, 0.45, 0.05, 0.7, 0.2, 0.5][(j * 3 + i * 2 + (lato > 0 ? 1 : 0)) % 8] : 0;
            bordo.push(A(u * lun + (tacca ? 6 : 0), lato * largo * (1 - tacca)));
          }
        };
        giro(-1, 0, 1);
        giro(1, 1, 0);
        const F = new Forma().poli(rotta ? bordo : curva(bordo, 3, true));
        pezzo(pn, F, {
          base: CE.nero,
          w: w * 0.9,
          ink: CE.ink,
          luce: [3 * s, -4 * s],
          deco: (c) => {
            tratto(c, [A(18, -R * 0.4), A(lun * 0.5, -R * 0.35), A(lun * 0.93, -R * 0.1)], R * 0.95 * s, CE.riflesso, [0.5, 0]);
            tratto(c, [A(10, 0), A(lun * 0.5, 0), A(lun * 0.97, 0)], w * 0.8, CE.ink, [0.8, 0]);
          },
        });
      }
    },
  });

  // --------------------------------------------------------------- zampe --
  const zampa = (d: number) => {
    const anca = B.pro([d * 17, 34, -6]);
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    // a terra: il piede sta fermo dove poggia; in volo si raccoglie sotto la coda
    const terra = [x + (d * 15 * cy + 4 * sy) * s, y + (-d * 15 * -sy * 0.12 + 1) * s];
    const su = B.pro([d * 13, 44, -40]);
    const piede = [lerp(terra[0], su[0], raccolte), lerp(terra[1], su[1], raccolte)];
    const gin = [lerp(anca[0], piede[0], 0.45) - sy * (5 + giu * 14) * s, lerp(anca[1], piede[1], 0.45) + 4 * s];
    const F = new Forma().arto([[anca[0], anca[1], 7 * s], [gin[0], gin[1], 3.6 * s], [piede[0], piede[1] - 3 * s, 2.7 * s]], 4);
    const dita: P[] = raccolte > 0.5 ? [[-7, 7], [-3, 9], [2, 8]] : [[16, 3.5], [12, 5.5], [6, 6.5], [-11, 3]];
    for (const [i, [a, e]] of dita.entries()) {
      const lx = raccolte > 0.5 ? a : a * sy + (i < 3 ? (i - 1) * 7 * cy : 0);
      const ly = raccolte > 0.5 ? e : e * 0.5 + (i < 3 ? 4 * cy : -2 * cy);
      F.arto([[piede[0], piede[1] - 3 * s, 2.8 * s], [piede[0] + lx * 0.6 * s, piede[1] + (ly * 0.3 - 3) * s, 2.6 * s], [piede[0] + lx * s, piede[1] + ly * s, 1.3 * s]], 3);
    }
    pezzo(pn, F, { base: CE.zampa, w: w * 0.8, ink: CE.ink, luce: [2 * s, -2 * s], forza: 0.6 });
    // i calzoni: il ciuffo nero in cima alla zampa
    const Z = new Forma().gusci([[anca[0], anca[1] - 5 * s, 9 * s], [lerp(anca[0], gin[0], 0.8), lerp(anca[1], gin[1], 0.8), 5 * s]]);
    pezzo(pn, Z, { base: CE.nero, w: w * 0.8, ink: CE.ink, luce: [3 * s, -3 * s] });
  };
  for (const d of [-1, 1]) pezzi.push({ z: -60 + verso([d, 0, 0]), fai: () => zampa(d) });

  // --------------------------------------------------------------- corpo --
  const g = 1 + resp * 0.018;
  pezzi.push({
    z: 0,
    fai: () => {
      const F = new Forma()
        .gusci([b(0, 9, -6, 42 * g), b(0, 1, 34, 37 * g)])
        .gusci([b(0, 9, -6, 42 * g), b(0, 0, -50, 19)])
        .gusci([b(0, 1, 34, 37 * g), b(0, -18, 62, 29)]);
      pezzo(pn, F, {
        base: CE.bianco,
        w,
        ink: CE.ink,
        luce: [9 * s, -10 * s],
        ombra: "rgb(178,182,206)",
        deco: (c) => {
          c.fillStyle = CE.nero;
          // il dorso, poi il cappuccio che scende sul petto
          if (verso([0, -1, 0]) > -0.35) c.fill(new Forma().catena([b(0, -24, 30, 25), b(0, -23, -14, 23), b(0, -8, -54, 19)]).p);
          c.fill(new Forma().catena([b(0, -18, 62, 32), b(0, -6, 47, 33)]).p);
          // l'orlo a ciuffi
          for (let i = 0; i < 18; i++) {
            const a = (i / 18) * TAU;
            const e = [Math.cos(a), Math.sin(a), 0];
            if (verso([e[0], e[1], 0.3]) < -0.25) continue;
            const l = 17 + ((i * 7) % 5) * 3;
            tratto(c, [B.pro([e[0] * 30, e[1] * 30 - 5, 44]), B.pro([e[0] * 37, e[1] * 37 - 1, 32]), B.pro([e[0] * 41, e[1] * 41 + 3, 32 - l])], 14 * s, CE.nero, [1, 0]);
          }
          // i riflessi del petto, a penne corte
          for (const [px, py, pz, l] of [[-15, 20, 50, 13], [6, 26, 47, 14], [-3, 9, 62, 12], [19, 12, 54, 13], [-24, 4, 52, 12], [24, -4, 56, 11]]) {
            if (verso([px, py, pz - 34]) < 0.1) continue;
            tratto(c, [B.pro([px - 5, py, pz]), B.pro([px, py + 5, pz - 4]), B.pro([px + 5, py, pz])], 3.2 * s, CE.riflesso, [0.2, 0.2]);
            tratto(c, [B.pro([px, py - 8, pz + 3]), B.pro([px, py, pz])], l * 0.18 * s, CE.riflesso, [0.6, 0]);
          }
          // penne del ventre
          for (const [px, py, pz] of [[-14, 46, 6], [8, 49, -2], [22, 41, -16], [-26, 38, -14]])
            if (verso([px, py, pz]) > 0) tratto(c, [B.pro([px - 5, py, pz + 2]), B.pro([px, py + 2, pz - 5]), B.pro([px + 5, py, pz + 1])], w * 0.9, "rgba(90,98,120,.6)");
        },
      });
      // il luccichio tra le penne del petto
      const l = [yaw > 0.3 ? -12 : yaw < -0.3 ? 12 : 4, 30, 56];
      if (verso([l[0] * 0.8, l[1], 34]) > 6) {
        const q = B.pro(l);
        scheggia(pn, q[0], q[1], 10 * s, 0.2 + rollio, tesoro, w * 0.7);
        tratto(c, [[q[0] - 8 * s, q[1] + 5 * s], [q[0], q[1] + 9 * s], [q[0] + 8 * s, q[1] + 4 * s]], 5 * s, CE.nero, [0.3, 0.3]);
      }
    },
  });

  // ----------------------------------------------------------------- ali --
  const alaChiusa = (d: number) => {
    const W = (px: number, py: number, pz: number) => B.pro([d * px, py, pz]);
    const F = new Forma().poli(curva([W(30, -14, 50), W(27, -36, 22), W(18, -36, -26), W(8, -22, -78), W(4, -10, -112), W(14, -2, -84), W(34, 14, -34), W(45, 20, 6), W(41, 8, 38)], 6, true));
    pezzo(pn, F, {
      base: CE.nero,
      w,
      ink: CE.ink,
      luce: [5 * s, -6 * s],
      deco: (c) => {
        // le remiganti blu, una sull'altra
        for (const [i, q] of [0, 1, 2, 3].entries())
          tratto(c, [W(44 - q * 3, 11 - q * 8, 6 - i * 4), W(33 - q * 3, 5 - q * 7, -40), W(12, -7 - q * 3.6, -98 + q * 8)], (8.4 - q) * s, i % 2 ? "#31586a" : CE.riflesso, [0.7, 0]);
        tratto(c, [W(46, 6, -4), W(34, 0, -44), W(13, -9, -92)], 2 * s, CE.lucido, [0.2, 0]);
        // la spalla bianca, netta
        c.fillStyle = CE.bianco;
        c.fill(new Forma().poli(curva([W(34, -22, 38), W(26, -37, 16), W(18, -37, -28), W(18, -30, -46), W(33, -20, -20), W(40, -13, 14)], 5, true)).p);
        for (const q of [0, 1, 2]) tratto(c, [W(39, -8 + q * 7, 24 - q * 3), W(43, -3 + q * 7, 15 - q * 3), W(42, -4 + q * 7, 6 - q * 3)], w * 0.9, CE.riflesso);
      },
    });
  };
  for (const d of [-1, 1]) {
    const lat = verso([d, 0, 0]);
    if (ali < 0.12) pezzi.push({ z: lat * 40 + verso([0, -1, 0]) * 12 + 2, fai: () => alaChiusa(d) });
    else
      pezzi.push({
        z: lat * 40 + verso([0, -1, 0]) * 14 + 3,
        fai: () =>
          alaAperta(pn, B, {
            spalla: [d * 24, -22, 30],
            d,
            apre: clamp(ali),
            colpo,
            braccio: 62,
            mano: 104,
            corda: 66,
            remiganti: 9,
            colori: { base: CE.nero, penne: "#31586a", ink: CE.ink, specchio: CE.bianco, spalla: CE.bianco, filo: CE.lucido },
            w,
          }),
      });
  }

  // --------------------------------------------------------------- testa --
  const n = B.pro([0, -27 - cresta * 2, 74]);
  const H = terna([n[0], n[1], n[2]], { yaw: testaYaw, pitch: testaPitch, roll: testaRoll + rollio * 0.4, s: s * 1.13 });
  const h = (px: number, py: number, pz: number, r: number) => palla(H, [px, py, pz], r);
  const becco = () => {
    const ap = bocca * 0.62;
    const giuB = (px: number, py: number, pz: number) => {
      const dz = pz - 24;
      return [px, py + dz * Math.sin(ap), 24 + dz * Math.cos(ap)];
    };
    const G = (px: number, py: number, pz: number, r: number) => {
      const q = giuB(px, py, pz);
      return h(q[0], q[1], q[2], r);
    };
    if (bocca > 0.04) {
      const M = new Forma().gusci([h(0, 10, 28, 9), h(0, 11, 58, 2), G(0, 12, 54, 2)]);
      pezzo(pn, M, { base: CE.gola, w: w * 0.6, ink: CE.ink, forza: 0 });
    }
    pezzo(pn, new Forma().catena([G(0, 13, 26, 9), G(0, 14, 48, 5), G(0, 15, 68, 1.3)]), { base: "#272d37", w: w * 0.9, ink: CE.ink, luce: [2 * s, -3 * s] });
    if (preda > 0.5) {
      const q = H.pro([0, 14, 70]);
      scheggia(pn, q[0], q[1] + 3 * s, 11 * s, 0.5, tesoro + 1, w * 0.8);
    }
    pezzo(pn, new Forma().catena([h(0, 4, 26, 13), h(0, 5, 48, 8.5), h(0, 11, 70, 3.4), h(0, 16, 79, 1.2)]), {
      base: CE.becco,
      w: w * 0.9,
      ink: CE.ink,
      luce: [3 * s, -4 * s],
      deco: (c) => {
        tratto(c, [H.pro([3, -7, 34]), H.pro([2, -3, 52]), H.pro([1, 6, 70])], 4 * s, "#7c8899", [0.4, 0]);
        // le setole alla radice
        for (const d of [-1, 1]) tratto(c, [H.pro([d * 11, 0, 26]), H.pro([d * 9, 1, 38]), H.pro([d * 6, 3, 46])], 7 * s, CE.nero, [1, 0]);
      },
    });
  };
  const via = H.gira([0, 0, 1])[2] < -0.1;
  pezzi.push({
    z: Math.max(n[2] / s, via ? -999 : 30) + (via ? 0 : 60),
    fai: () => {
      if (via) becco();
      const F = new Forma().gusci([h(0, -2, 0, 37), h(0, 6, 9, 32), h(0, 14, -10, 29)]);
      for (const [px, l] of [[-7, 9], [2, 13], [9, 8]]) F.gusci([h(px, -31, -8, 8), h(px * 1.3, -34 - l * cresta, -14 - l * (0.5 + cresta * 0.4), 1.4)]);
      pezzo(pn, F, {
        base: CE.nero,
        w,
        ink: CE.ink,
        luce: [7 * s, -8 * s],
        ombra: "rgb(150,150,176)",
        deco: (c) => {
          // la calotta lucida e la guancia
          const L = pn.luce.lato;
          c.fillStyle = CE.riflesso;
          const q = h(0, 0, 0, 1);
          c.beginPath();
          c.ellipse(q[0] + L * 9 * s, q[1] - 26 * s, 19 * s, 7 * s, L * 0.42, 0, TAU);
          c.fill();
          c.fillStyle = CE.lucido;
          c.beginPath();
          c.ellipse(q[0] + L * 13 * s, q[1] - 28.5 * s, 8 * s, 2.6 * s, L * 0.5, 0, TAU);
          c.fill();
          for (const d of [-1, 1])
            for (const [px, py, pz] of [[30, 18, 12], [33, 12, -4], [26, 27, 8], [31, 23, -8]])
              if (H.gira([d * px, 0, pz])[2] > 2) tratto(c, [H.pro([d * (px - 3), py - 5, pz + 7]), H.pro([d * px, py, pz]), H.pro([d * px, py + 6, pz - 8])], 3.6 * s, CE.riflesso, [0.6, 0]);
        },
      });
      if (via) return;
      for (const d of testaYaw < 0 ? [-1, 1] : [1, -1]) {
        const T = 0.74;
        const R = 15.5 * (1 + sorpresa * 0.12);
        const p = [d * Math.sin(T) * 34, -5, Math.cos(T) * 34];
        occhio(pn, H, p, [Math.cos(T) * R, 0, -d * Math.sin(T) * R], [0, R * 1.1, 0], {
          chiuso: Math.max(chiuso, furba * 0.3),
          gx,
          gy,
          iride: "#46607a",
          iride2: "#141a24",
          pup,
          pelle: "#2b4553",
          ink: chiuso > 0.92 ? CE.lucido : "#070a0f",
          w: w * 0.95,
          felice,
          sotto: furba * 0.55 + felice * 0.4,
          rabbia: furba * 0.55,
          irr: 0.9,
        });
      }
      becco();
    },
  });

  pezzi.sort((a, q) => a.z - q.z);
  for (const p of pezzi) p.fai();
  void t;
}

export const pupazzo: Pupazzo<PosaCecca> = { id: "cecca", scala: 1.2, disegna: cecca };
