// s23 · Il momento alto (p.14): le due schiene vicine, basse; sopra, il mare e il cielo. Il giurato con la sacca, sempre più piccolo.
import { P_VIA, POSTI, VIA, luogo } from "../../../cel/luoghi/orlo_ciglio";
import { clamp, lerp } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { luceDi, muto, rocco, sacco, zara } from "./comune";

export const CAMERA = { x: 2500, y: 890, z: 0.92 };
/** I due, di spalle. `orecchio` 0…1: a Zara si abbassa un orecchio. */
export const spalle = (i: Istante, orecchio = 0): Attore[] => [
  rocco(i, POSTI.rocco + 280, POSTI.y, { yaw: 2.75, testaYaw: 2.8, testaPitch: 0.02 }),
  zara(i, POSTI.zara, POSTI.y + 20, { yaw: 2.9, testaYaw: 2.75, testaPitch: -0.04, ...(orecchio > 0 ? { orecchie: [0.9 * orecchio, 0] as [number, number] } : {}) }),
];
/** Un punto della Via (che sta lontana) portato dove stanno le figure: la camera è ferma, quindi il conto non cambia. */
function lontano(u: number): { x: number; y: number; k: number } {
  const n = clamp(u) * (VIA.length - 1.001);
  const [p, q] = [VIA[Math.floor(n)], VIA[Math.floor(n) + 1]];
  const m = luogo.misura;
  const z = Math.max(m.zMin!, m.z0 * Math.pow(CAMERA.z / m.z0, P_VIA)) / CAMERA.z;
  return { x: CAMERA.x + (lerp(p[0], q[0], n % 1) - lerp(m.cx, CAMERA.x, P_VIA)) * z, y: CAMERA.y + (lerp(p[1], q[1], n % 1) - lerp(m.cy, CAMERA.y, P_VIA)) * z, k: z };
}
/** Il giurato che scende, con la sacca sulla schiena. */
const scende = (i: Istante) => {
  const u = 0.36 + 0.012 * i.t;
  const [q, d] = [lontano(u), lontano(u + 0.02)];
  const grande = lerp(0.3, 0.12, clamp(u));
  return { ...q, grande, verso: d.x < q.x ? -1 : 1 };
};
export const regia: Regia = popola(recita(
  {
    luogo: "orlo_ciglio",
    ...luceDi("s23"),
    cielo: 1,
    mondoDa: 500,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: () => CAMERA,
    meteo: () => ({ vento: 0.3, luccichii: 0.6 }),
    attori: (i) => { const g = scende(i); return [muto(i, g.x, g.y, { seme: 2, yaw: 1.5 * g.verso, testaYaw: 1.5 * g.verso, passo: i.t * 5, ampiezza: 0.8 }, { scala: g.grande, appoggia: false }), ...spalle(i)]; },
    cose: (i): Cosa[] => { const g = scende(i); return [sacco(g.x - 10 * g.verso, g.y - 250 * g.grande, { scala: 0.6 * g.grande, ombra: false }, "davanti")]; },
  },
  {},
), { quanto: 0.5 });
