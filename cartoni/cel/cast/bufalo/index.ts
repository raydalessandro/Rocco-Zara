// cartoni/cel/cast/bufalo/index.ts — Sodo, il pari di Rocco, e i bufali della colonna.
//
// Comanda la scheda (saga/bible/comprimari/quello-che-e-rimasto.md, «Morfologia di reference»): massiccio ma svuotato,
// nero-terra opaco, corna larghe a mezzaluna, basse; IL SEGNO: la sella di pelo consumato sul garrese e
// il corno destro segato di netto. La testa sta bassa; `collo` −0.5 è il saluto, 0.6 è quando la alza e
// gli costa. `seme` ≥ 1 sono gli altri; `cucciolo: 1` è lui nel ricordo della pozza.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { tratto } from "../../motore/inchiostro";
import { type P, type Terna, curva3, dado, lerp, mix } from "../../motore/numeri";
import { type RazzaZoccoli, falcata, zoccoli } from "../montanaro/corpo";
import { barba } from "../montanaro/index";
import type { PosaZoccoli } from "../montanaro/posa";

export interface PosaBufalo extends PosaZoccoli {
  cucciolo?: number;
}
const INK = "#171311";

/** Un corno liscio, da una spina di punti nella testa. `taglio` 0…1: dov'è segato. */
export function cornoLiscio(pn: Penna, H: Terna, w: number, Q0: readonly P[], grosso: number, colore: string, taglio = 1): void {
  const { c } = pn;
  const tutti = curva3(Q0, 8);
  const Q = tutti.slice(0, Math.max(3, Math.round(tutti.length * taglio))).map((p) => H.pro(p));
  const s = H.s;
  const fine = lerp(1, 0.22, taglio);
  tratto(c, Q, (u) => lerp(grosso, grosso * fine, u) * s + w * 2, INK, [0.95, taglio < 1 ? 0.95 : 0.3]);
  tratto(c, Q, (u) => lerp(grosso, grosso * fine, u) * s, colore, [0.95, taglio < 1 ? 0.95 : 0.3]);
  tratto(c, Q.map((q, i) => [q[0] + pn.luce.lato * 0.1 * s, q[1] - lerp(grosso, grosso * fine, i / Q.length) * 0.2 * s]), (u) => lerp(grosso, grosso * fine, u) * 0.26 * s, "rgba(255,240,214,.35)", [0.4, 0.2]);
  for (const k of [0.1, 0.2, 0.31]) {
    const j = Math.round(k * tutti.length);
    if (j < 1 || j >= Q.length - 1) continue;
    const [a, b] = [Q[j - 1], Q[j + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const r = grosso * 0.44 * s;
    tratto(c, [-1, 0, 1].map((v) => [Q[j][0] - ((b[1] - a[1]) / l) * r * v, Q[j][1] + ((b[0] - a[0]) / l) * r * v]), w * 0.8, "rgba(20,16,14,.55)", [0.2, 0.2]);
  }
  if (taglio < 1) {
    // il taglio: una faccia chiara, piatta
    const [a, b] = [Q[Q.length - 2], Q[Q.length - 1]];
    c.fillStyle = "#d9c9a6";
    c.beginPath();
    c.ellipse(b[0], b[1], grosso * fine * 0.2 * s, grosso * fine * 0.46 * s, Math.atan2(b[1] - a[1], b[0] - a[0]), 0, 7);
    c.fill();
  }
}

export function razza(posa: PosaBufalo): RazzaZoccoli {
  const seme = posa.seme ?? 0;
  const r = dado(seme * 71 + 19);
  const lui = seme === 0;
  const cu = posa.cucciolo ?? 0;
  const pelo = cu ? "#4a3f37" : lui ? "#3a342f" : mix("#38312b", "#574a3f", r());
  const largo = lui ? 1 : 0.85 + r() * 0.25;
  return {
    scala: lerp(lui ? 3 : 2.65 + r() * 0.25, 1.75, cu), pelo, calze: "#26211e", ventre: mix(pelo, "#6a5a48", 0.4), faccia: mix(pelo, "#6a5a48", 0.16), muso: mix(pelo, "#6a5a48", 0.62), naso: "#1a1614", zoccolo: "#1f1b19", ink: INK,
    iride: "#7a5230", iride2: "#2c1a0f", pup: 0.6, palpebra: cu ? 0.02 : 0.32, occhio: lerp(0.98, 1.3, cu),
    gamba: 108, lungo: 72, grosso: lerp(1.5, 1.2, cu), zampa: 1.75, collo: 58, colloGrosso: 1.1, colloVia: lerp(1.5, 0.95, cu), garrese: lerp(20, 4, cu), testa: lerp(1.02, 1.3, cu), musoLungo: 1.05, orecchio: 1.1, spaccato: true, coda: "lunga",
    mantello(c, { V, CORPO, pn }) {
      const q = dado(41 + seme);
      if (!cu) for (let i = 0; i < 26; i++) {
        // la sella di pelo consumato, dove è stato il giogo
        const u = 0.62 + q() * 0.13;
        const a = (q() - 0.5) * (lui ? 2.5 : 1.7);
        if (V.verso(CORPO.fuori(u, a)) < 0.08) continue;
        tratto(c, [[u + 0.02, a - 0.08], [u, a], [u - 0.022, a + 0.07]].map(([p, z]) => V.pro(CORPO.pelle(p, z))), 5.5 * V.s, i % 3 ? "#6a5a48" : "#7d6b57", [0.15, 0.1]);
      }
      // il pelo lungo del petto
      for (const [u, a] of [[0.72, 2.2], [0.66, 2.6], [0.78, 2.6], [0.6, 2.3], [0.84, 2.3]]) for (const d of [-1, 1]) if (V.verso(CORPO.fuori(u, a * d)) > 0.05) {
        const p = V.pro(CORPO.pelle(u, a * d));
        tratto(c, [p, [p[0] + 1 * V.s, p[1] + 9 * V.s], [p[0] - 1 * V.s, p[1] + 17 * V.s]], pn.w * 1.6, "rgba(18,14,12,.6)", [0.4, 0.1]);
      }
    },
    segni(c, H, w) {
      if (cu) return;
      // l'orlo rosso di polvere attorno agli occhi
      for (const d of [-1, 1]) if (H.gira([d * 0.8, 0, 0.5])[2] > 0.08) tratto(c, [[d * 13, 2, 27], [d * 22, 5, 18], [d * 28, 0, 6]].map((p) => H.pro(p)), w * 2.6, "#7d4a38", [0.2, 0.2]);
    },
    corno(pn, H, w, d) {
      if (cu) return cornoLiscio(pn, H, w, [[d * 18, -24, -4], [d * 24, -34, -4], [d * 27, -42, -3]], 10, "#5a5048");
      cornoLiscio(pn, H, w, [[d * 12, -24, 0], [d * 42, -20, -8], [d * 74 * largo, -22, -14], [d * 96 * largo, -42, -10], [d * 98 * largo, -72, 0]], 22, "#6b6058", lui && d < 0 ? 0.72 : 1);
    },
    barba: barba(cu ? 0.2 : 0.6, "#241f1c", INK),
  };
}
export const FALCATA_BUFALO = falcata(razza({}));
export const pupazzo: Pupazzo<PosaBufalo> = {
  id: "bufalo",
  scala: 3,
  disegna: (pn: Penna, posto: Posto, posa: PosaBufalo) => {
    const K = razza(posa);
    zoccoli(pn, { ...posto, s: (posto.s * K.scala) / 3 }, posa, K);
  },
};
