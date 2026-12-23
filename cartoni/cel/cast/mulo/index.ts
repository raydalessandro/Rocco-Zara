// cartoni/cel/cast/mulo/index.ts — il mulo grigio, e la colonna dei muli.
//
// Comanda la scheda del mulo (saga/bible, «Morfologia di reference»): grande, il muso brizzolato, gli occhi scuri con la palpebra
// pesante, la criniera corta tagliata storta; IL SEGNO: due strisce di pelo rovinato sui fianchi, dove
// il basto ha premuto anni, e la riga chiara sul collo. `basto`: 0 senza, 1 vuoto, 2 carico di pietre,
// 3 carico di sacchi. Con `seme` ≥ 1 sono gli altri muli della colonna, bruni e senza segni.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, dado, lerp, mix } from "../../motore/numeri";
import { trattoInVista } from "../lontra/attacchi";
import { ciuffo, sfera, zona } from "../zara/pelle";
import { type Banco, type RazzaZoccoli, falcata, zoccoli } from "../montanaro/corpo";
import type { PosaZoccoli } from "../montanaro/posa";

export interface PosaMulo extends PosaZoccoli {
  basto?: number;
}
const INK = "#2b2521";
const LEGNO = "#8a6440";
const LEGNO2 = "#6e4d31";

/** Un'asse fra due punti del corpo. */
function asse({ pn, V, R }: Banco, a: P, b: P, r: number, base = LEGNO): void {
  const s = V.s;
  const [p, q] = [sfera(V, R([...a, r])), sfera(V, R([...b, r]))];
  pezzo(pn, new Forma().gusci([p, q]), { base, w: pn.w * 0.9, ink: INK, luce: [2 * s, -3 * s], forza: 0.8, deco: (c) => tratto(c, [p, [lerp(p[0], q[0], 0.5), lerp(p[1], q[1], 0.5) + r * 0.2 * s], q], pn.w * 0.6, "rgba(60,38,22,.55)", [0.1, 0.1]) });
}

