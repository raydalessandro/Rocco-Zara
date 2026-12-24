// cartoni/cel/cast/zolla/index.ts — Zolla, l'elefantessa: la memoria che sta nella terra.
//
// Comanda la scheda (saga/bible/comprimari/la-memoria-sepolta.md, «Morfologia di reference»): monumentale, grigio-selciato
// con crepe chiare come commessure, le orecchie dagli orli mangiati; IL SEGNO: la zanna SINISTRA spezzata
// a metà e levigata. Occhi piccoli, palpebra lenta. La zampa si posa piatta: `zoccoloA` e `zoccoloSu`,
// come per gli zoccoli. La proboscide: `proboscide` è dove arriva la punta, nel corpo, con `proboscideSu` 0…1.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, type Pezzo, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, type Terna, clamp, curva, curva3, dado, lerp, palla } from "../../motore/numeri";
import { voltaOcchio } from "../../attrezzi/corpo/attacchi";
import { type Banco, type RazzaZoccoli, falcata, zoccoli } from "../montanaro/corpo";
import type { PosaZoccoli, Punto } from "../montanaro/posa";
import { pezzoNascente } from "../../attrezzi/corpo/pelle";

export interface PosaZolla extends PosaZoccoli {
  proboscide?: Punto;
  proboscideSu?: number;
  /** la punta che si arriccia: per prendere, o scostare la polvere, 0…1 */
  riccio?: number;
}
const K = { pelle: "#7c7873", chiaro: "#9c978f", scuro: "#5c5854", zanna: "#cfc8ba", ink: "#26221f" };

