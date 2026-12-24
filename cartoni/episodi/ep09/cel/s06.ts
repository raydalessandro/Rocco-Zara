// s06 · Nella sua ombra (p.5): a mezzogiorno i piccoli vengono da soli a camminargli sotto. Lui rallenta.
import type { Attore, Istante, Luce, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { FALCATA_BUE } from "../../../cel/cast/bue";
import { FALCATA_BUFALO } from "../../../cel/cast/bufalo";
import { FALCATA_MULO } from "../../../cel/cast/mulo";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { EP09 } from "../copione";
import { bestia, gira, marcia, rocco, sempre, tempi, zoccoli } from "./comune";

const T = tempi(EP09, "s06");
/** Il sole quasi a picco: l'ombra gli sta sotto, larga, verso di noi. */
const PICCO: Luce = { ...luceFilm("ep09", "s06"), portata: { lunga: 0.5, forza: 0.62, morbida: 0.12 } };
const Y = 1310;
/** I piccoli: chi è, di quanto sta indietro o avanti a Rocco, da dove viene, e quando entra. */
const PICCOLI = [
  { chi: "bufalo", seme: 2, s: 0.95, f: FALCATA_BUFALO * 0.6, dx: 60, y: 1440, via: -1500, da: 0 },
  { chi: "mulo", seme: 2, s: 0.5, f: FALCATA_MULO, dx: -330, y: 1420, via: -1500, da: 1.7 },
  { chi: "bue", seme: 5, s: 0.46, f: FALCATA_BUE, dx: 330, y: 1475, via: 1500, da: 3.1 },
  { chi: "bufalo", seme: 4, s: 0.85, f: FALCATA_BUFALO * 0.6, dx: -120, y: 1500, via: -1600, da: 3.9 },
  { chi: "bue", seme: 6, s: 0.42, f: FALCATA_BUE, dx: -560, y: 1490, via: -1400, da: 4.6 },
] as const;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const m = marcia(t, T.durata + 2, 1500, Y);
  const poco = rampa(t, 4, 6);
  return [
    rocco(i, m.x, m.y, { ...m.posa, testaPitch: 0.16 + 0.2 * poco, gy: 0.6 * poco, gx: 0.1, sorriso: lerp(0, 0.35, poco), orecchie: [0.1, 0.1] }, { scala: m.scala }),
    ...PICCOLI.map((p) => {
      const k = 1 - rampa(t, p.da, p.da + 3);
      const x = m.x + p.dx + p.via * k;
      // la strada fatta davvero, vista da terra: chi arriva da dietro va più svelto, chi arriva da davanti aspetta
      const d = Math.abs(x - 1500) + 4000;
      return bestia(i, p.chi, x, p.y, { ...zoccoli({ d: p.via > 0 ? sempre(t, 40).d : d, vivo: 1 }, 1.25, p.f, p.s), seme: p.seme, testaPitch: -0.05, sorriso: 0.15, ...(p.chi === "bufalo" ? { cucciolo: 1 } : {}) }, { scala: p.s });
    }),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "aperto_via",
  mondoDa: 160,
  tagli: [{ fino: T.su(0, "vennero") }, { fino: 99, fuoco: "terra", primoPiano: false }],
  camera: (i) => {
    const x = 1500 + 160 * i.t;
    return respiro(i.taglio.n === 0 ? camTra([x + 60, 960, 0.7], [x + 40, 990, 0.78], i.taglio.u, true) : camTra([x - 20, 1150, 0.98], [x, 1010, 0.78], i.taglio.u, true), i.mondo);
  },
  luce: () => PICCO,
  attori,
}));
