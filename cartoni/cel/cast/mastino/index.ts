// cartoni/cel/cast/mastino/index.ts — il Mastino del valico, e i mastini di guardia di Anguicorte.
//
// Il corpo è quello dei tozzi (orso/), a quattro zampe. Comandano la scheda (saga/bible/comprimari/il-mastino.md)
// e, per il colore, la prosa di ep12: «grigio contro il bianco». Torace enorme, giogaia, maschera nera,
// orecchie mozze, collare di cuoio con la placca liscia, le cicatrici sul petto, la fronte sempre alta.
// `seme` ≥ 1 sono le guardie: più leggere, ognuna il suo mantello. `ritta: 1` è seduto. La carica: `carica` 0…1.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, pezzo, tratto } from "../../motore/inchiostro";
import { TAU, clamp, curva, dado, lerp, mix } from "../../motore/numeri";
import { Cranio } from "../lince/cranio";
import { giroCollo } from "../montanaro/corpo";
import { type Banco, type Razza, peli, tozzo } from "../orso/corpo";
import type { PosaTozzo } from "../orso/posa";
import { zona } from "../../attrezzi/corpo/pelle";

export interface PosaMastino extends PosaTozzo {
  /** basso e tutto in avanti, 0…1: come viene alla carica */
  carica?: number;
}
const INK = "#1d1a18";
const NERO = "#26221f";
const TESTA = new Cranio([
  [0, -10, -8, 50],
  [-25, 12, 0, 39],
  [25, 12, 0, 39],
  [0, 6, 32, 30],
  [-12, 18, 48, 24],
  [12, 18, 48, 24],
  [-20, 32, 34, 17],
  [20, 32, 34, 17],
]);

function collare({ pn, V, CORPO, w }: Banco, spalle: boolean): void {
  if (!spalle) return;
  const { c } = pn;
  const s = V.s;
  const via = giroCollo({ V, CORPO }, 0.9, 1.05);
  if (via.length < 4) return;
  tratto(c, via, 13 * s + w * 1.8, INK, [0.9, 0.9]);
  tratto(c, via, 13 * s, "#4a3022", [0.9, 0.9]);
  if (V.verso(CORPO.fuori(0.9, Math.PI)) < 0.1) return;
  const q = V.pro(CORPO.pelle(0.9, Math.PI, 1.08));
  for (const [r, col] of [[10 * s + w, INK], [10 * s, "#b8b2a4"]] as const) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(q[0], q[1] + 5 * s, r, 0, 7);
    c.fill();
  }
  tratto(c, [[q[0] - 5 * s, q[1] + 1 * s], [q[0] - 1 * s, q[1] - 1 * s], [q[0] + 4 * s, q[1] + 1 * s]], 2 * s, "rgba(255,255,255,.7)", [0.2, 0.2]);
}

