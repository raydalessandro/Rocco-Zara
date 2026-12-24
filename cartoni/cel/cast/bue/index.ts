// cartoni/cel/cast/bue/index.ts — i buoi della Via e della colonna: grandi, chiari, la testa bassa, il giogo.
// `seme` li cambia; `giogo` 0 lo toglie; `biscia: 1` ha la biscia arrotolata tra le corna (ep09 s11).
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, pezzo, tratto } from "../../motore/inchiostro";
import { dado, lerp, mix } from "../../motore/numeri";
import { LEI } from "../biscia/index";
import { serpe } from "../biscia/corpo";
import { cornoLiscio } from "../bufalo/index";
import { type Banco, type RazzaZoccoli, falcata, zoccoli } from "../montanaro/corpo";
import type { PosaZoccoli } from "../montanaro/posa";
import { sfera } from "../../attrezzi/corpo/pelle";

export interface PosaBue extends PosaZoccoli {
  giogo?: number;
  biscia?: number;
}
const INK = "#2d251f";

function giogo(b: Banco): void {
  const { pn, V, R, pezzi, posa } = b;
  const cosY = V.verso([0, 0, 1]);
  if ((posa as PosaBue).giogo === 0) return;
  // il legno sul garrese, e l'arco che passa sotto il collo
  const s = V.s;
  const P = (a: number, y: number, z: number, r: number) => sfera(V, R([a, y, z, r]));
  pezzi.push({ z: 74, fai: () => {
    const su = [P(-48, -196, 84, 7), P(-22, -206, 86, 9), P(22, -206, 86, 9), P(48, -196, 84, 7)];
    // l'arco scende dai due lati e si chiude sotto il petto: dal lato che non si vede ci pensa il corpo
    const arco = (d: number) => [P(d * 42, -196, 85, 4), P(d * 52, -160, 92, 4), P(d * 44, -122, 98, 4), P(d * 22, -101, 98, 4), P(0, -96, 97, 4)];
    const Q = [-1, 1].filter((d) => V.verso([d, 0, 0.6]) > -0.1).map(arco);
    if (Q.length && cosY > -0.75) {
      const giro = Q.length > 1 ? [...Q[0], ...Q[1].reverse().slice(1)] : Q[0];
      // da un lato solo si assottiglia: gira sotto il petto
      const via = Q.length > 1 ? 0.9 : 0.12;
      tratto(pn.c, giro, 7 * s + pn.w * 1.6, INK, [0.9, via]);
      tratto(pn.c, giro, 7 * s, "#6e4d31", [0.9, via]);
    }
    pezzo(pn, new Forma().arto(su), { base: "#8a6440", w: pn.w, ink: INK, luce: [3 * s, -4 * s], deco: (c) => tratto(c, su, pn.w * 0.8, "rgba(60,38,22,.5)", [0.2, 0.2]) });
  } });
}

export function razza(posa: PosaBue): RazzaZoccoli {
  const seme = posa.seme ?? 1;
  const r = dado(seme * 37 + 5);
  const pelo = mix(mix("#c9bba4", "#a8927a", r()), "#8f8577", r() * 0.6);
  return {
    scala: 2.45 + r() * 0.2, pelo, calze: mix(pelo, "#6b5a4a", 0.35), ventre: mix(pelo, "#f0e6d2", 0.45), faccia: mix(pelo, "#efe4cf", 0.2), muso: "#e2d2bc", naso: "#6d5348", zoccolo: "#3c332d", ink: INK,
    iride: "#6a4a30", iride2: "#2a1a10", pup: 0.62, palpebra: 0.3, occhio: 1.05,
    gamba: 118, lungo: 74, grosso: 1.42, zampa: 1.6, collo: 62, colloGrosso: 1.08, colloVia: 1.25, garrese: 8, testa: 0.98, musoLungo: 1.12, orecchio: 1.15, spaccato: true, coda: "lunga",
    corno(pn, H, w, d) {
      const l = lerp(0.8, 1.1, (seme * 0.37) % 1);
      cornoLiscio(pn, H, w, [[d * 16, -23, -4], [d * 38, -28, -6], [d * 52 * l, -46 * l, -2], [d * 52 * l, -74 * l, 6]], 14, "#cbbda0");
      if (posa.biscia && d === (Math.sin(posa.testaYaw ?? posa.yaw ?? 0.7) < 0 ? 1 : -1)) {
        const q = H.pro([0, -25, -4]);
        serpe(pn, { x: q[0], y: q[1] + 3 * H.s, s: H.s * 0.62, t: posto(posa) }, { yaw: (posa.testaYaw ?? posa.yaw ?? 0.7) + 0.25, alzata: 0.12, chiuso: 0.35 }, { ...LEI, lunga: 0.72 });
      }
    },
    addosso: giogo,
  };
}
/** Il respiro della biscia segue quello del bue: basta un tempo che scorre piano. */
const posto = (posa: PosaBue) => (posa.resp ?? 0) * 0.4;
export const FALCATA_BUE = falcata(razza({}));
export const pupazzo: Pupazzo<PosaBue> = {
  id: "bue",
  scala: 2.5,
  disegna: (pn: Penna, p: Posto, posa: PosaBue) => {
    const K = razza(posa);
    zoccoli(pn, { ...p, s: (p.s * K.scala) / 2.5 }, { collo: -0.18, ...posa }, K);
  },
};