function testa(b: Banco, H: Terna, soloCranio = false): Forma {
  const { pn, V, R, t } = b;
  const { c } = pn;
  const posa = b.posa as PosaZolla;
  const { chiuso = 0, gx = 0, gy = 0, bocca = 0, orecchie = [0, 0], testaYaw = (posa.yaw ?? 0.7) * 0.9, triste = 0, felice = 0, sorpresa = 0, riccio = 0 } = posa;
  const w = pn.w;
  const s = H.s;
  const h = (a: number, q: number, z: number, r: number) => palla(H, [a, q, z], r);
  const pro = (p: P) => H.pro(p);
  const vede = (p: P) => H.gira(p)[2];
  const guarda = vede([0, 0, 1]);
  const lon = Math.sin(testaYaw) < 0 ? -1 : 1;
  const base: Pezzo = { base: K.pelle, w, ink: K.ink, ombra: "rgb(184,168,172)", luce: [6 * s, -7 * s] };

  const orecchio = (d: number) => {
    const sv = Math.sin(t * 0.9 + d) * 0.05 + orecchie[d < 0 ? 0 : 1] * 0.5;
    // l'orlo mangiato: qualche morso, sempre gli stessi
    const r = dado(d > 0 ? 9 : 4);
    const orlo: P[] = [[24, -26, 0], [44, -40, -14], [66, -34, -30], [76, -12, -38], [72, 14, -36], [60, 38, -28], [44, 50, -18], [32, 34, -4]].map(([x, y, z]) => [d * (24 + (x - 24) * (1 - 0.3 * sv)), y, z - (x - 24) * sv]);
    const Q = curva3(orlo, 5).map((p, i) => {
      const morso = i > 8 && i < 32 && r() < 0.3 ? 0.93 : 1;
      return pro([d * (24 + (Math.abs(p[0]) - 24) * morso), p[1] * morso, p[2]]);
    });
    pezzo(pn, new Forma().poli(Q), { ...base, base: vede([d * 0.2, 0, 1]) > 0 ? K.pelle : K.scuro, luce: [4 * s, -4 * s], deco: (c) => {
      if (vede([d * 0.2, 0, 1]) > 0) {
        c.fillStyle = "#8d827b";
        c.beginPath();
        curva([[36, -20, -4], [56, -22, -20], [62, 2, -26], [54, 24, -20], [40, 32, -8]].map(([x, y, z]) => pro([d * x, y, z])), 6, true).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
        c.fill();
      }
      for (const [y, z] of [[-14, -16], [8, -16]]) tratto(c, [pro([d * 34, y, -4]), pro([d * 50, y + 6, z]), pro([d * 62, y + 16, z - 12])], w * 0.8, "rgba(50,44,42,.4)", [0.2, 0.1]);
    } });
  };
  const zanna = (d: number) => {
    const rotta = d > 0;
    const Q = (rotta ? [[19.5, 28, 34], [20, 32, 39], [22, 43, 51], [23, 49, 59]] : [[19.5, 28, 34], [20, 34, 41], [23, 52, 62], [21, 52, 82]]).map(([x, y, z], i) => h(d * x, y, z, rotta ? [5.6, 5.5, 5, 4.6][i] : [5.6, 5.2, 3.6, 1.6][i]));
    const F = new Forma().arto(rotta ? Q.slice(0, 3) : Q);
    if (rotta) {
      // il moncone finisce a schegge, una più lunga delle altre
      const [p, q] = [Q[2], Q[3]];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const [ux, uy] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
      const r = p[2];
      F.poli([[0, -1], [0.7, -0.96], [0.95, -0.5], [0.55, -0.22], [1.75, 0.22], [1.05, 0.52], [1.3, 0.8], [0, 1]].map(([v, e]) => [p[0] + ux * v * r * 1.25 - uy * e * r, p[1] + uy * v * r * 1.25 + ux * e * r]));
    }
    pezzo(pn, F, { ...base, base: rotta ? "#ddd5c4" : K.zanna, w: w * 0.9, luce: [2.5 * s, -2.5 * s], deco: (c) => tratto(c, Q.slice(1).map((q) => [q[0] - 1.2 * s, q[1] + 1.4 * s]), 1.6 * s, "rgba(120,104,84,.4)", [0.2, 0.1]) });
    // la radice sta nella guancia: un labbro di pelle la copre
    const L = [h(d * 17, 14, 23, 7.6), h(d * 19.5, 26, 32, 7.2)];
    const S = new Forma().gusci(L);
    pezzoNascente(pn, S, { ...base, luce: [1.5 * s, -2 * s] }, [L[0][0], L[0][1]], [L[1][0], L[1][1]]);
  };
  /** la proboscide: appesa dal muso, o tesa verso un punto del corpo */
  const naso = () => {
    const su = clamp(posa.proboscideSu ?? (posa.proboscide ? 1 : 0));
    const dond = Math.sin(t * 0.8) * 4;
    const giu = [[0, 6, 32, 20], [0, 34, 47, 17], [dond * 0.3, 70, 52, 13.5], [dond, 106, 50, 11], [dond * 1.2, 134, 56, 9], [dond * 1.2, 142 - 10 * riccio, 70, 7.5]].map(([x, y, z, r]) => h(x, y, z, r));
    // col muso basso la proboscide si posa e si arrotola in avanti, non entra nella terra
    const suolo = V.pro([0, 0, 90])[1];
    for (const [i, q] of giu.entries()) {
      const sotto = q[1] + q[2] - suolo;
      if (sotto <= 0) continue;
      q[1] -= sotto;
      q[0] += sotto * 0.5 * Math.sin(testaYaw) + (i % 2 ? 1 : -1) * 0.1 * sotto;
    }
    let Q = giu;
    if (su > 0 && posa.proboscide) {
      const m = V.pro(R(posa.proboscide));
      const [a, b1] = [giu[0], giu[1]];
      const ver = [m[0] - b1[0], m[1] - b1[1]];
      // si alza con un'ansa: prima giù, poi verso il punto
      const teso = [a, b1, [b1[0] + ver[0] * 0.3, b1[1] + ver[1] * 0.3 + 34 * s, 13.5 * s], [b1[0] + ver[0] * 0.65, b1[1] + ver[1] * 0.65 + 28 * s, 11 * s], [b1[0] + ver[0] * 0.92, b1[1] + ver[1] * 0.92 + 8 * s, 9 * s], [m[0], m[1], 7.5 * s]];
      Q = giu.map((q, i) => q.map((v, j) => lerp(v, teso[i][j], su)));
    }
    pezzo(pn, new Forma().arto(Q, 6), { ...base, luce: [5 * s, -5 * s], deco: (c) => {
      const C = curva(Q.map((q) => [q[0], q[1]]), 6);
      for (let i = 5; i < C.length - 2; i += 2) {
        const [p, q] = [C[i - 1], C[i + 1]];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const r = lerp(17, 7, i / C.length) * s;
        const e = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
        tratto(c, [-0.8, 0, 0.7].map((v) => [C[i][0] + e[0] * r * v + ((q[0] - p[0]) / l) * 3 * s * (1 - v * v), C[i][1] + e[1] * r * v + ((q[1] - p[1]) / l) * 3 * s * (1 - v * v)]), w * 0.8, "rgba(48,42,40,.42)", [0.1, 0.1]);
      }
    } });
  };

  for (const d of guarda < -0.1 ? [] : [lon, -lon]) if (vede([d, 0, -0.35]) < 0.25) orecchio(d);
  if (guarda < 0.1 && !soloCranio) naso();
  if (bocca > 0.05) pezzo(pn, new Forma().gusci([h(0, 30, 14, 15), h(0, 38 + bocca * 12, 32, 8)]), { ...base, base: "#8d6a62" });
  const cranio = new Forma().gusci([h(-11, -22, -6, 27), h(11, -22, -6, 27), h(0, 6, 4, 34), h(0, 4, 24, 24)]).gusci([h(0, 6, 4, 32), h(0, soloCranio ? 8 : 28, 14, 18)]);
  pezzo(pn, cranio, { ...base, deco: (c) => {
    if (guarda < -0.3) return; // la fronte è di là
    // le crepe, chiare come commessure
    for (const L of [[[-14, -40, 14], [-9, -30, 24], [-13, -20, 26]], [[10, -38, 16], [13, -28, 24], [8, -18, 30]], [[2, -26, 27], [0, -14, 34], [3, -6, 38]]]) tratto(c, L.map(pro), w * 1.2, "rgba(190,182,170,.7)", [0.1, 0.1]);
    for (const d of [-1, 1]) if (vede([d * 0.85, 0, 0.45]) > 0.05) for (const [y, z] of [[2, 24], [7, 20], [12, 17]]) tratto(c, [[d * 19, y, z + 8], [d * 27, y + 2, z - 2], [d * 31, y - 2, z - 14]].map(pro), w * 0.8, "rgba(48,42,40,.42)", [0.1, 0.1]);
  } });
  if (!soloCranio)
    for (const d of [lon, -lon]) {
      const a = 0.95;
      const r = 8.4 * (1 + 0.12 * sorpresa);
      occhio(pn, H, [d * 28, -7, 19], [Math.cos(a) * r, d * -1.2 * triste, -d * Math.sin(a) * r], [0, r * 0.92, 1], { chiuso: Math.max(chiuso, 0.26 * (1 - sorpresa), voltaOcchio(vede, d, a)), gx, gy, iride: "#6b4526", iride2: "#2a190d", pup: posa.pup ?? 0.52, pelle: K.pelle, ink: K.ink, w: w * 0.85, irr: 0.94, felice, rabbia: -1.1 * triste });
    }
  if (guarda >= 0.1) {
    if (vede([lon, 0, 0.2]) > -0.6) zanna(lon);
    naso();
    zanna(-lon);
  } else if (!soloCranio) for (const d of [-1, 1]) if (vede([d, 0, 0]) > 0.2) zanna(d);
  for (const d of [lon, -lon]) if (guarda < -0.1 || vede([d, 0, -0.35]) >= 0.25) orecchio(d);
  return cranio;
}

