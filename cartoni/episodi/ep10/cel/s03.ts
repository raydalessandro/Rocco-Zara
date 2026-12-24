// s03 · Il nostro dov'è? (p.3): in fila, uguali agli altri. Rocco non è al centro, e parla al selciato, al bordo basso.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { luogo } from "../../../cel/luoghi/anguicorte_vie";
import { FALCATA_BUE } from "../../../cel/cast/bue";
import { FALCATA_MERCANTE } from "../../../cel/cast/mercante";
import { FALCATA_MULO } from "../../../cel/cast/mulo";
import { cammina } from "../../../cel/cast/rocco/moto";
import { EP10 } from "../copione";
import { alPasso, bestia, gira, rocco, tempi, zara, zoccoli } from "./comune";

const T = tempi(EP10, "s03");
export const V = 110;
/** Rocco in fila coi buoi, da prima della scena e oltre la fine: la testa bassa, il loro passo. */
export function inFila(t: number, durata: number) {
  const c = { da: -4, durata: durata + 12, passi: Math.round((durata + 12) * 1.5), yaw: 1.35 };
  const [m, z] = [cammina(t, c), cammina(0, c)];
  return { d: (m.dx - z.dx) / z.scala, dy: (m.dy - z.dy) / z.scala, scala: m.scala / z.scala, posa: { ...m.posa, testaYaw: 1.25, testaPitch: 0.42 + 0.5 * (m.posa.testaPitch ?? 0), collo: 44, gy: 0.5, orecchie: [0.45, 0.45] as [number, number], sorriso: -0.12, pena: 0.4 } };
}
const DA = 1050;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const r = inFila(t, T.durata);
  const v = r.d;
  const y = (x: number) => luogo.terra(x) + 120;
  const altro = (chi: string, dx: number, dy: number, k: number, falcata: number, posa = {}): Attore => {
    const x = DA + dx + v;
    return bestia(i, chi, x, y(x) + dy, { ...zoccoli({ d: v + 440 + k * 55, vivo: 1 }, 1.3, falcata), seme: k, collo: -0.45, testaPitch: 0.16, gy: 0.4, ...posa });
  };
  const xr = DA + v;
  return [
    altro("mercante", 2090, -60, 0, FALCATA_MERCANTE, { carico: 1, collo: 0 }),
    altro("bue", 1420, -20, 2, FALCATA_BUE),
    altro("mulo", 900, 40, 3, FALCATA_MULO, { basto: 1 }),
    rocco(i, xr, y(xr) + r.dy, r.posa, { scala: r.scala }),
    zara(i, xr - 520, y(xr - 520) + 40, { ...alPasso({ d: v + 440, vivo: 1 }, 1.25), testaPitch: 0.16, orecchie: [0.4, 0.4], sorriso: -0.15, gy: 0.2 }),
    altro("bue", -1120, 0, 5, FALCATA_BUE),
    altro("mulo", -1680, 30, 6, FALCATA_MULO, { basto: 1 }),
  ];
}
export const regia: Regia = gira(T, {
  luogo: "anguicorte_vie",
  mondoDa: 70,
  tagli: [{ fino: T.a(0) + 0.15 }, { fino: T.a(2) + 0.25, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) => {
    const x = DA + inFila(i.t, T.durata).d;
    const y = luogo.terra(x) + 120;
    const [a, b] = ([
      [[x + 760, y - 480, 0.66], [x + 620, y - 480, 0.68]],
      // il muso sta in basso, contro il bordo: parla a terra
      [[x + 640, y - 640, 1.12], [x + 600, y - 640, 1.2]],
      [[x + 420, y - 480, 0.72], [x + 420, y - 500, 0.63]],
    ] as const)[i.taglio.n];
    return respiro(camTra(a, b, i.taglio.u, true), i.mondo);
  },
  meteo: () => ({ vento: 0.1, nebbia: 0.2 }),
  attori,
}, { vita: { rocco: 0.35, zara: 0.35 } });
