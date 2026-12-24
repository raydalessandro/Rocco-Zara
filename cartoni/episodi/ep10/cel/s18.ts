// s18 · A testa in giù (p.16): tre piccoli davanti alla soglia più bella. La lastra si capovolge, piano; poi una coda ci passa sopra.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { LATO } from "../../../cel/luoghi/anguicorte_lastra";
import { PALAZZO } from "../../../cel/luoghi/anguicorte_vie";
import { popola } from "../../../cel/vita";
import { EP10 } from "../copione";
import { gira, rocco, tempi, zara, zolla } from "./comune";

const T = tempi(EP10, "s18");
const M = LATO / 2;
const GIRO = { da: T.su(0, "capovolta") - 0.4, a: T.da(1) + 1.4 };
const CODA = T.su(1, "entrava in casa") - 0.5;
function attori(i: Istante): Attore[] {
  if (i.taglio.n > 0) return [];
  // di spalle, piccoli: guardano in su
  const y = PALAZZO.y + 330;
  const s = 0.5;
  return [
    zolla(i, PALAZZO.x - 900, y - 20, { yaw: 2.5, testaYaw: 2.45, testaPitch: -0.05 }, { scala: s }),
    rocco(i, PALAZZO.x - 420, y + 10, { yaw: 2.6, testaYaw: 2.55, testaPitch: -0.05 }, { scala: s }),
    zara(i, PALAZZO.x - 180, y + 30, { yaw: 1.05, testaYaw: 1.4, testaPitch: -0.2 }, { scala: s }),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "anguicorte_vie",
  mondoDa: 353,
  tagli: [{ fino: T.su(0, "era capovolta") - 0.2 }, { fino: 99, sfuma: 1.3, luogo: "anguicorte_lastra", primoPiano: false }],
  camera: (i) => i.taglio.n === 1 ? { x: M, y: M, z: lerp(1.08, 0.86, rampa(i.t, GIRO.da, CODA)) } : respiro(perTaglio(i, [{ da: [PALAZZO.x - 230, PALAZZO.y - 260, 0.64], a: [PALAZZO.x - 130, PALAZZO.y - 180, 0.76], morbida: true }]), i.mondo),
  meteo: () => ({ vento: 0.05, nebbia: 0.1 }),
  attori,
  cose: (i) => (i.taglio.n === 1 ? [
    { tipo: "capovolta", piano: "dietro", dati: { che: "lastra", giro: rampa(i.t, GIRO.da, GIRO.a), segni: rampa(i.t, GIRO.da + 1, GIRO.a + 0.6) } },
    ...(i.t > CODA ? [{ tipo: "coda_serpe", dati: { x: M, y: M, u: Math.min(1, (i.t - CODA) / 6.5) } }] : []),
  ] : []),
}), { senza: ["fumo"] });
