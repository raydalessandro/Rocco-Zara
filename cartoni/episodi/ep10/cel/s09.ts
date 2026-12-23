// s09 · Somigliare (p.9): i mastini ai bordi del quadro, il falco che passa basso, la vipera dietro le pattuglie. E Rocco nella fila, uguale agli altri.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { battito } from "../../../cel/cast/cecca/ali";
import { FALCATA_BUE } from "../../../cel/cast/bue";
import { FALCATA_MASTINO } from "../../../cel/cast/mastino";
import { luogo } from "../../../cel/luoghi/anguicorte_vie";
import { EP10 } from "../copione";
import { alPasso, bestia, gira, guardia, rocco, sempre, tempi, uccello, zara, zoccoli } from "./comune";
import { V, inFila } from "./s03";

const T = tempi(EP10, "s09");
const terra = (x: number) => luogo.terra(x);
const XF = (t: number) => 4700 - 260 * (t - T.da(1));
const FILA = T.da(3) - 0.2;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  if (n === 0) {
    // passa basso sopra le teste, da destra a sinistra
    const x = 5100 - 330 * t;
    return [
      guardia(i, 3200, terra(3200) + 190, 1, { yaw: 0.8, testaYaw: 0.55, ritta: 1 }),
      ...[0, 1, 2].map((k) => bestia(i, "bue", 3500 + k * 620 + 90 * t, terra(3500 + k * 620 + 90 * t) + 60, { ...zoccoli(sempre(t + k * 0.4, 90), 1.3, FALCATA_BUE, 0.9), seme: 2 + k, collo: -0.5, testaPitch: 0.2, gy: 0.5 }, { scala: 0.9 })),
      guardia(i, 5150, terra(5150) + 190, 2, { yaw: -0.8, testaYaw: -0.6, ritta: 1 }),
      uccello(i, "artiglio", x, terra(x) - 830 + 30 * Math.sin(t * 1.3), { yaw: -1.2, testaYaw: -0.8, testaPitch: 0.4, busto: 1, ali: 1, raccolte: 1, colpo: 0.2 + 0.7 * battito(t * 1.7) * rampa(Math.sin(t * 0.9), 0, 0.5), ventaglio: 0.5, gy: 0.5 }),
    ];
  }
  if (n === 1) {
    return [uccello(i, "artiglio", XF(t), terra(4000) - 760 + 14 * Math.sin(t * 1.3), { yaw: -1, testaYaw: -0.6, testaPitch: 0.34, busto: 1, ali: 1, raccolte: 1, colpo: 0.25 + 0.12 * Math.sin(t * 2.1), ventaglio: 0.5, rollio: 0.08 * Math.sin(t * 0.9), gy: 0.45, pup: 0.4 })];
  }
  if (n === 2) {
    // due di pattuglia che vanno; e dietro, bassa, lei: la testa parte prima del corpo
    const x = 5000 + 95 * (t - T.da(2));
    const su = rampa(t, T.su(2, "controllava") - 0.5, T.su(2, "controllava") + 0.4);
    const xb = 4080 + 70 * (t - T.da(2));
    return [
      guardia(i, x, terra(x) + 90, 1, { ...zoccoli(sempre(t, 95), 1.25, FALCATA_MASTINO), collo: 0.2 }),
      guardia(i, x - 620, terra(x - 620) + 110, 3, { ...zoccoli(sempre(t + 0.4, 95), 1.25, FALCATA_MASTINO), collo: 0.1 }),
      { chi: "bissa", x: xb, y: terra(xb) + 150, appoggia: true, posa: { yaw: 1.1, testaYaw: lerp(1.1, 0.35, su), testaPitch: 0.05, striscia: 1, onda: (xb - 4000) / 60, alzata: lerp(0.55, 0.95, su), pup: 0.45, resp: Math.sin(t * 2) } as Attore["posa"] },
    ];
  }
  const r = inFila(t, T.durata);
  const x0 = 2300 - inFila(FILA, T.durata).d;
  const x = x0 + r.d;
  const y = (q: number) => terra(q) + 130;
  const bue = (dx: number, k: number) => bestia(i, "bue", x + dx, y(x + dx) + (k % 2 ? 14 : -10), { ...zoccoli(sempre(t + k * 0.3, V), 1.3, FALCATA_BUE, 1.12), seme: k, collo: -0.6, testaPitch: 0.3, gy: 0.5, giogo: 1 }, { scala: 1.12 });
  return [
    guardia(i, 1650, terra(1650) - 40, 2, { yaw: 0.7, testaYaw: lerp(0.5, 1, rampa(t, FILA, T.a(3))), ritta: 1 }),
    bue(1500, 5), bue(780, 2),
    rocco(i, x, y(x) + r.dy, { ...r.posa, chiuso: 0.12 }, { scala: r.scala }),
    zara(i, x + 120, y(x) - 60, { ...alPasso(sempre(t, V), 1.25), testaPitch: 0.24, orecchie: [0.8, 0.8], pup: 0.72, sorriso: -0.25, gx: -0.2 }),
    bue(-780, 3), bue(-1520, 4),
    guardia(i, 3950, terra(3950) + 260, 4, { yaw: -0.9, testaYaw: -0.75, ritta: 1 }),
  ];
}
export const regia: Regia = gira(T, {
  luogo: "anguicorte_vie",
  mondoDa: 190,
  tagli: [{ fino: T.a(0) + 0.15 }, { fino: T.a(1) + 0.2, fuoco: "figure", primoPiano: false }, { fino: FILA, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) => {
    const q = (x: number, dy: number, z: number) => [x, terra(x) + dy, z] as [number, number, number];
    const r = 2300 + inFila(i.t, T.durata).d - inFila(FILA, T.durata).d;
    const [a, b] = ([
      [q(4250, -400, 0.66), q(4120, -400, 0.68)],
      [[XF(i.t) - 90, terra(4000) - 760, 1.5], [XF(i.t) - 60, terra(4000) - 760, 1.65]],
      [q(4800, -260, 0.86), q(5000, -230, 0.95)],
      [q(r + 260, -330, 0.7), q(r + 160, -290, 0.92)],
    ] as const)[i.taglio.n];
    return respiro(camTra(a, b, i.taglio.u, true), i.mondo);
  },
  meteo: () => ({ vento: 0.1, nebbia: 0.2 }),
  attori,
}, { vita: { rocco: 0.2, zara: 0.3 } });
