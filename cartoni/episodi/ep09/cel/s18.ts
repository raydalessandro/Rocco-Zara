// s18 · Al posto mio (p.14): Rocco solo, il conto alto sopra di lui. La zampa scende riga per riga, e copre il cerchietto.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { SEGNO } from "../../../cel/luoghi/abbeveratoio";
import { EP09 } from "../copione";
import { gira, rocco, tempi } from "./comune";

const T = tempi(EP09, "s18");
const GIU = { da: T.su(1, "Sono stato") - 0.2, a: T.su(1, "al posto") };
/** A che altezza è la zampa: tre soste sulle righe, poi giù fino al segno. */
const quota = (t: number): number => {
  const u = (t - GIU.da) / (GIU.a - GIU.da);
  const passi = [[0.02, 0.2, 90], [0.3, 0.46, 90], [0.56, 0.98, 246]] as const;
  return passi.reduce((y, [a, b, q]) => y + q * rampa(u, a, b), SEGNO.y - 426);
};
function attori(i: Istante): Attore[] {
  if (i.taglio.n === 1) return [];
  const su = rampa(i.t, 1, 3.4);
  return [rocco(i, 3000, 1420, { yaw: -1.2, testaYaw: lerp(-1.1, -1.15, su), testaPitch: lerp(0.24, -0.16, su), gy: lerp(0.3, -0.45, su), gx: -0.3, pena: 0.6, sorriso: -0.15, orecchie: [0.4, 0.4] }, { scala: 0.62 })];
}
export const regia: Regia = gira(T, {
  luogo: "abbeveratoio",
  mondoDa: 470,
  fondale: "notteLuna",
  tagli: [{ fino: T.a(0) + 0.15 }, { fino: 99, sfuma: 0.9, primoPiano: false }],
  camera: (i) => {
    if (i.taglio.n === 0) return respiro(camTra([2430, 900, 0.68], [2430, 890, 0.74], i.taglio.u, true), i.mondo);
    const y = quota(i.t - 0.25);
    return respiro({ x: SEGNO.x, y: Math.min(y + 60, SEGNO.y - 50), z: 1.65 }, i.mondo);
  },
  attori,
  cose: (i) => {
    if (i.taglio.n === 0) return [];
    const y = quota(i.t);
    const posa = rampa(i.t, GIU.a - 0.1, GIU.a + 0.5);
    return [{ tipo: "zampe_alto", dati: { chi: "rocco", x: SEGNO.x + lerp(40, 0, posa), y: y + 18, angolo: -0.75, alza: 0.25 * (1 - posa), preme: posa, scala: 1.05 } }];
  },
});
