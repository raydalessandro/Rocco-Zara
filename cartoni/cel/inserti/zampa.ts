// cartoni/cel/inserti/zampa.ts — la zampa davanti destra di Zara, vista da vicino e dall'alto: quella che legge.
//
// (x, y) è dove poggiano le dita. Le unghie restano dentro: qui si tocca, non si graffia.
// Colori della scheda di Zara (saga/bible/zara.md): se cambia il pupazzo, cambia anche qui
// (i suoi stanno in cast/zara/colori.ts, le strisce in cast/zara/index.ts, «davanti-1»).

import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, curva, lerp } from "../motore/numeri";

export interface DatiZampa {
  x: number;
  y: number;
  /** da dove arriva il braccio (radianti): 0 = dal basso, positivo = da sinistra */
  angolo?: number;
  /** alzata dalla pietra, 0…1 (0 = posata) */
  alza?: number;
  /** quanto preme: le dita si allargano, 0…1 */
  preme?: number;
  scala?: number;
  bagnata?: number;
}

const ZA = { pelo: "#d08a3e", crema: "#efe3cd", striscia: "#241f1a", ink: "#33231a" };

function zampa(pn: Penna, { x, y, angolo = 0.5, alza = 0, preme = 0, scala: s = 1, bagnata = 0 }: DatiZampa): void {
  const { c } = pn;
  const ca = Math.cos(angolo);
  const sa = Math.sin(angolo);
  const S = s * (1 + alza * 0.07);
  const su = -alza * 95 * s;
  /** (a, f): a di lato, f in avanti; il braccio sta dietro (f negativo) */
  const q = (a: number, f: number): P => [x + (a * ca + f * sa) * S, y + su + (a * sa - f * ca) * S];
  const b = (a: number, f: number, r: number): P => [...q(a, f), r * S];
  const k = 1 + preme * 0.1;
  const DITA: readonly P[] = [[-58 * k, 6, 29], [-22 * k, 34 + preme * 3, 32], [21 * k, 35 + preme * 3, 32], [57 * k, 8, 29]];
  const braccio = [b(0, -20, 62 * k), b(-3, -105, 49), b(-8, -240, 54), b(-14, -480, 68), b(-10, -1300, 96)];
  const F = new Forma().catena(braccio);
  for (const [a, f, r] of DITA) F.gusci([b(a, f, r), b(a * 0.62, -36, 38)]);
  // il ciuffo dietro il polso
  for (const [a, f, l] of [[-46, -118, 24], [-50, -150, 27], [46, -170, 22], [49, -205, 25]]) F.gusci([b(a * 0.8, f + 10, 14), b(a + Math.sign(a) * 13, f - l, 1.5)]);
  // l'ombra sotto: vicina quando poggia, lontana e larga quando è alzata
  c.save();
  c.translate(-pn.luce.lato * (12 + alza * 46) * s, (15 - su + alza * 26) * 1);
  c.globalCompositeOperation = "multiply";
  c.fillStyle = `rgba(104,88,108,${lerp(0.62, 0.3, alza)})`;
  c.fill(F.p);
  c.restore();
  pezzo(pn, F, {
    base: ZA.pelo,
    ink: ZA.ink,
    luce: [15 * S, -15 * S],
    ombra: "rgb(196,152,156)",
    deco: (c) => {
      // la punta crema, con l'orlo a ciuffi
      c.fillStyle = ZA.crema;
      c.beginPath();
      for (const p of [[-110, 0], [-76, -14], [-62, 2], [-42, -14], [-24, 8], [-2, -16], [18, 8], [38, -14], [56, 4], [76, -12], [110, 0], [110, 110], [-110, 110]]) c.lineTo(...(q(p[0], p[1]) as [number, number]));
      c.fill();
      // la crema dentro l'avambraccio: si vede solo di taglio, e si perde verso le dita
      c.beginPath();
      for (const p of [[-140, -70], [-48, -84], [-37, -170], [-40, -300], [-47, -480], [-56, -760], [-62, -1300], [-240, -1300]]) c.lineTo(...(q(p[0], p[1]) as [number, number]));
      c.fill();
      // le strisce della zampa destra: tre, tutte da fuori, che si spengono verso il dentro; poi comincia la spalla
      const st = (P: readonly P[], w: number, punta: P = [0.45, 0]) => tratto(c, P.map((p) => q(p[0], p[1])), w * S, ZA.striscia, punta);
      st([[64, -150], [34, -172], [-4, -166]], 22);
      st([[72, -268], [30, -296], [-20, -286]], 27);
      st([[78, -394], [38, -424], [-10, -416]], 27);
      st([[92, -560], [36, -598], [-24, -584]], 32);
      st([[98, -700], [44, -742], [-18, -730]], 34);
      // il pelo, a tratti corti
      for (const [a, f] of [[-16, -76], [20, -92], [-34, -150], [30, -210], [-8, -290], [40, -340], [-48, -262], [6, -384]]) tratto(c, [q(a - 7, f + 9), q(a, f - 3), q(a + 3, f - 17)], pn.w * 0.9, "rgba(130,72,34,.6)", [0, 0]);
      if (bagnata > 0) for (const [a, f] of [[-26, -66], [12, -124], [-20, -230], [26, -300]]) tratto(c, [q(a, f + 14), q(a + 3, f), q(a, f - 22)], 7 * S, `rgba(255,248,232,${0.55 * bagnata})`);
    },
  });
  // le dita: solchi a pennino, e un tocco di luce su ognuna
  for (const [i, a] of [-40, 0, 39].entries()) {
    const l = i === 1 ? 8 : 0;
    tratto(c, [q(a * k, 46 + l), q(a * 0.96 * k, 22 + l), q(a * 0.84 * k, -6 + l * 0.5)], pn.w * 2, ZA.ink, [0.9, 0]);
  }
  for (const [a, f, r] of DITA) {
    const p = curva([q(a - r * 0.45, f + r * 0.35), q(a, f + r * 0.62), q(a + r * 0.42, f + r * 0.4)], 4);
    tratto(c, p, 6 * S, "rgba(255,253,244,.85)");
  }
}

export const inserto: Inserto<DatiZampa> = { id: "zampa", disegna: zampa };
