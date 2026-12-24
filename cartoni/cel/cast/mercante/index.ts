// cartoni/cel/cast/mercante/index.ts — il Mercante delle Vie, un dromedario: lento di passo, svelto di parola.
//
// Comanda la scheda (saga/bible/comprimari/il-mercante-delle-vie.md, «Morfologia di reference»): alto, ossa lunghe,
// sabbia-strada consunta su gomiti e ginocchia, ciglia lunghissime; IL SEGNO: la gobba piegata di lato e
// al collo una campanella muta, senza batacchio. Il labbro di sotto pende e mastica sempre: `mastica`
// 0…1 (1). `carico: 0` lo mostra senza sacchi.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, pezzo, tratto } from "../../motore/inchiostro";
import { TAU, dado, palla } from "../../motore/numeri";
import { type RazzaZoccoli, falcata, giroCollo, zoccoli } from "../montanaro/corpo";
import type { PosaZoccoli } from "../montanaro/posa";
import { sfera, zona } from "../../attrezzi/corpo/pelle";

export interface PosaMercante extends PosaZoccoli {
  mastica?: number;
  carico?: number;
}
const INK = "#33271c";
const K0 = { pelo: "#b99a6b", scuro: "#7d6647" };

export const LUI = (posa: PosaMercante, t: number): RazzaZoccoli => {
  const m = (posa.mastica ?? 1) * (1 - Math.min(1, (posa.bocca ?? 0) * 4));
  return {
    scala: 2.9, pelo: K0.pelo, calze: "#a3855a", ventre: "#cdb389", faccia: "#c3a677", muso: "#d8c39c", naso: "#6b533b", zoccolo: "#6b5640", ink: INK,
    iride: "#7a5428", iride2: "#33200f", pup: 0.56, palpebra: 0.36, occhio: 1.08,
    gamba: 158, lungo: 66, grosso: 1.12, zampa: 1.25, collo: 128, colloGrosso: 0.8, colloVia: 1.62, colloPiega: 1.45, testa: 1.2, musoLungo: 1.12, orecchio: 0.7, spaccato: true, coda: "lunga",
    sagoma(F, { V, R }) {
      // la gobba, che pende verso la sua sinistra
      F.gusci([[0, -196, -30, 34], [10, -226, -22, 24], [22, -250, -18, 13]].map((q) => sfera(V, R(q)))).gusci([[0, -196, 10, 34], [10, -226, -8, 24], [22, -250, -18, 13]].map((q) => sfera(V, R(q))));
    },
    mantello(c, { V, CORPO }) {
      // consunto a chiazze
      const r = dado(77);
      for (const [u, a] of [[0.14, 1.4], [0.5, 1.7], [0.56, 1.3], [0.2, 1.9]]) for (const d of [-1, 1]) for (let i = 0; i < 5; i++) {
        const [uu, aa] = [u + (r() - 0.5) * 0.08, d * (a + (r() - 0.5) * 0.5)];
        if (V.verso(CORPO.fuori(uu, aa)) > 0.1) tratto(c, [[uu + 0.02, aa], [uu - 0.02, aa + 0.05]].map(([p, z]) => V.pro(CORPO.pelle(p, z))), 5 * V.s, "rgba(125,102,71,.55)", [0.2, 0.2]);
      }
    },
    segni(c, H, w) {
      for (const d of [-1, 1]) if (H.gira([d * 0.8, 0, 0.5])[2] > 0.05) {
        // la piega sotto l'occhio
        tratto(c, [[d * 14, 3, 27], [d * 22, 6, 18], [d * 27, 2, 8]].map((p) => H.pro(p)), w, "rgba(90,66,42,.6)", [0.2, 0.2]);
      }
    },
    corno(pn, H, w, d) {
      // le ciglia, lunghissime e piene di polvere (il gancio delle corna: dopo la testa)
      if (H.gira([d * 0.8, 0, 0.55])[2] < 0.05) return;
      const giu = 5 + 8 * Math.max(posa.chiuso ?? 0, 0.2);
      for (const k of [0, 1, 2, 3]) tratto(pn.c, [[d * (16 + k * 3.6), -17 + k * 0.8, 27 - k * 4.6], [d * (21 + k * 4.4), -21 + giu * 0.6, 32 - k * 4], [d * (24 + k * 5.4), -19 + giu, 34 - k * 4]].map((p) => H.pro(p)), w * 1.3, "#4a3826", [0.8, 0.1]);
    },
    barba(pn, H, w) {
      // il labbro di sotto, che pende e lavora da solo
      const [a, b] = [Math.sin(t * 5.2) * 3.4 * m, Math.cos(t * 5.2) * 1.6 * m];
      const h = (x: number, y: number, z: number, r: number) => palla(H, [x, y, z], r);
      pezzo(pn, new Forma().gusci([h(0, 22, 44, 9), h(a, 28 + b, 58, 9.5), h(a * 1.2, 31 + b, 66, 6)]), { base: "#cdb68e", w: w * 0.9, ink: INK, luce: [2 * H.s, -2 * H.s], forza: 0.6 });
    },
    addosso(b) {
      const { pn, V, CORPO, R, pezzi } = b;
      const s = V.s;
      // la campanella muta: al collo, con la bocca vuota
      pezzi.push({ z: b.diSpalle ? 0.2 : V.verso([0, 0, 1]) < -0.9 ? -1 : 75, fai: () => {
        const giro = giroCollo(b, 0.8, 1.03);
        if (giro.length > 3) {
          tratto(pn.c, giro, 5 * s + pn.w * 1.4, INK, [0.8, 0.8]);
          tratto(pn.c, giro, 5 * s, "#8c4a35", [0.8, 0.8]);
        }
        const q = V.pro(CORPO.pelle(0.8, Math.PI, 1.05));
        const an = Math.sin(t * 1.6) * 0.08 + (posa.passo ? Math.sin(posa.passo * 2) * 0.16 : 0);
        const P = (x: number, y: number) => [q[0] + (x * Math.cos(an) - y * Math.sin(an)) * s, q[1] + (x * Math.sin(an) + y * Math.cos(an)) * s];
        pezzo(pn, new Forma().poli([P(-4, 0), P(4, 0), P(8, 8), P(12, 22), P(-12, 22), P(-8, 8)]), { base: "#b98a3c", w: pn.w * 0.9, ink: INK, luce: [3 * s, -3 * s], deco: (c) => tratto(c, [P(-9, 15), P(0, 16), P(9, 15)], pn.w * 0.9, "rgba(80,50,20,.6)", [0.3, 0.3]) });
        const bb = P(0, 22);
        pn.c.fillStyle = "#3a2714";
        pn.c.beginPath();
        pn.c.ellipse(bb[0], bb[1], 11 * s, 3 * s, an, 0, 7);
        pn.c.fill();
      } });
      if ((posa.carico ?? 1) < 0.5) return;
      const vicino = V.verso([1, 0, 0]) > 0 ? 1 : -1;
      const lato = (d: number) => {
        // la coperta a righe, il fagotto, la corda
        for (const [i, q] of [[36, -168, -34, 25], [38, -166, 12, 27], [37, -190, -10, 19]].entries()) {
          const p = sfera(V, R([q[0] * d, q[1], q[2], q[3]]));
          const F = new Forma().poli([...Array(16)].map((_, k) => [p[0] + Math.cos((k / 16) * TAU) * p[2] * (1 + 0.04 * Math.sin(k * 3 + i)), p[1] + Math.sin((k / 16) * TAU) * p[2] * 1.05]));
          pezzo(pn, F, { base: ["#a5674a", "#8f8358", "#c2a477"][i], w: pn.w, ink: INK, luce: [5 * s, -6 * s], deco: (c) => {
            for (const e of [-0.45, 0.35]) tratto(c, [[p[0] + e * p[2], p[1] - p[2]], [p[0] + e * p[2] * 1.4, p[1]], [p[0] + e * p[2], p[1] + p[2]]], 3.4 * s, "#e0cda2", [0.8, 0.8]);
          } });
        }
      };
      pezzi.push({ z: -10, fai: () => lato(-vicino) }, { z: 71, fai: () => {
        pn.c.save();
        pn.c.clip(CORPO.sagoma(V).p);
        const coperta = Math.abs(V.verso([0, 0, 1])) < 0.93; // di fronte e di spalle la coprono il petto e la groppa
        if (coperta) zona(V, CORPO, 0.18, 0.5, () => -1.7, () => 1.7, 14, 14).colora(pn.c, "#7a3f30");
        if (coperta) zona(V, CORPO, 0.2, 0.48, () => -1.62, () => 1.62, 14, 14).colora(pn.c, "#a5674a");
        pn.c.restore();
        lato(vicino);
      } });
    },
  };
};
export const FALCATA_MERCANTE = falcata(LUI({}, 0));
export const pupazzo: Pupazzo<PosaMercante> = { id: "mercante", scala: 2.9, disegna: (pn: Penna, p: Posto, posa: PosaMercante) => zoccoli(pn, p, posa, LUI(posa, p.t)) };