/** Il basto e quello che porta. `cima`: a che altezza sta la schiena; `da`…`a`: fra che z. */
export function basto(b: Banco, cimaFerma = -217, da = -46, a = 30): void {
  const { pn, V, CORPO, R, posa, pezzi } = b;
  const quanto = (posa as PosaMulo).basto ?? 1;
  if (quanto < 0.5) return;
  const s = V.s;
  // vuoto balla: legni che toccano legni
  const balla = quanto < 1.5 && posa.passo ? Math.sin(2 * posa.passo + 0.8) * 2.5 : 0;
  const cima = cimaFerma + balla;
  const [z0, z1] = [da, a];
  const vicino = V.pro([1, 0, 0])[2] > V.pro([-1, 0, 0])[2] ? 1 : -1;
  const lato = (d: number) => {
    // la coperta sotto, poi l'arcione, poi il carico
    for (const z of [z0, z1]) asse(b, [d * 3, cima - 22, z], [d * 50, cima + 34, z], 5.5);
    for (const [xx, yy] of [[27, 4], [47, 26]]) asse(b, [d * xx, cima + yy, z0 - 12], [d * xx, cima + yy, z1 + 12], 4.6, LEGNO2);
    if (quanto >= 1.5) {
      const r = dado(17 + d);
      const pietre = quanto < 2.5;
      const Q = pietre ? [[56, 58, -44, 21], [60, 60, -2, 25], [56, 57, 34, 20], [58, 26, -26, 19], [57, 24, 14, 21], [42, 0, -6, 17]] : [[56, 46, -32, 30], [56, 48, 22, 31]];
      Q.forEach(([xx, yy, z, ra], i) => {
        const p = sfera(V, R([d * xx, cima + yy, z, ra]));
        const n = pietre ? 7 : 14;
        const F = new Forma().poli([...Array(n)].map((_, k) => {
          const a = (k / n) * TAU + i;
          const q = p[2] * (pietre ? 0.86 + r() * 0.24 : 1 + 0.03 * Math.sin(k * 2));
          return [p[0] + Math.cos(a) * q, p[1] + Math.sin(a) * q * (pietre ? 0.88 : 1.12)];
        }));
        const base = pietre ? mix("#9b958c", "#7f7a74", r()) : mix("#c2a477", "#a98b60", r());
        pezzo(pn, F, { base, w: pn.w, ink: INK, luce: [6 * s, -7 * s], deco: (c) => tratto(c, [[p[0] - p[2] * 0.4, p[1] - p[2] * 0.1], [p[0], p[1] + p[2] * 0.12], [p[0] + p[2] * 0.36, p[1] - p[2] * 0.05]], pn.w * 0.8, "rgba(50,40,34,.5)", [0.1, 0.1]) });
      });
      // la corda che lo tiene
      const Z = [[34, cima - 4, -6], [74, cima + 24, -6], [84, cima + 60, -6], [62, cima + 88, -6]].map(([a, bb, z]) => V.pro(R([d * a, bb, z])));
      tratto(pn.c, Z, 4.5 * s + pn.w * 1.4, INK, [0.8, 0.8]);
      tratto(pn.c, Z, 4.5 * s, "#cdb588", [0.8, 0.8]);
    }
  };
  // proprio di fronte o di spalle i due lati fanno un arco solo, davanti o dietro al corpo
  const verso = V.verso([0, 0, 1]);
  pezzi.push({ z: -10, fai: () => (verso > 0.93 && lato(vicino), verso > -0.93 && lato(-vicino)) });
  pezzi.push({ z: 72, fai: () => {
    // la coperta e il sottopancia, sulla pelle; di fronte e di spalle il petto e la groppa li coprono
    const fianco = Math.abs(verso) < 0.93;
    if (verso >= 0.93) return;
    const { c } = pn;
    const striscia = (u: number, a0: number, a1: number, l: number, col: string, orlo: number) => {
      const pez = trattoInVista(V, CORPO.C, [...Array(57)].map((_, i) => lerp(a0, a1, i / 28)).filter((a) => V.verso(CORPO.fuori(u, a)) > 0.06).map((a) => CORPO.pelle(u, a, 1.03)));
      if (pez.length < 3) return;
      tratto(c, pez, l * s + orlo, INK, [1, 1]);
      tratto(c, pez, l * s, col, [1, 1]);
    };
    c.save();
    c.lineCap = "butt";
    if (fianco) striscia(0.36, -Math.PI, Math.PI, 7, "#6a4a30", pn.w * 1.6);
    c.restore();
    c.save();
    c.clip(CORPO.sagoma(V).p);
    if (fianco) zona(V, CORPO, 0.2, 0.52, () => -1.4, () => 1.4, 14, 14).colora(c, INK);
    if (fianco) zona(V, CORPO, 0.21, 0.51, () => -1.37, () => 1.37, 14, 14).colora(c, "#a5674a");
    if (fianco) zona(V, CORPO, 0.235, 0.485, () => -1.29, () => 1.29, 14, 14).colora(c, "#b8805c");
    c.restore();
    for (const z of [z0, z1]) asse(b, [-3, cima - 22, z], [3, cima - 22, z], 6);
    asse(b, [0, cima - 12, z0 - 8], [0, cima - 12, z1 + 8], 4.6, LEGNO2);
    if (!fianco) lato(-vicino);
    lato(vicino);
  } });
}

function criniera(b: Banco, storta: boolean, col: string): void {
  const { V, CORPO, pn, pezzi } = b;
  const r = dado(storta ? 5 : 9);
  pezzi.push({ z: b.diSpalle ? 0.2 : V.verso([0, 0, 1]) > 0 ? 55 : V.verso([0, 0, 1]) < -0.9 ? -1 : 95, fai: () => {
    const F = new Forma();
    for (let i = 0; i < 13; i++) {
      const u = lerp(0.68, 1, i / 12);
      F.poli(ciuffo(V.pro, CORPO.pelle(u, 0, 0.84), CORPO.fuori(u, 0), CORPO.lungo(u).map((v) => v * -0.5), 9, (storta ? 13 + r() * 12 : 17 + r() * 4)));
    }
    F.catena([...Array(9)].map((_, i) => sfera(V, [...CORPO.pelle(lerp(0.66, 1, i / 8), 0, 0.86), 6.5])));
    pezzo(pn, F, { base: col, w: pn.w, ink: INK, luce: [3 * V.s, -4 * V.s], forza: 0.6 });
  } });
}