export const LEI: RazzaZoccoli = {
  scala: 3.55, pelo: K.pelle, calze: "#787470", ventre: "#87827b", faccia: K.pelle, muso: K.pelle, naso: K.scuro, zoccolo: K.scuro, ink: K.ink,
  iride: "#6b4526", iride2: "#2a190d", pup: 0.5, palpebra: 0.3, occhio: 0.8,
  gamba: 146, lungo: 88, grosso: 2.0, zampa: 3.8, coscia: 0.8, collo: 58, colloGrosso: 0.86, colloVia: 0.95, garrese: 6, testa: 1.62, musoLungo: 1, orecchio: 1, spaccato: false, unghioni: "#b5aea2", coda: "corta",
  mantello(c, { V, CORPO, pn }) {
    // le commessure: un selciato che ha camminato; e in groppa i segni dei pesi
    const r = dado(12);
    for (let i = 0; i < 34; i++) {
      const [u, a] = [0.06 + r() * 0.72, (r() - 0.5) * 4.6];
      const [du, da] = [(r() - 0.5) * 0.09, (r() - 0.5) * 0.5];
      if (V.verso(CORPO.fuori(u, a)) < 0.12) continue;
      tratto(c, [[u - du, a - da], [u + 0.01, a], [u + du, a + da * 0.6]].map(([p, z]) => V.pro(CORPO.pelle(p, z))), pn.w * (i % 3 ? 0.9 : 1.4), i % 3 ? "rgba(52,46,44,.35)" : "rgba(186,178,166,.6)", [0.1, 0.1]);
    }
    for (const [u, a] of [[0.24, 0.5], [0.32, 0.62], [0.4, 0.5], [0.48, 0.62]]) for (const d of [-1, 1]) if (V.verso(CORPO.fuori(u, a * d)) > 0.05) tratto(c, [[u, d * (a - 0.3)], [u + 0.012, d * a], [u, d * (a + 0.34)]].map(([p, z]) => V.pro(CORPO.pelle(p, z))), 7 * V.s, "rgba(166,156,146,.75)", [0.15, 0.15]);
  },
  testaSua: testa,
};
export const FALCATA_ZOLLA = falcata(LEI);
export const pupazzo: Pupazzo<PosaZolla> = { id: "zolla", scala: 3.55, disegna: (pn: Penna, p: Posto, posa: PosaZolla) => zoccoli(pn, p, posa, LEI) };

/**
 * Il punto del corpo che a schermo sta a (dx, dy) pixel da dove posa lei: per portare la `proboscide` su
 * qualcosa che non è suo, come la zampa di Rocco (`dove` in rocco/moto.ts).
 */
export const puntoA = (dx: number, dy: number, yaw: number, scala = 1): Punto => {
  const k = 1 / (LEI.scala * scala);
  return [dx * k * Math.cos(yaw), dy * k, dx * k * Math.sin(yaw)];
};