export function razza(seme: number): Razza {
  const r = dado(seme * 61 + 13);
  const lui = seme === 0;
  const pelo = lui ? "#8b8781" : mix(mix("#a97e4f", "#6e6a66", r()), "#5c5048", r() * 0.5);
  const chiaro = mix(pelo, "#cbb693", 0.45);
  return {
    pelo, ink: INK,
    quattro: [[0, -112, -92, 33], [0, -118, -66, 40], [0, -114, -20, 41], [0, -112, 28, 52], [0, -120, 62, 50], [0, -148, 88, 38], [0, -166, 100, 33]],
    ritta: [[0, -40, -36, 42], [0, -58, -30, 48], [0, -96, -16, 47], [0, -132, 4, 52], [0, -158, 12, 47], [0, -186, 22, 37], [0, -202, 30, 32]],
    dietro: { attacco: [[26, 14, 2], [36, 14, 10]], piede: [[29, -12, -92], [48, -12, 24]], ossa: [56, 58], r: [32, 20, 13.5, 16] },
    davanti: { attacco: [[34, 14, 2], [34, 14, 4]], piede: [[36, -12, 62], [30, -12, 58]], ossa: [56, 56], r: [28, 19, 15, 17.5] },
    riposo: [30, -12, 58],
    falcata: 92, alza: 18, unghie: [NERO, 7],
    coda: (b, va) => [[0, 0, -26, 13], [Math.sin(b.t * 1.4) * 3, 16, -46, 10 + va], [Math.sin(b.t * 1.4) * 7, 40, -56, 7], [Math.sin(b.t * 1.4) * 9, 60, -54, 4]],
    dipingi(c, b) {
      const { V, CORPO, w } = b;
      const sotto = (u: number) => Math.PI - 0.8 * Math.sin(Math.PI * clamp(lerp(0.1, 0.9, u)));
      zona(V, CORPO, 0.08, 0.96, sotto, (u) => TAU - sotto(u), 24, 8).colora(c, chiaro);
      peli(c, b, [[0.8, 0.7, 0.06], [0.76, -0.8, 0.06], [0.6, 1.2, 0.06], [0.56, -1.2, 0.06], [0.4, 0.8, 0.06], [0.34, -0.9, 0.06], [0.2, 1.1, 0.06]], mix(pelo, INK, 0.45), 1);
      // le cicatrici sul petto: sottili, vecchie
      if (lui) for (const [u, a] of [[0.7, 2.7], [0.66, 3.2], [0.72, 3.6], [0.6, 2.5]]) if (V.verso(CORPO.fuori(u, a)) > 0.1) tratto(c, [[u + 0.03, a - 0.12], [u, a], [u - 0.03, a + 0.08]].map(([p, q]) => V.pro(CORPO.pelle(p, q))), w * 1.4, "#e4d6c0", [0.1, 0.1]);
      // la giogaia: due pieghe sotto la gola
      for (const u of [0.8, 0.86]) if (V.verso(CORPO.fuori(u, Math.PI)) > 0.05) tratto(c, [-0.7, 0, 0.7].map((a) => V.pro(CORPO.pelle(u - 0.015 * (1 - Math.abs(a)), Math.PI + a))), w, "rgba(40,32,28,.5)", [0.1, 0.1]);
    },
    addosso: collare,
    testa: {
      cranio: TESTA, larghe: 3, scala: lui ? 0.98 : 1.04,
      su: [[0, -20, 22], [0, -30, 16]],
      cresce: true,
      orecchio(b, d, giu, quanto = 1) {
        const { pn, w, h, s } = b;
        // mozze, corte
        const F = new Forma().gusci([...[[30, -46, -6, 13], [45 + giu * 6, -54 + giu * 18, -10, 8]].map((q, i) => {
          const [x, y, z, r] = [50 + giu * 8, -62 + giu * 30, -12, 3.5].map((p, j) => lerp(p, q[j], i ? 1 : 0.55 + 0.45 * quanto));
          return h(d * x, y, z, r);
        }), h(d * (50 + giu * 8), -62 + giu * 30, -12, 3.5)]);
        pezzo(pn, F, { base: NERO, w, ink: INK, luce: [3 * s, -3 * s] });
      },
      dipingi(c, b) {
        const { H, h, pro, vede } = b;
        if (vede([0, 0, 1]) > -0.15) {
          // la maschera nera, piena sul muso, fin sotto gli occhi
          c.fillStyle = NERO;
          c.beginPath();
          curva([[0, -12, 58], [18, -4, 54], [34, 6, 42], [48, 24, 26], [44, 52, 20], [0, 58, 50], [-44, 52, 20], [-48, 24, 26], [-34, 6, 42], [-18, -4, 54]].map(pro), 6, true).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
          c.fill();
        }
        // e il muso è nero anche di fianco: è un volume, non una macchia davanti
        if (vede([0, 0, 1]) > -0.6) {
          c.fillStyle = NERO;
          c.fill(new Forma().gusci([h(0, 13, 52, 26), h(0, 34, 38, 25)]).p);
        }
        // le rughe della fronte
        TESTA.righe(H, [[[[-5, 40], [-8, 52], [-5, 64]], 2.6], [[[5, 40], [8, 52], [5, 64]], 2.6], [[[-22, 38], [-26, 48], [-22, 58]], 2.4], [[[22, 38], [26, 48], [22, 58]], 2.4]]).colora(c, mix(pelo, INK, 0.5));
      },
      bocca: { y: 30, z: 70, l: 26 },
      naso: { y: 6, z: 71, r: 10, col: "#141110" },
      occhio: { x: 25, y: -13, z: 34, r: 10.5, a: 0.55, iride: "#b07a3a", iride2: "#472a10", pup: 0.46, calma: 0.2, pelle: mix(pelo, NERO, 0.5) },
      sopra(b) {
        // le labbra che pendono
        const { pn, pro, w, vede } = b;
        for (const d of [-1, 1]) if (vede([d * 0.6, 0, 0.8]) > 0) tratto(pn.c, [[d * 22, 31, 56], [d * 30, 42, 44], [d * 26, 51, 40], [d * 14, 49, 52]].map(pro), w * 1.1, "rgba(150,138,126,.55)", [0.2, 0.2]);
      },
    },
  };
}
export const FALCATA_MASTINO = (92 / 0.62) * 2.95;
/** La posa del corpo che c'è sotto. La fronte sempre alta: solo per la carica va giù. */
export const corpoDi = (posa: PosaMastino): PosaTozzo => {
  const k = posa.carica ?? 0;
  return { ritta: 0, ...posa, collo: lerp(posa.collo ?? 0.15, -0.55, k), testaPitch: (posa.testaPitch ?? -0.04) + 0.18 * k, rabbia: Math.max(posa.rabbia ?? 0.2, 0.7 * k) };
};
export const pupazzo: Pupazzo<PosaMastino> = {
  id: "mastino",
  scala: 2.95,
  disegna: (pn: Penna, p: Posto, posa: PosaMastino) => tozzo(pn, { ...p, s: p.s * (posa.seme ? 0.72 : 1) }, corpoDi(posa), razza(posa.seme ?? 0)),
};