export function razza(seme: number): RazzaZoccoli {
  const r = dado(seme * 53 + 11);
  const suo = seme === 0;
  const pelo = suo ? "#8f8a82" : mix("#7d6248", "#64503f", r());
  const crine = suo ? "#4a443f" : "#3d2f26";
  return {
    scala: suo ? 1.95 : lerp(1.72, 1.84, r()), pelo, calze: mix(pelo, "#40372f", 0.5), ventre: suo ? "#b9b2a6" : "#a98f72", faccia: mix(pelo, "#b3a896", suo ? 0.12 : 0.05), muso: suo ? "#d3ccc0" : "#c9b08e", naso: "#5a504a", zoccolo: "#3a322c", ink: INK,
    iride: "#5a4230", iride2: "#24180f", pup: 0.6, palpebra: suo ? 0.36 : 0.24, occhio: 1.05,
    gamba: 138, lungo: 70, grosso: 1.28, zampa: 1.4, collo: 92, colloGrosso: 1.0, colloVia: 0.86, testa: 1.12, musoLungo: 1.3, orecchio: 1.75, spaccato: false, coda: "lunga",
    mantello(c, { V, CORPO }) {
      if (!suo) return;
      const q = dado(23);
      // il pelo rovinato dal basto, due strisce per fianco; e la riga chiara della cavezza sul collo
      for (const d of [-1, 1])
        for (const [u0, u1, a] of [[0.17, 0.27, 1.25], [0.45, 0.56, 1.3]])
          for (let i = 0; i < 11; i++) {
            const u = lerp(u0, u1, q());
            const an = d * (a + (i / 11 - 0.5) * 1.0);
            if (V.verso(CORPO.fuori(u, an)) < 0.1) continue;
            tratto(c, [[u - 0.03, an - 0.03], [u, an + 0.02], [u + 0.03, an - 0.01]].map(([p, z]) => V.pro(CORPO.pelle(p, z, 1.0))), 6.5 * V.s, i % 3 ? "#c9b9ab" : "#b29c90", [0.15, 0.1]);
          }
      for (const d of [-1, 1]) {
        const riga = [0.35, 0.7, 1.05, 1.4, 1.75, 2.1].filter((a) => V.verso(CORPO.fuori(0.8, a * d)) > 0.05).map((a) => V.pro(CORPO.pelle(0.8 + 0.02 * Math.cos(a), a * d, 1)));
        if (riga.length > 2) tratto(c, riga, 6 * V.s, "#bdb5aa", [0.05, 0.05]);
      }
    },
    segni(c, H, w) {
      if (!suo) return;
      // brizzolato attorno agli occhi e sulla canna del naso
      const q = dado(31);
      for (let i = 0; i < 22; i++) {
        const d = i % 2 ? 1 : -1;
        const z = 6 + q() * 50;
        const p = [d * (10 + q() * 12), -14 + q() * 22, z];
        if (H.gira([d * 0.8, 0, 0.4])[2] < 0.05) continue;
        tratto(c, [p, [p[0], p[1] + 3, p[2] + 6]].map((v) => H.pro(v)), w * 1.1, "rgba(236,230,218,.75)", [0.2, 0.2]);
      }
    },
    addosso(b) {
      criniera(b, suo, crine);
      basto(b);
    },
  };
}
export const FALCATA_MULO = falcata(razza(0));
export const pupazzo: Pupazzo<PosaMulo> = {
  id: "mulo",
  scala: 1.95,
  disegna: (pn: Penna, posto: Posto, posa: PosaMulo) => {
    const K = razza(posa.seme ?? 0);
    zoccoli(pn, { ...posto, s: (posto.s * K.scala) / 1.95 }, { orecchie: [0.18, 0.3], ...posa }, K);
  },
};
